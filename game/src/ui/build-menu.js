// The build menu (B): a strip of every structure with its cost; pick one, then click the ground.

import { STRUCTURES, BUILD_ORDER } from '../data/structures.js';
import { drawStructure } from '../render/sprites-camp.js';
import { drawItemIcon } from '../render/item-icons.js';
import { woodPanel, text, roundRect, hit } from './theme.js';

export function drawBuildMenu(ctx, G, W, H, time) {
  const card = 74, gap = 5, perRow = Math.ceil(BUILD_ORDER.length / 2);
  const w = perRow * (card + gap) + 15;
  const x0 = W / 2 - w / 2, y0 = H - 112 - 222;
  woodPanel(ctx, x0, y0, w, 216, 0.94);
  text(ctx, `BUILD · ${BUILD_ORDER.length} structures · click a card, then the ground · B to close`, W / 2, y0 - 12, 14, '#ffd27a', 'center');
  BUILD_ORDER.forEach((type, i) => {
    const def = STRUCTURES[type];
    const cx = x0 + 10 + (i % perRow) * (card + gap), cy = y0 + 8 + Math.floor(i / perRow) * 102;
    const sel = G.ui.buildType === type;
    const afford = G.player.inv.has(def.cost);
    ctx.fillStyle = sel ? 'rgba(255,190,90,0.35)' : 'rgba(0,0,0,0.35)';
    roundRect(ctx, cx, cy, card, 96, 6); ctx.fill();
    if (sel) { ctx.strokeStyle = '#ffcf6a'; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.save();
    ctx.beginPath(); ctx.rect(cx, cy, card, 58); ctx.clip();
    ctx.translate(cx + card / 2, cy + 50);
    const k = type === 'watchtower' || type === 'beacon' ? 0.48 : 0.85;
    ctx.scale(k, k);
    ctx.globalAlpha = afford ? 1 : 0.5;
    drawStructure(ctx, { type, x: 0, y: -14, hp: 1, maxHp: 1, fuel: 60, flash: 0, water: 50, id: i }, time);
    ctx.restore();
    text(ctx, def.name, cx + card / 2, cy + 64, 10.5, afford ? '#fff3c4' : '#c8a890', 'center');
    let ix = cx + 6;
    for (const [id, n] of Object.entries(def.cost)) {
      drawItemIcon(ctx, id, ix + 6, cy + 83, 13);
      text(ctx, String(n), ix + 13, cy + 84, 10, G.player.inv.count(id) >= n ? '#a8f088' : '#ff8a7a');
      ix += 22;
      if (ix > cx + card - 14) break;
    }
    hit(G, cx, cy, card, 96, () => { G.ui.buildType = type; });
  });
}
