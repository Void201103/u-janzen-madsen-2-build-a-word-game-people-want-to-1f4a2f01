// render.js — everything Word Forge shows, drawn on one canvas. The title screen
// carries the rules, the controls and the twist; the play screen carries the
// rack, the anvil, the vault and the feedback; the end screen carries the result.
import {
  HEIGHT,
  ROUND_SECONDS,
  WIDTH,
  againRect,
  forgeRects,
  hintRect,
  pauseRect,
  rackRects,
  startRect,
} from './config.js';
import { SCREEN_END, SCREEN_PLAY, SCREEN_TITLE } from './world.js';
import { mulberry32 } from './random.js';

const INK = '#f5ead6';
const DIM = '#c9b896';
const GOLD = '#ffb020';
const EMBER = '#ff5a1f';
const GOOD = '#7ddc8a';
const BAD = '#ff7a6e';

// Fixed ember motes drifting behind the game: seeded once, never random again.
const MOTES = (() => {
  const rng = mulberry32(20261203);
  const motes = [];
  for (let i = 0; i < 42; i += 1) {
    motes.push({ x: rng() * WIDTH, y: rng() * HEIGHT, r: 1 + rng() * 2.4, v: 8 + rng() * 22, a: 0.12 + rng() * 0.25 });
  }
  return motes;
})();

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'center', baseline = 'middle') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.fillText(str, x, y);
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  g.addColorStop(0, '#171009');
  g.addColorStop(0.55, '#241a10');
  g.addColorStop(1, '#120b06');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const glow = ctx.createRadialGradient(640, 700, 40, 640, 700, 620);
  glow.addColorStop(0, 'rgba(255,90,31,0.20)');
  glow.addColorStop(1, 'rgba(255,90,31,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const t = world.elapsed;
  for (const m of MOTES) {
    const y = ((m.y - t * m.v) % HEIGHT + HEIGHT) % HEIGHT;
    ctx.globalAlpha = m.a;
    ctx.fillStyle = '#ffb060';
    ctx.beginPath();
    ctx.arc(m.x, y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawAnvil(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2c313c';
  ctx.strokeStyle = '#565d6b';
  ctx.lineWidth = 3;
  // Body: horn left, flat top, waist, foot.
  ctx.beginPath();
  ctx.moveTo(-150, -52);
  ctx.quadraticCurveTo(-190, -52, -195, -30);
  ctx.quadraticCurveTo(-170, -18, -120, -22);
  ctx.lineTo(-70, -18);
  ctx.lineTo(-58, 26);
  ctx.lineTo(-96, 26);
  ctx.lineTo(-104, 52);
  ctx.lineTo(104, 52);
  ctx.lineTo(96, 26);
  ctx.lineTo(58, 26);
  ctx.lineTo(70, -18);
  ctx.lineTo(150, -18);
  ctx.lineTo(150, -52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#454c5a';
  ctx.fillRect(-150, -52, 300, 10);
  ctx.fillStyle = 'rgba(255,176,32,0.5)';
  ctx.fillRect(-150, -52, 300, 3);
  ctx.restore();
}

function drawTile(ctx, tile, rect, opts) {
  const { selected, hinted } = opts;
  const lift = selected ? -8 : 0;
  const x = rect.x;
  const y = rect.y + lift;
  ctx.save();
  if (tile.hot) {
    ctx.shadowColor = EMBER;
    ctx.shadowBlur = 26;
  } else if (selected) {
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 18;
  }
  const g = ctx.createLinearGradient(x, y, x, y + rect.h);
  if (tile.hot) {
    g.addColorStop(0, '#7a2d12');
    g.addColorStop(1, '#4a1c0a');
  } else {
    g.addColorStop(0, '#3d434f');
    g.addColorStop(1, '#22252d');
  }
  rr(ctx, x, y, rect.w, rect.h, 12);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = tile.hot ? 3 : selected ? 3 : 2;
  ctx.strokeStyle = tile.hot ? EMBER : selected ? GOLD : hinted ? GOOD : '#6b7280';
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(x + 12, y + 12, 2.5, 0, Math.PI * 2);
  ctx.arc(x + rect.w - 12, y + 12, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 12, y + rect.h - 12, 2.5, 0, Math.PI * 2);
  ctx.arc(x + rect.w - 12, y + rect.h - 12, 2.5, 0, Math.PI * 2);
  ctx.fill();
  const size = tile.part.length > 6 ? 26 : tile.part.length > 4 ? 30 : 34;
  text(ctx, tile.part, x + rect.w / 2, y + rect.h / 2 + 1, `800 ${size}px "Trebuchet MS", system-ui, sans-serif`, tile.hot ? '#ffd9a0' : INK);
  if (tile.hot) {
    text(ctx, 'HOT ×2', x + rect.w / 2, y + rect.h - 14, '800 13px "Trebuchet MS", system-ui, sans-serif', '#ff9a5c');
  }
  ctx.restore();
}

function drawButton(ctx, rect, label, enabled, accent) {
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 10);
  ctx.fillStyle = enabled ? (accent ? '#8a5a12' : '#33302a') : '#26241f';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = enabled ? (accent ? GOLD : '#8a7a5c') : '#4a463c';
  ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, '800 20px "Trebuchet MS", system-ui, sans-serif', enabled ? INK : '#8a8378');
}

function drawHud(ctx, world) {
  text(ctx, `SCORE  ${world.score}`, 60, 46, '800 30px "Trebuchet MS", system-ui, sans-serif', INK, 'left');
  text(ctx, `BEST  ${Math.max(world.best, world.score)}`, 60, 78, '700 17px "Trebuchet MS", system-ui, sans-serif', DIM, 'left');
  const mult = Math.min(1 + 0.25 * world.streak, 3);
  text(ctx, `STREAK ×${mult.toFixed(2).replace(/\.?0+$/, '')}  (${world.streak})`, 640, 46, '800 24px "Trebuchet MS", system-ui, sans-serif', world.streak >= 3 ? GOLD : DIM);
  text(ctx, `LEVEL ${world.level}`, 1220, 46, '800 24px "Trebuchet MS", system-ui, sans-serif', INK, 'right');
  const seconds = Math.ceil(world.timeLeft);
  const urgent = world.timeLeft <= 10;
  text(ctx, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, 640, 84, `800 30px "Trebuchet MS", system-ui, sans-serif`, urgent ? BAD : INK);
  const barW = 320;
  const bx = 640 - barW / 2;
  rr(ctx, bx, 104, barW, 10, 5);
  ctx.fillStyle = '#33291d';
  ctx.fill();
  rr(ctx, bx, 104, barW * (world.timeLeft / ROUND_SECONDS), 10, 5);
  ctx.fillStyle = urgent ? BAD : GOLD;
  ctx.fill();
}

function drawVault(ctx, world) {
  text(ctx, 'THE VAULT — FORGED WORDS', 170, 128, '800 16px "Trebuchet MS", system-ui, sans-serif', GOLD);
  ctx.strokeStyle = 'rgba(255,176,32,0.35)';
  ctx.beginPath();
  ctx.moveTo(40, 142);
  ctx.lineTo(300, 142);
  ctx.stroke();
  const shown = world.forged.slice(-9).reverse();
  if (shown.length === 0) {
    text(ctx, 'Nothing forged yet.', 170, 170, '400 16px "Trebuchet MS", system-ui, sans-serif', DIM);
    text(ctx, 'Pick two tiles that make', 170, 196, '400 15px "Trebuchet MS", system-ui, sans-serif', DIM);
    text(ctx, 'one real word.', 170, 218, '400 15px "Trebuchet MS", system-ui, sans-serif', DIM);
  }
  shown.forEach((entry, i) => {
    const y = 168 + i * 30;
    text(ctx, entry.word, 60, y, '700 18px "Trebuchet MS", system-ui, sans-serif', INK, 'left');
    text(ctx, `+${entry.points}`, 300, y, '700 17px "Trebuchet MS", system-ui, sans-serif', entry.tier === 3 ? EMBER : entry.tier === 2 ? GOLD : DIM, 'right');
  });
  text(ctx, `${world.forged.length} forged`, 170, 452, '700 16px "Trebuchet MS", system-ui, sans-serif', DIM);
}

function drawSidePanel(ctx, world) {
  drawButton(ctx, hintRect(), `HINT  (${world.hintsLeft})`, world.hintsLeft > 0, false);
  drawButton(ctx, pauseRect(), world.paused ? 'RESUME' : 'PAUSE', true, false);
  text(ctx, 'HOW TO PLAY', 1155, 262, '800 16px "Trebuchet MS", system-ui, sans-serif', GOLD);
  const lines = [
    'Click two tiles that',
    'join into ONE real word.',
    '',
    'SUN + FLOWER =',
    'SUNFLOWER',
    '',
    'Hot tiles pay DOUBLE.',
    'Streaks raise the',
    'multiplier up to ×3.',
    'Level up every 6 forges.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 1155, 290 + i * 24, `${line === 'SUNFLOWER' ? '800' : '400'} 16px "Trebuchet MS", system-ui, sans-serif`, line === 'SUNFLOWER' ? GOLD : DIM);
  });
  text(ctx, 'Keys: 1–8 pick · Enter forge', 1155, 560, '400 14px "Trebuchet MS", system-ui, sans-serif', DIM);
  text(ctx, 'H hint · P pause · R restart · M mute', 1155, 584, '400 14px "Trebuchet MS", system-ui, sans-serif', DIM);
}

function drawForgeArea(ctx, world) {
  const { slotA, slotB, button } = forgeRects();
  drawAnvil(ctx, 640, 330, 1.0);
  const a = world.selected[0] !== undefined ? world.rack[world.selected[0]] : null;
  const b = world.selected[1] !== undefined ? world.rack[world.selected[1]] : null;
  drawSlot(ctx, slotA, a, '1st word');
  drawSlot(ctx, slotB, b, '2nd word');
  text(ctx, '+', 640, 338, '800 40px Georgia, serif', GOLD);
  drawButton(ctx, button, 'FORGE', world.selected.length === 2, true);
  if (world.banner && world.elapsed < world.bannerUntil) {
    const alpha = Math.min(1, (world.bannerUntil - world.elapsed) / 0.4);
    ctx.globalAlpha = alpha;
    text(ctx, world.banner, 640, 236, '800 58px Georgia, serif', GOLD);
    text(ctx, `+${world.bannerPoints} points`, 640, 276, '800 22px "Trebuchet MS", system-ui, sans-serif', GOOD);
    ctx.globalAlpha = 1;
  }
  if (world.message && world.elapsed < world.messageUntil) {
    const color = world.messageKind === 'bad' ? BAD : world.messageKind === 'good' ? GOOD : DIM;
    text(ctx, world.message, 640, 470, '700 19px "Trebuchet MS", system-ui, sans-serif', color);
  }
}

function drawSlot(ctx, rect, tile, placeholder) {
  if (tile) {
    drawTile(ctx, tile, rect, { selected: false, hinted: false });
    return;
  }
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fill();
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#6b5a3c';
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, placeholder, rect.x + rect.w / 2, rect.y + rect.h / 2, '400 15px "Trebuchet MS", system-ui, sans-serif', DIM);
}

function drawRack(ctx, world) {
  const rects = rackRects();
  text(ctx, 'YOUR RACK — click two tiles to forge', 640, 500, '800 15px "Trebuchet MS", system-ui, sans-serif', DIM);
  rects.forEach((rect, i) => {
    const tile = world.rack[i];
    if (!tile) return;
    const hinted = world.hintPair !== null && world.elapsed < world.hintUntil && world.hintPair.includes(i);
    drawTile(ctx, tile, rect, { selected: world.selected.includes(i), hinted });
    text(ctx, String(i + 1), rect.x + 13, rect.y + 13, '700 12px "Trebuchet MS", system-ui, sans-serif', 'rgba(201,184,150,0.75)', 'left', 'top');
  });
}

function drawTitle(ctx, world) {
  text(ctx, 'WORD FORGE', 640, 108, '800 96px Georgia, serif', GOLD);
  text(ctx, 'Melt two words into one — in 90 seconds, forge as many as you can.', 640, 168, '400 22px Georgia, serif', INK);
  drawAnvil(ctx, 640, 268, 0.85);
  // The twist, shown as a worked example on the anvil.
  const exA = { part: 'SUN', hot: false };
  const exB = { part: 'FLOWER', hot: false };
  drawTile(ctx, exA, { x: 400, y: 300, w: 138, h: 64 }, { selected: false, hinted: false });
  text(ctx, '+', 565, 332, '800 36px Georgia, serif', GOLD);
  drawTile(ctx, exB, { x: 592, y: 300, w: 138, h: 64 }, { selected: false, hinted: false });
  text(ctx, '=', 762, 332, '800 36px Georgia, serif', GOLD);
  text(ctx, 'SUNFLOWER', 892, 332, '800 34px Georgia, serif', GOOD);
  const steps = [
    '1 · Pick TWO tiles from your rack.',
    '2 · If they join into ONE real word, it forges — and scores.',
    '3 · Hot tiles pay double. Streaks raise the multiplier. 90 seconds. Go.',
  ];
  steps.forEach((line, i) => text(ctx, line, 640, 408 + i * 30, '400 19px "Trebuchet MS", system-ui, sans-serif', INK));
  drawButton(ctx, startRect(), 'START FORGING', true, true);
  text(ctx, 'Mouse: click tiles & buttons  ·  Keys: 1–8 pick · Enter forge · H hint · P pause · M mute', 640, 688, '400 15px "Trebuchet MS", system-ui, sans-serif', DIM);
  if (world.best > 0) text(ctx, `Best score: ${world.best}`, 640, 560, '700 18px "Trebuchet MS", system-ui, sans-serif', GOLD);
}

function drawEnd(ctx, world) {
  text(ctx, "TIME'S UP!", 640, 92, '800 72px Georgia, serif', GOLD);
  text(ctx, `You forged ${world.forged.length} word${world.forged.length === 1 ? '' : 's'}  ·  best streak ${world.bestStreak}  ·  reached level ${world.level}`, 640, 150, '400 20px "Trebuchet MS", system-ui, sans-serif', INK);
  text(ctx, String(world.score), 640, 236, '800 84px Georgia, serif', INK);
  text(ctx, 'POINTS', 640, 286, '800 18px "Trebuchet MS", system-ui, sans-serif', DIM);
  text(ctx, world.rank, 640, 330, '800 30px Georgia, serif', GOLD);
  const bestByWord = new Map();
  for (const entry of world.forged) {
    if (!bestByWord.has(entry.word) || bestByWord.get(entry.word).points < entry.points) {
      bestByWord.set(entry.word, entry);
    }
  }
  const top = [...bestByWord.values()].sort((x, y) => y.points - x.points).slice(0, 8);
  text(ctx, 'BEST FORGES', 640, 380, '800 16px "Trebuchet MS", system-ui, sans-serif', GOLD);
  top.forEach((entry, i) => {
    const y = 408 + i * 26;
    text(ctx, `${i + 1}. ${entry.word}`, 480, y, '700 18px "Trebuchet MS", system-ui, sans-serif', INK, 'left');
    text(ctx, `+${entry.points}`, 800, y, '700 18px "Trebuchet MS", system-ui, sans-serif', GOLD, 'right');
  });
  drawButton(ctx, againRect(), 'FORGE AGAIN  (R)', true, true);
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(10,6,3,0.72)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  text(ctx, 'PAUSED', 640, 330, '800 64px Georgia, serif', INK);
  text(ctx, 'Press P or click RESUME to keep forging.', 640, 392, '400 20px "Trebuchet MS", system-ui, sans-serif', DIM);
}

export function draw(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    const m = world.shake * 22;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawBackground(ctx, world);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
  } else if (world.screen === SCREEN_END) {
    drawEnd(ctx, world);
  } else {
    drawHud(ctx, world);
    drawVault(ctx, world);
    drawSidePanel(ctx, world);
    drawForgeArea(ctx, world);
    drawRack(ctx, world);
    if (world.paused) drawPaused(ctx);
  }
  ctx.restore();
}
