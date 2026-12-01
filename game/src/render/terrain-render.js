// Paints the island ground: soft biome colour fields in cached chunks, decals, and water glints.

import { TILE, WORLD_TILES } from '../core/config.js';
import { hash2, valueNoise } from '../core/rng.js';
import { BIOMES } from '../data/biomes.js';
import { viewRect } from './camera.js';
import { rect, oval, lines } from './pen.js';

const CHUNK_TILES = 16, CHUNK_PX = CHUNK_TILES * TILE, CELL = 4;
const cache = new Map();
const SOFTEN = [[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const COLORS = BIOMES.map((b) => [rgb(b.ground), rgb(b.alt)]);

function biomeIndexAt(t, px, py) {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  return tx < 0 || ty < 0 || tx >= t.n || ty >= t.n ? 0 : t.biome[ty * t.n + tx];
}

function bakeChunk(t, cx, cy) {
  const size = CHUNK_PX / CELL, seed = t.seed;
  const small = new OffscreenCanvas(size, size), sctx = small.getContext('2d');
  const img = sctx.createImageData(size, size);
  const n = (x, y, s, k) => valueNoise(x / s, y / s, seed + k) - 0.5;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const px = cx * CHUNK_PX + i * CELL + 2, py = cy * CHUNK_PX + j * CELL + 2;
      const jx = px + n(px, py, 37, 1) * 30 + n(px, py, 13, 5) * 22, jy = py + n(px, py, 37, 2) * 30 + n(px, py, 13, 6) * 22;
      const id = BIOMES[biomeIndexAt(t, jx, jy)].id, mix = n(px, py, 70, 3) + 0.5;
      const c = [0, 0, 0];
      for (const [ox, oy] of SOFTEN) {
        const [a, b] = COLORS[biomeIndexAt(t, jx + ox, jy + oy)];
        for (let k = 0; k < 3; k++) c[k] += (a[k] + (b[k] - a[k]) * mix) / SOFTEN.length;
      }
      const grain = (hash2(i + cx * 999, j + cy * 999, seed) - 0.5) * 10, patch = n(px, py, 160, 4) * 22;
      c[0] += grain + patch; c[1] += grain + patch; c[2] += grain + patch * 0.6;
      if (id === 'deep') {
        const e = t.elev[Math.min(t.n - 1, Math.floor(py / TILE)) * t.n + Math.min(t.n - 1, Math.floor(px / TILE))] || 0;
        const k = Math.max(0, Math.min(1, (0.2 - e) * 3));
        c[0] -= k * 14; c[1] -= k * 22; c[2] -= k * 18;
      }
      const shore = BIOMES[biomeIndexAt(t, px + 12, py)];
      if (id === 'shallows' && shore.walk && !shore.water) { c[0] += 30; c[1] += 30; c[2] += 25; }
      img.data.set([c[0], c[1], c[2], 255], (j * size + i) * 4);
    }
  }
  sctx.putImageData(img, 0, 0);
  const canvas = new OffscreenCanvas(CHUNK_PX, CHUNK_PX), ctx = canvas.getContext('2d');
  ctx.drawImage(small, 0, 0, CHUNK_PX, CHUNK_PX);
  paintDecals(ctx, t, cx, cy);
  return canvas;
}

const DECALS = {
  meadow: (c, x, y, h) => {
    lines(c, 'rgba(150,200,90,0.55)', 1.4, ...[0, 1, 2, 3].map((k) => [x + k * 3, y + 6, x + k * 4.5 - 2.25, y - 2]));
    if (h < 0.12) oval(c, h < 0.05 ? '#f4e27a' : '#f0a0c0', x + 4, y - 3, 2.2);
  },
  birchwood: (c, x, y) => lines(c, 'rgba(110,160,80,0.45)', 1.4, ...[0, 1, 2, 3].map((k) => [x + k * 3, y + 6, x + k * 4.5 - 2.25, y - 2])),
  pinewood: (c, x, y, h) => { if (h < 0.5) { rect(c, 'rgba(40,30,20,0.25)', x, y, 6, 1.5); rect(c, 'rgba(40,30,20,0.25)', x + 3, y + 4, 5, 1.5); } },
  fen: (c, x, y, h) => { if (h < 0.18) oval(c, 'rgba(40,70,80,0.55)', x, y, 10 + h * 30, 5 + h * 10); },
  stonecrown: (c, x, y, h) => { if (h < 0.4) oval(c, 'rgba(60,58,52,0.4)', x, y, 1.5 + h * 3); },
  strand: (c, x, y, h) => { if (h < 0.4) oval(c, 'rgba(255,250,230,0.6)', x, y, 1.5 + h * 3); },
  ashwaste: (c, x, y, h) => {
    if (h > 0.3) return;
    lines(c, 'rgba(30,20,18,0.6)', 1.5, [x - 8, y, x - 2, y + 3, x + 5, y - 2, x + 10, y + 2]);
    if (h < 0.08) rect(c, 'rgba(255,110,40,0.8)', x - 1, y + 1, 3, 2);
  },
  frostpeak: (c, x, y, h) => {
    if (h > 0.35) return;
    rect(c, 'rgba(255,255,255,0.8)', x, y, 2, 2);
    oval(c, 'rgba(150,180,210,0.35)', x + 6, y + 4, 8, 3);
  },
};

function paintDecals(ctx, t, cx, cy) {
  for (let ty = 0; ty < CHUNK_TILES; ty++) {
    for (let tx = 0; tx < CHUNK_TILES; tx++) {
      const gx = cx * CHUNK_TILES + tx, gy = cy * CHUNK_TILES + ty;
      if (gx >= WORLD_TILES || gy >= WORLD_TILES) continue;
      const draw = DECALS[BIOMES[t.biome[gy * t.n + gx]].id], h = hash2(gx, gy, t.seed + 77);
      if (draw && h < 0.7) draw(ctx, tx * TILE + hash2(gx, gy, t.seed + 78) * TILE, ty * TILE + hash2(gx, gy, t.seed + 79) * TILE, h);
    }
  }
}

const chunk = (G, cx, cy) => {
  const key = `${G.seed}:${cx}:${cy}`;
  if (!cache.has(key)) cache.set(key, bakeChunk(G.terrain, cx, cy));
  return cache.get(key);
};

export function drawTerrain(ctx, G, time) {
  const v = viewRect(G.cam);
  for (let cy = Math.max(0, Math.floor(v.y0 / CHUNK_PX)); cy <= Math.floor(v.y1 / CHUNK_PX); cy++) {
    for (let cx = Math.max(0, Math.floor(v.x0 / CHUNK_PX)); cx <= Math.floor(v.x1 / CHUNK_PX); cx++) ctx.drawImage(chunk(G, cx, cy), cx * CHUNK_PX, cy * CHUNK_PX);
  }
  const t = G.terrain;
  ctx.strokeStyle = 'rgba(200,235,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let ty = Math.max(0, Math.floor(v.y0 / TILE)); ty <= Math.min(t.n - 1, v.y1 / TILE); ty++) {
    for (let tx = Math.max(0, Math.floor(v.x0 / TILE)); tx <= Math.min(t.n - 1, v.x1 / TILE); tx++) {
      const b = BIOMES[t.biome[ty * t.n + tx]], h = hash2(tx, ty, 5);
      const phase = (time * 0.6 + h * 10) % 3;
      if ((b.walk && !b.water) || h > 0.3 || phase > 1.6) continue;
      const x = tx * TILE + h * 20, y = ty * TILE + 10 + hash2(tx, ty, 6) * 12, w = 6 + Math.sin(phase * 2) * 5;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 2, x + w, y);
    }
  }
  ctx.stroke();
}

export function preloadChunksAround(G, x, y, r) {
  for (let cy = Math.max(0, Math.floor((y - r) / CHUNK_PX)); cy <= Math.floor((y + r) / CHUNK_PX); cy++) {
    for (let cx = Math.max(0, Math.floor((x - r) / CHUNK_PX)); cx <= Math.floor((x + r) / CHUNK_PX); cx++) chunk(G, cx, cy);
  }
}
