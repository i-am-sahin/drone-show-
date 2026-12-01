/**
 * Continuous-Tone Hexagonal LED Matrix Portrait Sampler.
 * Places drones on a staggered hexagonal lattice inside the isolated portrait
 * silhouette, modulating each drone's brightness, size, and color directly
 * from area-averaged + unsharp-masked photo luminance so facial features
 * (eyes, glasses, eyebrows, bindi, nose, smile) remain unmistakably clear.
 */

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function samplePortraitPoints(img, bounds, targetCount) {
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH || targetCount <= 0) return [];

  // High-res analysis buffer for smooth area-averaged sampling & crisp edges
  const aspect = srcW / srcH;
  const gh = 280;
  const gw = Math.max(120, Math.round(gh * aspect));

  const offscreen = document.createElement("canvas");
  offscreen.width = gw;
  offscreen.height = gh;
  const octx = offscreen.getContext("2d", { willReadFrequently: true });
  octx.drawImage(img, 0, 0, gw, gh);

  const { data } = octx.getImageData(0, 0, gw, gh);
  const total = gw * gh;
  const lum = new Float32Array(total);
  const chroma = new Float32Array(total);
  const rgbList = new Uint8Array(total * 3);

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    rgbList[i * 3] = r;
    rgbList[i * 3 + 1] = g;
    rgbList[i * 3 + 2] = b;

    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    lum[i] = 0.299 * rn + 0.587 * gn + 0.114 * bn;
    chroma[i] = Math.max(rn, gn, bn) - Math.min(rn, gn, bn);
  }

  // 5x5 Gaussian-like blur for clean unsharp masking on eyes, glasses & smile
  const blurred = new Float32Array(total);
  for (let y = 0; y < gh; y++) {
    for (let x = 0; x < gw; x++) {
      let sum = 0;
      let count = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const yy = clamp(y + dy, 0, gh - 1);
        for (let dx = -2; dx <= 2; dx++) {
          const xx = clamp(x + dx, 0, gw - 1);
          sum += lum[yy * gw + xx];
          count++;
        }
      }
      blurred[y * gw + x] = sum / count;
    }
  }

  // Fit portrait cleanly inside sky bounds preserving aspect ratio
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

  // Compute subject mask helper (smooth in X & Y, never clips dark hair as grey wall)
  const getSubjectMask = (nx, ny, idx) => {
    const halfWidth = ny < 0.47 ? 0.305 : 0.305 + 0.18 * smoothstep(0.47, 0.86, ny);
    const dx = (nx - 0.485) / halfWidth;
    const dy = (ny - 0.52) / 0.475;
    const radial = Math.hypot(dx, dy);
    let m = 1 - smoothstep(0.72, 1.02, radial);

    // Suppress bright neutral grey/white background wall on outer sides (never dark hair)
    if (lum[idx] > 0.38 && chroma[idx] < 0.14 && Math.abs(nx - 0.49) > 0.21) {
      const sideFade = smoothstep(0.21, 0.32, Math.abs(nx - 0.49));
      const heightFade = 1 - smoothstep(0.48, 0.68, ny);
      m *= 1 - 0.9 * sideFade * heightFade;
    }

    // Smoothly feather top-left corner signage without a hard horizontal edge
    const leftEdge = 1 - smoothstep(0.12, 0.25, nx);
    const topHalf = 1 - smoothstep(0.36, 0.58, ny);
    m *= 1 - 0.92 * leftEdge * topHalf;

    return m;
  };

  // Estimate foreground tonal bounds for clean contrast stretch
  const fgSamples = [];
  for (let y = 0; y < gh; y += 2) {
    const ny = y / gh;
    for (let x = 0; x < gw; x += 2) {
      const nx = x / gw;
      const idx = y * gw + x;
      if (getSubjectMask(nx, ny, idx) > 0.45) {
        fgSamples.push(lum[idx]);
      }
    }
  }
  fgSamples.sort((a, b) => a - b);
  const pLow = fgSamples[Math.floor(fgSamples.length * 0.04)] ?? 0.05;
  const pHigh = fgSamples[Math.floor(fgSamples.length * 0.97)] ?? 0.9;
  const span = Math.max(0.25, pHigh - pLow);

  // Calibrate hexagonal lattice spacing so active subject points ~= targetCount
  const estCoverage = 0.56;
  const step = Math.max(
    3.0,
    Math.sqrt((drawW * drawH * estCoverage) / (targetCount * 0.8660254))
  );
  const rowStep = step * 0.8660254;
  const rows = Math.floor(drawH / rowStep);
  const cols = Math.floor(drawW / step);

  const points = [];
  for (let r = 0; r < rows; r++) {
    const py = offsetY + (r + 0.5) * rowStep;
    const ny = clamp((py - offsetY) / drawH, 0, 1);
    const rowOffset = r % 2 === 1 ? step * 0.5 : 0;

    for (let c = 0; c < cols; c++) {
      const px = offsetX + (c + 0.5) * step + rowOffset;
      if (px < offsetX || px > offsetX + drawW) continue;
      const nx = clamp((px - offsetX) / drawW, 0, 1);

      const gx = clamp(Math.round(nx * (gw - 1)), 0, gw - 1);
      const gy = clamp(Math.round(ny * (gh - 1)), 0, gh - 1);
      const idx = gy * gw + gx;

      const m = getSubjectMask(nx, ny, idx);
      if (m < 0.22) continue;

      const faceDx = (nx - 0.49) / 0.22;
      const faceDy = (ny - 0.34) / 0.19;
      const inFace = Math.exp(-(faceDx * faceDx + faceDy * faceDy));

      // Balanced unsharp contrast preserves eyes/glasses while keeping hair wisps continuous
      const detail = lum[idx] - blurred[idx];
      const sharp = clamp(lum[idx] + detail * (0.65 + 0.55 * inFace), 0, 1);
      const stretched = clamp((sharp - pLow) / span, 0, 1);

      // Smooth tonal curve with gentle interior floor so dark hair stays visible
      const tone = Math.pow(stretched, 0.92);
      const minGlow = m > 0.5 ? 0.11 : 0.05;
      const brightness = clamp(m * (minGlow + (1 - minGlow) * tone), 0.05, 1.0);

      // True RGB lifted cleanly for Photo Color mode
      const r0 = rgbList[idx * 3];
      const g0 = rgbList[idx * 3 + 1];
      const b0 = rgbList[idx * 3 + 2];
      const rgb = [
        Math.min(255, Math.round(r0 * 1.18 + 14)),
        Math.min(255, Math.round(g0 * 1.18 + 12)),
        Math.min(255, Math.round(b0 * 1.18 + 10)),
      ];

      points.push({
        x: px,
        y: py,
        brightness,
        colorIndex:
          brightness > 0.78 ? 3 : brightness > 0.54 ? 0 : brightness > 0.32 ? 1 : 2,
        rgb,
        dotStep: step,
        isFeature: brightness > 0.68,
        isBanner: false,
      });
    }
  }

  return points;
}
