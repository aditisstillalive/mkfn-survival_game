// The minimap and island atlas: biome colours baked once, camp, creatures and the Lamplighter on top.

import { TILE } from '../core/config.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES } from '../data/creatures.js';
import { STRUCTURES } from '../data/structures.js';
import { woodPanel } from './theme.js';

let baked = null, bakedSeed = null;

export function islandImage(G) {
  if (bakedSeed === G.seed && baked) return baked;
  const n = G.terrain.n;
  baked = new OffscreenCanvas(n, n);
  const c = baked.getContext('2d');
  const img = c.createImageData(n, n);
  for (let i = 0; i < n * n; i++) {
    const hex = BIOMES[G.terrain.biome[i]].ground;
    img.data[i * 4] = parseInt(hex.slice(1, 3), 16);
    img.data[i * 4 + 1] = parseInt(hex.slice(3, 5), 16);
    img.data[i * 4 + 2] = parseInt(hex.slice(5, 7), 16);
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  bakedSeed = G.seed;
  return baked;
}

export const creatureDotColor = (type) => (type.startsWith('gloam') ? '#b48cff' : CREATURES[type].mood === 'hostile' ? '#ff4a3a' : CREATURES[type].mood === 'neutral' ? '#ffb03a' : '#f4f4e0');

// A square window of the map centred on the player; span is in tiles.
export function drawMinimap(ctx, G, x, y, size, span = 70) {
  woodPanel(ctx, x - 8, y - 8, size + 16, size + 16);
  const p = G.player;
  const ptx = p.x / TILE, pty = p.y / TILE;
  const sx = ptx - span / 2, sy = pty - span / 2;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, size, size); ctx.clip();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(islandImage(G), sx, sy, span, span, x, y, size, size);
  const k = size / span;
  const toMap = (wx, wy) => [x + (wx / TILE - sx) * k, y + (wy / TILE - sy) * k];
  for (const s of G.structs) {
    const [mx, my] = toMap(s.x, s.y);
    ctx.fillStyle = STRUCTURES[s.type].light ? '#ffb347' : '#d8c8a8';
    ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
  }
  const reveal = G.structs.some((s) => s.type === 'watchtower') ? 1600 : 900;
  for (const c of G.creatures) {
    if (Math.hypot(c.x - p.x, c.y - p.y) > reveal) continue;
    const [mx, my] = toMap(c.x, c.y);
    ctx.fillStyle = creatureDotColor(c.type);
    ctx.beginPath(); ctx.arc(mx, my, c.type === 'gloam_brute' ? 3.5 : 2.4, 0, 7); ctx.fill();
  }
  const [px, py] = toMap(p.x, p.y);
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px + Math.cos(p.angle) * 7, py + Math.sin(p.angle) * 7);
  ctx.lineTo(px + Math.cos(p.angle + 2.5) * 5, py + Math.sin(p.angle + 2.5) * 5);
  ctx.lineTo(px + Math.cos(p.angle - 2.5) * 5, py + Math.sin(p.angle - 2.5) * 5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
}
