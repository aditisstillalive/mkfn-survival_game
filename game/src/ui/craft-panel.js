// The crafting tree (C): four station tiers side by side, every recipe with its cost in icons,
// green when it can be made here and now, and the 24-slot pack beside it.

import { ITEMS } from '../data/items.js';
import { RECIPES, TIERS } from '../data/recipes.js';
import { STRUCTURES } from '../data/structures.js';
import { stationsNear, craft } from '../systems/crafting.js';
import { drawItemIcon } from '../render/item-icons.js';
import { woodPanel, parchment, text, roundRect, hit } from './theme.js';

export function drawCraftPanel(ctx, G, W, H) {
  const x = 14, y = 204, w = W - 254, h = H - 204 - 112;
  woodPanel(ctx, x, y, w, h, 0.95);
  const stations = stationsNear(G);
  text(ctx, 'CRAFTING', x + 22, y + 26, 22, '#ffd27a');
  const items = Object.keys(ITEMS).length;
  text(ctx, `${RECIPES.length} recipes  ·  ${TIERS.length} stations  ·  ${items} items  ·  ${Object.keys(STRUCTURES).length} structures`, x + 150, y + 27, 15, '#e8d8b8', 'left', 'normal');
  text(ctx, 'click a recipe to craft  ·  C to close', x + w - 18, y + 27, 13, 'rgba(232,216,184,0.7)', 'right', 'normal');

  const packW = 230;
  const colsW = w - packW - 34;
  const colW = colsW / TIERS.length;
  TIERS.forEach((tier, ti) => {
    const cx = x + 16 + ti * colW, cy = y + 50;
    const near = stations.has(tier.id);
    ctx.fillStyle = near ? 'rgba(120,170,80,0.18)' : 'rgba(0,0,0,0.25)';
    roundRect(ctx, cx, cy, colW - 10, h - 64, 6); ctx.fill();
    text(ctx, tier.name.toUpperCase(), cx + 12, cy + 16, 15, near ? '#c8f0a0' : '#c8b8a0');
    text(ctx, near ? 'NEAR' : tier.station ? `build a ${STRUCTURES[tier.station].name}` : '', cx + colW - 22, cy + 16, 11, near ? '#9fe080' : '#e09080', 'right', 'normal');
    const list = RECIPES.filter((r) => r.tier === tier.id);
    const rowH = Math.min(50, (h - 104) / Math.max(...TIERS.map((t) => RECIPES.filter((r) => r.tier === t.id).length)));
    const k = rowH / 50;
    list.forEach((r, ri) => {
      const ry = cy + 30 + ri * rowH;
      const afford = G.player.inv.has(r.cost);
      const ok = afford && near;
      ctx.fillStyle = ok ? 'rgba(255,220,140,0.16)' : 'rgba(0,0,0,0.2)';
      roundRect(ctx, cx + 6, ry, colW - 22, rowH - 3, 5); ctx.fill();
      if (ok) { ctx.strokeStyle = 'rgba(255,210,120,0.6)'; ctx.lineWidth = 1.5; ctx.stroke(); }
      ctx.globalAlpha = near ? 1 : 0.55;
      drawItemIcon(ctx, r.out, cx + 24, ry + rowH / 2 - 1, 30 * k + 2);
      text(ctx, `${ITEMS[r.out].name}${r.n > 1 ? ` ×${r.n}` : ''}`, cx + 44, ry + 12 * k + 1, 13, ok ? '#fff3c4' : '#d8c8b0');
      let ix = cx + 44;
      for (const [id, n] of Object.entries(r.cost)) {
        const have = G.player.inv.count(id) >= n;
        drawItemIcon(ctx, id, ix + 7, ry + 32 * k, 15);
        text(ctx, String(n), ix + 16, ry + 33 * k, 11, have ? '#a8f088' : '#ff8a7a', 'left');
        ix += 32;
      }
      ctx.globalAlpha = 1;
      hit(G, cx + 6, ry, colW - 22, rowH - 3, () => craft(G, r));
    });
  });
  drawPack(ctx, G, x + w - packW - 12, y + 50, packW, h - 64);
}

export function drawPack(ctx, G, x, y, w, h) {
  parchment(ctx, x, y, w, h);
  text(ctx, `PACK ${G.player.inv.usedSlots()}/24`, x + 12, y + 16, 14, '#4a2f1a', 'left', 'bold', false);
  const cell = 50, cols = 4;
  const ox = x + (w - cols * cell) / 2;
  G.player.inv.slots.forEach((s, i) => {
    const sx = ox + (i % cols) * cell, sy = y + 32 + Math.floor(i / cols) * cell;
    ctx.fillStyle = i < 8 ? 'rgba(90,59,34,0.35)' : 'rgba(90,59,34,0.2)';
    roundRect(ctx, sx + 2, sy + 2, cell - 4, cell - 4, 5); ctx.fill();
    if (!s) return;
    drawItemIcon(ctx, s.id, sx + cell / 2, sy + cell / 2, 32);
    if (s.n > 1) text(ctx, String(s.n), sx + cell - 6, sy + cell - 10, 13, '#fff', 'right');
  });
}
