// config.js — every number that tunes Word Forge, plus the screen geometry the
// renderer and the input handler share, so a click and a drawing always agree.
export const WIDTH = 1280;
export const HEIGHT = 720;

export const ROUND_SECONDS = 90;
export const RACK_SIZE = 8;
export const LEVEL_EVERY_FORGES = 6;
export const HINTS_PER_ROUND = 3;
export const HOT_EVERY_SECONDS = 12;
export const STEP = 1 / 60;

export const RANKS = [
  { min: 0, name: 'COPPER SMITH' },
  { min: 400, name: 'BRONZE SMITH' },
  { min: 900, name: 'SILVER SMITH' },
  { min: 1600, name: 'GOLD SMITH' },
  { min: 2600, name: 'MASTER SMITH' },
];

export function rankFor(score) {
  let rank = RANKS[0];
  for (const candidate of RANKS) if (score >= candidate.min) rank = candidate;
  return rank.name;
}

// ---- layout: all rects in canvas pixels (1280x720) ----

export function tileSize() {
  return { w: 138, h: 76 };
}

/** Rects of the 8 rack tiles, in two rows of four, centred at the bottom. */
export function rackRects() {
  const { w, h } = tileSize();
  const gap = 14;
  const rowWidth = 4 * w + 3 * gap;
  const x0 = (WIDTH - rowWidth) / 2;
  const rects = [];
  for (let i = 0; i < RACK_SIZE; i += 1) {
    const col = i % 4;
    const row = Math.floor(i / 4);
    rects.push({ x: x0 + col * (w + gap), y: 516 + row * (h + 12), w, h });
  }
  return rects;
}

/** The two forge slots on the anvil, and the FORGE button between them. */
export function forgeRects() {
  return {
    slotA: { x: 470, y: 300, w: 150, h: 76 },
    slotB: { x: 660, y: 300, w: 150, h: 76 },
    button: { x: 560, y: 396, w: 160, h: 52 },
  };
}

export function hintRect() {
  return { x: 1080, y: 118, w: 150, h: 44 };
}

export function pauseRect() {
  return { x: 1080, y: 170, w: 150, h: 44 };
}

export function startRect() {
  return { x: 500, y: 596, w: 280, h: 64 };
}

export function againRect() {
  return { x: 500, y: 606, w: 280, h: 60 };
}

export function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
