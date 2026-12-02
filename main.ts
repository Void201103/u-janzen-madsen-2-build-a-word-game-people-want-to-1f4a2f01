// main.ts — the entry program for Word Forge (Node 22, standard library only).
// It hands the game in: copies game/ and screenshots/ from beside this file to
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes dossier.json,
// the summary the judge reads, with the vendored make.fun library. The copy is
// byte for byte the same on every run, so two runs give identical output.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (the dossier house's gate.json): only text_max_bytes
// shapes the dossier's bytes; the others refuse an entry the scorer would
// refuse — more than 4 screenshots or one over 256 KiB; more than 993 files
// in game/ or 48 MiB of game files in all, or a path under game/ over 1000
// bytes. game/ counts beside /output's own 1000-entry cap, its screenshots/
// and dossier.json, so leave them room.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print them all and exit 1. The
  // grader keeps a run's output from you, so a local run is where you read
  // this before you submit.
  for (const refusal of refusalLines(out, caps)) console.error(refusal);
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line each:
 * a cap with the path over it and what was measured, or another rule a file
 * breaks. Reads only directory listings and each screenshot's first bytes.
 */
function refusalLines(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string) => {
    let items;
    try {
      items = readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel} cannot be read`);
      return;
    }
    for (const item of items) {
      entries += 1;
      const childRel = rel === '' ? item.name : `${rel}/${item.name}`;
      if (Buffer.byteLength(childRel) > caps.game_path_max_bytes) {
        found.push(`dossier cap: game/${childRel} path is ${Buffer.byteLength(childRel)} bytes, over ${caps.game_path_max_bytes}`);
      }
      if (item.isDirectory()) {
        walk(join(path, item.name), childRel);
      } else if (item.isFile()) {
        bytes += lstatSync(join(path, item.name)).size;
      } else {
        found.push(`dossier: game/${childRel} is not a plain file or directory`);
      }
    }
  };
  try {
    if (!lstatSync(gameDir).isDirectory()) found.push('dossier: game/ is missing or not a directory');
    else walk(gameDir, '');
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  if (entries > caps.game_max_files) found.push(`dossier cap: game/ holds ${entries} entries, over ${caps.game_max_files}`);
  if (bytes > caps.game_max_bytes) found.push(`dossier cap: game/ is ${bytes} bytes, over ${caps.game_max_bytes}`);
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true }).filter((e) => e.isFile() && !e.name.startsWith('.'));
    if (shots.length > caps.screenshots.max) found.push(`dossier cap: ${shots.length} screenshots, over ${caps.screenshots.max}`);
    for (const shot of shots) {
      const size = lstatSync(join(shotsDir, shot.name)).size;
      if (size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: screenshots/${shot.name} is ${size} bytes, over ${caps.screenshots.max_bytes}`);
      }
      const head = readFileSync(join(shotsDir, shot.name)).subarray(0, 8);
      const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) found.push(`dossier: screenshots/${shot.name} is not a PNG or JPEG`);
    }
  } catch {
    found.push('dossier: screenshots/ cannot be read');
  }
  if (found.length === 0) found.push('dossier: buildDossier refused the entry (see its own message above)');
  return found;
}
