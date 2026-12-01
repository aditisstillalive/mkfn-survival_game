// The crafting tree (C): four station tiers of recipes with icon costs, and the 24-slot pack.

import { ITEMS } from '../data/items.js';
import { RECIPES, TIERS } from '../data/recipes.js';
import { STRUCTURES } from '../data/structures.js';
import { stationsNear, craft } from '../systems/crafting.js';
import { drawItemIcon } from '../render/item-icons.js';
import { woodPanel, parchment, text, roundRect, hit } from './theme.js';

const box = (ctx, x, y, w, h, fill, stroke, lw = 1.5) => {
  ctx.fillStyle = fill;
  roundRect(ctx, x, y, w, h, 5); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
};

export function drawCraftPanel(ctx, G, W, H) {
  const x = 14, y = 226, w = W - 254, h = H - 226 - 128, inv = G.player.inv;
  woodPanel(ctx, x, y, w, h, 0.95);
  const stations = stationsNear(G);
  text(ctx, 'CRAFTING', x + 22, y + 26, 22, '#ffd27a');
  text(ctx, `${RECIPES.length} recipes · ${TIERS.length} stations · ${Object.keys(ITEMS).length} items · ${Object.keys(STRUCTURES).length} structures`, x + 150, y + 27, 15, '#e8d8b8', 'left', 'normal');
  text(ctx, 'click to craft · C to close', x + w - 18, y + 27, 13, 'rgba(232,216,184,0.7)', 'right', 'normal');
  const packW = 220, colW = (w - packW - 34) / TIERS.length;
  const rowH = Math.min(50, (h - 96) / Math.max(...TIERS.map((t) => RECIPES.filter((r) => r.tier === t.id).length))), k = rowH / 50;
  TIERS.forEach((tier, ti) => {
    const cx = x + 16 + ti * colW, cy = y + 50, near = stations.has(tier.id);
    box(ctx, cx, cy, colW - 10, h - 64, near ? 'rgba(120,170,80,0.18)' : 'rgba(0,0,0,0.25)');
    text(ctx, tier.name.toUpperCase(), cx + 12, cy + 16, 15, near ? '#c8f0a0' : '#c8b8a0');
    text(ctx, near ? 'NEAR' : `build a ${STRUCTURES[tier.station].name}`, cx + colW - 22, cy + 16, 11, near ? '#9fe080' : '#e09080', 'right', 'normal');
    RECIPES.filter((r) => r.tier === tier.id).forEach((r, ri) => {
      const ry = cy + 30 + ri * rowH, ok = near && inv.has(r.cost);
      box(ctx, cx + 6, ry, colW - 22, rowH - 3, ok ? 'rgba(255,200,110,0.24)' : 'rgba(0,0,0,0.32)', ok ? '#ffd27a' : null, 2);
      ctx.globalAlpha = ok ? 1 : 0.6;
      drawItemIcon(ctx, r.out, cx + 24, ry + rowH / 2 - 1, 30 * k + 2);
      text(ctx, `${ITEMS[r.out].name}${r.n > 1 ? ` ×${r.n}` : ''}`, cx + 44, ry + 12 * k + 1, 13, ok ? '#fff3c4' : '#d8c8b0');
      Object.entries(r.cost).forEach(([id, n], ci) => {
        drawItemIcon(ctx, id, cx + 51 + ci * 32, ry + 32 * k, 15);
        text(ctx, String(n), cx + 60 + ci * 32, ry + 33 * k, 11, inv.count(id) >= n ? '#a8f088' : '#ff8a7a');
      });
      ctx.globalAlpha = 1;
      hit(G, cx + 6, ry, colW - 22, rowH - 3, () => craft(G, r));
    });
  });
  drawPack(ctx, G, x + w - packW - 12, y + 50, packW, h - 64);
}

function drawPack(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  text(ctx, `PACK ${G.player.inv.usedSlots()}/24`, x + 12, y + 16, 14, '#4a2f1a', 'left', 'bold', false);
  const cell = Math.min(50, (h - 36) / 6), ox = x + (w - 4 * cell) / 2;
  G.player.inv.slots.forEach((s, i) => {
    const sx = ox + (i % 4) * cell, sy = y + 30 + Math.floor(i / 4) * cell;
    box(ctx, sx + 2, sy + 2, cell - 4, cell - 4, i < 8 ? 'rgba(52,32,16,0.85)' : 'rgba(64,42,22,0.7)', 'rgba(30,18,8,0.9)');
    if (!s) return;
    drawItemIcon(ctx, s.id, sx + cell / 2, sy + cell / 2, cell * 0.64);
    if (s.n > 1) text(ctx, String(s.n), sx + cell - 6, sy + cell - 10, 13, '#fff', 'right');
  });
}
