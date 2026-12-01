import { THEME_PALETTES } from "../config/showConfig.js";

function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function easeInOutQuint(t) {
  return t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;
}

/**
 * Sections 3 & 4: Drone Swarm Physics & Light Formation Renderer.
 * Choreography:
 *   1) Liftoff: drones rise from behind the city skyline into a glowing sky ring
 *   2) Orbit ("round around"): all drones swirl together in a 3D-tilted ring
 *   3) Morph: drones spiral smoothly out of the ring into the portrait & banner
 */
export class DroneSwarm {
  constructor(initialTheme = "gold") {
    this.width = 0;
    this.height = 0;
    this.drones = [];
    this.elapsed = 0;
    this.formationDuration = 4.5;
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
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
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
    const ringCx = this.width * 0.5;
    const ringCy = this.height * 0.41;
    const baseRadius = Math.min(this.width, this.height) * 0.33;

    this.drones = allTargets.map((target, i) => {
      const launchX =
        this.width * 0.1 + ((i * 73) % 100) * 0.008 * this.width;
      const launchY = startBaseY + (i % 17) * 3;

      // Correlate ring angle with target angle so drones unroll cleanly into the portrait
      const targetAngle = Math.atan2(target.y - ringCy, target.x - ringCx);
      const bandJitter = (((i * 37) % 100) / 100 - 0.5) * 0.28;
      const ringRx = baseRadius * (1 + bandJitter);
      const ringRy = ringRx * 0.62;

      const launchDelay = ((i % 48) / 48) * 0.42;
      const launchDur = 1.05 + ((i * 13) % 15) * 0.022;

      const morphStart = target.isBanner
        ? 2.85 + ((i % 40) / 40) * 0.35
        : 2.55 + ((i % 55) / 55) * 0.48;
      const morphDur = 1.45 + ((i * 19) % 18) * 0.024;

      return {
        sx: launchX,
        sy: launchY,
        tx: target.x,
        ty: target.y,
        x: launchX,
        y: launchY,
        ringCx,
        ringCy,
        ringRx,
        ringRy,
        baseAngle: targetAngle - Math.PI * 2.25,
        orbitDir: 1,
        launchDelay,
        launchDur,
        morphStart,
        morphDur,
        formBlend: 0,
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
      d.formBlend = 0;
    }
  }

  isFormed() {
    return this.drones.length > 0 && this.elapsed >= this.formationDuration;
  }

  update(dt, nowSec) {
    this.elapsed += dt;
    const t = this.elapsed;

    // Continuous angular rotation for the orbital ring phase
    const orbitAngleOffset = t * 2.65 + 0.35 * Math.sin(Math.min(t, 3.2));

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];

      const liftProgress = clamp((t - d.launchDelay) / d.launchDur, 0, 1);
      const liftEase = easeInOutQuint(liftProgress);

      const formProgress = clamp((t - d.morphStart) / d.morphDur, 0, 1);
      const formEase = easeInOutQuint(formProgress);
      d.formBlend = formEase;

      // Live orbiting ring coordinate
      const angle = d.baseAngle + orbitAngleOffset * d.orbitDir;
      const breathe = 1 + 0.04 * Math.sin(t * 3.0 + d.phase);
      const ringX = d.ringCx + Math.cos(angle) * d.ringRx * breathe;
      const ringY = d.ringCy + Math.sin(angle) * d.ringRy * breathe;

      // Phase 1 -> 2: launch from skyline onto spinning ring
      const preFormX = d.sx + (ringX - d.sx) * liftEase;
      const preFormY = d.sy + (ringY - d.sy) * liftEase;

      // Phase 3 -> 4: spiral out of the ring into portrait/banner with micro-hover
      const driftX = Math.sin(nowSec * 1.1 + d.phase) * d.hoverAmp * formEase;
      const driftY = Math.cos(nowSec * 0.9 + d.phase * 1.3) * d.hoverAmp * formEase;
      const targetX = d.tx + driftX;
      const targetY = d.ty + driftY;

      d.x = preFormX + (targetX - preFormX) * formEase;
      d.y = preFormY + (targetY - preFormY) * formEase;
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
    ctx.globalCompositeOperation = "source-over";

    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      const liftT = (this.elapsed - d.launchDelay) / d.launchDur;
      if (liftT < -0.05) continue;

      const fadeIn = liftT < 0.16 ? Math.max(0, (liftT + 0.05) / 0.21) : 1;
      const shimmer = 0.92 + 0.08 * Math.sin(nowSec * 2.8 + d.phase * 2.4);
      const blend = d.formBlend;

      // During the spinning ring phase, drones glow evenly in warm gold; once formed, match portrait brightness
      const activeBrightness = 0.78 * (1 - blend) + d.brightness * blend;

      if (d.isBanner) {
        const radius = (2.8 * (1 - blend) + 3.6 * blend) * scaleFactor;
        ctx.globalAlpha = Math.min(1, activeBrightness * shimmer * fadeIn);
        ctx.drawImage(
          sprites[d.colorIndex],
          d.x - radius,
          d.y - radius,
          radius * 2,
          radius * 2
        );
        continue;
      }

      const maxSpriteR = Math.max(1.8, d.dotStep * 0.58);
      const portraitR = maxSpriteR * (0.34 + 0.68 * d.brightness);
      const ringR = 2.45 * scaleFactor;
      const radius = ringR * (1 - blend) + portraitR * blend;

      if (useNatural) {
        if (blend < 0.98) {
          ctx.globalAlpha = Math.min(1, 0.82 * shimmer * fadeIn * (1 - blend));
          ctx.drawImage(
            sprites[0],
            d.x - radius,
            d.y - radius,
            radius * 2,
            radius * 2
          );
        }
        if (blend > 0.02) {
          const [r, g, b] = d.rgb;
          ctx.globalAlpha = Math.min(
            1,
            (0.25 + 0.75 * d.brightness) * fadeIn * blend
          );
          ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, Math.max(0.7, radius * 0.56), 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.globalAlpha = Math.min(
          1,
          (0.12 + 0.88 * activeBrightness) * shimmer * fadeIn
        );
        ctx.drawImage(
          sprites[blend < 0.35 ? 0 : d.colorIndex],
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
