import { DRONE_PALETTE } from "./config.js";

/**
 * Sections 3 & 4: Drone Swarm Physics & Light Formation Renderer.
 * Pre-renders soft radial LED sprites per color for crisp, fast 60fps
 * rendering of 3,000+ drones launching into the portrait & name banner.
 */
export class DroneFormation {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.drones = [];
    this.elapsed = 0;
    this.formationDuration = 3.2;
    this.sprites = DRONE_PALETTE.map((rgb) => this.#createLedSprite(rgb));
  }

  #createLedSprite([r, g, b]) {
    const size = 24;
    const half = size / 2;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const gctx = c.getContext("2d");

    const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(255, 255, 255, 1)`);
    grad.addColorStop(0.22, `rgba(${r}, ${g}, ${b}, 0.92)`);
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.28)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  setTargets(portraitPoints, bannerPoints) {
    const allTargets = [...portraitPoints, ...bannerPoints];
    const startBaseY = this.height * 0.94;

    this.drones = allTargets.map((target, i) => {
      const launchX =
        this.width * 0.1 + ((i * 73) % 100) * 0.008 * this.width;
      const launchY = startBaseY + (i % 17) * 3;
      const delay = target.isBanner
        ? 0.5 + ((i % 45) / 45) * 0.8
        : ((i % 60) / 60) * 0.9;
      const flightDuration = 1.75 + ((i * 19) % 25) * 0.03;

      return {
        sx: launchX,
        sy: launchY,
        tx: target.x,
        ty: target.y,
        x: launchX,
        y: launchY,
        arcX: (i % 2 === 0 ? 1 : -1) * (16 + (i % 38)),
        delay,
        flightDuration,
        brightness: target.brightness ?? 0.75,
        colorIndex: target.colorIndex ?? 0,
        isBanner: Boolean(target.isBanner),
        isFeature: Boolean(target.isFeature),
        phase: (i * 0.6180339) % (Math.PI * 2),
        hoverAmp: target.isBanner ? 0.65 : 0.85,
      };
    });

    this.elapsed = 0;
  }

  replay() {
    this.elapsed = 0;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      d.x = d.sx;
      d.y = d.sy;
    }
  }

  isFormed() {
    return this.drones.length > 0 && this.elapsed >= this.formationDuration * 0.86;
  }

  update(dt, nowSec) {
    this.elapsed += dt;

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      const localT = (this.elapsed - d.delay) / d.flightDuration;

      if (localT <= 0) {
        d.x = d.sx;
        d.y = d.sy;
      } else if (localT < 1) {
        const e =
          localT < 0.5
            ? 16 * localT * localT * localT * localT * localT
            : 1 - Math.pow(-2 * localT + 2, 5) / 2;
        const arc = Math.sin(localT * Math.PI) * d.arcX;
        d.x = d.sx + (d.tx - d.sx) * e + arc;
        d.y = d.sy + (d.ty - d.sy) * e;
      } else {
        // Gentle synchronized micro-hover so facial geometry stays crisp
        const driftX = Math.sin(nowSec * 1.1 + d.phase) * d.hoverAmp;
        const driftY = Math.cos(nowSec * 0.9 + d.phase * 1.3) * d.hoverAmp;
        d.x = d.tx + driftX;
        d.y = d.ty + driftY;
      }
    }
  }

  draw(ctx, nowSec) {
    if (!this.drones.length) return;

    const scaleFactor = Math.min(
      1.15,
      Math.max(0.75, Math.min(this.width, this.height) / 760)
    );

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      const activeT = (this.elapsed - d.delay) / d.flightDuration;
      if (activeT < -0.05) continue;

      const fadeIn = activeT < 0.15 ? Math.max(0, (activeT + 0.05) / 0.2) : 1;
      const shimmer = 0.88 + 0.12 * Math.sin(nowSec * 3.0 + d.phase * 2.4);
      const alpha = Math.min(1, d.brightness * shimmer * fadeIn);

      const radius = d.isBanner
        ? 3.6 * scaleFactor
        : (1.75 + d.brightness * 1.35) * scaleFactor;

      ctx.globalAlpha = alpha;
      ctx.drawImage(
        this.sprites[d.colorIndex],
        d.x - radius,
        d.y - radius,
        radius * 2,
        radius * 2
      );
    }

    ctx.restore();
  }
}
