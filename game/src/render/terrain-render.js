// Paints the island ground: soft-edged biome colour fields baked into cached 512px chunks, ground
// decals per biome, and animated glints on the water.

import { TILE, WORLD_TILES } from '../core/config.js';
import { hash2, valueNoise } from '../core/rng.js';
import { BIOMES } from '../data/biomes.js';
import { viewRect } from './camera.js';

const CHUNK_TILES = 16;
const CHUNK_PX = CHUNK_TILES * TILE;
const CELL = 4;
const cache = new Map();
const SOFTEN = [[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]];

const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const COLORS = BIOMES.map((b) => ({ a: rgb(b.ground), b: rgb(b.alt) }));

function biomeIndexAt(terrain, px, py) {
  const tx = Math.floor(px / TILE), ty = Math.floor(py / TILE);
  if (tx < 0 || ty < 0 || tx >= terrain.n || ty >= terrain.n) return 0;
  return terrain.biome[ty * terrain.n + tx];
}

function bakeChunk(terrain, cx, cy) {
  const size = CHUNK_PX / CELL;
  const small = new OffscreenCanvas(size, size);
  const sctx = small.getContext('2d');
  const img = sctx.createImageData(size, size);
  const seed = terrain.seed;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const px = cx * CHUNK_PX + i * CELL + 2, py = cy * CHUNK_PX + j * CELL + 2;
      const jx = (valueNoise(px / 37, py / 37, seed + 1) - 0.5) * 30 + (valueNoise(px / 13, py / 13, seed + 5) - 0.5) * 22;
      const jy = (valueNoise(px / 37, py / 37, seed + 2) - 0.5) * 30 + (valueNoise(px / 13, py / 13, seed + 6) - 0.5) * 22;
      const bi = biomeIndexAt(terrain, px + jx, py + jy);
      const mix = valueNoise(px / 70, py / 70, seed + 3);
      // four nearby samples averaged, so biome borders feather instead of stepping tile by tile
      let r = 0, g = 0, b = 0;
      for (const [ox, oy] of SOFTEN) {
        const col = COLORS[biomeIndexAt(terrain, px + jx + ox, py + jy + oy)];
        r += col.a[0] + (col.b[0] - col.a[0]) * mix;
        g += col.a[1] + (col.b[1] - col.a[1]) * mix;
        b += col.a[2] + (col.b[2] - col.a[2]) * mix;
      }
      const grain = (hash2(i + cx * 999, j + cy * 999, seed) - 0.5) * 10;
      const patch = (valueNoise(px / 160, py / 160, seed + 4) - 0.5) * 22;
      r = r / SOFTEN.length + grain + patch;
      g = g / SOFTEN.length + grain + patch;
      b = b / SOFTEN.length + grain + patch * 0.6;
      if (BIOMES[bi].id === 'deep') {
        const e = terrain.elev[Math.min(terrain.n - 1, Math.floor(py / TILE)) * terrain.n + Math.min(terrain.n - 1, Math.floor(px / TILE))] || 0;
        const k = Math.max(0, Math.min(1, (0.2 - e) * 3));
        r -= k * 14; g -= k * 22; b -= k * 18;
      }
      if (BIOMES[bi].id === 'shallows') {
        const landNear = BIOMES[biomeIndexAt(terrain, px + 12, py)].walk && !BIOMES[biomeIndexAt(terrain, px + 12, py)].water;
        if (landNear) { r += 30; g += 30; b += 25; }
      }
      const o = (j * size + i) * 4;
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
  }
  sctx.putImageData(img, 0, 0);
  const canvas = new OffscreenCanvas(CHUNK_PX, CHUNK_PX);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(small, 0, 0, CHUNK_PX, CHUNK_PX);
  paintDecals(ctx, terrain, cx, cy);
  return canvas;
}

function paintDecals(ctx, terrain, cx, cy) {
  const seed = terrain.seed;
  for (let ty = 0; ty < CHUNK_TILES; ty++) {
    for (let tx = 0; tx < CHUNK_TILES; tx++) {
      const gx = cx * CHUNK_TILES + tx, gy = cy * CHUNK_TILES + ty;
      if (gx >= WORLD_TILES || gy >= WORLD_TILES) continue;
      const id = BIOMES[terrain.biome[gy * terrain.n + gx]].id;
      const h = hash2(gx, gy, seed + 77);
      const x = tx * TILE + hash2(gx, gy, seed + 78) * TILE, y = ty * TILE + hash2(gx, gy, seed + 79) * TILE;
      if ((id === 'meadow' || id === 'birchwood') && h < 0.7) {
        ctx.strokeStyle = id === 'meadow' ? 'rgba(150,200,90,0.55)' : 'rgba(110,160,80,0.45)';
        ctx.lineWidth = 1.4;
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.moveTo(x + k * 3, y + 6);
          ctx.lineTo(x + k * 3 + (k - 1.5) * 1.5, y - 2);
          ctx.stroke();
        }
        if (id === 'meadow' && h < 0.12) {
          ctx.fillStyle = h < 0.05 ? '#f4e27a' : '#f0a0c0';
          ctx.beginPath(); ctx.arc(x + 4, y - 3, 2.2, 0, 7); ctx.fill();
        }
      } else if (id === 'pinewood' && h < 0.5) {
        ctx.fillStyle = 'rgba(40,30,20,0.25)';
        ctx.fillRect(x, y, 6, 1.5);
        ctx.fillRect(x + 3, y + 4, 5, 1.5);
      } else if (id === 'fen' && h < 0.18) {
        ctx.fillStyle = 'rgba(40,70,80,0.55)';
        ctx.beginPath(); ctx.ellipse(x, y, 10 + h * 30, 5 + h * 10, 0, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(160,200,200,0.25)';
        ctx.stroke();
      } else if ((id === 'stonecrown' || id === 'strand') && h < 0.4) {
        ctx.fillStyle = id === 'strand' ? 'rgba(255,250,230,0.6)' : 'rgba(60,58,52,0.4)';
        ctx.beginPath(); ctx.arc(x, y, 1.5 + h * 3, 0, 7); ctx.fill();
      } else if (id === 'ashwaste' && h < 0.3) {
        ctx.strokeStyle = 'rgba(30,20,18,0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x - 2, y + 3); ctx.lineTo(x + 5, y - 2); ctx.lineTo(x + 10, y + 2); ctx.stroke();
        if (h < 0.08) { ctx.fillStyle = 'rgba(255,110,40,0.8)'; ctx.fillRect(x - 1, y + 1, 3, 2); }
      } else if (id === 'frostpeak' && h < 0.35) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = 'rgba(150,180,210,0.35)';
        ctx.beginPath(); ctx.ellipse(x + 6, y + 4, 8, 3, 0, 0, 7); ctx.fill();
      }
    }
  }
}

export function drawTerrain(ctx, G, time) {
  const v = viewRect(G.cam);
  const c0 = Math.max(0, Math.floor(v.x0 / CHUNK_PX)), c1 = Math.floor(v.x1 / CHUNK_PX);
  const r0 = Math.max(0, Math.floor(v.y0 / CHUNK_PX)), r1 = Math.floor(v.y1 / CHUNK_PX);
  for (let cy = r0; cy <= r1; cy++) {
    for (let cx = c0; cx <= c1; cx++) {
      const key = `${G.seed}:${cx}:${cy}`;
      let chunk = cache.get(key);
      if (!chunk) {
        chunk = bakeChunk(G.terrain, cx, cy);
        cache.set(key, chunk);
      }
      ctx.drawImage(chunk, cx * CHUNK_PX, cy * CHUNK_PX);
    }
  }
  drawWaterGlints(ctx, G, v, time);
}

function drawWaterGlints(ctx, G, v, time) {
  const t = G.terrain;
  ctx.strokeStyle = 'rgba(200,235,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let ty = Math.max(0, Math.floor(v.y0 / TILE)); ty <= Math.min(t.n - 1, v.y1 / TILE); ty++) {
    for (let tx = Math.max(0, Math.floor(v.x0 / TILE)); tx <= Math.min(t.n - 1, v.x1 / TILE); tx++) {
      const b = BIOMES[t.biome[ty * t.n + tx]];
      if (b.walk && !b.water) continue;
      const h = hash2(tx, ty, 5);
      if (h > 0.3) continue;
      const phase = (time * 0.6 + h * 10) % 3;
      if (phase > 1.6) continue;
      const x = tx * TILE + h * 20, y = ty * TILE + 10 + hash2(tx, ty, 6) * 12;
      const w = 6 + Math.sin(phase * 2) * 5;
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + w / 2, y - 2, x + w, y);
    }
  }
  ctx.stroke();
}

export function preloadChunksAround(G, x, y, r) {
  for (let cy = Math.floor((y - r) / CHUNK_PX); cy <= Math.floor((y + r) / CHUNK_PX); cy++) {
    for (let cx = Math.floor((x - r) / CHUNK_PX); cx <= Math.floor((x + r) / CHUNK_PX); cx++) {
      if (cx < 0 || cy < 0) continue;
      const key = `${G.seed}:${cx}:${cy}`;
      if (!cache.has(key)) cache.set(key, bakeChunk(G.terrain, cx, cy));
    }
  }
}
