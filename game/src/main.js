// main.js — bootstrap for Word Forge: canvas, game loop, shot scenes, and the
// debug hooks the screenshot tool and the smoke test use.
import { HEIGHT, WIDTH } from './config.js';
import { createWorld, step } from './world.js';
import { attachInput } from './input.js';
import { draw } from './render.js';
import { stageShot } from './shots.js';
import { Sfx } from './audio.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
canvas.width = WIDTH;
canvas.height = HEIGHT;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') >>> 0 || 1;
const shot = params.get('shot');

const world = createWorld(seed);
const sfx = new Sfx();
attachInput(canvas, world, sfx, announce);

function announce() {
  if (!statusLine) return;
  if (world.screen === 'title') statusLine.textContent = 'Word Forge. Press Start to play.';
  else if (world.screen === 'end') statusLine.textContent = `Round over. Score ${world.score}, rank ${world.rank}.`;
  else statusLine.textContent = `Score ${world.score}. ${Math.ceil(world.timeLeft)} seconds left. ${world.forged.length} words forged.`;
}

if (shot) {
  // Staged scene: play the rules forward once, draw twice, then signal ready.
  stageShot(shot, world);
  draw(ctx, world);
  requestAnimationFrame(() => {
    draw(ctx, world);
    window.__shotReady = true;
  });
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    step(world, dt, sfx);
    draw(ctx, world);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

announce();

/** Debug state for the smoke test: what screen, what score, what is selected. */
window.__debugState = () => ({
  screen: world.screen,
  paused: world.paused,
  score: world.score,
  streak: world.streak,
  level: world.level,
  timeLeft: Math.round(world.timeLeft * 10) / 10,
  rack: world.rack.map((t) => t.part),
  selected: [...world.selected],
  forged: world.forged.map((f) => f.word),
  hintsLeft: world.hintsLeft,
});
