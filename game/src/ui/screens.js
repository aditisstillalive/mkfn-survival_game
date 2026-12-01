// Full-screen moments: the title card, the light going out (death), and the Beacon kindled (victory).

import { NIGHTS_TO_WIN } from '../core/config.js';
import { CREATURES } from '../data/creatures.js';
import { woodPanel, text } from './theme.js';

export function drawTitle(ctx, W, H, time) {
  ctx.fillStyle = 'rgba(8,8,20,0.55)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  text(ctx, 'KINDLEWILD', cx, H * 0.26, 84, '#ffcf6a', 'center');
  text(ctx, 'Keep the flame. Outlast the Gloam.', cx, H * 0.26 + 62, 24, '#f4e6c8', 'center', 'normal');
  woodPanel(ctx, cx - 300, H * 0.44, 600, 236);
  const lines = [
    ['WASD', 'walk  ·  Shift sprint'],
    ['Mouse', 'aim  ·  Left swing / gather  ·  Right eat / use'],
    ['E', 'use: drink, pick, feed fire, sleep in tent'],
    ['C / B / J', 'craft  ·  build  ·  journal'],
    ['1-8 · wheel', 'hotbar  ·  R eat best food  ·  M mute'],
    ['Goal', `survive ${NIGHTS_TO_WIN} nights, then kindle the Beacon`],
  ];
  lines.forEach(([k, v], i) => {
    text(ctx, k, cx - 150, H * 0.44 + 34 + i * 33, 17, '#ffd27a', 'right');
    text(ctx, v, cx - 132, H * 0.44 + 34 + i * 33, 17, '#f4e6c8', 'left', 'normal');
  });
  const a = 0.6 + Math.sin(time * 3) * 0.4;
  text(ctx, 'Click or press any key to begin', cx, H * 0.44 + 270, 22, `rgba(255,230,170,${a})`, 'center');
}

export function drawEnd(ctx, G, W, H) {
  const won = G.mode === 'won';
  ctx.fillStyle = won ? 'rgba(40,20,70,0.55)' : 'rgba(30,0,0,0.6)';
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2;
  text(ctx, won ? 'THE BEACON BURNS' : 'THE LIGHT GOES OUT', cx, H * 0.28, 64, won ? '#d8c8ff' : '#ff8a6a', 'center');
  const s = G.stats;
  const slain = Object.values(s.slain).reduce((a, b) => a + b, 0);
  const gathered = Object.values(s.gathered).reduce((a, b) => a + b, 0);
  const built = Object.values(s.built).reduce((a, b) => a + b, 0);
  woodPanel(ctx, cx - 260, H * 0.38, 520, 220);
  const rows = [
    ['Days', String(G.clock.day)],
    ['Nights survived', `${G.clock.nightsSurvived}/${NIGHTS_TO_WIN}`],
    ['Resources gathered', String(gathered)],
    ['Things crafted', String(s.craftCount)],
    ['Structures built', String(built)],
    ['Creatures slain', String(slain)],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, cx - 20, H * 0.38 + 32 + i * 30, 18, '#f4e6c8', 'right', 'normal');
    text(ctx, v, cx + 10, H * 0.38 + 32 + i * 30, 18, '#ffd27a', 'left');
  });
  if (!won && G.player.lastHurtBy) text(ctx, `Last struck by: ${G.player.lastHurtBy}`, cx, H * 0.38 + 250, 16, '#ffb0a0', 'center', 'normal');
  text(ctx, 'Press Enter to begin a new vigil', cx, H * 0.38 + 290, 20, '#fff3c4', 'center');
}

export const creatureCount = () => Object.keys(CREATURES).length;
