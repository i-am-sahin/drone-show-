/**
 * Global show configuration & URL query parameters.
 * Customize via URL: ?name=YOURNAME&drones=3400
 */

const params = new URLSearchParams(window.location.search);

export const DEFAULT_NAME = "DRONE SHOW";
export const DEFAULT_DRONE_COUNT = 3400;
export const DEFAULT_PHOTO_PATH = "./assets/portrait.jpg";

const rawName = params.get("name");
const rawDrones = Number.parseInt(params.get("drones") || "", 10);

export const SHOW_CONFIG = {
  // Pass ?name=none to hide the lower drone banner completely
  bannerText:
    rawName === null
      ? DEFAULT_NAME
      : rawName.trim().toLowerCase() === "none"
        ? ""
        : rawName.trim().toUpperCase(),
  droneCount: Number.isFinite(rawDrones)
    ? Math.min(7000, Math.max(400, rawDrones))
    : DEFAULT_DRONE_COUNT,
  skylineHeightRatio: 0.14,
  toolbarHideDelayMs: 2800,
};

export const DRONE_PALETTE = [
  [255, 224, 178], // warm peach-cream highlight
  [255, 198, 130], // golden amber
  [255, 172, 96],  // deep warm gold
  [255, 244, 224], // bright pearl-gold peak
];

export const FIREWORK_PALETTES = [
  ["#ffe066", "#ffb703", "#fff3b0"], // warm gold
  ["#72efdd", "#48e59b", "#b8ff9e"], // emerald / lime
  ["#c77dff", "#9d4edd", "#f7aef8"], // violet / purple
];
