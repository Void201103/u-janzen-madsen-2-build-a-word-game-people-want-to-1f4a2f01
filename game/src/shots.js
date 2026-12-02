// shots.js — the four staged scenes behind ?shot=title|play|forge|end. Each one
// plays the real rules forward from a fresh world with seed 1, steered by the
// autopilot, so a screenshot is what a short game really looks like — and the
// same seed always gives the same frame.
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE, autopilotForge, createWorld, startRound, stepFixed } from './world.js';

const PLAY_SECONDS = 43;
const FORGE_EVERY_SECONDS = 2.2;

/**
 * Set `world` to the named scene and return the screen to draw and the best
 * score to show. Any unknown name stages the title.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    startRound(world);
    stepFixed(world, PLAY_SECONDS, null, FORGE_EVERY_SECONDS);
    world.best = 0;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'forge') {
    startRound(world);
    stepFixed(world, 21, null, FORGE_EVERY_SECONDS);
    // One last forge right at the frame, so the forged-word banner is fresh.
    autopilotForge(world, null);
    world.best = 0;
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    startRound(world);
    stepFixed(world, 90.5, null, 1.6);
    world.best = world.score;
    return { screen: SCREEN_END, best: world.score };
  }
  const fresh = createWorld(1);
  fresh.best = 1240;
  Object.assign(world, fresh);
  return { screen: SCREEN_TITLE, best: 1240 };
}
