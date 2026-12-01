// Camp structures drawn in code: palisades, stone walls, spikes, gate, campfire with live flame,
// workbench, furnace, tent, chest, rain barrel, drying rack, torch post, watchtower and the Beacon.

import { TILE } from '../core/config.js';
import { STRUCTURES } from '../data/structures.js';
import { isLit, structureAt } from '../systems/building.js';
import { shadow } from './sprites-nature.js';

export function drawFlame(ctx, x, y, size, time, seed = 0) {
  const f = 1 + Math.sin(time * 18 + seed) * 0.08 + Math.sin(time * 31 + seed * 2) * 0.06;
  const layers = [['#ff5a1f', 1], ['#ff9a2e', 0.72], ['#ffe27a', 0.42]];
  for (const [col, k] of layers) {
    const h = size * 1.7 * k * f, w = size * 0.7 * k;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, y);
    ctx.quadraticCurveTo(x - w * 1.1, y - h * 0.5, x + Math.sin(time * 9 + seed) * w * 0.3, y - h);
    ctx.quadraticCurveTo(x + w * 1.1, y - h * 0.5, x + w, y);
    ctx.closePath();
    ctx.fill();
  }
}

function logs(ctx, x, y, n, h, col, dark) {
  for (let i = 0; i < n; i++) {
    const lx = x - (n * 4) + i * 8 + 4;
    ctx.fillStyle = i % 2 ? col : dark;
    ctx.fillRect(lx - 4, y - h, 8, h);
    ctx.beginPath(); ctx.moveTo(lx - 4, y - h); ctx.lineTo(lx, y - h - 6); ctx.lineTo(lx + 4, y - h); ctx.fill();
  }
}

const WALLS = new Set(['wood_wall', 'stone_wall', 'spike_fence', 'wood_gate']);

// 'v' when a wall piece only joins walls above or below it, so the run reads north-south.
function wallRun(G, s) {
  if (!WALLS.has(s.type)) return 'h';
  const at = (dx, dy) => { const o = structureAt(G, s.tx + dx, s.ty + dy); return o && WALLS.has(o.type); };
  const horiz = at(-1, 0) || at(1, 0);
  const vert = at(0, -1) || at(0, 1);
  return vert && !horiz ? 'v' : 'h';
}

export function drawStructure(ctx, s, time, G) {
  const def = STRUCTURES[s.type];
  const x = s.x, y = s.y + TILE / 2 - 2;
  const run = G ? wallRun(G, s) : 'h';
  switch (s.type) {
    case 'wood_wall':
      shadow(ctx, x + 4, y - 2, run === 'v' ? 9 : 18, 5);
      if (run === 'v') {
        // a palisade running north-south: posts seen end-on, stepping down the tile
        for (let i = 0; i < 3; i++) logs(ctx, x, y - 20 + i * 10, 2, 26, i % 2 ? '#8a5d36' : '#7a5030', '#6e4626');
        ctx.fillStyle = '#4a2f1a'; ctx.fillRect(x - 8, y - 22, 16, 3);
      } else {
        logs(ctx, x, y, 4, 34, '#8a5d36', '#6e4626');
        ctx.fillStyle = '#4a2f1a'; ctx.fillRect(x - 16, y - 22, 32, 4);
      }
      break;
    case 'stone_wall':
      if (run === 'v') {
        shadow(ctx, x + 4, y - 2, 10, 5);
        for (let r = 0; r < 5; r++) {
          ctx.fillStyle = r % 2 ? '#9a9da3' : '#85898f';
          ctx.fillRect(x - 10 + (r % 2 ? 2 : 0), y - 10 - r * 8, 18, 9);
        }
        ctx.fillStyle = '#b3b6bb'; ctx.fillRect(x - 10, y - 50, 20, 9);
        break;
      }
      shadow(ctx, x + 4, y - 2, 18, 5);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          ctx.fillStyle = (r + c) % 2 ? '#9a9da3' : '#85898f';
          ctx.fillRect(x - 16 + c * 16 + (r % 2 ? -4 : 0), y - 10 - r * 10, 16, 10);
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let r = 0; r < 4; r++) ctx.fillRect(x - 16, y - r * 10, 32, 1.5);
      ctx.fillStyle = '#b3b6bb'; ctx.fillRect(x - 16, y - 42, 32, 3);
      break;
    case 'spike_fence':
      shadow(ctx, x + 3, y - 2, 16, 4);
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(x + i * 10 - 8, y - 2); ctx.lineTo(x + i * 10 + 6, y - 26); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + i * 10 + 8, y - 2); ctx.lineTo(x + i * 10 - 6, y - 26); ctx.stroke();
      }
      ctx.fillStyle = '#d9d0c0';
      for (let i = -1; i <= 1; i++) { ctx.fillRect(x + i * 10 + 5, y - 28, 3, 3); ctx.fillRect(x + i * 10 - 8, y - 28, 3, 3); }
      break;
    case 'wood_gate':
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 16, y - 34, 5, 34); ctx.fillRect(x + 11, y - 34, 5, 34);
      ctx.fillStyle = '#8a5d36';
      for (let i = 0; i < 3; i++) ctx.fillRect(x - 11, y - 28 + i * 9, 22, 5);
      break;
    case 'campfire': {
      shadow(ctx, x, y - 6, 16, 6, 0.2);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#8b8e93' : '#6f7378';
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 13, y - 8 + Math.sin(a) * 6, 5, 4, 0, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 9, y - 4); ctx.lineTo(x + 8, y - 12); ctx.moveTo(x + 9, y - 4); ctx.lineTo(x - 8, y - 12); ctx.stroke();
      if (isLit(s)) drawFlame(ctx, x, y - 8, 9 + Math.min(1, s.fuel / 120) * 5, time, s.id);
      else { ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(x, y - 8, 5, 0, 7); ctx.fill(); }
      break;
    }
    case 'workbench':
      shadow(ctx, x + 3, y - 2, 18, 5);
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 14, y - 14, 4, 14); ctx.fillRect(x + 10, y - 14, 4, 14);
      ctx.fillStyle = '#9b6a3c'; ctx.fillRect(x - 17, y - 22, 34, 9);
      ctx.fillStyle = '#b98a54'; ctx.fillRect(x - 17, y - 22, 34, 3);
      ctx.fillStyle = '#9aa0a6'; ctx.fillRect(x - 10, y - 27, 9, 4);
      ctx.fillStyle = '#6e4626'; ctx.fillRect(x + 3, y - 30, 3, 9);
      ctx.fillStyle = '#c9d0d6'; ctx.fillRect(x + 1, y - 31, 8, 3);
      break;
    case 'furnace': {
      shadow(ctx, x + 3, y - 2, 18, 6);
      ctx.fillStyle = '#6f7076';
      ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.lineTo(x - 13, y - 26); ctx.quadraticCurveTo(x, y - 40, x + 13, y - 26); ctx.lineTo(x + 16, y); ctx.fill();
      ctx.fillStyle = '#55565b'; ctx.fillRect(x - 4, y - 46, 8, 14);
      const glow = 0.7 + Math.sin(time * 6) * 0.2;
      ctx.fillStyle = `rgba(255,${120 + glow * 60},40,${glow})`;
      ctx.beginPath(); ctx.arc(x, y - 9, 7, Math.PI, 0); ctx.fillRect(x - 7, y - 9, 14, 7); ctx.fill();
      break;
    }
    case 'tent':
      shadow(ctx, x + 4, y - 2, 20, 6);
      ctx.fillStyle = '#9c7650';
      ctx.beginPath(); ctx.moveTo(x - 20, y); ctx.lineTo(x, y - 32); ctx.lineTo(x + 20, y); ctx.fill();
      ctx.fillStyle = '#7a5838';
      ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x, y - 22); ctx.lineTo(x + 6, y); ctx.fill();
      ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y - 32); ctx.lineTo(x, y - 38); ctx.stroke();
      break;
    case 'chest':
      shadow(ctx, x + 3, y - 2, 14, 4);
      ctx.fillStyle = '#7a4e2a'; ctx.fillRect(x - 12, y - 16, 24, 15);
      ctx.fillStyle = '#9b6a3c'; ctx.fillRect(x - 12, y - 20, 24, 6);
      ctx.fillStyle = '#d8b25a'; ctx.fillRect(x - 2, y - 15, 4, 5);
      break;
    case 'rain_barrel':
      shadow(ctx, x + 3, y - 2, 12, 4);
      ctx.fillStyle = '#7a4e2a'; ctx.fillRect(x - 10, y - 24, 20, 23);
      ctx.fillStyle = '#4a3a30'; ctx.fillRect(x - 10, y - 18, 20, 2); ctx.fillRect(x - 10, y - 8, 20, 2);
      ctx.fillStyle = s.water > 15 ? '#4aa8e0' : '#2a3a48';
      ctx.beginPath(); ctx.ellipse(x, y - 24, 9, 3.5, 0, 0, 7); ctx.fill();
      break;
    case 'drying_rack':
      ctx.strokeStyle = '#6e4626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 12, y - 26); ctx.moveTo(x + 14, y); ctx.lineTo(x + 12, y - 26); ctx.moveTo(x - 14, y - 24); ctx.lineTo(x + 14, y - 24); ctx.stroke();
      ctx.fillStyle = '#a8443a';
      for (let i = -1; i <= 1; i++) ctx.fillRect(x + i * 8 - 2, y - 22, 4, 10);
      break;
    case 'torch_post':
      ctx.fillStyle = '#5a3a20'; ctx.fillRect(x - 2.5, y - 34, 5, 34);
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(x - 4, y - 38, 8, 5);
      if (isLit(s)) drawFlame(ctx, x, y - 38, 6, time, s.id);
      break;
    case 'watchtower':
      shadow(ctx, x + 8, y - 2, 22, 6);
      ctx.strokeStyle = '#6e4626'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x - 14, y); ctx.lineTo(x - 10, y - 62); ctx.moveTo(x + 14, y); ctx.lineTo(x + 10, y - 62);
      ctx.moveTo(x - 13, y - 10); ctx.lineTo(x + 11, y - 40); ctx.moveTo(x + 13, y - 10); ctx.lineTo(x - 11, y - 40); ctx.stroke();
      ctx.fillStyle = '#8a5d36'; ctx.fillRect(x - 18, y - 70, 36, 10);
      ctx.fillStyle = '#6e4626'; ctx.fillRect(x - 18, y - 84, 4, 14); ctx.fillRect(x + 14, y - 84, 4, 14);
      ctx.fillStyle = '#a03a2a';
      ctx.beginPath(); ctx.moveTo(x - 20, y - 84); ctx.lineTo(x, y - 98); ctx.lineTo(x + 20, y - 84); ctx.fill();
      break;
    case 'bonfire': {
      shadow(ctx, x, y - 6, 24, 8, 0.2);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillStyle = i % 2 ? '#8b8e93' : '#6f7378';
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 20, y - 8 + Math.sin(a) * 9, 6, 5, 0, 0, 7); ctx.fill();
      }
      ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 5;
      ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI; ctx.moveTo(x - Math.cos(a) * 14, y - 4); ctx.lineTo(x + Math.cos(a) * 4, y - 22); }
      ctx.stroke();
      if (isLit(s)) drawFlame(ctx, x, y - 8, 15 + Math.min(1, s.fuel / 150) * 7, time, s.id);
      break;
    }
    case 'farm_plot': {
      ctx.fillStyle = '#4a321e'; ctx.fillRect(x - 15, y - 26, 30, 24);
      ctx.fillStyle = '#5e4028';
      for (let r = 0; r < 3; r++) ctx.fillRect(x - 13, y - 23 + r * 8, 26, 4);
      const g = s.growth || 0;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const px = x - 9 + c * 9, py = y - 21 + r * 8;
          ctx.fillStyle = '#5fa846';
          ctx.fillRect(px - 1, py - 3 * g - 2, 2, 3 * g + 2);
          if (g > 0.5) { ctx.beginPath(); ctx.arc(px, py - 4 * g - 2, 2.5 * g + 1, 0, 7); ctx.fill(); }
          if (g >= 1) { ctx.fillStyle = '#e0344c'; ctx.beginPath(); ctx.arc(px + 1.5, py - 6, 1.8, 0, 7); ctx.fill(); }
        }
      }
      break;
    }
    case 'snare':
      ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(x, y - 8, 9, 4, 0, 0, 7); ctx.stroke();
      ctx.strokeStyle = '#6e4626'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 10, y - 2); ctx.lineTo(x + 12, y - 24); ctx.stroke();
      ctx.strokeStyle = '#c8a86a'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + 12, y - 22); ctx.quadraticCurveTo(x + 4, y - 18, x + 6, y - 8); ctx.stroke();
      if (s.caught) {
        ctx.fillStyle = s.caught === 'hare' ? '#c8a878' : '#2a2a30';
        ctx.beginPath(); ctx.ellipse(x - 1, y - 10, 7, 5, 0, 0, 7); ctx.fill();
      }
      break;
    case 'ember_ward': {
      shadow(ctx, x + 3, y - 2, 14, 5);
      ctx.fillStyle = '#6a6c74';
      ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 7, y - 40); ctx.lineTo(x + 7, y - 40); ctx.lineTo(x + 11, y); ctx.fill();
      const pulse = 0.7 + Math.sin(time * 3 + s.id) * 0.3;
      ctx.fillStyle = `rgba(255,${150 + pulse * 60},70,${pulse})`;
      ctx.beginPath(); ctx.moveTo(x, y - 34); ctx.lineTo(x + 5, y - 24); ctx.lineTo(x, y - 12); ctx.lineTo(x - 5, y - 24); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9b7bff';
      ctx.beginPath(); ctx.arc(x, y - 44, 5, 0, 7); ctx.fill();
      break;
    }
    case 'beacon':
      shadow(ctx, x + 6, y - 2, 22, 7);
      ctx.fillStyle = '#7c7f86';
      ctx.beginPath(); ctx.moveTo(x - 18, y); ctx.lineTo(x - 10, y - 70); ctx.lineTo(x + 10, y - 70); ctx.lineTo(x + 18, y); ctx.fill();
      ctx.fillStyle = '#9b7bff'; ctx.fillRect(x - 3, y - 60, 6, 50);
      ctx.fillStyle = '#5a5d63'; ctx.fillRect(x - 14, y - 76, 28, 7);
      drawFlame(ctx, x, y - 76, 16, time, 3);
      break;
  }
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${s.flash * 4})`;
    ctx.fillRect(x - 16, y - 40, 32, 40);
  }
  // fuel gauge over fires: every log fed here is a log not spent on walls
  if (def.maxFuel && s.type !== 'torch_post' && G) {
    const k = Math.max(0, s.fuel / def.maxFuel);
    const gy = y - (s.type === 'bonfire' ? 62 : 46);
    ctx.fillStyle = 'rgba(20,12,6,0.75)'; ctx.fillRect(x - 17, gy, 34, 6);
    ctx.fillStyle = k > 0.3 ? '#ffb347' : '#ff5a3a'; ctx.fillRect(x - 16, gy + 1, 32 * k, 4);
    ctx.font = `bold 10px Georgia, serif`; ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe6b0'; ctx.fillText(`${Math.ceil(s.fuel)}s`, x, gy - 3);
  }
  if (s.hp < s.maxHp && def.hp < 999) {
    const w = 28, k = s.hp / s.maxHp;
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(x - w / 2, y + 2, w, 4);
    ctx.fillStyle = k > 0.5 ? '#8fd16a' : k > 0.25 ? '#e0b03a' : '#e0473b';
    ctx.fillRect(x - w / 2, y + 2, w * k, 4);
  }
}

// Translucent placement preview for build mode.
export function drawGhost(ctx, type, tx, ty, ok, time) {
  ctx.globalAlpha = 0.55;
  drawStructure(ctx, { type, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE, hp: 1, maxHp: 1, fuel: 0, flash: 0, water: 0, id: 0 }, time);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = ok ? 'rgba(140,255,140,0.9)' : 'rgba(255,90,80,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(tx * TILE + 1, ty * TILE + 1, TILE - 2, TILE - 2);
}
