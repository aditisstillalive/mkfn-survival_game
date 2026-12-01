// Full-screen moments: the Kindlewild title card, the light going out, and the Beacon kindled.

import { NIGHTS_TO_WIN } from '../core/config.js';
import { woodPanel, text } from './theme.js';

const CONTROLS = [
  ['WASD', 'walk · Shift sprint'],
  ['Mouse', 'aim · Left swing / gather · Right eat / use'],
  ['E', 'use: drink, pick, feed fire, sleep in tent'],
  ['C / B / J', 'craft · build · journal'],
  ['1-8 · wheel', 'hotbar · R eat best food · M mute'],
  ['Goal', `survive ${NIGHTS_TO_WIN} nights, then kindle the Beacon`],
];

const table = (ctx, rows, cx, y, gap, kc, vc, size) => rows.forEach(([k, v], i) => {
  text(ctx, k, cx - gap, y + i * (size + 15), size, kc, 'right', 'normal');
  text(ctx, v, cx + 18 - gap, y + i * (size + 15), size, vc, 'left', 'normal');
});

export function drawTitle(ctx, W, H, time) {
  const cx = W / 2;
  ctx.fillStyle = 'rgba(8,8,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, 'KINDLEWILD', cx, H * 0.26, 84, '#ffcf6a', 'center');
  text(ctx, 'A Lamplighter on the Gloamreach. Keep the flame. Outlast the Gloam.', cx, H * 0.26 + 62, 22, '#f4e6c8', 'center', 'normal');
  woodPanel(ctx, cx - 300, H * 0.44, 600, 236);
  table(ctx, CONTROLS, cx, H * 0.44 + 34, 150, '#ffd27a', '#f4e6c8', 17);
  text(ctx, 'Click or press any key to begin', cx, H * 0.44 + 270, 22, `rgba(255,230,170,${0.6 + Math.sin(time * 3) * 0.4})`, 'center');
}

const total = (o) => String(Object.values(o).reduce((a, b) => a + b, 0));

export function drawEnd(ctx, G, W, H) {
  const won = G.mode === 'won', cx = W / 2, s = G.stats, y = H * 0.38;
  ctx.fillStyle = won ? 'rgba(40,20,70,0.55)' : 'rgba(30,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, won ? 'THE BEACON BURNS' : 'THE LIGHT GOES OUT', cx, H * 0.28, 64, won ? '#d8c8ff' : '#ff8a6a', 'center');
  woodPanel(ctx, cx - 260, y, 520, 220);
  table(ctx, [['Days', String(G.clock.day)], ['Nights survived', `${G.clock.nightsSurvived}/${NIGHTS_TO_WIN}`], ['Resources gathered', total(s.gathered)],
    ['Things crafted', String(s.craftCount)], ['Structures built', total(s.built)], ['Creatures slain', total(s.slain)]], cx, y + 32, 20, '#f4e6c8', '#ffd27a', 18);
  if (!won && G.player.lastHurtBy) text(ctx, `Last struck by: ${G.player.lastHurtBy}`, cx, y + 250, 16, '#ffb0a0', 'center', 'normal');
  text(ctx, 'Press Enter to begin a new vigil', cx, y + 290, 20, '#fff3c4', 'center');
}
