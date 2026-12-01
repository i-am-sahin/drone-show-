/**
 * Section 2: Procedural City Skyline Silhouette & Window Pinpoints.
 * Draws layered black skyscrapers along the bottom horizon with
 * varied architectural tops and subtle twinkling window lights.
 */
export class CitySkyline {
  constructor(heightRatio = 0.145) {
    this.heightRatio = heightRatio;
    this.width = 0;
    this.height = 0;
    this.buildings = [];
    this.topY = 0;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this.buildings = [];

    const maxH = Math.max(68, height * this.heightRatio);
    this.topY = height - maxH;

    let x = -12;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    while (x < width + 24) {
      const w = 22 + Math.floor(rand() * 44);
      // Slightly lower center valley so the drone name banner breathes cleanly
      const centerDist = Math.abs(x + w * 0.5 - width * 0.5) / (width * 0.5);
      const heightFactor = 0.42 + 0.58 * (0.45 + 0.55 * centerDist) * rand();
      const h = Math.max(28, Math.floor(maxH * heightFactor));
      const y = height - h;

      const hasSpire = rand() > 0.78 && h > maxH * 0.62;
      const hasSetback = rand() > 0.68 && w > 34;

      const windows = [];
      const cols = Math.max(1, Math.floor((w - 8) / 7));
      const rows = Math.max(1, Math.floor((h - 10) / 9));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (rand() > 0.72) {
            windows.push({
              x: x + 5 + c * 7,
              y: y + 7 + r * 9,
              warm: rand() > 0.25,
              alpha: 0.22 + rand() * 0.48,
              phase: rand() * Math.PI * 2,
            });
          }
        }
      }

      this.buildings.push({ x, y, w, h, hasSpire, hasSetback, windows });
      x += w - Math.floor(rand() * 4);
    }
  }

  draw(ctx, nowSec) {
    const { height, buildings } = this;

    // Building silhouettes
    ctx.fillStyle = "#040308";
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i];
      ctx.fillRect(b.x, b.y, b.w, b.h + 2);

      if (b.hasSetback) {
        const sw = Math.floor(b.w * 0.56);
        const sx = b.x + Math.floor((b.w - sw) * 0.5);
        ctx.fillRect(sx, b.y - 10, sw, 12);
      }

      if (b.hasSpire) {
        const mx = Math.floor(b.x + b.w * 0.5);
        ctx.fillRect(mx - 1, b.y - 18, 2, 18);
      }
    }

    // Scattered tiny window pinpoints
    for (let i = 0; i < buildings.length; i++) {
      const wins = buildings[i].windows;
      for (let j = 0; j < wins.length; j++) {
        const win = wins[j];
        const flicker = 0.78 + 0.22 * Math.sin(nowSec * 1.1 + win.phase);
        const a = (win.alpha * flicker).toFixed(3);
        ctx.fillStyle = win.warm
          ? `rgba(255, 214, 150, ${a})`
          : `rgba(190, 215, 255, ${a})`;
        ctx.fillRect(win.x, win.y, 2, 3);
      }
    }

    // Ground seam anchor
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, height - 3, this.width, 4);
  }
}
