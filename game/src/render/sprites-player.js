// The Lamplighter: hooded teal cloak, brass lamp-badge, walking legs, the held item swung in an arc.

import { ITEMS } from '../data/items.js';
import { drawItemIcon } from './item-icons.js';
import { shadow } from './sprites-nature.js';
import { drawFlame } from './sprites-camp.js';

export function drawPlayer(ctx, p, held, time) {
  const swing = p.swingT > 0 ? 1 - p.swingT / 0.24 : -1;
  const facing = Math.cos(p.angle) < 0 ? -1 : 1;
  const bob = p.moving ? Math.abs(Math.sin(p.step)) * 2 : 0;
  const behind = Math.sin(p.angle) < -0.3;
  shadow(ctx, p.x, p.y + 3, 12, 5);
  if (behind) drawHeld(ctx, p, held, swing, time);
  ctx.save();
  ctx.translate(p.x, p.y - bob);
  if (p.flash > 0) ctx.filter = 'brightness(3) saturate(0.2)';
  if (p.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.6;
  // legs
  ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const s = p.moving ? Math.sin(p.step) * 4 : 0;
  ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-4 + s, 4); ctx.moveTo(4, -4); ctx.lineTo(4 - s, 4); ctx.stroke();
  // cloak
  ctx.fillStyle = '#2b6f6a';
  ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-8, -20); ctx.lineTo(8, -20); ctx.lineTo(10, -2); ctx.quadraticCurveTo(0, 2, -10, -2); ctx.fill();
  ctx.fillStyle = '#e0a03a';
  ctx.fillRect(-10, -5, 20, 2.5);
  ctx.fillStyle = '#ffcf6a';
  ctx.beginPath(); ctx.arc(facing * 3, -13, 2.5, 0, 7); ctx.fill();
  // hood and face
  ctx.fillStyle = '#245d59';
  ctx.beginPath(); ctx.arc(0, -25, 8.5, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(facing * 2.5, -24, 5, 0, 7); ctx.fill();
  ctx.fillStyle = '#1b120c';
  ctx.fillRect(facing * 4.5 - 0.8, -25.5, 1.6, 2);
  ctx.fillStyle = '#1d4a47';
  ctx.beginPath(); ctx.arc(-facing * 2, -28, 7, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.restore();
  if (!behind) drawHeld(ctx, p, held, swing, time);
  if (swing >= 0 && held !== 'bow') {
    ctx.strokeStyle = `rgba(255,250,230,${0.7 * (1 - swing)})`;
    ctx.lineWidth = 5;
    const a0 = p.angle - 1.1 * p.swingSide, a1 = p.angle - 1.1 * p.swingSide + 2.2 * swing * p.swingSide;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 12, 34, Math.min(a0, a1), Math.max(a0, a1));
    ctx.stroke();
  }
}

function drawHeld(ctx, p, held, swing, time) {
  if (!held) return;
  const def = ITEMS[held];
  let a = p.angle;
  if (swing >= 0) a += (-1.1 + 2.2 * swing) * p.swingSide;
  const hx = p.x + Math.cos(a) * 14, hy = p.y - 12 + Math.sin(a) * 12;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(a + Math.PI / 4);
  drawItemIcon(ctx, held, 0, 0, 22);
  ctx.restore();
  if (def.light) drawFlame(ctx, hx + Math.cos(a) * 6, hy + Math.sin(a) * 6 - 4, held === 'lantern' ? 3 : 5, time, 7);
}
