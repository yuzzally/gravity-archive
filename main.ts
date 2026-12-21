// GRAVITY ARCHIVE, entry program (Node 22, standard library only).
// The game is the static site under game/: one archive room, three chained
// locks (keypad, twin dials, brass key), a star painting clue in plain
// sight, and a room that turns every time a lock opens. 62,208 seeded
// rooms (24 star orders x 144 dial settings x 6 hiding spots x 3 code
// patterns), 27 hotspots, 4 gravities, offline, keyboard and mouse.
//
// This program hands the game in: it copies game/ and screenshots/ beside
// this file to /output and writes /output/dossier.json with the vendored
// make.fun library, unchanged. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: 4 screenshots of at most 256 KiB, game/ within its
// file and byte limits, dossier text capped so the judge view stays small.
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
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`gravity-archive: dossier ${dossier.length} bytes -> ${join(out, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.message}`);
  process.exitCode = 1;
}
