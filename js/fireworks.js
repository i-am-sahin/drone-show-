import { FIREWORK_PALETTES } from "./config.js";

/**
 * Section 5: Multi-colored Fireworks System (Rockets, Sparks & Flashes).
 * Launches rockets along the left and right flanks of the portrait,
 * exploding into expanding radial rings and trailing sparks.
 */
export class FireworksShow {
  constructor(audioEngine) {
    this.audio = audioEngine;
    this.width = 0;
    this.height = 0;
    this.rockets = [];
    this.sparks = [];
    this.flashes = [];
    this.autoTimer = 0;
    this.nextInterval = 0.75;
    this.sideIndex = 0;
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
  }

  reset() {
    this.rockets = [];
    this.sparks = [];
    this.flashes = [];
    this.autoTimer = 0;
    this.nextInterval = 0.6;
  }

  launchFlankPair() {
    if (!this.width || !this.height) return;
    this.#spawnFlankRocket(0);
    this.#spawnFlankRocket(1);
  }

  launchAt(targetX, targetY) {
    const startX = targetX + (Math.random() - 0.5) * 60;
    const startY = this.height * 0.92;
    this.#spawnRocket(
      startX,
      startY,
      targetX,
      Math.min(targetY, this.height * 0.65)
    );
  }

  #spawnFlankRocket(side) {
    const { width, height } = this;
    const isLeft = side === 0;
    const bandMin = isLeft ? 0.05 : 0.81;
    const bandMax = isLeft ? 0.19 : 0.95;
    const targetX = width * (bandMin + Math.random() * (bandMax - bandMin));
    const targetY = height * (0.12 + Math.random() * 0.32);
    const startX = targetX + (Math.random() - 0.5) * 32;
    const startY = height * 0.92;
    this.#spawnRocket(startX, startY, targetX, targetY);
  }

  #spawnRocket(startX, startY, targetX, targetY) {
    const palette =
      FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const travelSec = 0.65 + Math.random() * 0.28;
    const dx = targetX - startX;
    const dy = targetY - startY;

    this.rockets.push({
      x: startX,
      y: startY,
      vx: dx / travelSec,
      vy: dy / travelSec,
      age: 0,
      duration: travelSec,
      palette,
      trail: [],
    });

    this.audio?.playLaunch();
  }

  #explode(rocket) {
    const { x, y, palette } = rocket;
    const count = 46 + Math.floor(Math.random() * 26);
    const baseSpeed = 95 + Math.random() * 115;

    // Ambient sky flash
    this.flashes.push({
      x,
      y,
      radius: 130 + Math.random() * 75,
      color: palette[0],
      alpha: 0.28,
      life: 0,
      maxLife: 0.42,
    });

    // Outer radial ring + inner trailing sparks
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const ringBias = i % 3 === 0 ? 0.55 + Math.random() * 0.35 : 0.92 + Math.random() * 0.18;
      const speed = baseSpeed * ringBias;
      const color = palette[i % palette.length];

      this.sparks.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 1.4 + Math.random() * 1.4,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.7,
        drag: 0.982,
        gravity: 78,
      });
    }

    this.audio?.playBurst();
  }

  update(dt, allowAutoLaunch) {
    if (allowAutoLaunch) {
      this.autoTimer += dt;
      if (this.autoTimer >= this.nextInterval) {
        this.autoTimer = 0;
        this.nextInterval = 0.75 + Math.random() * 1.15;
        this.#spawnFlankRocket(this.sideIndex % 2);
        this.sideIndex++;
      }
    }

    // Update ascending rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.age += dt;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 8) r.trail.shift();

      r.x += r.vx * dt;
      r.y += r.vy * dt;

      if (r.age >= r.duration) {
        this.#explode(r);
        this.rockets.splice(i, 1);
      }
    }

    // Update radial sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }

      s.px = s.x;
      s.py = s.y;
      const dragStep = Math.pow(s.drag, dt * 60);
      s.vx *= dragStep;
      s.vy = s.vy * dragStep + s.gravity * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }

    // Update ambient sky flashes
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      const f = this.flashes[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.flashes.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Flashes
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i];
      const t = 1 - f.life / f.maxLife;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
      grad.addColorStop(0, f.color);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.globalAlpha = f.alpha * t * t;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rocket trails
    for (let i = 0; i < this.rockets.length; i++) {
      const r = this.rockets[i];
      ctx.strokeStyle = r.palette[0];
      ctx.lineWidth = 2;
      for (let t = 1; t < r.trail.length; t++) {
        ctx.globalAlpha = (t / r.trail.length) * 0.7;
        ctx.beginPath();
        ctx.moveTo(r.trail[t - 1].x, r.trail[t - 1].y);
        ctx.lineTo(r.trail[t].x, r.trail[t].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Burst sparks
    for (let i = 0; i < this.sparks.length; i++) {
      const s = this.sparks[i];
      const remain = 1 - s.life / s.maxLife;
      ctx.globalAlpha = Math.max(0, remain * remain);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(s.px, s.py);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }

    ctx.restore();
  }
}
