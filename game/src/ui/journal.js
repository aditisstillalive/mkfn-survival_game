// The Lamplighter's journal (J): the road to the Beacon, the island atlas with its ten biomes,
// the bestiary of nine creatures, and the tally of the run so far.

import { NIGHTS_TO_WIN } from '../core/config.js';
import { OBJECTIVES } from '../data/objectives.js';
import { BIOMES } from '../data/biomes.js';
import { CREATURES, CREATURE_ORDER } from '../data/creatures.js';
import { drawCreature } from '../render/sprites-creatures.js';
import { islandImage } from './minimap.js';
import { woodPanel, parchment, text, roundRect } from './theme.js';

export function drawJournal(ctx, G, W, H, time) {
  const x = 14, y = 204, w = W - 254, h = H - 204 - 112;
  woodPanel(ctx, x, y, w, h, 0.95);
  text(ctx, "THE LAMPLIGHTER'S JOURNAL", x + 22, y + 26, 22, '#ffd27a');
  const done = OBJECTIVES.filter((o) => G.stats.done[o.id]).length;
  text(ctx, `Day ${G.clock.day}  ·  ${G.clock.nightsSurvived}/${NIGHTS_TO_WIN} nights  ·  ${done}/${OBJECTIVES.length} milestones  ·  J to close`, x + w - 18, y + 27, 14, '#e8d8b8', 'right', 'normal');
  const pw = (w - 48) / 3, ph = h - 62, py = y + 48;
  drawRoad(ctx, G, x + 12, py, pw, ph);
  drawAtlas(ctx, G, x + 24 + pw, py, pw, ph);
  drawBestiary(ctx, G, x + 36 + pw * 2, py, pw, ph, time);
}

function drawRoad(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  text(ctx, 'ROAD TO THE BEACON', x + 14, y + 18, 15, '#5a2f1a', 'left', 'bold', false);
  const rowH = Math.min(26, (h - 40) / OBJECTIVES.length);
  OBJECTIVES.forEach((o, i) => {
    const ry = y + 40 + i * rowH;
    const ok = G.stats.done[o.id];
    ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 14, ry - 7, 14, 14);
    if (ok) {
      ctx.strokeStyle = '#2a7a2a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 16, ry); ctx.lineTo(x + 20, ry + 5); ctx.lineTo(x + 28, ry - 7); ctx.stroke();
    }
    text(ctx, o.text, x + 36, ry, 13, ok ? '#3a5a2a' : '#3a2414', 'left', ok ? 'bold' : 'normal', false);
  });
}

function drawAtlas(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  text(ctx, 'ATLAS OF THE GLOAMREACH', x + 14, y + 18, 15, '#5a2f1a', 'left', 'bold', false);
  const size = Math.min(w - 28, h * 0.55);
  const mx = x + (w - size) / 2, my = y + 32;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(islandImage(G), mx, my, size, size);
  ctx.restore();
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2; ctx.strokeRect(mx, my, size, size);
  const k = size / G.terrain.n;
  for (const s of G.structs) { ctx.fillStyle = '#ff9a2e'; ctx.fillRect(mx + (s.x / 32) * k - 1.5, my + (s.y / 32) * k - 1.5, 3, 3); }
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000';
  ctx.beginPath(); ctx.arc(mx + (G.player.x / 32) * k, my + (G.player.y / 32) * k, 4, 0, 7); ctx.fill(); ctx.stroke();
  const visited = Object.keys(G.stats.biomesVisited).length;
  text(ctx, `${visited}/${BIOMES.length} biomes walked`, x + w / 2, my + size + 14, 13, '#5a2f1a', 'center', 'bold', false);
  const ly = my + size + 30, colW = (w - 20) / 2;
  BIOMES.forEach((b, i) => {
    const lx = x + 14 + (i % 2) * colW, lyy = ly + Math.floor(i / 2) * 18;
    ctx.fillStyle = b.ground; ctx.fillRect(lx, lyy - 6, 12, 12);
    ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 1; ctx.strokeRect(lx, lyy - 6, 12, 12);
    const seen = G.stats.biomesVisited[b.id];
    text(ctx, `${b.name}${seen ? ' ✓' : ''}`, lx + 18, lyy, 12, seen ? '#2a4a1a' : '#5a4a3a', 'left', seen ? 'bold' : 'normal', false);
  });
}

function drawBestiary(ctx, G, x, y, w, h, time) {
  parchment(ctx, x, y, w, h);
  const seen = CREATURE_ORDER.filter((t) => G.stats.seen[t]).length;
  text(ctx, `BESTIARY ${seen}/${CREATURE_ORDER.length}`, x + 14, y + 18, 15, '#5a2f1a', 'left', 'bold', false);
  const cols = 4, cw = (w - 20) / cols, ch = (h - 40) / Math.ceil(CREATURE_ORDER.length / cols);
  CREATURE_ORDER.forEach((type, i) => {
    const def = CREATURES[type];
    const cx = x + 10 + (i % cols) * cw, cy = y + 34 + Math.floor(i / cols) * ch;
    ctx.fillStyle = def.active === 'night' ? 'rgba(40,20,70,0.85)' : 'rgba(90,59,34,0.18)';
    roundRect(ctx, cx + 3, cy + 2, cw - 6, ch - 6, 6); ctx.fill();
    const known = G.stats.seen[type];
    ctx.save();
    ctx.beginPath(); ctx.rect(cx + 3, cy + 2, cw - 6, ch - 30); ctx.clip();
    const scale = def.r > 16 ? 0.8 : def.r > 12 ? 1 : 1.3;
    ctx.translate(cx + cw / 2 - 4, cy + ch - 38);
    ctx.scale(scale, scale);
    if (!known) ctx.filter = 'brightness(0)';
    drawCreature(ctx, { type, x: 0, y: 0, r: def.r, dir: 0, anim: time * 3, lunge: 0, flash: 0, hp: 1, maxHp: 1, angry: 0 }, time);
    ctx.filter = 'none';
    ctx.restore();
    const light = def.active === 'night';
    text(ctx, known ? def.name : '???', cx + cw / 2, cy + ch - 24, 12, light ? '#d8c8ff' : '#3a2414', 'center', 'bold', false);
    const slain = G.stats.slain[type] || 0;
    text(ctx, `${def.mood}${slain ? ` · ${slain} slain` : ''}`, cx + cw / 2, cy + ch - 11, 10, light ? '#b8a8e8' : '#6a4a2a', 'center', 'normal', false);
  });
}
