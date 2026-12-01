import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_PHOTO_PATH,
  PALETTE_MODES,
  SHOW_CONFIG,
} from "./config/showConfig.js";
import { DroneStageCanvas } from "./components/DroneStageCanvas.jsx";
import { DropHintOverlay } from "./components/DropHintOverlay.jsx";
import { ControlToolbar } from "./components/ControlToolbar.jsx";

export function App() {
  const [portraitImage, setPortraitImage] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [toolbarHidden, setToolbarHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [theme, setTheme] = useState(SHOW_CONFIG.initialTheme);
  const [replayToken, setReplayToken] = useState(0);
  const [saveToken, setSaveToken] = useState(0);
  const [recordToken, setRecordToken] = useState(0);
  const [stopRecordToken, setStopRecordToken] = useState(0);
  const [recordingState, setRecordingState] = useState({
    active: false,
    elapsedSec: 0,
    totalSec: 22,
  });

  const hideTimerRef = useRef(null);
  const hoveringToolbarRef = useRef(false);
  const dragDepthRef = useRef(0);
  const hasActiveShow = Boolean(portraitImage);

  const scheduleHide = useCallback(() => {
    clearTimeout(hideTimerRef.current);
    if (!hasActiveShow || menuOpen || recordingState.active) return;
    hideTimerRef.current = setTimeout(() => {
      if (!hoveringToolbarRef.current && !menuOpen && !recordingState.active) {
        setToolbarHidden(true);
      }
    }, SHOW_CONFIG.toolbarHideDelayMs);
  }, [hasActiveShow, menuOpen, recordingState.active]);

  const revealToolbar = useCallback(() => {
    setToolbarHidden(false);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setPortraitImage(img);
      setShowHint(false);
    };
    img.onerror = () => {
      setShowHint(true);
    };
    img.src = DEFAULT_PHOTO_PATH;
  }, []);

  const loadUserFile = useCallback((file) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      setPortraitImage(img);
      setShowHint(false);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
    };
    img.src = objectUrl;
  }, []);

  useEffect(() => {
    scheduleHide();

    const onActivity = () => revealToolbar();
    window.addEventListener("pointermove", onActivity, { passive: true });
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });

    const onDragEnter = (e) => {
      e.preventDefault();
      dragDepthRef.current += 1;
      setDragOver(true);
      setShowHint(true);
    };
    const onDragOver = (e) => e.preventDefault();
    const onDragLeave = (e) => {
      e.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) {
        setDragOver(false);
        if (hasActiveShow) setShowHint(false);
      }
    };
    const onDrop = (e) => {
      e.preventDefault();
      dragDepthRef.current = 0;
      setDragOver(false);
      const file = e.dataTransfer?.files?.[0];
      if (file && file.type.startsWith("image/")) {
        loadUserFile(file);
      } else if (hasActiveShow) {
        setShowHint(false);
      }
    };

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);

    return () => {
      clearTimeout(hideTimerRef.current);
      window.removeEventListener("pointermove", onActivity);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [hasActiveShow, loadUserFile, revealToolbar, scheduleHide]);

  const handleCycleTheme = () => {
    const idx = PALETTE_MODES.indexOf(theme);
    const next = PALETTE_MODES[(idx + 1) % PALETTE_MODES.length];
    setTheme(next);
  };

  return (
    <>
      <DroneStageCanvas
        image={portraitImage}
        theme={theme}
        soundEnabled={soundEnabled}
        replayToken={replayToken}
        saveToken={saveToken}
        recordToken={recordToken}
        stopRecordToken={stopRecordToken}
        onRecordingChange={setRecordingState}
      />

      <DropHintOverlay visible={showHint} dragOver={dragOver} />

      <ControlToolbar
        hidden={toolbarHidden && !menuOpen}
        menuOpen={menuOpen}
        recordingState={recordingState}
        soundEnabled={soundEnabled}
        theme={theme}
        onSelectPhoto={loadUserFile}
        onReplay={() => {
          setMenuOpen(false);
          setReplayToken((n) => n + 1);
        }}
        onCycleTheme={handleCycleTheme}
        onToggleMenu={() => setMenuOpen((v) => !v)}
        onCloseMenu={() => setMenuOpen(false)}
        onSavePng={() => {
          setMenuOpen(false);
          setSaveToken((n) => n + 1);
        }}
        onSaveVideo={() => {
          setMenuOpen(false);
          setRecordToken((n) => n + 1);
        }}
        onStopVideo={() => setStopRecordToken((n) => n + 1)}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onPointerEnter={() => {
          hoveringToolbarRef.current = true;
          clearTimeout(hideTimerRef.current);
          setToolbarHidden(false);
        }}
        onPointerLeave={() => {
          hoveringToolbarRef.current = false;
          scheduleHide();
        }}
      />
    </>
  );
}
