// The minimap and island atlas: biome colours baked once, camp, creatures and the Lamplighter on top.

import { TILE } from '../core/config.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES } from '../data/creatures.js';
import { STRUCTURES } from '../data/structures.js';
import { rect, oval, poly } from '../render/pen.js';
import { woodPanel } from './theme.js';

let baked = null, bakedSeed = null;

export function islandImage(G) {
  if (bakedSeed === G.seed) return baked;
  const n = G.terrain.n;
  baked = new OffscreenCanvas(n, n);
  const c = baked.getContext('2d'), img = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const hex = BIOMES[G.terrain.biome[i]].ground;
    img.data.set([1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).concat(255), i * 4);
  }
  c.putImageData(img, 0, 0);
  bakedSeed = G.seed;
  return baked;
}

const MOOD_DOTS = { hostile: '#ff4a3a', neutral: '#ffb03a', passive: '#f4f4e0' };
export const creatureDotColor = (type) => (type.startsWith('gloam') ? '#b48cff' : MOOD_DOTS[CREATURES[type].mood]);

export function drawMinimap(ctx, G, x, y, size, span = 70) {
  woodPanel(ctx, x - 8, y - 8, size + 16, size + 16);
  const p = G.player, sx = p.x / TILE - span / 2, sy = p.y / TILE - span / 2, k = size / span;
  const at = (o) => [x + (o.x / TILE - sx) * k, y + (o.y / TILE - sy) * k];
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, size, size); ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(islandImage(G), sx, sy, span, span, x, y, size, size);
  for (const s of G.structs) {
    const [mx, my] = at(s);
    const stone = s.type === 'stone_wall', d = stone ? 4 : 3;
    rect(ctx, STRUCTURES[s.type].light ? '#ffb347' : stone ? '#8f99a6' : '#d8c8a8', mx - d / 2, my - d / 2, d, d);
  }
  const reveal = G.structs.some((s) => s.type === 'watchtower') ? 1600 : 900;
  for (const c of G.creatures.filter((o) => Math.hypot(o.x - p.x, o.y - p.y) <= reveal)) {
    const [mx, my] = at(c);
    oval(ctx, creatureDotColor(c.type), mx, my, c.type === 'gloam_brute' ? 3.5 : 2.4);
  }
  const [px, py] = at(p), dir = (a, r) => [px + Math.cos(p.angle + a) * r, py + Math.sin(p.angle + a) * r];
  poly(ctx, '#fff', [...dir(0, 7), ...dir(2.5, 5), ...dir(-2.5, 5)]);
  ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
}
