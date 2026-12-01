// The HUD's carved-wood-and-parchment look: panels, outlined text, vital bars and icons, click regions.

import { oval, poly, lines } from '../render/pen.js';

export const FONT = "Georgia, 'Palatino Linotype', 'Times New Roman', serif";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const fillWith = (ctx, style) => { ctx.fillStyle = style; ctx.fill(); };
const strokeWith = (ctx, style, w) => { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.stroke(); };

export function woodPanel(ctx, x, y, w, h, alpha = 0.9) {
  roundRect(ctx, x, y, w, h, 8);
  fillWith(ctx, `rgba(30,19,11,${alpha})`);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(140,95,55,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0.15)');
  fillWith(ctx, g);
  roundRect(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 7);
  strokeWith(ctx, '#8a5d36', 3);
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  strokeWith(ctx, 'rgba(255,220,160,0.18)', 1);
  for (const [nx, ny] of [[x + 7, y + 7], [x + w - 7, y + 7], [x + 7, y + h - 7], [x + w - 7, y + h - 7]]) oval(ctx, '#d8b25a', nx, ny, 2.2);
}

export function parchment(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 6);
  fillWith(ctx, '#e6d2a6');
  const g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.3, x + w / 2, y + h / 2, Math.max(w, h) * 0.7);
  g.addColorStop(0, 'rgba(255,250,230,0.3)');
  g.addColorStop(1, 'rgba(120,80,30,0.35)');
  fillWith(ctx, g);
}

export function text(ctx, str, x, y, size, color = '#f4e6c8', align = 'left', weight = 'bold', outline = true) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (outline) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(15,9,5,0.9)';
    ctx.lineWidth = Math.max(2, size / 5);
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function bar(ctx, x, y, w, h, frac, color, pulse = 0) {
  roundRect(ctx, x, y, w, h, h / 2);
  fillWith(ctx, 'rgba(0,0,0,0.55)');
  if (pulse > 0) strokeWith(ctx, `rgba(255,80,60,${pulse})`, 2);
  const fw = Math.max(0, Math.min(1, frac)) * (w - 4);
  if (fw <= 1) return;
  roundRect(ctx, x + 2, y + 2, fw, h - 4, (h - 4) / 2);
  fillWith(ctx, color);
  roundRect(ctx, x + 4, y + 3, Math.max(0, fw - 4), (h - 4) / 3, 2);
  fillWith(ctx, 'rgba(255,255,255,0.25)');
}

const VITAL_ICONS = {
  hp: (c) => {
    c.fillStyle = '#e0473b';
    c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-12, -1, -6, -11, 0, -4); c.bezierCurveTo(6, -11, 12, -1, 0, 8); c.fill();
  },
  hunger: (c) => { oval(c, '#c87a3a', -2, -2, 7, 6, -0.6); lines(c, '#efe4cf', 3, [3, 3, 8, 8]); },
  thirst: (c) => {
    c.fillStyle = '#3fa9e6';
    c.beginPath(); c.moveTo(0, -9); c.quadraticCurveTo(8, 2, 0, 8); c.quadraticCurveTo(-8, 2, 0, -9); c.fill();
  },
  warmth: (c) => {
    for (const [col, k] of [['#ff7a3a', 1], ['#ffe27a', 0.45]]) {
      c.fillStyle = col;
      c.beginPath(); c.moveTo(-6 * k, 8); c.quadraticCurveTo(-9 * k, 8 - 10 * k, 0, 8 - 18 * k); c.quadraticCurveTo(9 * k, 8 - 10 * k, 6 * k, 8); c.fill();
    }
  },
  stamina: (c) => poly(c, '#7fd16a', [2, -10, -6, 2, 0, 2, -2, 10, 6, -2, 0, -2]),
};

export function vitalIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 20, s / 20);
  VITAL_ICONS[kind](ctx);
  ctx.restore();
}

export const hit = (G, x, y, w, h, fn) => G.ui.hits.push({ x, y, w, h, fn });
