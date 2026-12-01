/**
 * Global show configuration & URL query parameters.
 * Customize via URL: ?name=YOURNAME&drones=4600&theme=gold
 */

const params = new URLSearchParams(window.location.search);

export const DEFAULT_NAME = "DRONE SHOW";
export const DEFAULT_DRONE_COUNT = 5200;
export const DEFAULT_PHOTO_PATH = "./assets/portrait.jpg";

const rawName = params.get("name");
const rawDrones = Number.parseInt(params.get("drones") || "", 10);
const rawTheme = (params.get("theme") || "gold").toLowerCase();

export const PALETTE_MODES = ["gold", "natural", "aurora"];

export const SHOW_CONFIG = {
  bannerText:
    rawName === null
      ? DEFAULT_NAME
      : rawName.trim().toLowerCase() === "none"
        ? ""
        : rawName.trim().toUpperCase(),
  droneCount: Number.isFinite(rawDrones)
    ? Math.min(8000, Math.max(600, rawDrones))
    : DEFAULT_DRONE_COUNT,
  initialTheme: PALETTE_MODES.includes(rawTheme) ? rawTheme : "gold",
  skylineHeightRatio: 0.14,
  toolbarHideDelayMs: 2800,
};

export const THEME_PALETTES = {
  gold: [
    [255, 224, 178], // warm peach-cream
    [255, 198, 130], // golden amber
    [255, 170, 92],  // deep warm gold
    [255, 246, 228], // pearl-gold highlight
  ],
  aurora: [
    [168, 232, 255], // ice cyan
    [198, 166, 255], // soft lavender
    [255, 174, 224], // rose magenta
    [244, 250, 255], // bright starlight
  ],
};

export const FIREWORK_PALETTES = [
  ["#ffe066", "#ffb703", "#fff3b0"], // warm gold
  ["#72efdd", "#48e59b", "#b8ff9e"], // emerald / lime
  ["#c77dff", "#9d4edd", "#f7aef8"], // violet / purple
];
