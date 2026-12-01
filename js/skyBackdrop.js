/**
 * Section 1: Night Sky & Atmospheric Purple Horizon Glow.
 * Renders pitch-black deep sky, subtle distant stars, and the soft
 * violet-purple horizon gradient behind the city skyline.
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
    const count = Math.max(45, Math.floor((width * height) / 22000));
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.76,
      r: 0.4 + Math.random() * 0.9,
      alpha: 0.14 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
    }));
  }

  draw(ctx, nowSec, skylineTopY) {
    const { width, height } = this;

    // Pure black deep sky
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);

    // Subtle distant starlight
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const twinkle = 0.65 + 0.35 * Math.sin(nowSec * s.speed + s.phase);
      ctx.fillStyle = `rgba(225, 220, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft purple horizon atmospheric gradient rising behind the skyline
    const glowTop = Math.max(0, skylineTopY - height * 0.24);
    const horizonGrad = ctx.createLinearGradient(0, glowTop, 0, height);
    horizonGrad.addColorStop(0, "rgba(0, 0, 0, 0)");
    horizonGrad.addColorStop(0.42, "rgba(64, 24, 128, 0.16)");
    horizonGrad.addColorStop(0.76, "rgba(116, 48, 198, 0.34)");
    horizonGrad.addColorStop(1, "rgba(148, 72, 228, 0.44)");

    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, glowTop, width, height - glowTop);
  }
}
