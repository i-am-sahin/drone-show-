import { SHOW_CONFIG } from "./config.js";

/**
 * Section 6: Glassmorphic Control Bar, Auto-hide, Drag-and-Drop & Actions.
 * Keeps all photo processing strictly local inside the browser.
 */
export class ControlsUI {
  constructor({ canvas, onPhotoFile, onReplay, onSavePng, onToggleSound, onSkyClick }) {
    this.canvas = canvas;
    this.toolbar = document.getElementById("ui");
    this.hint = document.getElementById("hint");
    this.fileInput = document.getElementById("file");
    this.photoBtn = document.getElementById("photo");
    this.replayBtn = document.getElementById("replay");
    this.saveBtn = document.getElementById("save");
    this.soundBtn = document.getElementById("sound");

    this.onPhotoFile = onPhotoFile;
    this.onReplay = onReplay;
    this.onSavePng = onSavePng;
    this.onToggleSound = onToggleSound;
    this.onSkyClick = onSkyClick;

    this.hideTimer = null;
    this.hasActiveShow = false;
    this.dragDepth = 0;

    this.#bindEvents();
  }

  setShowActive(active) {
    this.hasActiveShow = active;
    if (active) {
      this.hint.classList.add("is-hidden");
      this.hint.classList.remove("is-dragover");
      this.#scheduleHide();
    } else {
      this.hint.classList.remove("is-hidden");
      this.toolbar.classList.remove("hide");
      clearTimeout(this.hideTimer);
    }
  }

  #revealToolbar() {
    this.toolbar.classList.remove("hide");
    if (this.hasActiveShow) {
      this.#scheduleHide();
    }
  }

  #scheduleHide() {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => {
      if (this.hasActiveShow && !this.toolbar.matches(":hover")) {
        this.toolbar.classList.add("hide");
      }
    }, SHOW_CONFIG.toolbarHideDelayMs);
  }

  #bindEvents() {
    // Auto-hide toolbar during playback, reveal on pointer activity
    ["pointermove", "pointerdown", "keydown"].forEach((evt) => {
      window.addEventListener(evt, () => this.#revealToolbar(), { passive: true });
    });

    this.toolbar.addEventListener("pointerenter", () => {
      clearTimeout(this.hideTimer);
      this.toolbar.classList.remove("hide");
    });

    this.toolbar.addEventListener("pointerleave", () => {
      if (this.hasActiveShow) this.#scheduleHide();
    });

    // Click sky canvas to trigger extra fireworks
    this.canvas.addEventListener("click", (e) => {
      this.onSkyClick?.(e.clientX, e.clientY);
    });

    // 1. Upload photo
    this.photoBtn.addEventListener("click", () => {
      this.fileInput.click();
    });

    this.fileInput.addEventListener("change", () => {
      const file = this.fileInput.files?.[0];
      if (file) {
        this.onPhotoFile?.(file);
        this.fileInput.value = "";
      }
    });

    // 2. Replay choreography
    this.replayBtn.addEventListener("click", () => {
      this.onReplay?.();
    });

    // 3. Save PNG snapshot
    this.saveBtn.addEventListener("click", () => {
      this.onSavePng?.();
    });

    // 4. Sound toggle
    this.soundBtn.addEventListener("click", () => {
      const enabled = this.onToggleSound?.();
      this.soundBtn.setAttribute("aria-pressed", String(Boolean(enabled)));
      const label = enabled ? "Sound on" : "Sound off";
      this.soundBtn.setAttribute("aria-label", label);
      this.soundBtn.setAttribute("title", label);
    });

    // Drag-and-drop image anywhere on page
    window.addEventListener("dragenter", (e) => {
      e.preventDefault();
      this.dragDepth++;
      this.hint.classList.remove("is-hidden");
      this.hint.classList.add("is-dragover");
    });

    window.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    window.addEventListener("dragleave", (e) => {
      e.preventDefault();
      this.dragDepth = Math.max(0, this.dragDepth - 1);
      if (this.dragDepth === 0) {
        this.hint.classList.remove("is-dragover");
        if (this.hasActiveShow) {
          this.hint.classList.add("is-hidden");
        }
      }
    });

    window.addEventListener("drop", (e) => {
      e.preventDefault();
      this.dragDepth = 0;
      this.hint.classList.remove("is-dragover");
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith("image/")) {
        this.onPhotoFile?.(file);
      } else if (this.hasActiveShow) {
        this.hint.classList.add("is-hidden");
      }
    });
  }
}
