// Camp structures drawn in code: walls, gates, fires with live flame and fuel gauges, stations, the Beacon.

import { TILE } from '../core/config.js';
import { STRUCTURES } from '../data/structures.js';
import { isLit, structureAt } from '../systems/building.js';
import { rect, oval, poly, lines, shadow } from './pen.js';

export function drawFlame(ctx, x, y, size, time, seed = 0) {
  const f = 1 + Math.sin(time * 18 + seed) * 0.08 + Math.sin(time * 31 + seed * 2) * 0.06;
  for (const [col, k] of [['#ff5a1f', 1], ['#ff9a2e', 0.72], ['#ffe27a', 0.42]]) {
    const h = size * 1.7 * k * f, w = size * 0.7 * k;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 1.1, y - h * 0.5, x + Math.sin(time * 9 + seed) * w * 0.3, y - h);
    ctx.quadraticCurveTo(x + w * 1.1, y - h * 0.5, x + w, y);
    ctx.fill();
  }
}

function logs(ctx, x, y, n, h, col, dark) {
  for (let i = 0; i < n; i++) {
    const lx = x - n * 4 + i * 8 + 4;
    poly(ctx, i % 2 ? col : dark, [lx - 4, y, lx - 4, y - h, lx, y - h - 6, lx + 4, y - h, lx + 4, y]);
  }
}

function stoneRing(ctx, x, y, n, r, s) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    oval(ctx, i % 2 ? '#8b8e93' : '#6f7378', x + Math.cos(a) * r, y - 8 + Math.sin(a) * r * 0.46, s, s - 1);
  }
}

const WALLS = new Set(['wood_wall', 'stone_wall', 'spike_fence', 'wood_gate']);

function wallRun(G, s) {
  if (!WALLS.has(s.type)) return 'h';
  const at = (dx, dy) => { const o = structureAt(G, s.tx + dx, s.ty + dy); return o && WALLS.has(o.type); };
  return (at(0, -1) || at(0, 1)) && !(at(-1, 0) || at(1, 0)) ? 'v' : 'h';
}

const DRAW = {
  wood_wall(c, x, y, s, t, v) {
    shadow(c, x + 4, y - 2, v ? 9 : 18, 5);
    if (v) for (let i = 0; i < 3; i++) logs(c, x, y - 20 + i * 10, 2, 26, i % 2 ? '#8a5d36' : '#7a5030', '#6e4626');
    else logs(c, x, y, 4, 34, '#8a5d36', '#6e4626');
    rect(c, '#4a2f1a', x - (v ? 8 : 16), y - 22, v ? 16 : 32, v ? 3 : 4);
  },
  stone_wall(c, x, y, s, t, v) {
    shadow(c, x + 4, y - 2, v ? 10 : 18, 5);
    if (v) {
      for (let r = 0; r < 5; r++) rect(c, r % 2 ? '#9a9da3' : '#85898f', x - 10 + (r % 2 ? 2 : 0), y - 10 - r * 8, 18, 9);
      return rect(c, '#b3b6bb', x - 10, y - 50, 20, 9);
    }
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 2; k++) rect(c, (r + k) % 2 ? '#9a9da3' : '#85898f', x - 16 + k * 16 + (r % 2 ? -4 : 0), y - 10 - r * 10, 16, 10);
      rect(c, 'rgba(0,0,0,0.25)', x - 16, y - r * 10, 32, 1.5);
    }
    rect(c, '#b3b6bb', x - 16, y - 42, 32, 3);
  },
  spike_fence(c, x, y) {
    shadow(c, x + 3, y - 2, 16, 4);
    for (let i = -10; i <= 10; i += 10) {
      lines(c, '#7a5230', 4, [x + i - 8, y - 2, x + i + 6, y - 26], [x + i + 8, y - 2, x + i - 6, y - 26]);
      rect(c, '#d9d0c0', x + i + 5, y - 28, 3, 3);
      rect(c, '#d9d0c0', x + i - 8, y - 28, 3, 3);
    }
  },
  wood_gate(c, x, y) {
    rect(c, '#5a3a20', x - 16, y - 34, 5, 34);
    rect(c, '#5a3a20', x + 11, y - 34, 5, 34);
    for (let i = 0; i < 3; i++) rect(c, '#8a5d36', x - 11, y - 28 + i * 9, 22, 5);
  },
  campfire(c, x, y, s, t) {
    shadow(c, x, y - 6, 16, 6, 0.2);
    stoneRing(c, x, y, 8, 13, 5);
    lines(c, '#5a3a20', 4, [x - 9, y - 4, x + 8, y - 12], [x + 9, y - 4, x - 8, y - 12]);
    if (isLit(s)) drawFlame(c, x, y - 8, 9 + Math.min(1, s.fuel / 120) * 5, t, s.id);
    else oval(c, '#333', x, y - 8, 5);
  },
  bonfire(c, x, y, s, t) {
    shadow(c, x, y - 6, 24, 8, 0.2);
    stoneRing(c, x, y, 12, 20, 6);
    const runs = [];
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI; runs.push([x - Math.cos(a) * 14, y - 4, x + Math.cos(a) * 4, y - 22]); }
    lines(c, '#5a3a20', 5, ...runs);
    if (isLit(s)) drawFlame(c, x, y - 8, 15 + Math.min(1, s.fuel / 150) * 7, t, s.id);
  },
  workbench(c, x, y) {
    shadow(c, x + 3, y - 2, 18, 5);
    rect(c, '#5a3a20', x - 14, y - 14, 4, 14); rect(c, '#5a3a20', x + 10, y - 14, 4, 14);
    rect(c, '#9b6a3c', x - 17, y - 22, 34, 9); rect(c, '#b98a54', x - 17, y - 22, 34, 3);
    rect(c, '#9aa0a6', x - 10, y - 27, 9, 4); rect(c, '#6e4626', x + 3, y - 30, 3, 9); rect(c, '#c9d0d6', x + 1, y - 31, 8, 3);
  },
  furnace(c, x, y, s, t) {
    shadow(c, x + 3, y - 2, 18, 6);
    c.fillStyle = '#6f7076';
    c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x - 13, y - 26); c.quadraticCurveTo(x, y - 40, x + 13, y - 26); c.lineTo(x + 16, y); c.fill();
    rect(c, '#55565b', x - 4, y - 46, 8, 14);
    const g = 0.7 + Math.sin(t * 6) * 0.2;
    c.fillStyle = `rgba(255,${120 + g * 60},40,${g})`;
    c.beginPath(); c.arc(x, y - 9, 7, Math.PI, 0); c.fillRect(x - 7, y - 9, 14, 7); c.fill();
  },
  tent(c, x, y) {
    shadow(c, x + 4, y - 2, 20, 6);
    poly(c, '#9c7650', [x - 20, y, x, y - 32, x + 20, y]);
    poly(c, '#7a5838', [x - 6, y, x, y - 22, x + 6, y]);
    lines(c, '#4a2f1a', 2, [x, y - 32, x, y - 38]);
  },
  chest(c, x, y) {
    shadow(c, x + 3, y - 2, 14, 4);
    rect(c, '#7a4e2a', x - 12, y - 16, 24, 15); rect(c, '#9b6a3c', x - 12, y - 20, 24, 6); rect(c, '#d8b25a', x - 2, y - 15, 4, 5);
  },
  rain_barrel(c, x, y, s) {
    shadow(c, x + 3, y - 2, 12, 4);
    rect(c, '#7a4e2a', x - 10, y - 24, 20, 23);
    rect(c, '#4a3a30', x - 10, y - 18, 20, 2); rect(c, '#4a3a30', x - 10, y - 8, 20, 2);
    oval(c, s.water > 15 ? '#4aa8e0' : '#2a3a48', x, y - 24, 9, 3.5);
  },
  drying_rack(c, x, y) {
    lines(c, '#6e4626', 3, [x - 14, y, x - 12, y - 26], [x + 14, y, x + 12, y - 26], [x - 14, y - 24, x + 14, y - 24]);
    for (let i = -8; i <= 8; i += 8) rect(c, '#a8443a', x + i - 2, y - 22, 4, 10);
  },
  torch_post(c, x, y, s, t) {
    rect(c, '#5a3a20', x - 2.5, y - 34, 5, 34); rect(c, '#3a2a1a', x - 4, y - 38, 8, 5);
    if (isLit(s)) drawFlame(c, x, y - 38, 6, t, s.id);
  },
  watchtower(c, x, y) {
    shadow(c, x + 8, y - 2, 22, 6);
    lines(c, '#6e4626', 4, [x - 14, y, x - 10, y - 62], [x + 14, y, x + 10, y - 62], [x - 13, y - 10, x + 11, y - 40], [x + 13, y - 10, x - 11, y - 40]);
    rect(c, '#8a5d36', x - 18, y - 70, 36, 10);
    rect(c, '#6e4626', x - 18, y - 84, 4, 14); rect(c, '#6e4626', x + 14, y - 84, 4, 14);
    poly(c, '#a03a2a', [x - 20, y - 84, x, y - 98, x + 20, y - 84]);
  },
  farm_plot(c, x, y, s) {
    rect(c, '#4a321e', x - 15, y - 26, 30, 24);
    for (let r = 0; r < 3; r++) rect(c, '#5e4028', x - 13, y - 23 + r * 8, 26, 4);
    const g = s.growth || 0;
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 3; k++) {
        const px = x - 9 + k * 9, py = y - 21 + r * 8;
        rect(c, '#5fa846', px - 1, py - 3 * g - 2, 2, 3 * g + 2);
        if (g > 0.5) oval(c, '#5fa846', px, py - 4 * g - 2, 2.5 * g + 1);
        if (g >= 1) oval(c, '#e0344c', px + 1.5, py - 6, 1.8);
      }
    }
  },
  snare(c, x, y, s) {
    c.strokeStyle = '#c8a86a'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(x, y - 8, 9, 4, 0, 0, 7); c.stroke();
    lines(c, '#6e4626', 3, [x + 10, y - 2, x + 12, y - 24]);
    lines(c, '#c8a86a', 1.2, [x + 12, y - 22, x + 5, y - 16, x + 6, y - 8]);
    if (s.caught) oval(c, s.caught === 'hare' ? '#c8a878' : '#2a2a30', x - 1, y - 10, 7, 5);
  },
  ember_ward(c, x, y, s, t) {
    shadow(c, x + 3, y - 2, 14, 5);
    poly(c, '#6a6c74', [x - 11, y, x - 7, y - 40, x + 7, y - 40, x + 11, y]);
    const p = 0.7 + Math.sin(t * 3 + s.id) * 0.3;
    poly(c, `rgba(255,${150 + p * 60},70,${p})`, [x, y - 34, x + 5, y - 24, x, y - 12, x - 5, y - 24]);
    oval(c, '#9b7bff', x, y - 44, 5);
  },
  beacon(c, x, y, s, t) {
    shadow(c, x + 6, y - 2, 22, 7);
    poly(c, '#7c7f86', [x - 18, y, x - 10, y - 70, x + 10, y - 70, x + 18, y]);
    rect(c, '#9b7bff', x - 3, y - 60, 6, 50); rect(c, '#5a5d63', x - 14, y - 76, 28, 7);
    drawFlame(c, x, y - 76, 16, t, 3);
  },
};

export function drawStructure(ctx, s, time, G) {
  const def = STRUCTURES[s.type];
  const x = s.x, y = s.y + TILE / 2 - 2;
  DRAW[s.type](ctx, x, y, s, time, G && wallRun(G, s) === 'v');
  if (s.flash > 0) rect(ctx, `rgba(255,255,255,${s.flash * 4})`, x - 16, y - 40, 32, 40);
  if (def.maxFuel && s.type !== 'torch_post' && G) {
    const k = Math.max(0, s.fuel / def.maxFuel), gy = y - (s.type === 'bonfire' ? 62 : 46);
    rect(ctx, 'rgba(20,12,6,0.75)', x - 17, gy, 34, 6);
    rect(ctx, k > 0.3 ? '#ffb347' : '#ff5a3a', x - 16, gy + 1, 32 * k, 4);
    ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe6b0'; ctx.fillText(`${Math.ceil(s.fuel)}s`, x, gy - 3);
  }
  if (s.hp < s.maxHp && def.hp < 999) {
    const k = s.hp / s.maxHp;
    rect(ctx, 'rgba(0,0,0,0.6)', x - 14, y + 2, 28, 4);
    rect(ctx, k > 0.5 ? '#8fd16a' : k > 0.25 ? '#e0b03a' : '#e0473b', x - 14, y + 2, 28 * k, 4);
  }
}

export function drawGhost(ctx, type, tx, ty, ok, time) {
  ctx.globalAlpha = 0.55;
  drawStructure(ctx, { type, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, hp: 1, maxHp: 1, fuel: 0, flash: 0, water: 0, id: 0 }, time);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ok ? 'rgba(140,255,140,0.9)' : 'rgba(255,90,80,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(tx * TILE + 1, ty * TILE + 1, TILE - 2, TILE - 2);
}
