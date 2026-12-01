/**
 * Section 1: Deep Night Sky, Distant Starfield & Purple Atmospheric Horizon.
 */
export class SkyBackdrop {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.stars = [];
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    const count = Math.max(55, Math.floor((width * height) / 18000));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.78,
      r: 0.4 + Math.random() * 0.95,
      alpha: 0.14 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2,
      speed: 0.55 + Math.random() * 1.35,
    }));
  }

  draw(ctx, nowSec, skylineTopY) {
    const { width, height } = this;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.65 + 0.35 * Math.sin(nowSec * s.speed + s.phase);
      ctx.fillStyle = `rgba(225, 220, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft violet-purple horizon gradient behind the city skyline
    const glowTop = Math.max(0, skylineTopY - height * 0.25);
    const horizonGrad = ctx.createLinearGradient(0, glowTop, 0, height);
    horizonGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    horizonGrad.addColorStop(0.42, "rgba(66, 26, 136, 0.18)");
    horizonGrad.addColorStop(0.76, "rgba(122, 52, 206, 0.36)");
    horizonGrad.addColorStop(1, "rgba(154, 78, 232, 0.46)");

    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, glowTop, width, height - glowTop);
  }
}
