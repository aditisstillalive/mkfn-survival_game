// The Lamplighter: hooded teal cloak, brass lamp-badge, an amber ground ring, the held item swung in an arc.

import { ITEMS } from '../data/items.js';
import { drawItemIcon } from './item-icons.js';
import { rect, oval, lines, shadow } from './pen.js';
import { drawFlame } from './sprites-camp.js';

export function drawPlayer(ctx, p, held, time) {
  const swing = p.swingT > 0 ? 1 - p.swingT / 0.24 : -1, f = Math.cos(p.angle) < 0 ? -1 : 1;
  const behind = Math.sin(p.angle) < -0.3, step = p.moving ? Math.sin(p.step) * 4 : 0;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(1.35, 1.35);
  shadow(ctx, 0, 3, 12, 5);
  ctx.strokeStyle = `rgba(255,200,90,${0.55 + Math.sin(time * 3) * 0.15})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 3, 15, 6, 0, 0, 7); ctx.stroke();
  if (behind) drawHeld(ctx, p, held, swing, time);
  ctx.save();
  ctx.translate(0, p.moving ? -Math.abs(Math.sin(p.step)) * 2 : 0);
  if (p.flash > 0) ctx.filter = 'brightness(3) saturate(0.2)';
  if (p.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.6;
  lines(ctx, '#3a2a20', 4, [-4, -4, -4 + step, 4], [4, -4, 4 - step, 4]);
  ctx.fillStyle = '#33867f';
  ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(10, -2); ctx.quadraticCurveTo(0, 2, -10, -2); ctx.fill();
  rect(ctx, '#f0b040', -10, -5, 20, 2.5);
  oval(ctx, '#ffd77a', f * 3, -13, 2.5);
  oval(ctx, '#2b736d', 0, -25, 8.5);
  oval(ctx, '#f0cca4', f * 2.5, -24, 5);
  rect(ctx, '#1b120c', f * 4.5 - 0.8, -25.5, 1.6, 2);
  ctx.fillStyle = '#215c58';
  ctx.beginPath(); ctx.arc(-f * 2, -28, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.restore();
  if (!behind) drawHeld(ctx, p, held, swing, time);
  if (swing >= 0 && held !== 'bow') {
    const a0 = p.angle - 1.1 * p.swingSide, a1 = a0 + 2.2 * swing * p.swingSide;
    ctx.shadowColor = '#fff3c4'; ctx.shadowBlur = 8;
    ctx.strokeStyle = `rgba(255,250,225,${0.9 * (1 - swing * 0.6)})`;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -12, 34, Math.min(a0, a1), Math.max(a0, a1)); ctx.stroke();
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

export function drawFishingLine(ctx, G, time) {
  const p = G.player, f = p.fishing;
  if (!f) return;
  const dip = f.t < 0.7 ? 4 : Math.sin(time * 3) * 1.5;
  ctx.strokeStyle = 'rgba(240,240,230,0.7)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(p.x + Math.cos(p.angle) * 22, p.y - 22); ctx.quadraticCurveTo((p.x + f.x) / 2, Math.max(p.y, f.y) + 6, f.x, f.y + dip); ctx.stroke();
  oval(ctx, '#e0473b', f.x, f.y + dip, 3.2);
  rect(ctx, '#fff', f.x - 1, f.y + dip - 4, 2, 2);
}

function drawHeld(ctx, p, held, swing, time) {
  if (!held) return;
  const a = p.angle + (swing >= 0 ? (-1.1 + 2.2 * swing) * p.swingSide : 0), hx = Math.cos(a) * 14, hy = -12 + Math.sin(a) * 12;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(a + Math.PI / 4);
  drawItemIcon(ctx, held, 0, 0, 22);
  ctx.restore();
  if (ITEMS[held].light) drawFlame(ctx, hx + Math.cos(a) * 6, hy + Math.sin(a) * 6 - 4, held === 'lantern' ? 3 : 5, time, 7);
}
