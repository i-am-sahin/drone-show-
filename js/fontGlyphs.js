/**
 * Geometric 4x6 polyline font glyphs for the lower-sky drone name banner.
 * Each character is defined by an array of polylines in [0..4] x [0..6] space.
 */
const GLYPHS = {
  A: [[[0, 6], [2, 0], [4, 6]], [[0.8, 3.8], [3.2, 3.8]]],
  B: [[[0, 6], [0, 0], [3, 0], [3.8, 0.9], [3.8, 2.1], [3, 3], [0, 3]], [[3, 3], [4, 3.9], [4, 5.1], [3, 6], [0, 6]]],
  C: [[[4, 0.9], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5.1]]],
  D: [[[0, 0], [0, 6], [2.7, 6], [4, 4.7], [4, 1.3], [2.7, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3.1, 3]]],
  F: [[[4, 0], [0, 0], [0, 6]], [[0, 3], [3.1, 3]]],
  G: [[[4, 0.9], [3, 0], [1, 0], [0, 1], [0, 5], [1, 6], [3.3, 6], [4, 5], [4, 3.2], [2.2, 3.2]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  I: [[[0.8, 0], [3.2, 0]], [[2, 0], [2, 6]], [[0.8, 6], [3.2, 6]]],
  J: [[[1, 0], [4, 0]], [[3, 0], [3, 4.8], [2, 6], [0.8, 6], [0, 5]]],
  K: [[[0, 0], [0, 6]], [[4, 0], [0.3, 3.2], [4, 6]]],
  L: [[[0, 0], [0, 6], [4, 6]]],
  M: [[[0, 6], [0, 0], [2, 3.4], [4, 0], [4, 6]]],
  N: [[[0, 6], [0, 0], [4, 6], [4, 0]]],
  O: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]]],
  P: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2.3], [3, 3.3], [0, 3.3]]],
  Q: [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[2.4, 4.3], [4.2, 6.2]]],
  R: [[[0, 6], [0, 0], [3, 0], [4, 1], [4, 2.2], [3, 3.2], [0, 3.2]], [[2.2, 3.2], [4, 6]]],
  S: [[[3.8, 0.9], [3, 0], [1, 0], [0, 0.9], [0, 2.1], [1, 2.9], [3, 3.1], [4, 4], [4, 5.1], [3, 6], [1, 6], [0.2, 5.1]]],
  T: [[[0, 0], [4, 0]], [[2, 0], [2, 6]]],
  U: [[[0, 0], [0, 4.9], [1.1, 6], [2.9, 6], [4, 4.9], [4, 0]]],
  V: [[[0, 0], [2, 6], [4, 0]]],
  W: [[[0, 0], [1, 6], [2, 2.6], [3, 6], [4, 0]]],
  X: [[[0, 0], [4, 6]], [[4, 0], [0, 6]]],
  Y: [[[0, 0], [2, 3], [4, 0]], [[2, 3], [2, 6]]],
  Z: [[[0, 0], [4, 0], [0, 6], [4, 6]]],
  "0": [[[1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0]], [[0.5, 5.2], [3.5, 0.8]]],
  "1": [[[1, 1.2], [2.2, 0], [2.2, 6]], [[0.8, 6], [3.6, 6]]],
  "2": [[[0.2, 1.2], [1.2, 0], [3, 0], [4, 1], [4, 2.3], [0, 6], [4, 6]]],
  "3": [[[0.3, 0.8], [1.2, 0], [3, 0], [4, 1], [4, 2.2], [2.8, 3], [1.6, 3]], [[2.8, 3], [4, 3.9], [4, 5], [3, 6], [1.2, 6], [0.3, 5.2]]],
  "4": [[[3.2, 6], [3.2, 0], [0, 4], [4, 4]]],
  "5": [[[3.8, 0], [0.4, 0], [0.2, 2.8], [3, 2.8], [4, 3.8], [4, 5], [3, 6], [1, 6], [0.2, 5.2]]],
  "6": [[[3.6, 0.7], [2.8, 0], [1.2, 0], [0, 1.2], [0, 5], [1, 6], [3, 6], [4, 5], [4, 3.8], [3, 2.9], [0, 2.9]]],
  "7": [[[0, 0], [4, 0], [1.6, 6]]],
  "8": [[[1, 0], [3, 0], [3.9, 0.9], [3.9, 2.1], [3, 3], [1, 3], [0.1, 2.1], [0.1, 0.9], [1, 0]], [[1, 3], [0, 4], [0, 5.1], [1, 6], [3, 6], [4, 5.1], [4, 4], [3, 3]]],
  "9": [[[4, 3.1], [1, 3.1], [0, 2.1], [0, 1], [1, 0], [3, 0], [4, 1], [4, 4.9], [3, 6], [1.1, 6], [0.4, 5.3]]],
  "-": [[[0.6, 3], [3.4, 3]]],
  ".": [[[1.8, 5.6], [2.2, 5.6], [2.2, 6], [1.8, 6]]],
  "'": [[[2, 0], [1.6, 1.8]]],
  "&": [[[3.8, 6], [0.6, 2.5], [0.6, 1], [1.6, 0], [2.8, 0], [3.4, 0.9], [3.2, 2], [0.3, 4], [0.3, 5.1], [1.3, 6], [2.6, 6], [4, 4]]],
  "!": [[[2, 0], [2, 4]], [[2, 5.5], [2, 6]]],
  " ": [],
};

/**
 * Generates evenly spaced drone target coordinates for the lower-sky text banner.
 */
export function sampleBannerPoints(text, area, maxDrones = 320) {
  const clean = (text || "").trim().toUpperCase();
  if (!clean) return [];

  const chars = [...clean];
  const glyphW = 4;
  const glyphH = 6;
  const advance = 5.4;
  const totalUnitsW = Math.max(glyphW, (chars.length - 1) * advance + glyphW);

  const scale = Math.min(area.width / totalUnitsW, area.height / glyphH);
  const drawW = totalUnitsW * scale;
  const drawH = glyphH * scale;
  const originX = area.x + (area.width - drawW) * 0.5;
  const originY = area.y + (area.height - drawH) * 0.5;

  // Measure total polyline length so dot spacing is uniform across all letters
  const segments = [];
  let totalLen = 0;

  chars.forEach((ch, idx) => {
    const strokes = GLYPHS[ch] || [];
    const offsetX = idx * advance;
    for (const stroke of strokes) {
      for (let i = 1; i < stroke.length; i++) {
        const x1 = originX + (offsetX + stroke[i - 1][0]) * scale;
        const y1 = originY + stroke[i - 1][1] * scale;
        const x2 = originX + (offsetX + stroke[i][0]) * scale;
        const y2 = originY + stroke[i][1] * scale;
        const len = Math.hypot(x2 - x1, y2 - y1);
        if (len > 0.1) {
          segments.push({ x1, y1, x2, y2, len });
          totalLen += len;
        }
      }
    }
  });

  if (!segments.length || totalLen <= 0) return [];

  const desiredStep = Math.max(4.5, totalLen / Math.max(40, maxDrones));
  const points = [];

  for (const seg of segments) {
    const steps = Math.max(1, Math.round(seg.len / desiredStep));
    for (let s = 0; s <= steps; s++) {
      const t = steps === 0 ? 0 : s / steps;
      points.push({
        x: seg.x1 + (seg.x2 - seg.x1) * t,
        y: seg.y1 + (seg.y2 - seg.y1) * t,
        brightness: 0.88 + (s % 2) * 0.12,
        colorIndex: s % 2 === 0 ? 0 : 3,
        isBanner: true,
      });
    }
  }

  // Subsample evenly if text is very long
  if (points.length > maxDrones) {
    const stride = points.length / maxDrones;
    const trimmed = [];
    for (let i = 0; i < maxDrones; i++) {
      trimmed.push(points[Math.floor(i * stride)]);
    }
    return trimmed;
  }

  return points;
}
