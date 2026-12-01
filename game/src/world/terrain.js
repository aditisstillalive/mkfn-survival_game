// Island terrain: elevation, moisture and heat noise fields folded into the ten Gloamreach biomes.

import { WORLD_TILES, TILE } from '../core/config.js';
import { fbm } from '../core/rng.js';
import { BIOMES, BIOME_INDEX } from '../data/biomes.js';

export function generateTerrain(seed) {
  const n = WORLD_TILES;
  const biome = new Uint8Array(n * n);
  const elev = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x / n) * 2 - 1, ny = (y / n) * 2 - 1;
      const edge = Math.pow(Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6), 1 / 2.6);
      const e = fbm(x / 30, y / 30, seed, 5) * 1.05 + 0.36 - edge * 0.78;
      const m = fbm(x / 24 + 50, y / 24 - 20, seed + 11, 4);
      const heat = fbm(x / 46, y / 46, seed + 23, 3) * 0.55 + (y / n) * 0.55;
      elev[y * n + x] = e;
      biome[y * n + x] = BIOME_INDEX[pickBiome(e, m, heat)];
    }
  }
  return { seed, n, biome, elev };
}

function pickBiome(e, m, heat) {
  if (e < 0.2) return 'deep';
  if (e < 0.26) return 'shallows';
  if (e < 0.3) return 'strand';
  if (e > 0.72) return heat < 0.52 ? 'frostpeak' : 'stonecrown';
  if (e > 0.64) return heat < 0.34 ? 'frostpeak' : 'stonecrown';
  if (heat > 0.66 && m < 0.52) return 'ashwaste';
  if (m > 0.58 && e < 0.46) return 'fen';
  if (m > 0.5) return heat < 0.5 ? 'pinewood' : 'birchwood';
  if (m > 0.43) return 'birchwood';
  return 'meadow';
}

export function biomeAtTile(terrain, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= terrain.n || ty >= terrain.n) return BIOMES[0];
  return BIOMES[terrain.biome[ty * terrain.n + tx]];
}

export function biomeAt(terrain, px, py) {
  return biomeAtTile(terrain, Math.floor(px / TILE), Math.floor(py / TILE));
}

export function isWalkable(terrain, px, py) {
  return biomeAt(terrain, px, py).walk;
}

// The landing spot: the walkable tile nearest the island's heart whose biome is gentle.
export function findSpawn(terrain, prefer = ['meadow', 'birchwood']) {
  const n = terrain.n, c = n / 2;
  for (let r = 0; r < n / 2; r++) {
    for (let a = 0; a < Math.max(8, r * 6); a++) {
      const ang = (a / Math.max(8, r * 6)) * Math.PI * 2;
      const tx = Math.round(c + Math.cos(ang) * r), ty = Math.round(c + Math.sin(ang) * r);
      if (prefer.includes(biomeAtTile(terrain, tx, ty).id)) return { x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE };
    }
  }
  return { x: c * TILE, y: c * TILE };
}
