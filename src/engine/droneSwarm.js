import { THEME_PALETTES } from "../config/showConfig.js";

/**
 * Sections 3 & 4: Drone Swarm Physics & Light Formation Renderer.
 * Renders portrait drones with crisp source-over luminance modulation so dark
 * facial contours (glasses, eyes, brows, hair) never wash out additively,
 * while keeping bright highlights glowing softly against the night sky.
 */
export class DroneSwarm {
  constructor(initialTheme = "gold") {
    this.width = 0;
    this.height = 0;
    this.drones = [];
    this.elapsed = 0;
    this.formationDuration = 3.0;
    this.theme = initialTheme;
    this.themeSprites = {
      gold: THEME_PALETTES.gold.map((rgb) => this.#createLedSprite(rgb)),
      aurora: THEME_PALETTES.aurora.map((rgb) => this.#createLedSprite(rgb)),
    };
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
    grad.addColorStop(0.32, `rgba(${r}, ${g}, ${b}, 0.95)`);
    grad.addColorStop(0.62, `rgba(${r}, ${g}, ${b}, 0.28)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
    return c;
  }

  setTheme(theme) {
    this.theme = theme;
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
        ? 0.45 + ((i % 45) / 45) * 0.7
        : ((i % 60) / 60) * 0.85;
      const flightDuration = 1.6 + ((i * 19) % 25) * 0.026;

      return {
        sx: launchX,
        sy: launchY,
        tx: target.x,
        ty: target.y,
        x: launchX,
        y: launchY,
        arcX: (i % 2 === 0 ? 1 : -1) * (12 + (i % 30)),
        delay,
        flightDuration,
        brightness: target.brightness ?? 0.75,
        colorIndex: target.colorIndex ?? 0,
        rgb: target.rgb ?? [255, 224, 178],
        dotStep: target.dotStep ?? 6,
        isBanner: Boolean(target.isBanner),
        isFeature: Boolean(target.isFeature),
        phase: (i * 0.6180339) % (Math.PI * 2),
        hoverAmp: target.isBanner ? 0.5 : 0.32,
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
    return this.drones.length > 0 && this.elapsed >= this.formationDuration * 0.85;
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
      1.2,
      Math.max(0.78, Math.min(this.width, this.height) / 760)
    );
    const useNatural = this.theme === "natural";
    const sprites = this.themeSprites[this.theme] || this.themeSprites.gold;

    ctx.save();
    // Keep source-over for portrait so shadows & glasses contours stay razor-sharp
    ctx.globalCompositeOperation = "source-over";

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      const activeT = (this.elapsed - d.delay) / d.flightDuration;
      if (activeT < -0.05) continue;

      const fadeIn = activeT < 0.15 ? Math.max(0, (activeT + 0.05) / 0.2) : 1;
      const shimmer = 0.92 + 0.08 * Math.sin(nowSec * 2.8 + d.phase * 2.4);
      const alpha = Math.min(1, d.brightness * shimmer * fadeIn);

      if (d.isBanner) {
        const radius = 3.6 * scaleFactor;
        ctx.globalAlpha = alpha;
        ctx.drawImage(
          sprites[d.colorIndex],
          d.x - radius,
          d.y - radius,
          radius * 2,
          radius * 2
        );
        continue;
      }

      // Halftone-scaled LED size: bright areas are full glowing drones, dark contours shrink cleanly
      const maxSpriteR = Math.max(1.8, d.dotStep * 0.58);
      const radius = maxSpriteR * (0.34 + 0.68 * d.brightness);

      if (useNatural) {
        const [r, g, b] = d.rgb;
        ctx.globalAlpha = Math.min(1, (0.25 + 0.75 * d.brightness) * fadeIn);
        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, Math.max(0.7, radius * 0.56), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = Math.min(1, (0.12 + 0.88 * d.brightness) * shimmer * fadeIn);
        ctx.drawImage(
          sprites[d.colorIndex],
          d.x - radius,
          d.y - radius,
          radius * 2,
          radius * 2
        );
      }
    }

    ctx.restore();
  }
}
