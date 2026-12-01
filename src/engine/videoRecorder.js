/**
 * Canvas + optional Web Audio MediaRecorder utility.
 * Records the drone show cleanly from t=0 for a fixed duration (default 22s)
 * and triggers a browser file download (.mp4 or .webm).
 */

const MIME_CANDIDATES = [
  { mime: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", ext: "mp4" },
  { mime: "video/mp4", ext: "mp4" },
  { mime: "video/webm;codecs=vp9,opus", ext: "webm" },
  { mime: "video/webm;codecs=vp8,opus", ext: "webm" },
  { mime: "video/webm;codecs=vp9", ext: "webm" },
  { mime: "video/webm;codecs=vp8", ext: "webm" },
  { mime: "video/webm", ext: "webm" },
];

export function pickSupportedVideoFormat() {
  if (typeof MediaRecorder === "undefined") return null;
  for (const item of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(item.mime)) {
      return item;
    }
  }
  return { mime: "", ext: "webm" };
}

export class ShowVideoRecorder {
  constructor() {
    this.recorder = null;
    this.chunks = [];
    this.timerId = null;
    this.tickId = null;
    this.stream = null;
    this.active = false;
  }

  isSupported(canvas) {
    return (
      typeof MediaRecorder !== "undefined" &&
      typeof canvas?.captureStream === "function"
    );
  }

  start({
    canvas,
    audioStream = null,
    durationSec = 22,
    fps = 30,
    onProgress,
    onComplete,
    onError,
  }) {
    if (this.active) return false;
    if (!this.isSupported(canvas)) {
      onError?.(new Error("Video recording is not supported in this browser."));
      return false;
    }

    const format = pickSupportedVideoFormat();
    const canvasStream = canvas.captureStream(fps);
    const tracks = [...canvasStream.getVideoTracks()];
    if (audioStream) {
      tracks.push(...audioStream.getAudioTracks());
    }

    this.stream = new MediaStream(tracks);
    this.chunks = [];

    try {
      const options = format?.mime
        ? { mimeType: format.mime, videoBitsPerSecond: 6_000_000 }
        : { videoBitsPerSecond: 6_000_000 };
      this.recorder = new MediaRecorder(this.stream, options);
    } catch (err) {
      this.#cleanupStreams();
      onError?.(err);
      return false;
    }

    const ext = format?.ext || "webm";
    const startMs = performance.now();
    this.active = true;

    this.recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    this.recorder.onstop = () => {
      const blobType =
        this.recorder?.mimeType || format?.mime || `video/${ext}`;
      const blob = new Blob(this.chunks, { type: blobType });
      this.#clearTimers();
      this.#cleanupStreams();
      this.active = false;

      if (blob.size > 0) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `drone-show.${ext}`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
      }
      onComplete?.();
    };

    this.recorder.onerror = (e) => {
      this.#clearTimers();
      this.#cleanupStreams();
      this.active = false;
      onError?.(e.error || new Error("Recording failed"));
    };

    this.recorder.start(250);
    onProgress?.({ elapsedSec: 0, totalSec: durationSec });

    this.tickId = setInterval(() => {
      const elapsedSec = Math.min(
        durationSec,
        (performance.now() - startMs) / 1000
      );
      onProgress?.({ elapsedSec, totalSec: durationSec });
    }, 250);

    this.timerId = setTimeout(() => {
      this.stop();
    }, durationSec * 1000);

    return true;
  }

  stop() {
    this.#clearTimers();
    if (this.recorder && this.recorder.state !== "inactive") {
      this.recorder.stop();
    }
  }

  #clearTimers() {
    clearTimeout(this.timerId);
    clearInterval(this.tickId);
    this.timerId = null;
    this.tickId = null;
  }

  #cleanupStreams() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }
}
