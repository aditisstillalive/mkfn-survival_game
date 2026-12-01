// The nine creatures, each with its own silhouette and colour so they read apart at a glance:
// hare, stag, boar, briar wolf, fen lurker, ash crawler, mossback bear, gloamling, gloam brute.

import { CREATURES } from '../data/creatures.js';
import { shadow } from './sprites-nature.js';

export const SPRITE_SCALE = 1.2;

const legs = (ctx, xs, y, len, phase, color, w = 3) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  xs.forEach((lx, i) => {
    const sw = Math.sin(phase + i * Math.PI) * 4;
    ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + sw, y + len); ctx.stroke();
  });
};

const ell = (ctx, x, y, rx, ry, color, rot = 0) => {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
};

const eye = (ctx, x, y, r, color, glow) => {
  if (glow) { ctx.shadowColor = color; ctx.shadowBlur = 10; }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
};

export function drawCreature(ctx, c, time) {
  const def = CREATURES[c.type];
  const flip = Math.cos(c.dir) < 0 ? -1 : 1;
  const ph = c.anim;
  const lunge = c.lunge * 6;
  ctx.save();
  ctx.translate(c.x, c.y);
  if (!c.type.startsWith('gloam') && c.type !== 'fen_lurker') shadow(ctx, 0, 2, c.r * 1.1, c.r * 0.4);
  ctx.scale(flip * SPRITE_SCALE, SPRITE_SCALE);
  ctx.translate(lunge, 0);
  if (c.flash > 0) ctx.filter = 'brightness(2.2) sepia(0.4)';
  DRAW[c.type](ctx, ph, time, c);
  ctx.filter = 'none';
  ctx.restore();
  if (c.hp < c.maxHp) {
    const w = Math.max(24, c.r * 2.2), k = Math.max(0, c.hp / c.maxHp), by = c.y - c.r * 2.6 - 10;
    ctx.fillStyle = 'rgba(0,0,0,0.65)'; ctx.fillRect(c.x - w / 2, by, w, 5);
    ctx.fillStyle = def.mood === 'hostile' ? '#e0473b' : '#e0b03a';
    ctx.fillRect(c.x - w / 2, by, w * k, 5);
  }
}

const DRAW = {
  hare(ctx, ph) {
    const hop = Math.abs(Math.sin(ph)) * 3;
    ell(ctx, 0, -6 - hop, 8, 5.5, '#c8a878');
    ell(ctx, 6, -10 - hop, 4, 3.5, '#c8a878');
    ell(ctx, 3, -17 - hop, 1.6, 5, '#b8946a', -0.4);
    ell(ctx, 5.5, -17 - hop, 1.6, 5, '#d8b48a', -0.2);
    ell(ctx, -8, -7 - hop, 2.5, 2.5, '#fff');
    eye(ctx, 8, -11 - hop, 1, '#111');
  },
  stag(ctx, ph) {
    legs(ctx, [-9, -5, 6, 10], -6, 12, ph, '#6a4228');
    ell(ctx, 0, -12, 15, 8, '#8a5a3a');
    ell(ctx, -2, -9, 10, 4, '#c8a888');
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath(); ctx.moveTo(9, -16); ctx.lineTo(16, -28); ctx.lineTo(20, -24); ctx.lineTo(14, -12); ctx.fill();
    ell(ctx, 19, -27, 5, 3.5, '#9a6a4a', 0.3);
    ctx.strokeStyle = '#efe4cf'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(17, -30); ctx.lineTo(13, -42); ctx.lineTo(8, -46); ctx.moveTo(14, -38); ctx.lineTo(19, -44);
    ctx.moveTo(19, -30); ctx.lineTo(22, -41); ctx.lineTo(27, -45); ctx.moveTo(22, -38); ctx.lineTo(18, -45);
    ctx.stroke();
    eye(ctx, 21, -28, 1.2, '#111');
  },
  marsh_crow(ctx, ph, time, c) {
    const lift = c.moving ? 14 + Math.sin(ph * 0.5) * 3 : 0;
    const flap = c.moving ? Math.sin(time * 22) * 8 : 2;
    ell(ctx, 0, -6 - lift, 7, 4.5, '#1e1e26');
    ctx.fillStyle = '#2c2c38';
    ctx.beginPath(); ctx.moveTo(-3, -8 - lift); ctx.lineTo(-10, -12 - lift - flap); ctx.lineTo(2, -9 - lift); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-1, -6 - lift); ctx.lineTo(-6, -2 - lift + flap * 0.6); ctx.lineTo(3, -6 - lift); ctx.fill();
    ell(ctx, 7, -9 - lift, 3.5, 3.2, '#1e1e26');
    ctx.fillStyle = '#d8a83a';
    ctx.beginPath(); ctx.moveTo(10, -10 - lift); ctx.lineTo(14, -9 - lift); ctx.lineTo(10, -8 - lift); ctx.fill();
    eye(ctx, 8, -10 - lift, 0.9, '#e0e0e0');
  },
  shore_crab(ctx, ph, time) {
    ctx.strokeStyle = '#a8442a'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      const sw = Math.sin(ph * 1.5 + i) * 2;
      ctx.beginPath(); ctx.moveTo(i * 5, -5); ctx.lineTo(i * 7 + sw, 2); ctx.stroke();
    }
    ell(ctx, 0, -8, 11, 7, '#d0583a');
    const glow = 0.5 + Math.sin(time * 3) * 0.3;
    ell(ctx, -2, -10, 6, 3, `rgba(255,170,80,${glow})`);
    ctx.fillStyle = '#e06a48';
    ctx.beginPath(); ctx.arc(12, -12, 4.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-11, -12, 3.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a2a1a'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(12, -12); ctx.lineTo(16, -14); ctx.stroke();
    eye(ctx, 3, -15, 1.4, '#111');
    eye(ctx, 7, -15, 1.4, '#111');
  },
  frost_stalker(ctx, ph, time) {
    legs(ctx, [-10, -5, 6, 11], -6, 10, ph, '#a8bcd0');
    ell(ctx, 0, -12, 15, 7, '#dbe8f4');
    ctx.strokeStyle = '#8aa4c0'; ctx.lineWidth = 2;
    for (let i = -8; i <= 6; i += 5) { ctx.beginPath(); ctx.moveTo(i, -18); ctx.lineTo(i + 2, -7); ctx.stroke(); }
    ctx.strokeStyle = '#dbe8f4'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -13); ctx.quadraticCurveTo(-26, -16, -24, -28 + Math.sin(time * 3) * 3); ctx.stroke();
    ell(ctx, 15, -16, 7, 6, '#e8f2fa');
    ctx.fillStyle = '#c8d8e8';
    ctx.beginPath(); ctx.moveTo(11, -20); ctx.lineTo(13, -27); ctx.lineTo(16, -21); ctx.fill();
    ctx.beginPath(); ctx.moveTo(16, -21); ctx.lineTo(19, -27); ctx.lineTo(20, -19); ctx.fill();
    eye(ctx, 18, -17, 1.7, '#5af0ff', true);
    ctx.fillStyle = 'rgba(230,245,255,0.5)';
    ctx.beginPath(); ctx.arc(24 + Math.sin(time * 2) * 2, -15, 3 + (time * 2 % 1) * 3, 0, 7); ctx.fill();
  },
  tusk_boar(ctx, ph, t, c) {
    legs(ctx, [-9, -4, 5, 9], -5, 7, ph, '#2e2018', 4);
    ell(ctx, 0, -11, 16, 10, c.angry > 0 ? '#5a3428' : '#4a3428');
    ctx.fillStyle = '#2e2018';
    for (let i = -10; i < 8; i += 4) { ctx.beginPath(); ctx.moveTo(i, -19); ctx.lineTo(i + 2, -25); ctx.lineTo(i + 4, -19); ctx.fill(); }
    ell(ctx, 14, -9, 7, 6, '#5a4034');
    ell(ctx, 20, -8, 3.5, 3, '#b08a80');
    ctx.strokeStyle = '#f4ead6'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(17, -5); ctx.quadraticCurveTo(22, -6, 22, -13); ctx.stroke();
    eye(ctx, 15, -12, 1.4, c.angry > 0 ? '#ff4030' : '#111', c.angry > 0);
  },
  briar_wolf(ctx, ph) {
    legs(ctx, [-9, -5, 6, 10], -6, 10, ph, '#4a4e56');
    ell(ctx, 0, -12, 14, 7, '#6c727c');
    ctx.fillStyle = '#6c727c';
    ctx.beginPath(); ctx.moveTo(-13, -13); ctx.quadraticCurveTo(-24, -18, -26, -10); ctx.quadraticCurveTo(-20, -12, -13, -9); ctx.fill();
    ctx.beginPath(); ctx.moveTo(9, -16); ctx.lineTo(25, -13); ctx.lineTo(10, -7); ctx.fill();
    ctx.fillStyle = '#4a4e56';
    ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(13, -24); ctx.lineTo(15, -15); ctx.fill();
    ctx.fillStyle = '#5f8a3a';
    for (let i = -10; i < 10; i += 4) { ctx.beginPath(); ctx.moveTo(i, -18); ctx.lineTo(i + 1.5, -26); ctx.lineTo(i + 3, -18); ctx.fill(); }
    ctx.fillStyle = '#c84a5a';
    ctx.fillRect(-4, -25, 2, 2);
    eye(ctx, 16, -13, 1.6, '#ff3a3a', true);
  },
  fen_lurker(ctx, ph, time) {
    ctx.strokeStyle = 'rgba(180,220,200,0.35)'; ctx.lineWidth = 1.5;
    const rip = (time * 0.8) % 1;
    ctx.beginPath(); ctx.ellipse(0, -2, 16 + rip * 12, 6 + rip * 4, 0, 0, 7); ctx.stroke();
    ell(ctx, 0, -6, 17, 9, '#3f4e2a');
    ell(ctx, -3, -9, 11, 5, '#5a6a38');
    ctx.fillStyle = '#6a7a40';
    for (const ox of [-8, 0, 8]) { ctx.beginPath(); ctx.arc(ox, -12, 2.5, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#3f4e2a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(6, -12); ctx.lineTo(9, -24 + Math.sin(ph) * 2); ctx.moveTo(11, -11); ctx.lineTo(15, -22 + Math.cos(ph) * 2); ctx.stroke();
    eye(ctx, 9, -25 + Math.sin(ph) * 2, 3, '#e8e040', true);
    eye(ctx, 15, -23 + Math.cos(ph) * 2, 3, '#e8e040', true);
    ctx.fillStyle = '#111';
    ctx.fillRect(8.5, -26 + Math.sin(ph) * 2, 1.2, 2.5); ctx.fillRect(14.5, -24 + Math.cos(ph) * 2, 1.2, 2.5);
  },
  ash_crawler(ctx, ph, time) {
    ctx.strokeStyle = '#1e1414'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      const sw = Math.sin(ph + i) * 3;
      ctx.beginPath(); ctx.moveTo(i * 6, -6); ctx.lineTo(i * 6 + sw - 4, 2); ctx.moveTo(i * 6, -6); ctx.lineTo(i * 6 - sw + 4, -14); ctx.stroke();
    }
    ell(ctx, -8, -7, 7, 6, '#3a2222');
    ell(ctx, 1, -7, 8, 7, '#4a2626');
    ell(ctx, 10, -7, 5, 4.5, '#2a1818');
    const g = 0.6 + Math.sin(time * 5) * 0.3;
    ctx.strokeStyle = `rgba(255,${110 + g * 60},40,${g})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(-6, -6); ctx.lineTo(-2, -10); ctx.lineTo(5, -6); ctx.stroke();
    ctx.strokeStyle = '#1e1414'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(13, -9); ctx.lineTo(19, -13); ctx.moveTo(13, -5); ctx.lineTo(19, -2); ctx.stroke();
    eye(ctx, 13, -8, 1.3, '#ffb040', true);
  },
  mossback(ctx, ph) {
    legs(ctx, [-14, -7, 8, 15], -8, 10, ph, '#3e2818', 6);
    ell(ctx, 0, -18, 22, 15, '#5a3a24');
    ell(ctx, -4, -26, 15, 8, '#4f7a34');
    ctx.fillStyle = '#6a9a44';
    for (const [ox, oy] of [[-12, -28], [-4, -31], [5, -29], [-8, -24]]) { ctx.beginPath(); ctx.arc(ox, oy, 3, 0, 7); ctx.fill(); }
    ell(ctx, 20, -20, 10, 9, '#5a3a24');
    ell(ctx, 27, -18, 5, 4, '#7a5a40');
    ell(ctx, 16, -29, 3.5, 3.5, '#4a2e1c');
    ell(ctx, 23, -29, 3.5, 3.5, '#4a2e1c');
    eye(ctx, 24, -22, 1.6, '#111');
  },
  gloamling(ctx, ph, time) {
    const bob = Math.sin(time * 4 + ph) * 3;
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = 'rgba(60,30,110,0.8)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-4 + i * 3, -8 + bob);
      ctx.quadraticCurveTo(-12 - i * 2, 0 + Math.sin(time * 6 + i) * 4, -18 - i * 3, 4 + Math.cos(time * 5 + i) * 3);
      ctx.stroke();
    }
    const halo = ctx.createRadialGradient(0, -12 + bob, 6, 0, -12 + bob, 24);
    halo.addColorStop(0, 'rgba(150,100,255,0.45)'); halo.addColorStop(1, 'rgba(150,100,255,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -12 + bob, 24, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(-2, -15 + bob, 2, 0, -12 + bob, 14);
    g.addColorStop(0, '#8a5ae8'); g.addColorStop(0.55, '#3a1e70'); g.addColorStop(1, 'rgba(20,8,40,0.2)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -12 + bob, 14, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    eye(ctx, 4, -14 + bob, 2.4, '#7ff7ff', true);
    eye(ctx, 9, -13 + bob, 2, '#7ff7ff', true);
  },
  gloam_brute(ctx, ph, time) {
    const bob = Math.sin(time * 2.5 + ph) * 2;
    legs(ctx, [-10, 10], -10, 12, ph, '#1c1030', 7);
    const g = ctx.createRadialGradient(0, -26 + bob, 4, 0, -26 + bob, 26);
    g.addColorStop(0, '#4a2a8a'); g.addColorStop(0.7, '#1c1030'); g.addColorStop(1, 'rgba(15,6,30,0.2)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, -26 + bob, 22, 20, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c8b8ff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(6, -40 + bob); ctx.quadraticCurveTo(4, -54 + bob, -4, -56 + bob); ctx.moveTo(14, -38 + bob); ctx.quadraticCurveTo(20, -52 + bob, 26, -54 + bob); ctx.stroke();
    const pulse = 0.6 + Math.sin(time * 5) * 0.3;
    ctx.strokeStyle = `rgba(160,110,255,${pulse})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-14, -30 + bob); ctx.lineTo(-6, -22 + bob); ctx.lineTo(-10, -12 + bob); ctx.moveTo(4, -18 + bob); ctx.lineTo(10, -26 + bob); ctx.stroke();
    ctx.fillStyle = '#1c1030';
    ctx.beginPath(); ctx.ellipse(20, -16 + bob, 7, 10, 0.4, 0, 7); ctx.fill();
    eye(ctx, 10, -32 + bob, 3, '#ff5af0', true);
    eye(ctx, 17, -30 + bob, 2.6, '#ff5af0', true);
  },
};
