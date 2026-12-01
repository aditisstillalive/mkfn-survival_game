// The heads-up display: vitals, day/night dial, minimap, weather, hotbar, log, milestone, threat arrows.

import { PALETTE, NIGHTS_TO_WIN } from '../core/config.js';
import { ITEMS } from '../data/items.js';
import { CREATURES } from '../data/creatures.js';
import { OBJECTIVES } from '../data/objectives.js';
import { phaseOf, clockHours, isNight } from '../systems/daynight.js';
import { weatherInfo } from '../systems/weather.js';
import { biomeAt } from '../world/terrain.js';
import { nextObjective, objectiveProgress } from '../systems/progression.js';
import { drawItemIcon } from '../render/item-icons.js';
import { oval, poly, lines } from '../render/pen.js';
import { drawMinimap, creatureDotColor } from './minimap.js';
import { woodPanel, text, bar, vitalIcon, roundRect, hit, FONT } from './theme.js';

export const uiScale = (G) => Math.max(0.7, Math.min(1.6, G.cam.vh / 800));

export function drawHud(ctx, G, time) {
  const u = uiScale(G), W = G.cam.vw / u, H = G.cam.vh / u;
  ctx.save();
  ctx.scale(u, u);
  drawThreatArrows(ctx, G, W, H, u);
  drawVitals(ctx, G, 14, 14, time);
  drawClock(ctx, G, W / 2, 12);
  drawMinimap(ctx, G, W - 214, 22, 190);
  drawWeatherRow(ctx, G, W - 222, 228);
  drawObjective(ctx, G, W - 222, 286);
  drawHotbar(ctx, G, W / 2, H - 14, time);
  drawLog(ctx, G, 14, H - 16);
  drawToast(ctx, G, W / 2, 112);
  backing(ctx, W - 372, H - 27, 360, 26);
  text(ctx, 'C craft  ·  B build  ·  J journal  ·  E use  ·  R eat', W - 20, H - 14, 13, 'rgba(244,230,200,0.85)', 'right', 'normal');
  ctx.restore();
}

function backing(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(14,9,6,0.55)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
}

function drawVitals(ctx, G, x, y, time) {
  const p = G.player;
  woodPanel(ctx, x, y, 292, 178);
  text(ctx, 'THE LAMPLIGHTER', x + 16, y + 20, 14, '#e8c890');
  text(ctx, `${Math.round(p.temp)}°C felt`, x + 278, y + 20, 13, p.temp < 5 ? '#9fd8ff' : '#ffcf8a', 'right');
  [['hp', 'Health', p.hp / p.maxHp, p.hp], ['hunger', 'Hunger', p.hunger / 100, p.hunger], ['thirst', 'Thirst', p.thirst / 100, p.thirst],
    ['warmth', 'Warmth', p.warmth / 100, p.warmth], ['stamina', 'Stamina', p.stamina / 100, p.stamina]].forEach(([kind, label, frac, val], i) => {
    const ry = y + 38 + i * 27;
    vitalIcon(ctx, kind, x + 24, ry + 9, 20);
    text(ctx, label, x + 40, ry + 9, 14, '#f4e6c8');
    bar(ctx, x + 112, ry, 132, 18, frac, PALETTE[kind], frac < 0.25 ? 0.5 + Math.sin(time * 8) * 0.5 : 0);
    text(ctx, String(Math.ceil(val)), x + 278, ry + 9, 14, frac < 0.25 ? '#ff8a7a' : '#f4e6c8', 'right');
  });
  drawStatusChips(ctx, p.statuses || [], x, y + 186, time);
}

const TONES = { good: ['rgba(60,110,50,0.85)', '#c8f0a0'], bad: ['rgba(120,30,30,0.9)', '#ffc0b0'], warn: ['rgba(120,90,30,0.85)', '#ffe0a0'] };

function drawStatusChips(ctx, list, x, y, time) {
  let cx = x;
  for (const [label, tone] of list) {
    ctx.font = `bold 12px ${FONT}`;
    const w = ctx.measureText(label).width + 18;
    if (cx + w > x + 292) break;
    ctx.fillStyle = TONES[tone][0];
    roundRect(ctx, cx, y, w, 20, 10); ctx.fill();
    ctx.strokeStyle = tone === 'bad' ? `rgba(255,120,100,${0.5 + Math.sin(time * 6) * 0.4})` : 'rgba(255,230,180,0.35)';
    ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, cx + w / 2, y + 10, 12, TONES[tone][1], 'center', 'bold', false);
    cx += w + 5;
  }
}

const PHASE_COLORS = { Gloamtide: '#d8a8ff', Night: '#b8c8ff', Dusk: '#ffa860', Dawn: '#ffd8a0', Day: '#fff0b0' };

function drawClock(ctx, G, cx, y) {
  woodPanel(ctx, cx - 150, y, 300, 86);
  const t = G.clock.t, night = isNight(t);
  const ax = cx - 106, ay = y + 60, r = 34;
  const sky = ctx.createLinearGradient(ax - r, ay - r, ax + r, ay);
  sky.addColorStop(0, '#1a2050'); sky.addColorStop(0.5, '#e8904a'); sky.addColorStop(1, '#6ab0e0');
  ctx.save();
  ctx.beginPath(); ctx.arc(ax, ay, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = night ? '#141a3a' : sky; ctx.fill();
  ctx.strokeStyle = '#8a5d36'; ctx.lineWidth = 2; ctx.stroke();
  ctx.clip();
  const k = night ? (t + (t < 0.5 ? 1 : 0) - 0.8) / 0.42 : (t - 0.22) / 0.58;
  const a = Math.PI + Math.max(0, Math.min(1, k)) * Math.PI;
  oval(ctx, night ? '#dfe8ff' : '#ffd84a', ax + Math.cos(a) * (r - 9), ay + Math.sin(a) * (r - 9), 7);
  ctx.restore();
  const phase = G.gloamtide && night ? 'Gloamtide' : phaseOf(t);
  const label = `DAY ${G.clock.day} · ${phase.toUpperCase()}`;
  text(ctx, label, cx + 34, y + 28, label.length > 15 ? 19 : 24, PHASE_COLORS[phase], 'center');
  text(ctx, `${clockHours(t)}  ·  Nights ${G.clock.nightsSurvived}/${NIGHTS_TO_WIN}`, cx + 34, y + 58, 15, '#e8d8b8', 'center');
}

function weatherGlyph(ctx, kind, x, y) {
  if (kind === 'clear') {
    oval(ctx, '#ffd84a', x, y, 7);
    const rays = [];
    for (let i = 0; i < 8; i++) { const a = i * 0.785; rays.push([x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + Math.cos(a) * 13, y + Math.sin(a) * 13]); }
    return lines(ctx, '#ffd84a', 2, ...rays);
  }
  const col = kind === 'storm' ? '#7a7f90' : '#c8d0dc';
  oval(ctx, col, x - 5, y, 6); oval(ctx, col, x + 3, y - 3, 7); oval(ctx, col, x + 9, y + 1, 5);
  if (kind === 'rain' || kind === 'storm') lines(ctx, '#6ab8f0', 2, ...[-5, 0, 5].map((o) => [x + o, y + 8, x + o - 2, y + 13]));
  if (kind === 'storm') poly(ctx, '#ffe24a', [x + 2, y + 5, x - 3, y + 12, x + 1, y + 12, x - 2, y + 18, x + 5, y + 9, x + 1, y + 9]);
  if (kind === 'fog') lines(ctx, '#e0e4ec', 2, ...[8, 12, 16].map((o) => [x - 10, y + o, x + 12, y + o]));
}

function drawWeatherRow(ctx, G, x, y) {
  woodPanel(ctx, x, y, 206, 50);
  const biome = biomeAt(G.terrain, G.player.x, G.player.y);
  weatherGlyph(ctx, G.weather.kind, x + 24, y + 22);
  const snow = biome.id === 'frostpeak' && (G.weather.kind === 'rain' || G.weather.kind === 'storm');
  text(ctx, `${snow ? 'Snow' : weatherInfo(G.weather).name} · air ${Math.round(G.player.air ?? G.player.temp)}°C`, x + 46, y + 17, 15, '#f4e6c8');
  text(ctx, biome.name, x + 46, y + 35, 13, '#c8e0a8', 'left', 'normal');
}

function drawObjective(ctx, G, x, y) {
  const o = nextObjective(G);
  woodPanel(ctx, x, y, 206, 62);
  text(ctx, `MILESTONE ${objectiveProgress(G)}/${OBJECTIVES.length}`, x + 14, y + 17, 12, '#e8c890');
  text(ctx, o ? o.text : 'The Beacon burns!', x + 14, y + 40, o && o.text.length > 24 ? 12 : 14, '#fff3c4');
}

function drawHotbar(ctx, G, cx, bottom, time) {
  const p = G.player, size = 56, gap = 6;
  const w = 8 * (size + gap) + 14, x0 = cx - w / 2, y0 = bottom - size - 20;
  woodPanel(ctx, x0, y0, w, size + 20);
  const held = p.inv.slots[p.sel];
  if (held && !G.ui.panel) text(ctx, ITEMS[held.id].name, cx, y0 - 14, 17, '#fff3c4', 'center');
  for (let i = 0; i < 8; i++) {
    const sx = x0 + 10 + i * (size + gap), sy = y0 + 10, sel = i === p.sel, s = p.inv.slots[i];
    ctx.fillStyle = sel ? 'rgba(255,190,90,0.35)' : 'rgba(0,0,0,0.4)';
    roundRect(ctx, sx, sy, size, size, 6); ctx.fill();
    ctx.strokeStyle = sel ? '#ffcf6a' : 'rgba(255,220,160,0.25)';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    if (s) {
      const pulse = G.fx.pickups.some((q) => q.id === s.id) ? 1 + Math.sin(time * 30) * 0.08 : 1;
      drawItemIcon(ctx, s.id, sx + size / 2, sy + size / 2, 36 * pulse);
      if (s.n > 1) text(ctx, String(s.n), sx + size - 5, sy + size - 10, 15, '#fff', 'right');
    }
    text(ctx, String(i + 1), sx + 7, sy + 9, 11, 'rgba(255,230,190,0.7)');
    hit(G, sx, sy, size, size, () => { p.sel = i; });
  }
  const u = uiScale(G);
  for (const q of G.fx.pickups) {
    const from = G.cam.toScreen(q.x, q.y), fx = from.x / u, fy = from.y / u;
    let slot = p.inv.slots.findIndex((s) => s && s.id === q.id);
    if (slot < 0 || slot > 7) slot = 7.6;
    const tx = x0 + 10 + slot * (size + gap) + size / 2, ty = y0 + 10 + size / 2, e = q.t * q.t;
    drawItemIcon(ctx, q.id, fx + (tx - fx) * e, fy + (ty - fy) * e - Math.sin(q.t * Math.PI) * 60, 26);
  }
}

function drawLog(ctx, G, x, bottom) {
  const list = G.log.slice(-5);
  if (!list.length) return;
  ctx.font = `bold 15px ${FONT}`;
  const w = Math.max(...list.map((l) => ctx.measureText(l).width)) + 20;
  backing(ctx, x - 4, bottom - list.length * 21 - 6, w, list.length * 21 + 12);
  list.forEach((line, i) => {
    text(ctx, line, x + 4, bottom - (list.length - 1 - i) * 21 - 8, 15, `rgba(250,236,200,${0.5 + (i / list.length) * 0.5})`);
  });
}

function drawToast(ctx, G, cx, y) {
  const t = G.ui.toast;
  if (!t || t.t <= 0) return;
  ctx.globalAlpha = Math.min(1, t.t);
  woodPanel(ctx, cx - 190, y, 380, 54);
  text(ctx, t.warn ? 'WARNING' : 'MILESTONE REACHED', cx, y + 17, 13, t.warn ? '#d8a8ff' : '#ffd86a', 'center');
  text(ctx, t.text, cx, y + 37, 18, t.warn ? '#f0d8ff' : '#fff3c4', 'center');
  ctx.globalAlpha = 1;
}

function drawThreatArrows(ctx, G, W, H, u) {
  const p = G.player;
  for (const c of G.creatures) {
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (CREATURES[c.type].mood === 'passive' || d > 1000) continue;
    const s = G.cam.toScreen(c.x, c.y), sx = s.x / u, sy = s.y / u;
    if (sx > 0 && sx < W && sy > 0 && sy < H) continue;
    const a = Math.atan2(sy - H / 2, sx - W / 2);
    const ex = Math.max(34, Math.min(W - 34, W / 2 + Math.cos(a) * W));
    const ey = Math.max(224, Math.min(H - 124, H / 2 + Math.sin(a) * H));
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a);
    poly(ctx, creatureDotColor(c.type), [14, 0, -8, -10, -3, 0, -8, 10]);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.restore();
    text(ctx, `${Math.round(d / 32)}m`, ex - Math.cos(a) * 24, ey - Math.sin(a) * 18, 12, '#ffd0c0', 'center');
  }
}
