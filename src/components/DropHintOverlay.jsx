/**
 * Full-screen centered drop / upload overlay prompt.
 */
export function DropHintOverlay({ visible, dragOver }) {
  const classes = [
    "sky-hint",
    visible ? "" : "is-hidden",
    dragOver ? "is-dragover" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div id="hint" className={classes} aria-live="polite">
      <p>
        Drop a photo here, or tap <strong>Upload photo</strong> below 👇
      </p>
    </div>
  );
}
