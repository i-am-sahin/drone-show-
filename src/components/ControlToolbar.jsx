import { useEffect, useRef } from "react";

const THEME_LABELS = {
  gold: "LED theme: Warm Gold",
  natural: "LED theme: Photo Color",
  aurora: "LED theme: Aurora",
};

/**
 * Floating glassmorphic pill toolbar with Image (PNG) & Video (22s) download menu.
 */
export function ControlToolbar({
  hidden,
  menuOpen,
  recordingState,
  soundEnabled,
  theme,
  onSelectPhoto,
  onReplay,
  onCycleTheme,
  onToggleMenu,
  onCloseMenu,
  onSavePng,
  onSaveVideo,
  onStopVideo,
  onToggleSound,
  onPointerEnter,
  onPointerLeave,
}) {
  const fileInputRef = useRef(null);
  const downloadWrapRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleOutsideClick = (e) => {
      if (
        downloadWrapRef.current &&
        !downloadWrapRef.current.contains(e.target)
      ) {
        onCloseMenu();
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") onCloseMenu();
    };
    window.addEventListener("pointerdown", handleOutsideClick);
    window.addEventListener("keydown", handleEscape);
    return () => {
      window.removeEventListener("pointerdown", handleOutsideClick);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen, onCloseMenu]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectPhoto(file);
      e.target.value = "";
    }
  };

  const soundLabel = soundEnabled ? "Sound on" : "Sound off";
  const themeLabel = THEME_LABELS[theme] || "Switch LED theme";
  const isRecording = Boolean(recordingState?.active);
  const elapsedRounded = Math.floor(recordingState?.elapsedSec || 0);
  const totalSec = recordingState?.totalSec || 22;

  return (
    <>
      {isRecording && (
        <div className="record-pill" role="status" aria-live="polite">
          <span className="record-dot" aria-hidden="true" />
          <span>
            Recording show {String(elapsedRounded).padStart(2, "0")}s /{" "}
            {totalSec}s
          </span>
          <button
            type="button"
            className="record-stop"
            onClick={onStopVideo}
          >
            Stop &amp; Save
          </button>
        </div>
      )}

      <div
        id="ui"
        className={hidden ? "toolbar hide" : "toolbar"}
        role="toolbar"
        aria-label="Controls"
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <button
          id="photo"
          type="button"
          aria-label="Upload photo"
          title="Upload photo"
          onClick={() => fileInputRef.current?.click()}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7zm4.5 2.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9.5 7.5-3.8-4.8a1 1 0 0 0-1.56 0L10.3 15.2l-1.5-1.7a1 1 0 0 0-1.52.04L5.5 16.5A.5.5 0 0 0 5.88 17.3h11.7a.5.5 0 0 0 .42-.8z" />
          </svg>
        </button>

        <button
          id="replay"
          type="button"
          aria-label="Replay"
          title="Replay"
          onClick={onReplay}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5a7 7 0 1 1-6.64 9.2 1 1 0 1 1 1.9-.63A5 5 0 1 0 12 7h-1.59l1.3 1.29a1 1 0 0 1-1.42 1.42l-3-3a1 1 0 0 1 0-1.42l3-3a1 1 0 0 1 1.42 1.42L10.41 5H12z" />
          </svg>
        </button>

        <button
          id="theme"
          type="button"
          aria-label={themeLabel}
          title={themeLabel}
          onClick={onCycleTheme}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5a9.5 9.5 0 0 0 0 19c1.38 0 2.32-.98 2.32-2.25 0-.6-.23-1.15-.6-1.57-.35-.4-.55-.88-.55-1.43 0-1.24 1.01-2.25 2.25-2.25h2.1A4 4 0 0 0 21.5 10C21.5 5.86 17.25 2.5 12 2.5zM7.5 11.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm3-3.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4.5 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm2.5 3.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z" />
          </svg>
        </button>

        <div className="download-wrap" ref={downloadWrapRef}>
          <button
            id="save"
            type="button"
            aria-label="Download options"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="Download image or video"
            onClick={onToggleMenu}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 3a1 1 0 0 1 1 1v8.59l2.3-2.3a1 1 0 1 1 1.4 1.42l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.42l2.3 2.3V4a1 1 0 0 1 1-1zM5 17a1 1 0 0 1 1 1v1h12v-1a1 1 0 1 1 2 0v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1z" />
            </svg>
          </button>

          {menuOpen && (
            <div className="download-menu" role="menu" aria-label="Download format">
              <button
                type="button"
                role="menuitem"
                className="download-option"
                onClick={onSavePng}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zm4.5 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm9.5 7-3.5-4.4a1 1 0 0 0-1.56 0L10.3 15l-1.5-1.6a1 1 0 0 0-1.5.04L5.8 16h12.2z" />
                </svg>
                <span>
                  Download Image
                  <small>Current frame (PNG)</small>
                </span>
              </button>

              <button
                type="button"
                role="menuitem"
                className="download-option"
                disabled={isRecording}
                onClick={onSaveVideo}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h8A2.5 2.5 0 0 1 17 6.5v2.3l3.15-2.1A1 1 0 0 1 21.7 7.5v9a1 1 0 0 1-1.55.83L17 15.2v2.3a2.5 2.5 0 0 1-2.5 2.5h-8A2.5 2.5 0 0 1 4 17.5v-11z" />
                </svg>
                <span>
                  Download Video
                  <small>Full show from 0s (22s)</small>
                </span>
              </button>
            </div>
          )}
        </div>

        <button
          id="sound"
          type="button"
          aria-label={soundLabel}
          aria-pressed={soundEnabled}
          title={soundLabel}
          onClick={onToggleSound}
        >
          {soundEnabled ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13 4.5a1 1 0 0 0-1.66-.75L7.38 7.2H4.5a2 2 0 0 0-2 2v5.6a2 2 0 0 0 2 2h2.88l3.96 3.45A1 1 0 0 0 13 19.5v-15zm3.54 3.46a1 1 0 0 1 1.41 0 5.7 5.7 0 0 1 0 8.08 1 1 0 1 1-1.41-1.42 3.7 3.7 0 0 0 0-5.24 1 1 0 0 1 0-1.42zm2.83-2.83a1 1 0 0 1 1.41 0 9.7 9.7 0 0 1 0 13.74 1 1 0 0 1-1.41-1.42 7.7 7.7 0 0 0 0-10.9 1 1 0 0 1 0-1.42z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M13 4.5a1 1 0 0 0-1.66-.75L7.38 7.2H4.5a2 2 0 0 0-2 2v5.6a2 2 0 0 0 2 2h2.88l3.96 3.45A1 1 0 0 0 13 19.5v-15zm3.3 4.7a1 1 0 0 1 1.4 0L19 10.59l1.3-1.39a1 1 0 1 1 1.4 1.42L20.41 12l1.29 1.38a1 1 0 0 1-1.4 1.42L19 13.41l-1.3 1.39a1 1 0 0 1-1.4-1.42L17.59 12l-1.29-1.38a1 1 0 0 1 0-1.42z" />
            </svg>
          )}
        </button>
      </div>

      <input
        ref={fileInputRef}
        id="file"
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />
    </>
  );
}
