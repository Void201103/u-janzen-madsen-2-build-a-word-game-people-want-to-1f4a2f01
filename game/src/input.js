// input.js — keyboard and mouse for Word Forge. Every control is also written
// on screen (title panel and play footer), so the game needs no manual.
import {
  againRect,
  forgeRects,
  hintRect,
  pauseRect,
  pointIn,
  rackRects,
  startRect,
} from './config.js';
import {
  SCREEN_END,
  SCREEN_PLAY,
  SCREEN_TITLE,
  attemptForge,
  selectTile,
  startRound,
  useHint,
} from './world.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function attachInput(canvas, world, sfx, onStateChange) {
  const changed = () => {
    if (onStateChange) onStateChange();
  };

  function pressStart() {
    sfx.ensure();
    startRound(world);
    sfx.forge(false);
    changed();
  }

  function pressAgain() {
    sfx.ensure();
    startRound(world);
    changed();
  }

  canvas.addEventListener('pointerdown', (event) => {
    sfx.ensure();
    const { x, y } = canvasPoint(canvas, event);
    if (world.screen === SCREEN_TITLE) {
      if (pointIn(startRect(), x, y)) pressStart();
      return;
    }
    if (world.screen === SCREEN_END) {
      if (pointIn(againRect(), x, y)) pressAgain();
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (pointIn(hintRect(), x, y)) {
      useHint(world, sfx);
      changed();
      return;
    }
    if (pointIn(pauseRect(), x, y)) {
      world.paused = !world.paused;
      changed();
      return;
    }
    if (pointIn(forgeRects().button, x, y)) {
      attemptForge(world, sfx);
      changed();
      return;
    }
    const rects = rackRects();
    for (let i = 0; i < rects.length; i += 1) {
      if (pointIn(rects[i], x, y)) {
        selectTile(world, i, sfx);
        changed();
        return;
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      const muted = sfx.toggleMute();
      world.message = muted ? 'Sound off (M to turn back on).' : 'Sound on.';
      world.messageKind = 'info';
      world.messageUntil = world.elapsed + 2;
      changed();
      return;
    }
    if (world.screen === SCREEN_TITLE) {
      if (key === ' ' || key === 'enter') {
        event.preventDefault();
        pressStart();
      }
      return;
    }
    if (world.screen === SCREEN_END) {
      if (key === 'r' || key === 'enter' || key === ' ') {
        event.preventDefault();
        pressAgain();
      }
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (key === 'p' || key === 'escape') {
      world.paused = !world.paused;
      changed();
      return;
    }
    if (world.paused) return;
    if (key === 'r') {
      startRound(world);
      changed();
      return;
    }
    if (key === 'h') {
      useHint(world, sfx);
      changed();
      return;
    }
    if (key === 'enter' || key === ' ') {
      event.preventDefault();
      attemptForge(world, sfx);
      changed();
      return;
    }
    const digit = Number.parseInt(key, 10);
    if (digit >= 1 && digit <= 8) {
      selectTile(world, digit - 1, sfx);
      changed();
    }
  });
}
