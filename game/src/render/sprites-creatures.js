// The twelve creatures, each with its own silhouette and colour so they read apart at a glance.

import { CREATURES } from '../data/creatures.js';
import { rect, oval, poly, lines, shadow } from './pen.js';

export const SPRITE_SCALE = 1.2;

const legs = (c, xs, y, len, ph, col, w = 3) => lines(c, col, w, ...xs.map((lx, i) => [lx, y, lx + Math.sin(ph + i * Math.PI) * 4, y + len]));

const eye = (c, x, y, r, col, glow) => {
  if (glow) { c.shadowColor = col; c.shadowBlur = 10; }
  oval(c, col, x, y, r);
  c.shadowBlur = 0;
};

const spikes = (c, col, x0, x1, step, y, h, w) => {
  for (let i = x0; i < x1; i += step) poly(c, col, [i, y, i + w / 2, y - h, i + w, y]);
};

const curve = (c, col, w, x0, y0, cx, cy, x1, y1) => {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
};

const glowBall = (c, x, y, r0, r1, stops) => {
  const g = c.createRadialGradient(x, y, r0, x, y, r1);
  for (const [k, col] of stops) g.addColorStop(k, col);
  oval(c, g, x, y, r1);
};

export function drawCreature(ctx, c, time) {
  const def = CREATURES[c.type];
  ctx.save();
  ctx.translate(c.x, c.y);
  if (!c.type.startsWith('gloam') && c.type !== 'fen_lurker') shadow(ctx, 0, 2, c.r * 1.1, c.r * 0.4);
  ctx.scale((Math.cos(c.dir) < 0 ? -1 : 1) * SPRITE_SCALE, SPRITE_SCALE);
  ctx.translate(c.lunge * 6, 0);
  if (c.flash > 0) ctx.filter = 'brightness(2.2) sepia(0.4)';
  DRAW[c.type](ctx, c.anim, time, c);
  ctx.filter = 'none';
  ctx.restore();
  if (c.hp < c.maxHp) {
    const w = Math.max(24, c.r * 2.2), by = c.y - c.r * 2.6 - 10;
    rect(ctx, 'rgba(0,0,0,0.65)', c.x - w / 2, by, w, 5);
    rect(ctx, def.mood === 'hostile' ? '#e0473b' : '#e0b03a', c.x - w / 2, by, w * Math.max(0, c.hp / c.maxHp), 5);
  }
}

const DRAW = {
  hare(c, ph) {
    const h = Math.abs(Math.sin(ph)) * 3;
    oval(c, '#c8a878', 0, -6 - h, 8, 5.5);
    oval(c, '#c8a878', 6, -10 - h, 4, 3.5);
    oval(c, '#b8946a', 3, -17 - h, 1.6, 5, -0.4);
    oval(c, '#d8b48a', 5.5, -17 - h, 1.6, 5, -0.2);
    oval(c, '#fff', -8, -7 - h, 2.5);
    eye(c, 8, -11 - h, 1, '#111');
  },
  stag(c, ph) {
    legs(c, [-9, -5, 6, 10], -6, 12, ph, '#6a4228');
    oval(c, '#8a5a3a', 0, -12, 15, 8);
    oval(c, '#c8a888', -2, -9, 10, 4);
    poly(c, '#8a5a3a', [9, -16, 16, -28, 20, -24, 14, -12]);
    oval(c, '#9a6a4a', 19, -27, 5, 3.5, 0.3);
    lines(c, '#efe4cf', 2, [17, -30, 13, -42, 8, -46], [14, -38, 19, -44], [19, -30, 22, -41, 27, -45], [22, -38, 18, -45]);
    eye(c, 21, -28, 1.2, '#111');
  },
  marsh_crow(c, ph, t, cr) {
    const l = cr.moving ? 14 + Math.sin(ph * 0.5) * 3 : 0, f = cr.moving ? Math.sin(t * 22) * 8 : 2;
    oval(c, '#1e1e26', 0, -6 - l, 7, 4.5);
    poly(c, '#2c2c38', [-3, -8 - l, -10, -12 - l - f, 2, -9 - l]);
    poly(c, '#2c2c38', [-1, -6 - l, -6, -2 - l + f * 0.6, 3, -6 - l]);
    oval(c, '#1e1e26', 7, -9 - l, 3.5, 3.2);
    poly(c, '#d8a83a', [10, -10 - l, 14, -9 - l, 10, -8 - l]);
    eye(c, 8, -10 - l, 0.9, '#e0e0e0');
  },
  shore_crab(c, ph, t) {
    lines(c, '#a8442a', 2, ...[-1, 0, 1].map((i) => [i * 5, -5, i * 7 + Math.sin(ph * 1.5 + i) * 2, 2]));
    oval(c, '#d0583a', 0, -8, 11, 7);
    oval(c, `rgba(255,170,80,${0.5 + Math.sin(t * 3) * 0.3})`, -2, -10, 6, 3);
    oval(c, '#e06a48', 12, -12, 4.5);
    oval(c, '#e06a48', -11, -12, 3.5);
    lines(c, '#7a2a1a', 1.2, [12, -12, 16, -14]);
    eye(c, 3, -15, 1.4, '#111');
    eye(c, 7, -15, 1.4, '#111');
  },
  frost_stalker(c, ph, t) {
    legs(c, [-10, -5, 6, 11], -6, 10, ph, '#a8bcd0');
    oval(c, '#dbe8f4', 0, -12, 15, 7);
    lines(c, '#8aa4c0', 2, [-8, -18, -6, -7], [-3, -18, -1, -7], [2, -18, 4, -7]);
    curve(c, '#dbe8f4', 4, -14, -13, -26, -16, -24, -28 + Math.sin(t * 3) * 3);
    oval(c, '#e8f2fa', 15, -16, 7, 6);
    poly(c, '#c8d8e8', [11, -20, 13, -27, 16, -21]);
    poly(c, '#c8d8e8', [16, -21, 19, -27, 20, -19]);
    eye(c, 18, -17, 1.7, '#5af0ff', true);
    oval(c, 'rgba(230,245,255,0.5)', 24 + Math.sin(t * 2) * 2, -15, 3 + ((t * 2) % 1) * 3);
  },
  tusk_boar(c, ph, t, cr) {
    const mad = cr.angry > 0;
    legs(c, [-9, -4, 5, 9], -5, 7, ph, '#2e2018', 4);
    oval(c, mad ? '#5a3428' : '#4a3428', 0, -11, 16, 10);
    spikes(c, '#2e2018', -10, 8, 4, -19, 6, 4);
    oval(c, '#5a4034', 14, -9, 7, 6);
    oval(c, '#b08a80', 20, -8, 3.5, 3);
    curve(c, '#f4ead6', 2.5, 17, -5, 22, -6, 22, -13);
    eye(c, 15, -12, 1.4, mad ? '#ff4030' : '#111', mad);
  },
  briar_wolf(c, ph) {
    legs(c, [-9, -5, 6, 10], -6, 10, ph, '#4a4e56');
    oval(c, '#6c727c', 0, -12, 14, 7);
    poly(c, '#6c727c', [-13, -13, -22, -17, -26, -10, -20, -11, -13, -9]);
    poly(c, '#6c727c', [9, -16, 25, -13, 10, -7]);
    poly(c, '#4a4e56', [10, -16, 13, -24, 15, -15]);
    spikes(c, '#5f8a3a', -10, 10, 4, -18, 8, 3);
    rect(c, '#c84a5a', -4, -25, 2, 2);
    eye(c, 16, -13, 1.6, '#ff3a3a', true);
  },
  fen_lurker(c, ph, t) {
    const rip = (t * 0.8) % 1, a = Math.sin(ph) * 2, b = Math.cos(ph) * 2;
    c.strokeStyle = 'rgba(180,220,200,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, -2, 16 + rip * 12, 6 + rip * 4, 0, 0, 7); c.stroke();
    oval(c, '#3f4e2a', 0, -6, 17, 9);
    oval(c, '#5a6a38', -3, -9, 11, 5);
    for (const ox of [-8, 0, 8]) oval(c, '#6a7a40', ox, -12, 2.5);
    lines(c, '#3f4e2a', 2.5, [6, -12, 9, -24 + a], [11, -11, 15, -22 + b]);
    eye(c, 9, -25 + a, 3, '#e8e040', true);
    eye(c, 15, -23 + b, 3, '#e8e040', true);
    rect(c, '#111', 8.5, -26 + a, 1.2, 2.5);
    rect(c, '#111', 14.5, -24 + b, 1.2, 2.5);
  },
  ash_crawler(c, ph, t) {
    lines(c, '#1e1414', 2, ...[-1, 0, 1].flatMap((i) => {
      const sw = Math.sin(ph + i) * 3;
      return [[i * 6, -6, i * 6 + sw - 4, 2], [i * 6, -6, i * 6 - sw + 4, -14]];
    }));
    oval(c, '#3a2222', -8, -7, 7, 6);
    oval(c, '#4a2626', 1, -7, 8, 7);
    oval(c, '#2a1818', 10, -7, 5, 4.5);
    const g = 0.6 + Math.sin(t * 5) * 0.3;
    lines(c, `rgba(255,${110 + g * 60},40,${g})`, 1.5, [-12, -8, -6, -6, -2, -10, 5, -6]);
    lines(c, '#1e1414', 1.5, [13, -9, 19, -13], [13, -5, 19, -2]);
    eye(c, 13, -8, 1.3, '#ffb040', true);
  },
  mossback(c, ph) {
    legs(c, [-14, -7, 8, 15], -8, 10, ph, '#3e2818', 6);
    oval(c, '#5a3a24', 0, -18, 22, 15);
    oval(c, '#4f7a34', -4, -26, 15, 8);
    for (const [ox, oy] of [[-12, -28], [-4, -31], [5, -29], [-8, -24]]) oval(c, '#6a9a44', ox, oy, 3);
    oval(c, '#5a3a24', 20, -20, 10, 9);
    oval(c, '#7a5a40', 27, -18, 5, 4);
    oval(c, '#4a2e1c', 16, -29, 3.5);
    oval(c, '#4a2e1c', 23, -29, 3.5);
    eye(c, 24, -22, 1.6, '#111');
  },
  gloamling(c, ph, t) {
    const b = Math.sin(t * 4 + ph) * 3;
    c.globalAlpha = 0.9;
    for (let i = 0; i < 4; i++) curve(c, 'rgba(60,30,110,0.8)', 3, -4 + i * 3, -8 + b, -12 - i * 2, Math.sin(t * 6 + i) * 4, -18 - i * 3, 4 + Math.cos(t * 5 + i) * 3);
    glowBall(c, 0, -12 + b, 6, 24, [[0, 'rgba(150,100,255,0.45)'], [1, 'rgba(150,100,255,0)']]);
    glowBall(c, 0, -12 + b, 2, 14, [[0, '#8a5ae8'], [0.55, '#3a1e70'], [1, 'rgba(20,8,40,0.2)']]);
    c.globalAlpha = 1;
    eye(c, 4, -14 + b, 2.4, '#7ff7ff', true);
    eye(c, 9, -13 + b, 2, '#7ff7ff', true);
  },
  gloam_brute(c, ph, t) {
    const b = Math.sin(t * 2.5 + ph) * 2, p = 0.6 + Math.sin(t * 5) * 0.3;
    legs(c, [-10, 10], -10, 12, ph, '#1c1030', 7);
    const g = c.createRadialGradient(0, -26 + b, 4, 0, -26 + b, 26);
    g.addColorStop(0, '#4a2a8a'); g.addColorStop(0.7, '#1c1030'); g.addColorStop(1, 'rgba(15,6,30,0.2)');
    oval(c, g, 0, -26 + b, 22, 20);
    curve(c, '#c8b8ff', 3, 6, -40 + b, 4, -54 + b, -4, -56 + b);
    curve(c, '#c8b8ff', 3, 14, -38 + b, 20, -52 + b, 26, -54 + b);
    lines(c, `rgba(160,110,255,${p})`, 2, [-14, -30 + b, -6, -22 + b, -10, -12 + b], [4, -18 + b, 10, -26 + b]);
    oval(c, '#1c1030', 20, -16 + b, 7, 10, 0.4);
    eye(c, 10, -32 + b, 3, '#ff5af0', true);
    eye(c, 17, -30 + b, 2.6, '#ff5af0', true);
  },
};
