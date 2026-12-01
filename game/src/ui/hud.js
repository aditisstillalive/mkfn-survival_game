// The heads-up display: five vitals, the day/night dial, minimap and weather, the hotbar, the event
// log, the next milestone, and arrows pointing at threats beyond the screen edge.

import { PALETTE, NIGHTS_TO_WIN } from '../core/config.js';
import { ITEMS } from '../data/items.js';
import { CREATURES } from '../data/creatures.js';
import { OBJECTIVES } from '../data/objectives.js';
import { phaseOf, clockHours, isNight } from '../systems/daynight.js';
import { weatherInfo } from '../systems/weather.js';
import { biomeAt } from '../world/terrain.js';
import { nextObjective, objectiveProgress } from '../systems/progression.js';
import { drawItemIcon } from '../render/item-icons.js';
import { drawMinimap, creatureDotColor } from './minimap.js';
import { woodPanel, text, bar, vitalIcon, roundRect, hit, FONT } from './theme.js';

export function uiScale(G) {
  return Math.max(0.7, Math.min(1.6, G.cam.vh / 800));
}

export function drawHud(ctx, G, time) {
  const u = uiScale(G);
  const W = G.cam.vw / u, H = G.cam.vh / u;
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
  text(ctx, 'C craft  ·  B build  ·  J journal  ·  E use  ·  R eat', W - 16, H - 14, 13, 'rgba(244,230,200,0.75)', 'right', 'normal');
  ctx.restore();
}

function drawVitals(ctx, G, x, y, time) {
  const p = G.player;
  woodPanel(ctx, x, y, 292, 178);
  text(ctx, 'THE LAMPLIGHTER', x + 16, y + 20, 14, '#e8c890');
  text(ctx, `${Math.round(p.temp)}°C felt`, x + 278, y + 20, 13, p.temp < 5 ? '#9fd8ff' : '#ffcf8a', 'right');
  const rows = [
    ['hp', 'Health', p.hp / p.maxHp, PALETTE.hp, `${Math.ceil(p.hp)}`],
    ['hunger', 'Hunger', p.hunger / 100, PALETTE.hunger, `${Math.ceil(p.hunger)}`],
    ['thirst', 'Thirst', p.thirst / 100, PALETTE.thirst, `${Math.ceil(p.thirst)}`],
    ['warmth', 'Warmth', p.warmth / 100, PALETTE.warmth, `${Math.ceil(p.warmth)}`],
    ['stamina', 'Stamina', p.stamina / 100, PALETTE.stamina, `${Math.ceil(p.stamina)}`],
  ];
  rows.forEach(([kind, label, frac, color, val], i) => {
    const ry = y + 38 + i * 27;
    vitalIcon(ctx, kind, x + 24, ry + 9, 20);
    text(ctx, label, x + 40, ry + 9, 14, '#f4e6c8');
    const low = frac < 0.25 ? 0.5 + Math.sin(time * 8) * 0.5 : 0;
    bar(ctx, x + 112, ry, 132, 18, frac, color, low);
    text(ctx, val, x + 278, ry + 9, 14, frac < 0.25 ? '#ff8a7a' : '#f4e6c8', 'right');
  });
  drawStatusChips(ctx, p.statuses || [], x, y + 186, time);
}

const TONES = { good: ['rgba(60,110,50,0.85)', '#c8f0a0'], bad: ['rgba(120,30,30,0.9)', '#ffc0b0'], warn: ['rgba(120,90,30,0.85)', '#ffe0a0'] };

function drawStatusChips(ctx, list, x, y, time) {
  let cx = x;
  ctx.font = `bold 12px ${FONT}`;
  for (const [label, tone] of list) {
    const w = ctx.measureText(label).width + 18;
    if (cx + w > x + 292) break;
    const [bg, fg] = TONES[tone];
    ctx.fillStyle = bg;
    roundRect(ctx, cx, y, w, 20, 10); ctx.fill();
    ctx.strokeStyle = tone === 'bad' ? `rgba(255,120,100,${0.5 + Math.sin(time * 6) * 0.4})` : 'rgba(255,230,180,0.35)';
    ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, label, cx + w / 2, y + 10, 12, fg, 'center', 'bold', false);
    ctx.font = `bold 12px ${FONT}`;
    cx += w + 5;
  }
}

function drawClock(ctx, G, cx, y) {
  const w = 300, h = 86;
  woodPanel(ctx, cx - w / 2, y, w, h);
  const t = G.clock.t;
  // the sky arc: sun by day, moon by night
  const arcX = cx - 106, arcY = y + 60, r = 34;
  const sky = ctx.createLinearGradient(arcX - r, arcY - r, arcX + r, arcY);
  sky.addColorStop(0, '#1a2050'); sky.addColorStop(0.5, '#e8904a'); sky.addColorStop(1, '#6ab0e0');
  ctx.save();
  ctx.beginPath(); ctx.arc(arcX, arcY, r, Math.PI, 0); ctx.closePath();
  ctx.fillStyle = isNight(t) ? '#141a3a' : sky; ctx.fill();
  ctx.strokeStyle = '#8a5d36'; ctx.lineWidth = 2; ctx.stroke();
  const night = isNight(t);
  const k = night ? ((t + (t < 0.5 ? 1 : 0) - 0.8) / 0.42) : (t - 0.22) / 0.58;
  const a = Math.PI + Math.max(0, Math.min(1, k)) * Math.PI;
  ctx.beginPath(); ctx.arc(arcX, arcY, r, Math.PI, 0); ctx.clip();
  ctx.fillStyle = night ? '#dfe8ff' : '#ffd84a';
  ctx.beginPath(); ctx.arc(arcX + Math.cos(a) * (r - 9), arcY + Math.sin(a) * (r - 9), 7, 0, 7); ctx.fill();
  ctx.restore();
  const phase = G.gloamtide && isNight(t) ? 'Gloamtide' : phaseOf(t);
  const col = phase === 'Gloamtide' ? '#d8a8ff' : phase === 'Night' ? '#b8c8ff' : phase === 'Dusk' ? '#ffa860' : phase === 'Dawn' ? '#ffd8a0' : '#fff0b0';
  const label = `DAY ${G.clock.day} · ${phase.toUpperCase()}`;
  text(ctx, label, cx + 34, y + 28, label.length > 15 ? 19 : 24, col, 'center');
  text(ctx, `${clockHours(t)}  ·  Nights ${G.clock.nightsSurvived}/${NIGHTS_TO_WIN}`, cx + 34, y + 58, 15, '#e8d8b8', 'center');
}

function weatherGlyph(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const cloud = (col) => {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(-5, 0, 6, 0, 7); ctx.arc(3, -3, 7, 0, 7); ctx.arc(9, 1, 5, 0, 7); ctx.fill();
  };
  if (kind === 'clear') {
    ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i * 0.785; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13); ctx.stroke(); }
  } else {
    cloud(kind === 'storm' ? '#7a7f90' : '#c8d0dc');
    ctx.strokeStyle = '#6ab8f0'; ctx.lineWidth = 2;
    if (kind === 'rain' || kind === 'storm') for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 5, 8); ctx.lineTo(i * 5 - 2, 13); ctx.stroke(); }
    if (kind === 'storm') { ctx.fillStyle = '#ffe24a'; ctx.beginPath(); ctx.moveTo(2, 5); ctx.lineTo(-3, 12); ctx.lineTo(1, 12); ctx.lineTo(-2, 18); ctx.lineTo(5, 9); ctx.lineTo(1, 9); ctx.fill(); }
    if (kind === 'fog') { ctx.strokeStyle = '#e0e4ec'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10, 8 + i * 4); ctx.lineTo(12, 8 + i * 4); ctx.stroke(); } }
  }
  ctx.restore();
}

function drawWeatherRow(ctx, G, x, y) {
  woodPanel(ctx, x, y, 206, 50);
  const info = weatherInfo(G.weather);
  const biome = biomeAt(G.terrain, G.player.x, G.player.y);
  weatherGlyph(ctx, G.weather.kind, x + 24, y + 22);
  const snow = biome.id === 'frostpeak' && (G.weather.kind === 'rain' || G.weather.kind === 'storm');
  text(ctx, `${snow ? 'Snow' : info.name} · ${Math.round(G.player.temp)}°C`, x + 46, y + 17, 15, '#f4e6c8');
  text(ctx, biome.name, x + 46, y + 35, 13, '#c8e0a8', 'left', 'normal');
}

function drawObjective(ctx, G, x, y) {
  const o = nextObjective(G);
  woodPanel(ctx, x, y, 206, 62);
  text(ctx, `MILESTONE ${objectiveProgress(G)}/${OBJECTIVES.length}`, x + 14, y + 17, 12, '#e8c890');
  text(ctx, o ? o.text : 'The Beacon burns!', x + 14, y + 40, 14, '#fff3c4', 'left', 'bold');
}

function drawHotbar(ctx, G, cx, bottom, time) {
  const p = G.player;
  const size = 56, gap = 6, n = 8;
  const w = n * size + (n - 1) * gap + 20;
  const x0 = cx - w / 2, y0 = bottom - size - 20;
  woodPanel(ctx, x0, y0, w, size + 20);
  const held = p.inv.slots[p.sel];
  if (held) text(ctx, ITEMS[held.id].name, cx, y0 - 14, 17, '#fff3c4', 'center');
  for (let i = 0; i < n; i++) {
    const sx = x0 + 10 + i * (size + gap), sy = y0 + 10;
    const sel = i === p.sel;
    ctx.fillStyle = sel ? 'rgba(255,190,90,0.35)' : 'rgba(0,0,0,0.4)';
    roundRect(ctx, sx, sy, size, size, 6); ctx.fill();
    ctx.strokeStyle = sel ? '#ffcf6a' : 'rgba(255,220,160,0.25)';
    ctx.lineWidth = sel ? 3 : 1.5;
    ctx.stroke();
    const s = p.inv.slots[i];
    const pulse = G.fx.pickups.some((q) => s && q.id === s.id) ? 1 + Math.sin(time * 30) * 0.08 : 1;
    if (s) {
      drawItemIcon(ctx, s.id, sx + size / 2, sy + size / 2, 36 * pulse);
      if (s.n > 1) text(ctx, String(s.n), sx + size - 5, sy + size - 10, 15, '#fff', 'right');
    }
    text(ctx, String(i + 1), sx + 7, sy + 9, 11, 'rgba(255,230,190,0.7)');
    hit(G, sx, sy, size, size, () => { p.sel = i; });
  }
  // pickups flying into the bar
  const u = uiScale(G);
  for (const q of G.fx.pickups) {
    const from = G.cam.toScreen(q.x, q.y);
    const fx = from.x / u, fy = from.y / u;
    let slot = p.inv.slots.findIndex((s) => s && s.id === q.id);
    if (slot < 0 || slot > 7) slot = 7.6;
    const tx = x0 + 10 + slot * (size + gap) + size / 2, ty = y0 + 10 + size / 2;
    const e = q.t * q.t;
    drawItemIcon(ctx, q.id, fx + (tx - fx) * e, fy + (ty - fy) * e - Math.sin(q.t * Math.PI) * 60, 26);
  }
}

function drawLog(ctx, G, x, bottom) {
  const lines = G.log.slice(-5);
  lines.forEach((line, i) => {
    const a = 0.45 + (i / lines.length) * 0.55;
    text(ctx, line, x + 4, bottom - (lines.length - 1 - i) * 21 - 8, 15, `rgba(250,236,200,${a})`, 'left', 'bold');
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

// Chevrons on the screen edge for hostiles out of view, so danger is seen before it arrives.
function drawThreatArrows(ctx, G, W, H, u) {
  const p = G.player;
  for (const c of G.creatures) {
    const def = CREATURES[c.type];
    if (def.mood === 'passive') continue;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d > 1000) continue;
    const s = G.cam.toScreen(c.x, c.y);
    const sx = s.x / u, sy = s.y / u;
    if (sx > 0 && sx < W && sy > 0 && sy < H) continue;
    const a = Math.atan2(sy - H / 2, sx - W / 2);
    const m = 34;
    const ex = Math.max(m, Math.min(W - m, W / 2 + Math.cos(a) * W));
    const ey = Math.max(m + 190, Math.min(H - m - 90, H / 2 + Math.sin(a) * H));
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a);
    ctx.fillStyle = creatureDotColor(c.type);
    ctx.strokeStyle = 'rgba(0,0,0,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -10); ctx.lineTo(-3, 0); ctx.lineTo(-8, 10); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
    text(ctx, `${Math.round(d / 32)}m`, ex - Math.cos(a) * 24, ey - Math.sin(a) * 18, 12, '#ffd0c0', 'center');
  }
}
