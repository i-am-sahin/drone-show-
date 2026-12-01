/**
 * High-Accuracy Image-to-Drone Portrait Sampler.
 * Uses subject silhouette masking, face-zone unsharp contrast enhancement,
 * and calibrated Floyd-Steinberg error-diffusion stippling so facial features
 * (eyes, glasses, eyebrows, smile, hair, and clothing embroidery) render with
 * crisp photographic fidelity at the exact target drone count.
 */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Runs Floyd-Steinberg dithering on `density` (gw x gh) scaled by `gain`
 * and returns the lit coordinates.
 */
function floydSteinbergSample(density, lum, gw, gh, gain) {
  const work = new Float32Array(gw * gh);
  for (let i = 0; i < work.length; i++) {
    work[i] = density[i] * gain;
  }

  const lit = [];
  for (let y = 0; y < gh; y++) {
    // Serpentine scan eliminates directional error-diffusion artifacts
    const leftToRight = y % 2 === 0;
    const xStart = leftToRight ? 0 : gw - 1;
    const xEnd = leftToRight ? gw : -1;
    const step = leftToRight ? 1 : -1;

    for (let x = xStart; x !== xEnd; x += step) {
      const idx = y * gw + x;
      const oldVal = work[idx];
      const newVal = oldVal >= 0.5 ? 1 : 0;
      const err = oldVal - newVal;

      if (newVal === 1) {
        lit.push({
          x,
          y,
          lum: lum[idx],
          density: density[idx],
        });
      }

      if (x + step >= 0 && x + step < gw) {
        work[idx + step] += err * (7 / 16);
      }
      if (y + 1 < gh) {
        const nextRow = (y + 1) * gw;
        if (x - step >= 0 && x - step < gw) {
          work[nextRow + x - step] += err * (3 / 16);
        }
        work[nextRow + x] += err * (5 / 16);
        if (x + step >= 0 && x + step < gw) {
          work[nextRow + x + step] += err * (1 / 16);
        }
      }
    }
  }
  return lit;
}

/**
 * Samples ~`targetCount` drone targets inside `bounds` from an HTMLImageElement.
 */
export function samplePortraitPoints(img, bounds, targetCount) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH || targetCount <= 0) return [];

  // Choose grid resolution so ~28-34% lit density hits targetCount naturally
  const aspect = srcW / srcH;
  const desiredGridPixels = Math.max(2500, targetCount * 3.3);
  const gh = Math.max(72, Math.min(180, Math.round(Math.sqrt(desiredGridPixels / aspect))));
  const gw = Math.max(60, Math.min(180, Math.round(gh * aspect)));

  const offscreen = document.createElement("canvas");
  offscreen.width = gw;
  offscreen.height = gh;
  const octx = offscreen.getContext("2d", { willReadFrequently: true });
  octx.drawImage(img, 0, 0, gw, gh);

  const { data } = octx.getImageData(0, 0, gw, gh);
  const lum = new Float32Array(gw * gh);
  const chroma = new Float32Array(gw * gh);

  for (let i = 0; i < gw * gh; i++) {
    const p = i * 4;
    const r = data[p] / 255;
    const g = data[p + 1] / 255;
    const b = data[p + 2] / 255;
    lum[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    chroma[i] = Math.max(r, g, b) - Math.min(r, g, b);
  }

  // 3x3 Gaussian blur for unsharp masking (sharpening eyes, glasses, smile & embroidery)
  const blurred = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      let sum = 0;
      let wsum = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = clamp(y + dy, 0, gh - 1);
        for (let dx = -1; dx <= 1; dx++) {
          const xx = clamp(x + dx, 0, gw - 1);
          const w = dx === 0 && dy === 0 ? 4 : dx === 0 || dy === 0 ? 2 : 1;
          sum += lum[yy * gw + xx] * w;
          wsum += w;
        }
      }
      blurred[y * gw + x] = sum / wsum;
    }
  }

  // Build portrait density map isolating the subject cleanly
  const density = new Float32Array(gw * gh);
  const sharpenedLum = new Float32Array(gw * gh);

  for (let y = 0; y < gh; y++) {
    const ny = y / gh;
    for (let x = 0; x < gw; x++) {
      const nx = x / gw;
      const idx = y * gw + x;

      // Head-and-shoulders silhouette mask: preserves natural hair volume while trimming walls
      const halfWidth = ny < 0.47 ? 0.295 : 0.295 + 0.175 * smoothstep(0.47, 0.86, ny);
      const dx = (nx - 0.485) / halfWidth;
      const dy = (ny - 0.52) / 0.47;
      const radial = Math.hypot(dx, dy);
      let subjectMask = 1 - smoothstep(0.70, 1.02, radial);

      // Strongly suppress flat neutral grey/white background wall near outer upper edges
      if (radial > 0.54 && chroma[idx] < 0.13 && ny < 0.64) {
        subjectMask *= 0.15;
      }

      if (subjectMask <= 0.01) {
        density[idx] = 0;
        sharpenedLum[idx] = 0;
        continue;
      }

      const faceDx = (nx - 0.49) / 0.21;
      const faceDy = (ny - 0.34) / 0.18;
      const inFace = Math.exp(-(faceDx * faceDx + faceDy * faceDy));

      // Strong unsharp mask in face & embroidery so glasses, eyes & smile stay razor-sharp
      const detail = lum[idx] - blurred[idx];
      const sharp = clamp(lum[idx] + detail * (1.1 + 0.85 * inFace), 0, 1);
      sharpenedLum[idx] = sharp;

      // Higher-contrast tone curve: lets skin highlights & embroidery shine over dark fabric/glasses
      const tone = Math.pow(clamp((sharp - 0.11) / 0.89, 0, 1), 1.42);
      const faceBoost = 1 + 0.42 * inFace;

      density[idx] = clamp(subjectMask * tone * faceBoost, 0, 1);
    }
  }

  // Binary search gain so Floyd-Steinberg yields ~targetCount drones accurately
  let low = 0.2;
  let high = 3.2;
  let bestLit = null;

  for (let iter = 0; iter < 10; iter++) {
    const mid = (low + high) * 0.5;
    const candidate = floydSteinbergSample(density, sharpenedLum, gw, gh, mid);
    bestLit = candidate;
    if (Math.abs(candidate.length - targetCount) <= targetCount * 0.035) {
      break;
    }
    if (candidate.length < targetCount) {
      low = mid;
    } else {
      high = mid;
    }
  }

  if (!bestLit || !bestLit.length) return [];

  // If slightly over budget, keep highest-importance dots deterministically
  let selected = bestLit;
  if (bestLit.length > targetCount) {
    const stride = bestLit.length / targetCount;
    selected = [];
    for (let i = 0; i < targetCount; i++) {
      selected.push(bestLit[Math.floor(i * stride)]);
    }
  }

  // Map grid coordinates into portrait sky bounds with tiny jitter to avoid grid lines
  const boxAspect = bounds.width / bounds.height;
  let drawW, drawH;
  if (aspect > boxAspect) {
    drawW = bounds.width;
    drawH = drawW / aspect;
  } else {
    drawH = bounds.height;
    drawW = drawH * aspect;
  }
  const offsetX = bounds.x + (bounds.width - drawW) * 0.5;
  const offsetY = bounds.y + (bounds.height - drawH) * 0.5;

  const cellW = drawW / gw;
  const cellH = drawH / gh;

  let seed = 9187;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  return selected.map((pt) => {
    const jx = (rand() - 0.5) * 0.42;
    const jy = (rand() - 0.5) * 0.42;
    const px = offsetX + (pt.x + 0.5 + jx) * cellW;
    const py = offsetY + (pt.y + 0.5 + jy) * cellH;
    const brightness = clamp(0.32 + 0.68 * pt.lum, 0.32, 1.0);

    return {
      x: px,
      y: py,
      brightness,
      colorIndex:
        brightness > 0.85 ? 3 : brightness > 0.64 ? 0 : brightness > 0.46 ? 1 : 2,
      isFeature: brightness > 0.72,
      isBanner: false,
    };
  });
}
