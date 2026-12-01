// Item icons drawn in code, shared by the hotbar, crafting tree, journal and held-item sprite.

import { ITEMS } from '../data/items.js';
import { rect, oval, poly, lines } from './pen.js';

const curve = (x, col, w, x0, y0, cx, cy, x1, y1) => {
  x.strokeStyle = col; x.lineWidth = w;
  x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(cx, cy, x1, y1); x.stroke();
};
const arcLine = (x, col, w, cx, cy, r, a0, a1) => {
  x.strokeStyle = col; x.lineWidth = w;
  x.beginPath(); x.arc(cx, cy, r, a0, a1); x.stroke();
};
const half = (x, col, cx, cy, rx, ry) => {
  x.fillStyle = col;
  x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, Math.PI, 0); x.fill();
};
const handle = (x) => lines(x, '#7a4e2a', 4, [-9, 11, 8, -8]);
const gem = (x, c) => { poly(x, c, [0, -12, 8, 0, 0, 12, -8, 0]); poly(x, 'rgba(255,255,255,0.4)', [0, -12, 3, -2, -8, 0]); };
const pebble = (x, c) => { poly(x, c, [-11, 7, -8, -6, 2, -11, 11, -3, 9, 8]); poly(x, 'rgba(255,255,255,0.25)', [-8, -6, 2, -11, 0, -1]); };
const blob = (x, c) => { oval(x, c, 0, 2, 12, 8); oval(x, 'rgba(255,255,255,0.18)', -2, -1, 7, 4); };
const garment = (x, c, trim, w) => { poly(x, c, [-8, -11, 8, -11, w, 11, -w, 11]); lines(x, trim, 3, [-8, -11, 8, -11]); };
const meat = (x, c) => { oval(x, c, -2, 0, 11, 8, -0.4); lines(x, '#efe4cf', 4, [6, 4, 13, 10]); };
const fish = (x, c) => { oval(x, c, -2, 0, 11, 6); poly(x, c, [8, 0, 14, -6, 14, 6]); oval(x, '#111', -8, -1, 1.5); };
const logs = (x, c, end) => { for (const [ox, oy] of [[-4, 4], [4, 4], [0, -4]]) { oval(x, c, ox, oy, 9, 5); oval(x, end, ox + 7, oy, 2.5, 4.5); } };
const shell = (x, c) => {
  x.fillStyle = c; x.beginPath(); x.moveTo(-12, 6); x.quadraticCurveTo(0, -18, 12, 6); x.fill();
  lines(x, 'rgba(120,40,20,0.6)', 1.5, ...[-2, -1, 0, 1, 2].map((i) => [0, 6, i * 5, -5 + Math.abs(i) * 2]));
};
const arrow = (x, shaft) => lines(x, shaft, 2, [-11, 11, 10, -10]);

const ICONS = {
  wood: (x, c) => logs(x, c, '#d8b078'),
  charcoal: (x, c) => logs(x, c, '#555'),
  stone: pebble,
  flint: pebble,
  iron_ore: (x, c) => { pebble(x, c); rect(x, '#e08a4a', -4, 0, 4, 3); rect(x, '#e08a4a', 4, -4, 3, 3); },
  iron: (x, c) => { poly(x, c, [-12, 6, -7, -4, 12, -4, 7, 6]); poly(x, '#eef3f6', [-7, -4, -4, -8, 14, -8, 12, -4]); },
  fiber: (x, c) => { for (let i = -2; i <= 2; i++) curve(x, c, 2.5, i * 3, 12, i * 5, 0, i * 2 + 4, -12); },
  resin: gem,
  gloam_shard: gem,
  frost_lily: gem,
  clay: blob,
  hide: blob,
  bone: (x, c) => { lines(x, c, 5, [-9, 9, 9, -9]); for (const [ox, oy] of [[-10, 7], [-7, 10], [10, -7], [7, -10]]) oval(x, c, ox, oy, 3.5); },
  berries: (x, c) => { for (const [ox, oy] of [[-5, 2], [4, 3], [0, -5], [6, -4], [-4, -6]]) oval(x, c, ox, oy, 4.5); lines(x, '#3f8240', 2, [0, -9, 3, -13]); },
  mushroom: (x) => { rect(x, '#efe4cf', -3, -2, 6, 12); half(x, '#c7553a', 0, -2, 12, 9); },
  herb: (x, c) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; oval(x, c, Math.cos(a) * 6, Math.sin(a) * 6, 6, 3, a); } oval(x, '#e8fff0', 0, 0, 3); },
  raw_meat: meat,
  cooked_meat: (x, c) => { meat(x, c); lines(x, '#5a2a14', 2, [-8, -2, 2, -5]); },
  stew: (x, c) => {
    x.fillStyle = '#5a3a20'; x.beginPath(); x.ellipse(0, 2, 13, 9, 0, 0, Math.PI); x.fill();
    oval(x, c, 0, 2, 13, 4);
    curve(x, 'rgba(255,255,255,0.6)', 1.5, -3, -4, -6, -9, -2, -13);
  },
  flask: (x, c) => { oval(x, '#b86b4b', 0, 4, 9); oval(x, c, 0, 5, 6); rect(x, '#b86b4b', -3, -11, 6, 8); },
  bandage: (x, c) => { rect(x, c, -10, -8, 20, 16); rect(x, '#d84a4a', -2, -6, 4, 12); rect(x, '#d84a4a', -6, -2, 12, 4); },
  salve: (x, c) => { rect(x, c, -10, -8, 20, 16); rect(x, '#2a8a5a', -2, -6, 4, 12); rect(x, '#2a8a5a', -6, -2, 12, 4); },
  stone_axe: (x, c) => { handle(x); x.fillStyle = c; x.beginPath(); x.moveTo(4, -12); x.quadraticCurveTo(14, -10, 13, 0); x.lineTo(5, -5); x.fill(); },
  stone_pick: (x, c) => { handle(x); curve(x, c, 4, -4, -12, 8, -12, 14, 2); },
  spear: (x, c) => { lines(x, '#7a4e2a', 3, [-12, 12, 8, -8]); poly(x, c, [6, -6, 14, -14, 10, -4]); },
  iron_blade: (x, c) => { lines(x, c, 5, [-10, 10, 12, -12]); lines(x, '#d8b25a', 3, [-10, 4, -4, 10]); lines(x, '#5a3a20', 4, [-12, 12, -9, 9]); },
  bow: (x, c) => { arcLine(x, c, 3.5, -6, 6, 16, -1.75, 0.2); lines(x, '#efe4cf', 1, [-9, -10, 10, 9]); },
  arrow: (x, c) => { arrow(x, c); poly(x, '#59606b', [12, -12, 5, -9, 9, -5]); lines(x, '#e6e6e6', 2, [-11, 5, -11, 11, -5, 11]); },
  fire_arrow: (x) => { arrow(x, '#d9c49a'); oval(x, '#ff8a2e', 10, -10, 5); oval(x, '#ffe27a', 10, -11, 2.5); },
  torch: (x) => { lines(x, '#7a4e2a', 4, [-6, 12, 4, -4]); oval(x, '#ff9a2e', 5, -7, 6); oval(x, '#ffe27a', 5, -8, 3); },
  lantern: (x, c) => {
    rect(x, '#3a3a40', -7, -10, 14, 4); rect(x, '#3a3a40', -7, 8, 14, 3); rect(x, c, -6, -6, 12, 14);
    oval(x, '#fff', 0, 1, 3); arcLine(x, '#3a3a40', 2, 0, -13, 3, Math.PI, 0);
  },
  fur_cloak: (x, c) => garment(x, c, '#e8dcc8', 12),
  hide_armor: (x, c) => garment(x, c, '#e8dcc8', 12),
  frost_mantle: (x, c) => { garment(x, c, '#ffffff', 13); lines(x, '#7ab8e0', 1.5, [0, -4, 0, 6], [-4, 1, 4, 1]); },
  ember_charm: (x, c) => { oval(x, c, 0, 3, 8); oval(x, '#ffe27a', 0, 3, 4); lines(x, '#c9a26a', 1.5, [-6, -4, 0, -13, 6, -4]); },
  rope: (x, c) => {
    x.strokeStyle = c; x.lineWidth = 3.5; x.beginPath(); x.ellipse(0, 0, 11, 8, 0, 0, 7); x.stroke();
    x.strokeStyle = '#a88a4a'; x.lineWidth = 3; x.beginPath(); x.ellipse(0, 0, 6, 4, 0, 0, 7); x.stroke();
    lines(x, c, 3, [10, 3, 14, 11]);
  },
  plank: (x, c) => {
    for (const oy of [-6, 1, 8]) rect(x, oy === 1 ? '#a87442' : c, -13, oy - 3, 26, 6);
    rect(x, 'rgba(60,30,10,0.4)', -6, -8, 1.5, 18); rect(x, 'rgba(60,30,10,0.4)', 5, -8, 1.5, 18);
  },
  shell,
  shell_guard: (x, c) => { shell(x, c); lines(x, '#c8a86a', 3, [-10, 8, 10, 8]); },
  seeds: (x, c) => { for (const [ox, oy] of [[-5, -3], [3, -6], [6, 3], [-2, 5], [-8, 4]]) oval(x, c, ox, oy, 3, 2, ox); },
  raw_fish: fish,
  cooked_fish: (x, c) => { fish(x, c); lines(x, '#5a2a14', 1.5, [-4, -4, -1, 4], [1, -4, 4, 4]); },
  tea: (x, c) => {
    rect(x, '#e8dcc8', -9, -4, 16, 14); arcLine(x, '#e8dcc8', 2.5, 9, 3, 4, -1.5, 1.5); rect(x, c, -7, -2, 12, 4);
    curve(x, 'rgba(255,255,255,0.6)', 1.5, -3, -7, -6, -11, -2, -14);
  },
  rod: (x, c) => { curve(x, c, 2.5, -12, 12, 0, -4, 12, -12); lines(x, 'rgba(240,240,230,0.8)', 1, [12, -12, 12, 4]); oval(x, '#e0473b', 12, 6, 2.5); },
};
ICONS.iron_axe = ICONS.stone_axe;
ICONS.iron_pick = ICONS.stone_pick;

export function drawItemIcon(ctx, id, x, y, s) {
  const def = ITEMS[id];
  if (!def) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  (ICONS[id] || ((c, col) => oval(c, col, 0, 0, 10)))(ctx, def.color);
  ctx.restore();
}
