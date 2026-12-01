// Kindlewild — the make.fun entry program for "Make the best survival game".
//
// Kindlewild is an original top-down survival game set on the Gloamreach, a fog-bound island where
// the light dies every night. The Lamplighter gathers from 12 kinds of resource node across 10
// biomes, crafts from a 30-recipe tree over 4 stations, builds a camp from 18 structures, fishes,
// farms and sets snares, and keeps a fire fed through nights when the Gloam (creatures that shun
// light and gnaw at walls) rise, twice as many on every fourth night, the Gloamtide.
// Health, hunger, thirst, warmth and stamina; weather (rain, storm, fog, snow); 12 creatures;
// 14 milestones to the Beacon. Plain ES modules and canvas 2D under game/, no library, no network.
//
// This program hands the game in: it copies game/ and screenshots/ next to it into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json with the
// kit's buildDossier, the summary the judge reads.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's limits for this bounty (RULES.txt, "The gate").
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
}

// Plain-words reasons a dossier would be refused, checked before buildDossier so every problem
// is listed at once rather than only the first.
function preflight(): string[] {
  const problems: string[] = [];
  const shots = join(outDir, 'screenshots');
  const images = existsSync(shots) ? readdirSync(shots).filter((f) => !f.startsWith('.')).sort() : [];
  if (images.length < 3 || images.length > CAPS.screenshots!.max!) problems.push(`screenshots/ holds ${images.length} images (3 to 4 wanted)`);
  for (const name of images) {
    const bytes = statSync(join(shots, name)).size;
    if (bytes > CAPS.screenshots!.max_bytes!) problems.push(`screenshots/${name} is ${bytes} bytes (max ${CAPS.screenshots!.max_bytes})`);
  }
  if (!existsSync(join(outDir, 'game', 'index.html'))) problems.push('game/index.html is missing');
  return problems;
}

copyEntry();
const problems = preflight();
try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  console.log(`dossier.json written to ${outDir}${problems.length ? ` (warnings: ${problems.join('; ')})` : ''}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const p of problems) console.error(`  ${p}`);
  process.exitCode = 1;
}
