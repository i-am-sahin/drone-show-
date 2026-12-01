import { DEFAULT_PHOTO_PATH, SHOW_CONFIG } from "./config.js";
import { AudioEngine } from "./audioEngine.js";
import { SkyBackdrop } from "./skyBackdrop.js";
import { CitySkyline } from "./skyline.js";
import { sampleBannerPoints } from "./fontGlyphs.js";
import { samplePortraitPoints } from "./portraitSampler.js";
import { DroneFormation } from "./droneFormation.js";
import { FireworksShow } from "./fireworks.js";
import { ControlsUI } from "./controlsUI.js";

/**
 * Main Show Orchestrator.
 * Connects all independent visual & audio sections onto the 100vw x 100vh canvas.
 */
class DroneShowApp {
  constructor() {
    this.canvas = document.getElementById("sky");
    this.ctx = this.canvas.getContext("2d");

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.audio = new AudioEngine();
    this.backdrop = new SkyBackdrop();
    this.skyline = new CitySkyline(SHOW_CONFIG.skylineHeightRatio);
    this.drones = new DroneFormation();
    this.fireworks = new FireworksShow(this.audio);

    this.activeImage = null;
    this.finaleTriggered = false;
    this.lastFrameTime = performance.now();

    this.ui = new ControlsUI({
      canvas: this.canvas,
      onPhotoFile: (file) => this.#loadUserFile(file),
      onReplay: () => this.#replayShow(),
      onSavePng: () => this.#savePngSnapshot(),
      onToggleSound: () => this.audio.toggle(),
      onSkyClick: (x, y) => this.fireworks.launchAt(x, y),
    });

    window.addEventListener("resize", () => this.#handleResize());
    this.#handleResize();
    this.#loadDefaultPhoto();
    requestAnimationFrame((t) => this.#tick(t));
  }

  #handleResize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.backdrop.resize(this.width, this.height);
    this.skyline.resize(this.width, this.height);
    this.drones.resize(this.width, this.height);
    this.fireworks.resize(this.width, this.height);

    if (this.activeImage) {
      this.#rebuildFormation(this.activeImage, false);
    }
  }

  #loadDefaultPhoto() {
    const img = new Image();
    img.onload = () => {
      this.activeImage = img;
      this.#rebuildFormation(img, true);
      this.ui.setShowActive(true);
    };
    img.onerror = () => {
      this.ui.setShowActive(false);
    };
    img.src = DEFAULT_PHOTO_PATH;
  }

  #loadUserFile(file) {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      this.activeImage = img;
      this.#rebuildFormation(img, true);
      this.ui.setShowActive(true);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }

  #computeSkyRegions() {
    const skylineTop = this.skyline.topY;
    const hasBanner = Boolean(SHOW_CONFIG.bannerText);

    const bannerHeight = hasBanner
      ? Math.max(36, Math.min(64, this.height * 0.075))
      : 0;
    const bannerGap = hasBanner ? Math.max(16, this.height * 0.025) : 0;
    const bottomMargin = Math.max(24, this.height * 0.045);

    const bannerBox = {
      x: this.width * 0.14,
      y: skylineTop - bannerHeight - bottomMargin * 0.55,
      width: this.width * 0.72,
      height: bannerHeight,
    };

    const topPadding = Math.max(24, this.height * 0.045);
    const portraitBottom = hasBanner
      ? bannerBox.y - bannerGap
      : skylineTop - bottomMargin;

    const portraitBox = {
      x: this.width * 0.16,
      y: topPadding,
      width: this.width * 0.68,
      height: Math.max(120, portraitBottom - topPadding),
    };

    return { portraitBox, bannerBox, hasBanner };
  }

  #rebuildFormation(img, resetChoreography) {
    const { portraitBox, bannerBox, hasBanner } = this.#computeSkyRegions();

    const bannerBudget = hasBanner
      ? Math.min(340, Math.max(150, Math.floor(SHOW_CONFIG.droneCount * 0.1)))
      : 0;

    const bannerPoints = hasBanner
      ? sampleBannerPoints(SHOW_CONFIG.bannerText, bannerBox, bannerBudget)
      : [];

    const portraitBudget = Math.max(300, SHOW_CONFIG.droneCount - bannerPoints.length);
    const portraitPoints = samplePortraitPoints(img, portraitBox, portraitBudget);

    this.drones.setTargets(portraitPoints, bannerPoints);
    if (resetChoreography) {
      this.fireworks.reset();
      this.finaleTriggered = false;
    } else {
      // On resize, snap drones near formed state cleanly without restarting show
      this.drones.elapsed = this.drones.formationDuration + 1;
    }
  }

  #replayShow() {
    if (!this.activeImage) return;
    this.drones.replay();
    this.fireworks.reset();
    this.finaleTriggered = false;
  }

  #savePngSnapshot() {
    const link = document.createElement("a");
    link.download = "drone-show.png";
    link.href = this.canvas.toDataURL("image/png");
    link.click();
  }

  #tick(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameTime) / 1000));
    this.lastFrameTime = nowMs;
    const nowSec = nowMs / 1000;

    // Update independent simulation layers
    this.drones.update(dt, nowSec);

    const formed = this.drones.isFormed();
    if (formed && !this.finaleTriggered) {
      this.finaleTriggered = true;
      this.fireworks.launchFlankPair();
    }
    this.fireworks.update(dt, formed);

    // Render layered sections from back to front
    this.backdrop.draw(this.ctx, nowSec, this.skyline.topY);
    this.fireworks.draw(this.ctx);
    this.drones.draw(this.ctx, nowSec);
    this.skyline.draw(this.ctx, nowSec);

    requestAnimationFrame((t) => this.#tick(t));
  }
}

new DroneShowApp();
