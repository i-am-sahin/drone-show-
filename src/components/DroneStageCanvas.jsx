import { useEffect, useRef } from "react";
import { SHOW_CONFIG } from "../config/showConfig.js";
import { AudioEngine } from "../engine/audioEngine.js";
import { SkyBackdrop } from "../engine/skyBackdrop.js";
import { CitySkyline } from "../engine/citySkyline.js";
import { sampleBannerPoints } from "../engine/fontGlyphs.js";
import { samplePortraitPoints } from "../engine/portraitSampler.js";
import { DroneSwarm } from "../engine/droneSwarm.js";
import { FireworksEngine } from "../engine/fireworksEngine.js";
import { ShowVideoRecorder } from "../engine/videoRecorder.js";

function computeSkyRegions(width, height, skylineTop) {
  const hasBanner = Boolean(SHOW_CONFIG.bannerText);
  const bannerHeight = hasBanner
    ? Math.max(34, Math.min(62, height * 0.072))
    : 0;
  const bannerGap = hasBanner ? Math.max(12, height * 0.018) : 0;
  const bottomMargin = Math.max(20, height * 0.036);

  const bannerBox = {
    x: width * 0.12,
    y: skylineTop - bannerHeight - bottomMargin * 0.55,
    width: width * 0.76,
    height: bannerHeight,
  };

  const topPadding = Math.max(14, height * 0.025);
  const portraitBottom = hasBanner
    ? bannerBox.y - bannerGap
    : skylineTop - bottomMargin;

  const portraitBox = {
    x: width * 0.08,
    y: topPadding,
    width: width * 0.84,
    height: Math.max(140, portraitBottom - topPadding),
  };

  return { portraitBox, bannerBox, hasBanner };
}

/**
 * Full-viewport HiDPI Canvas Stage orchestrating SkyBackdrop, CitySkyline,
 * DroneSwarm (Portrait + Banner), FireworksEngine, and ShowVideoRecorder.
 */
export function DroneStageCanvas({
  image,
  theme,
  soundEnabled,
  replayToken,
  saveToken,
  recordToken,
  stopRecordToken,
  onRecordingChange,
}) {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const imageRef = useRef(image);
  const onRecordingChangeRef = useRef(onRecordingChange);
  imageRef.current = image;
  onRecordingChangeRef.current = onRecordingChange;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const audio = new AudioEngine();
    const backdrop = new SkyBackdrop();
    const skyline = new CitySkyline(SHOW_CONFIG.skylineHeightRatio);
    const drones = new DroneSwarm(theme);
    const fireworks = new FireworksEngine(audio);
    const recorder = new ShowVideoRecorder();

    const state = {
      width: window.innerWidth,
      height: window.innerHeight,
      finaleTriggered: false,
      lastFrame: performance.now(),
    };

    const rebuildFormation = (img, resetShow) => {
      if (!img) return;
      const { portraitBox, bannerBox, hasBanner } = computeSkyRegions(
        state.width,
        state.height,
        skyline.topY
      );

      const bannerBudget = hasBanner
        ? Math.min(340, Math.max(160, Math.floor(SHOW_CONFIG.droneCount * 0.08)))
        : 0;

      const bannerPoints = hasBanner
        ? sampleBannerPoints(SHOW_CONFIG.bannerText, bannerBox, bannerBudget)
        : [];

      const portraitBudget = Math.max(
        400,
        SHOW_CONFIG.droneCount - bannerPoints.length
      );
      const portraitPoints = samplePortraitPoints(
        img,
        portraitBox,
        portraitBudget
      );

      drones.setTargets(portraitPoints, bannerPoints);
      if (resetShow) {
        fireworks.reset();
        state.finaleTriggered = false;
      } else {
        drones.elapsed = drones.formationDuration + 1;
      }
    };

    const handleResize = () => {
      state.width = window.innerWidth;
      state.height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(state.width * dpr);
      canvas.height = Math.floor(state.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      backdrop.resize(state.width, state.height);
      skyline.resize(state.width, state.height);
      drones.resize(state.width, state.height);
      fireworks.resize(state.width, state.height);

      if (imageRef.current) {
        rebuildFormation(imageRef.current, false);
      }
    };

    engineRef.current = {
      audio,
      drones,
      fireworks,
      recorder,
      state,
      rebuildFormation,
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    let rafId = 0;
    const tick = (nowMs) => {
      const dt = Math.min(
        0.05,
        Math.max(0.001, (nowMs - state.lastFrame) / 1000)
      );
      state.lastFrame = nowMs;
      const nowSec = nowMs / 1000;

      drones.update(dt, nowSec);

      const formed = drones.isFormed();
      if (formed && !state.finaleTriggered) {
        state.finaleTriggered = true;
        fireworks.launchFlankPair();
      }
      fireworks.update(dt, formed);

      backdrop.draw(ctx, nowSec, skyline.topY);
      fireworks.draw(ctx);
      drones.draw(ctx, nowSec);
      skyline.draw(ctx, nowSec);

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      recorder.stop();
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (image && engineRef.current) {
      engineRef.current.rebuildFormation(image, true);
    }
  }, [image]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.drones.setTheme(theme);
    }
  }, [theme]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.audio.setEnabled(soundEnabled);
    }
  }, [soundEnabled]);

  useEffect(() => {
    if (replayToken === 0 || !engineRef.current || !imageRef.current) return;
    engineRef.current.drones.replay();
    engineRef.current.fireworks.reset();
    engineRef.current.state.finaleTriggered = false;
  }, [replayToken]);

  useEffect(() => {
    if (saveToken === 0 || !canvasRef.current) return;
    const link = document.createElement("a");
    link.download = "drone-show.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  }, [saveToken]);

  // Start 22-second recording from t=0 (launch -> orbital ring -> portrait -> fireworks)
  useEffect(() => {
    if (recordToken === 0 || !canvasRef.current || !engineRef.current) return;
    const { audio, drones, fireworks, recorder, state } = engineRef.current;

    if (recorder.active) return;

    drones.replay();
    fireworks.reset();
    state.finaleTriggered = false;

    const started = recorder.start({
      canvas: canvasRef.current,
      audioStream: audio.getCaptureStream(),
      durationSec: 22,
      fps: 30,
      onProgress: ({ elapsedSec, totalSec }) => {
        onRecordingChangeRef.current?.({
          active: true,
          elapsedSec,
          totalSec,
        });
      },
      onComplete: () => {
        onRecordingChangeRef.current?.({
          active: false,
          elapsedSec: 0,
          totalSec: 22,
        });
      },
      onError: () => {
        onRecordingChangeRef.current?.({
          active: false,
          elapsedSec: 0,
          totalSec: 22,
        });
      },
    });

    if (!started) {
      onRecordingChangeRef.current?.({
        active: false,
        elapsedSec: 0,
        totalSec: 22,
      });
    }
  }, [recordToken]);

  useEffect(() => {
    if (stopRecordToken === 0 || !engineRef.current) return;
    engineRef.current.recorder.stop();
  }, [stopRecordToken]);

  const handleCanvasClick = (e) => {
    engineRef.current?.fireworks.launchAt(e.clientX, e.clientY);
  };

  return (
    <canvas
      id="sky"
      ref={canvasRef}
      onClick={handleCanvasClick}
      aria-label="Interactive drone light show"
    />
  );
}
