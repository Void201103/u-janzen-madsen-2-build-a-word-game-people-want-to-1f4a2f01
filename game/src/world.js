// world.js — the rules of Word Forge: state, forging, scoring, levels, the hot
// tile, hints, the timer, and the autopilot the screenshot scenes steer with.
// No drawing here, no input here: pure state, so the autopilot and the live game
// run the exact same rules.
import {
  ALL_PARTS,
  BY_TIER,
  COMPOUND_TIER,
  forgePoints,
} from './words.js';
import {
  HINTS_PER_ROUND,
  HOT_EVERY_SECONDS,
  LEVEL_EVERY_FORGES,
  RACK_SIZE,
  ROUND_SECONDS,
  STEP,
  rankFor,
} from './config.js';
import { intBelow, mulberry32, pick, shuffle } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

export const EVENT_FORGED = 1;
export const EVENT_FAILED = 2;
export const EVENT_OVER = 4;
export const EVENT_LEVEL = 8;

/** Tier mix dealt at each level: [tier1, tier2, tier3] weights. */
const TIER_MIX = {
  1: [0.8, 0.2, 0],
  2: [0.5, 0.4, 0.1],
  3: [0.3, 0.5, 0.2],
  4: [0.15, 0.5, 0.35],
  5: [0.05, 0.45, 0.5],
};

function mixFor(level) {
  return TIER_MIX[Math.min(level, 5)];
}

function pickCompound(rng, level) {
  const mix = mixFor(level);
  const roll = rng();
  let tier = 1;
  if (roll >= mix[0] + mix[1]) tier = 3;
  else if (roll >= mix[0]) tier = 2;
  const pool = BY_TIER[tier - 1];
  return pick(rng, pool);
}

function dealRack(rng, level) {
  const parts = [];
  for (let i = 0; i < 3; i += 1) {
    const [a, b] = pickCompound(rng, level);
    parts.push(a, b);
  }
  // Two filler singles: parts whose partner is not on the rack.
  const singles = shuffle(rng, [...ALL_PARTS]).slice(0, 2);
  parts.push(...singles);
  return shuffle(rng, parts);
}

export function createWorld(seed) {
  return {
    seed,
    rng: mulberry32(seed),
    screen: SCREEN_TITLE,
    paused: false,
    score: 0,
    best: 0,
    streak: 0,
    bestStreak: 0,
    forges: 0,
    level: 1,
    hintsLeft: HINTS_PER_ROUND,
    timeLeft: ROUND_SECONDS,
    elapsed: 0,
    rack: [],
    selected: [],
    forged: [],
    message: '',
    messageKind: '',
    messageUntil: 0,
    banner: '',
    bannerUntil: 0,
    bannerPoints: 0,
    hotIndex: -1,
    hotUntil: 0,
    hintPair: null,
    hintUntil: 0,
    shake: 0,
    particles: [],
    lastForge: null,
    rank: '',
  };
}

export function startRound(world) {
  world.screen = SCREEN_PLAY;
  world.paused = false;
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.forges = 0;
  world.level = 1;
  world.hintsLeft = HINTS_PER_ROUND;
  world.timeLeft = ROUND_SECONDS;
  world.elapsed = 0;
  world.rack = dealRack(world.rng, 1).map((part, i) => makeTile(world, part, i));
  world.selected = [];
  world.forged = [];
  world.message = 'Forge two tiles into one word!';
  world.messageKind = 'info';
  world.messageUntil = 4;
  world.banner = '';
  world.particles = [];
  world.lastForge = null;
  world.rank = '';
  lightHotTile(world);
}

let nextTileId = 1;

function makeTile(world, part, index) {
  return { id: nextTileId++, part, hot: false, born: world.elapsed };
}

/** Pick a new hot tile: the next forge using it pays double. */
function lightHotTile(world) {
  for (const tile of world.rack) tile.hot = false;
  if (world.rack.length === 0) {
    world.hotIndex = -1;
    return;
  }
  world.hotIndex = intBelow(world.rng, world.rack.length);
  world.rack[world.hotIndex].hot = true;
  world.hotUntil = world.elapsed + HOT_EVERY_SECONDS;
}

/** The rack always holds a forgeable pair: refill with a fresh compound. */
function refillRack(world) {
  const [a, b] = pickCompound(world.rng, world.level);
  world.rack.push(makeTile(world, a), makeTile(world, b));
}

function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = world.rng() * Math.PI * 2;
    const speed = 60 + world.rng() * 260;
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.5 + world.rng() * 0.5,
      age: 0,
      size: 2 + world.rng() * 4,
      color,
    });
  }
  if (world.particles.length > 320) world.particles.splice(0, world.particles.length - 320);
}

/** Toggle tile `i` in the selection; selecting the second tile forges at once. */
export function selectTile(world, i, sfx) {
  if (world.screen !== SCREEN_PLAY || world.paused) return 0;
  if (i < 0 || i >= world.rack.length) return 0;
  const at = world.selected.indexOf(i);
  if (at >= 0) {
    world.selected.splice(at, 1);
    if (sfx) sfx.click();
    return 0;
  }
  world.selected.push(i);
  if (sfx) sfx.click();
  if (world.selected.length === 2) return attemptForge(world, sfx);
  return 0;
}

export function attemptForge(world, sfx) {
  if (world.selected.length !== 2) return 0;
  const [i, j] = world.selected;
  const a = world.rack[i];
  const b = world.rack[j];
  world.selected = [];
  // Either order forges: FOOT then STEP, or STEP then FOOT, both make FOOTSTEP.
  let word = a.part + b.part;
  let tier = COMPOUND_TIER.get(`${a.part}+${b.part}`);
  if (tier === undefined) {
    word = b.part + a.part;
    tier = COMPOUND_TIER.get(`${b.part}+${a.part}`);
  }
  if (tier === undefined) {
    world.streak = 0;
    world.message = `${a.part} + ${b.part} is not a word — try another pair.`;
    world.messageKind = 'bad';
    world.messageUntil = world.elapsed + 2.5;
    world.shake = 0.35;
    if (sfx) sfx.clank();
    return EVENT_FAILED;
  }
  const hot = a.hot || b.hot;
  const multiplier = Math.min(1 + 0.25 * world.streak, 3);
  const points = forgePoints(word, tier, multiplier, hot);
  world.score += points;
  world.streak += 1;
  world.bestStreak = Math.max(world.bestStreak, world.streak);
  world.forges += 1;
  world.forged.push({ word, points, tier });
  world.lastForge = { word, points, tier, hot };
  world.banner = word;
  world.bannerPoints = points;
  world.bannerUntil = world.elapsed + 1.6;
  world.message = hot ? `HOT FORGE! ${word} — double points!` : `${word} forged!`;
  world.messageKind = 'good';
  world.messageUntil = world.elapsed + 2.5;
  burst(world, 640, 340, hot ? '#ff5a1f' : '#ffb020', hot ? 46 : 30);
  burst(world, 640, 340, '#ffe08a', 16);
  if (sfx) sfx.forge(hot);
  // Consume the two tiles (higher index first), then deal a fresh pair.
  const gone = [i, j].sort((x, y) => y - x);
  for (const index of gone) world.rack.splice(index, 1);
  refillRack(world);
  if (world.hotIndex === i || world.hotIndex === j) lightHotTile(world);
  let events = EVENT_FORGED;
  if (world.forges % LEVEL_EVERY_FORGES === 0) {
    world.level += 1;
    world.message = `LEVEL ${world.level} — rarer words, bigger points!`;
    world.messageKind = 'good';
    world.messageUntil = world.elapsed + 3;
    if (sfx) sfx.level();
    events |= EVENT_LEVEL;
  }
  return events;
}

/** Highlight one forgeable pair on the rack for two seconds. */
export function useHint(world, sfx) {
  if (world.screen !== SCREEN_PLAY || world.paused || world.hintsLeft <= 0) return false;
  const pair = findPair(world);
  if (!pair) return false;
  world.hintsLeft -= 1;
  world.hintPair = pair;
  world.hintUntil = world.elapsed + 2;
  world.message = 'Hint: those two glowing tiles forge a word.';
  world.messageKind = 'info';
  world.messageUntil = world.elapsed + 2;
  if (sfx) sfx.click();
  return true;
}

/** First forgeable pair on the rack, in rack order — deterministic. */
export function findPair(world) {
  for (let i = 0; i < world.rack.length; i += 1) {
    for (let j = i + 1; j < world.rack.length; j += 1) {
      const forward = `${world.rack[i].part}+${world.rack[j].part}`;
      const backward = `${world.rack[j].part}+${world.rack[i].part}`;
      if (COMPOUND_TIER.has(forward) || COMPOUND_TIER.has(backward)) return [i, j];
    }
  }
  return null;
}

/** One autopilot move: forge the first pair it can find. */
export function autopilotForge(world, sfx) {
  const pair = findPair(world);
  if (!pair) return 0;
  world.selected = [...pair];
  return attemptForge(world, sfx);
}

export function finishRound(world) {
  world.screen = SCREEN_END;
  world.timeLeft = 0;
  world.rank = rankFor(world.score);
  world.best = Math.max(world.best, world.score);
  world.selected = [];
  world.hintPair = null;
}

/** Advance the world by `dt` seconds. Returns event bits. */
export function step(world, dt, sfx) {
  let events = 0;
  if (world.screen === SCREEN_PLAY && !world.paused) {
    world.elapsed += dt;
    world.timeLeft = Math.max(0, ROUND_SECONDS - world.elapsed);
    if (world.timeLeft <= 10.5 && Math.ceil(world.timeLeft) !== Math.ceil(world.timeLeft + dt)) {
      if (sfx) sfx.tick();
    }
    if (world.elapsed >= world.hotUntil) lightHotTile(world);
    if (world.timeLeft <= 0) {
      finishRound(world);
      if (sfx) sfx.fanfare();
      events |= EVENT_OVER;
    }
  }
  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 420 * dt;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt);
  return events;
}

/** Fixed-step advance used by the autopilot and the shot scenes. */
export function stepFixed(world, seconds, sfx, forgeEverySeconds) {
  let events = 0;
  let sinceForge = 0;
  for (let t = 0; t < seconds; t += STEP) {
    events |= step(world, STEP, sfx);
    if (world.screen !== SCREEN_PLAY) break;
    sinceForge += STEP;
    if (forgeEverySeconds && sinceForge >= forgeEverySeconds) {
      sinceForge = 0;
      events |= autopilotForge(world, sfx);
    }
  }
  return events;
}
