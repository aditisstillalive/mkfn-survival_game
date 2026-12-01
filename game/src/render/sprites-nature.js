// Resource nodes: trees, pines, snags, boulders, iron veins, bushes, reeds and glowing plants.

import { rect, oval, poly, lines, shadow } from './pen.js';

export function drawNode(ctx, n, time, fade) {
  const x = n.x + (n.shake ? Math.sin(time * 60) * n.shake * 2.5 : 0);
  NODE_ART[n.type](ctx, x, n.y, n.variant, time, fade, n);
}

const CANOPY = [['#4f8a3a', '#6aa848', '#8cc65a'], ['#5a8f34', '#76ad42', '#a2c95a'], ['#8a8f2a', '#b0a83a', '#d6c25a']];

function rock(c, x, y, v, ore) {
  shadow(c, x + 4, y + 4, 17, 7);
  poly(c, ore ? '#6e5f58' : v < 0.5 ? '#8d9096' : '#7f8288', [x - 16, y + 3, x - 13, y - 9, x - 4, y - 17, x + 9, y - 15, x + 16, y - 4, x + 14, y + 4]);
  poly(c, 'rgba(255,255,255,0.18)', [x - 13, y - 9, x - 4, y - 17, x + 2, y - 8, x - 8, y - 3]);
  lines(c, 'rgba(20,20,25,0.5)', 1.2, [x + 2, y - 8, x + 6, y + 2]);
  if (!ore) return;
  for (const [ox, oy] of [[-7, -6], [5, -10], [8, -2], [-2, -1]]) rect(c, '#e08a4a', x + ox, y + oy, 3.5, 2.5);
  rect(c, '#ffd08a', x + 5, y - 10, 1.5, 1.5);
}

function glowPlant(c, x, y, t, col, glow) {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    oval(c, col, x + Math.cos(a) * 4, y - 4 + Math.sin(a) * 2.5, 4, 2, a);
  }
  c.globalAlpha = 0.5 + Math.sin(t * 2 + x) * 0.25;
  oval(c, glow, x, y - 5, 3);
  c.globalAlpha = 1;
}

const NODE_ART = {
  tree(c, x, y, v, t, fade) {
    shadow(c, x + 6, y + 3, 22, 9);
    rect(c, '#e8e2d4', x - 3.5, y - 26, 7, 28);
    for (let i = 0; i < 4; i++) rect(c, '#3a332a', x - 3.5 + (i % 2) * 3, y - 22 + i * 6, 3, 1.5);
    c.globalAlpha = fade ? 0.45 : 1;
    const s = Math.sin(t * 1.3 + v * 9) * 1.5, h = CANOPY[Math.min(2, Math.floor(v * 3))];
    for (const [ox, oy, r, k] of [[-9, -34, 12, 0], [9, -36, 12, 0], [0, -46, 14, 1], [-4, -40, 10, 1], [3, -50, 6, 2], [-8, -40, 4, 2]]) oval(c, h[k], x + ox + s, y + oy, r);
    c.globalAlpha = 1;
  },
  pine(c, x, y, v, t, fade) {
    shadow(c, x + 7, y + 3, 18, 8);
    rect(c, '#4a3324', x - 3, y - 12, 6, 14);
    c.globalAlpha = fade ? 0.45 : 1;
    const s = Math.sin(t * 1.1 + v * 7) * 1.2;
    for (const [col, w, dy] of [['#1f4a2e', 20, -10], ['#265a36', 16, -24], ['#2f6b3f', 12, -37], ['#3a7d49', 8, -48]]) {
      const k = dy / -48;
      poly(c, col, [x - w + s * k, y + dy, x + w + s * k, y + dy, x + s * ((dy - 18) / -48), y + dy - 20]);
    }
    poly(c, 'rgba(255,255,255,0.08)', [x + s, y - 66, x + 10, y - 14, x + 2, y - 14]);
    c.globalAlpha = 1;
  },
  deadtree(c, x, y, v) {
    shadow(c, x + 5, y + 2, 12, 5);
    lines(c, '#4b3f38', 6, [x, y + 2, x + 1, y - 34]);
    lines(c, '#4b3f38', 3, [x, y - 18, x - 12, y - 30], [x + 1, y - 26, x + 12, y - 38 - v * 6], [x - 7, y - 25, x - 10, y - 40]);
  },
  rock: (c, x, y, v) => rock(c, x, y, v, false),
  ore: (c, x, y, v) => rock(c, x, y, v, true),
  flint(c, x, y) {
    for (const [ox, oy, s] of [[-5, 0, 5], [3, -2, 4], [0, 4, 3.5]]) poly(c, '#3d424a', [x + ox - s, y + oy, x + ox, y + oy - s, x + ox + s, y + oy + 1]);
    rect(c, 'rgba(200,220,255,0.5)', x - 5, y - 3, 2, 1.5);
  },
  clay(c, x, y) {
    oval(c, '#9c563a', x, y, 11, 6);
    oval(c, '#c47452', x - 2, y - 2, 7, 3.5);
  },
  bush(c, x, y, v, t, f, n) {
    shadow(c, x + 3, y + 3, 13, 5);
    oval(c, '#2f6a32', x - 6, y - 5, 8);
    oval(c, '#2f6a32', x + 6, y - 5, 8);
    oval(c, '#3f8240', x, y - 10, 9);
    if (n.depleted) return;
    for (const [ox, oy] of [[-6, -8], [4, -12], [7, -4], [-1, -3], [-8, -2]]) oval(c, '#e0344c', x + ox, y + oy, 2.4);
    rect(c, '#ffb0b8', x + 3, y - 13, 1.2, 1.2);
  },
  herb: (c, x, y, v, t) => glowPlant(c, x, y, t, '#6fd18a', '#c8ffd8'),
  frost_lily: (c, x, y, v, t) => glowPlant(c, x, y, t, '#9fd8ff', '#f0fbff'),
  reeds(c, x, y, v, t) {
    for (let i = 0; i < 6; i++) {
      const ox = (i - 2.5) * 3, h = 14 + ((i * 7 + v * 10) % 8), s = Math.sin(t * 2 + i + x * 0.1) * 2;
      lines(c, i % 2 ? '#a7b45a' : '#7f9a44', 1.6, [x + ox, y + 3, x + ox + s, y - h]);
      if (i % 3 === 0) rect(c, '#6b4a2a', x + ox + s - 1.5, y - h - 5, 3, 6);
    }
  },
  mushroom(c, x, y, v) {
    for (const [ox, oy, s] of [[-4, 0, 1], [4, -2, 0.8], [0, 3, 0.65]]) {
      rect(c, '#efe4cf', x + ox - 1.5 * s, y + oy - 6 * s, 3 * s, 6 * s);
      c.fillStyle = v < 0.5 ? '#c7553a' : '#b58a5a';
      c.beginPath(); c.ellipse(x + ox, y + oy - 6 * s, 6 * s, 4 * s, 0, Math.PI, 0); c.fill();
      rect(c, '#fff', x + ox - 2 * s, y + oy - 8 * s, 1.5, 1.5);
    }
  },
};
