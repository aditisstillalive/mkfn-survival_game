// The Lamplighter's journal (J): the road to the Beacon, the atlas of biomes, and the bestiary.

import { NIGHTS_TO_WIN, TILE } from '../core/config.js';
import { OBJECTIVES } from '../data/objectives.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES, CREATURE_ORDER } from '../data/creatures.js';
import { drawCreature } from '../render/sprites-creatures.js';
import { rect, oval, lines } from '../render/pen.js';
import { islandImage } from './minimap.js';
import { woodPanel, parchment, text, roundRect } from './theme.js';

const INK = '#3a2414', HEAD = '#5a2f1a';
const label = (ctx, s, x, y, size, col, align = 'left', weight = 'bold') => text(ctx, s, x, y, size, col, align, weight, false);

export function drawJournal(ctx, G, W, H, time) {
  const x = 14, y = 226, w = W - 254, h = H - 226 - 128;
  woodPanel(ctx, x, y, w, h, 0.95);
  text(ctx, "KINDLEWILD · THE LAMPLIGHTER'S JOURNAL", x + 22, y + 26, 20, '#ffd27a');
  const done = OBJECTIVES.filter((o) => G.stats.done[o.id]).length;
  text(ctx, `Day ${G.clock.day} · ${G.clock.nightsSurvived}/${NIGHTS_TO_WIN} nights · ${done}/${OBJECTIVES.length} milestones · J to close`, x + w - 18, y + 27, 13, '#e8d8b8', 'right', 'normal');
  const pw = (w - 48) / 3, ph = h - 62, py = y + 48;
  drawRoad(ctx, G, x + 12, py, pw, ph);
  drawAtlas(ctx, G, x + 24 + pw, py, pw, ph);
  drawBestiary(ctx, G, x + 36 + pw * 2, py, pw, ph, time);
}

function drawRoad(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  label(ctx, 'ROAD TO THE BEACON', x + 14, y + 18, 15, HEAD);
  const rowH = Math.min(26, (h - 40) / OBJECTIVES.length);
  OBJECTIVES.forEach((o, i) => {
    const ry = y + 40 + i * rowH, ok = G.stats.done[o.id];
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 14, ry - 7, 14, 14);
    if (ok) lines(ctx, '#2a7a2a', 3, [x + 16, ry, x + 20, ry + 5, x + 28, ry - 7]);
    label(ctx, o.text, x + 36, ry, 13, ok ? '#3a5a2a' : INK, 'left', ok ? 'bold' : 'normal');
  });
}

function drawAtlas(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  label(ctx, 'ATLAS OF THE GLOAMREACH', x + 14, y + 18, 15, HEAD);
  const size = Math.min(w - 28, h * 0.52), mx = x + (w - size) / 2, my = y + 32, k = size / G.terrain.n;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(islandImage(G), mx, my, size, size);
  ctx.imageSmoothingEnabled = true;
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; ctx.strokeRect(mx, my, size, size);
  for (const s of G.structs) rect(ctx, '#ff9a2e', mx + (s.x / TILE) * k - 1.5, my + (s.y / TILE) * k - 1.5, 3, 3);
  oval(ctx, '#fff', mx + (G.player.x / TILE) * k, my + (G.player.y / TILE) * k, 4);
  ctx.strokeStyle = '#000'; ctx.stroke();
  label(ctx, `${Object.keys(G.stats.biomesVisited).length}/${BIOMES.length} biomes walked`, x + w / 2, my + size + 14, 13, HEAD, 'center');
  const colW = (w - 20) / 2;
  BIOMES.forEach((b, i) => {
    const lx = x + 14 + (i % 2) * colW, ly = my + size + 30 + Math.floor(i / 2) * 18, seen = G.stats.biomesVisited[b.id];
    ctx.globalAlpha = seen ? 1 : 0.5;
    rect(ctx, b.ground, lx, ly - 6, 12, 12);
    ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.strokeRect(lx, ly - 6, 12, 12);
    ctx.globalAlpha = 1;
    label(ctx, `${b.name}${seen ? ' ✓' : ''}`, lx + 18, ly, 12, seen ? '#2a4a1a' : '#8c7b66', 'left', seen ? 'bold' : 'normal');
  });
}

function drawBestiary(ctx, G, x, y, w, h, time) {
  parchment(ctx, x, y, w, h);
  label(ctx, `BESTIARY ${CREATURE_ORDER.filter((t) => G.stats.seen[t]).length}/${CREATURE_ORDER.length}`, x + 14, y + 18, 15, HEAD);
  const cw = (w - 20) / 4, ch = (h - 40) / 3;
  CREATURE_ORDER.forEach((type, i) => {
    const def = CREATURES[type], night = def.active === 'night', known = G.stats.seen[type];
    const cx = x + 10 + (i % 4) * cw, cy = y + 34 + Math.floor(i / 4) * ch;
    ctx.fillStyle = night ? 'rgba(40,20,70,0.85)' : 'rgba(90,59,34,0.18)';
    roundRect(ctx, cx + 3, cy + 2, cw - 6, ch - 6, 6); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.rect(cx + 3, cy + 2, cw - 6, ch - 30); ctx.clip();
    const s = def.r > 16 ? 0.62 : def.r > 12 ? 0.85 : 1.1;
    ctx.translate(cx + cw / 2 - 2, cy + ch - 36);
    ctx.scale(s, s);
    if (!known) ctx.filter = 'brightness(0)';
    drawCreature(ctx, { type, x: 0, y: 0, r: def.r, dir: 0, anim: time * 3, lunge: 0, flash: 0, hp: 1, maxHp: 1 }, time);
    ctx.restore();
    const slain = G.stats.slain[type] || 0;
    label(ctx, known ? def.name : '???', cx + cw / 2, cy + ch - 24, 11.5, night ? '#efe4ff' : INK, 'center');
    label(ctx, `${def.mood}${slain ? ` · ${slain} slain` : ''}`, cx + cw / 2, cy + ch - 11, 10, night ? '#e0d4ff' : '#6a4a2a', 'center', 'normal');
  });
}
