// Draws one frame of the world: ground, depth-sorted nodes/camp/creatures/player, arrows, particles,
// then light, weather and the floating numbers on top.

import { TILE } from '../core/config.js';
import { STRUCTURES } from '../data/structures.js';
import { drawTerrain } from './terrain-render.js';
import { viewRect } from './camera.js';
import { drawNode } from './sprites-nature.js';
import { drawStructure, drawGhost } from './sprites-camp.js';
import { drawCreature } from './sprites-creatures.js';
import { drawPlayer, drawFishingLine } from './sprites-player.js';
import { drawItemIcon } from './item-icons.js';
import { drawLighting } from './lighting.js';
import { drawWeather } from './weather-fx.js';
import { drawAmbience } from './ambience.js';
import { heldId } from '../systems/combat.js';
import { canPlace } from '../systems/building.js';
export function drawScene(ctx, G, time, dt, input) {
  const cam = G.cam;
  ctx.save();
  ctx.translate(cam.vw / 2 + cam.sx, cam.vh / 2 + cam.sy);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  drawTerrain(ctx, G, time);
  const v = viewRect(cam);
  const pad = 80;
  const inView = (o) => o.x > v.x0 - pad && o.x < v.x1 + pad && o.y > v.y0 - pad && o.y < v.y1 + pad + 60;

  // ground loot
  for (const d of G.drops) {
    if (!inView(d)) continue;
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(d.x, d.y + 4, 7, 3, 0, 0, 7); ctx.fill();
    const bob = Math.sin(time * 4 + d.x) * 2;
    drawItemIcon(ctx, d.id, d.x, d.y - 6 - d.z * 0.1 + bob, 18);
  }

  // depth-sorted sprites
  const list = [];
  for (const n of G.nodes.grid.query(cam.x, cam.y, Math.max(v.x1 - v.x0, v.y1 - v.y0) / 2 + pad)) if (inView(n)) list.push({ y: n.y, k: 0, o: n });
  for (const s of G.structs) if (inView(s)) list.push({ y: s.y + (STRUCTURES[s.type].solid ? 8 : -4), k: 1, o: s });
  for (const c of G.creatures) if (inView(c)) list.push({ y: c.y, k: 2, o: c });
  list.push({ y: G.player.y, k: 3, o: G.player });
  list.sort((a, b) => a.y - b.y);
  const p = G.player;
  const held = heldId(G);
  for (const e of list) {
    if (e.k === 0) {
      const tall = e.o.type === 'tree' || e.o.type === 'pine';
      const behind = tall && Math.abs(e.o.x - p.x) < 24 && p.y < e.o.y && p.y > e.o.y - 60;
      drawNode(ctx, e.o, time, behind);
    } else if (e.k === 1) drawStructure(ctx, e.o, time, G);
    else if (e.k === 2) drawCreature(ctx, e.o, time);
    else if (G.mode !== 'dead') drawPlayer(ctx, p, held, time);
  }

  // build-mode ghost
  if (G.ui.panel === 'build' && G.ui.buildType && input) {
    const w = cam.toWorld(input.mouse.x, input.mouse.y);
    const tx = Math.floor(w.x / TILE), ty = Math.floor(w.y / TILE);
    drawGhost(ctx, G.ui.buildType, tx, ty, canPlace(G, G.ui.buildType, tx, ty).ok, time);
  }

  drawFishingLine(ctx, G, time);

  // arrows; ember arrows trail fire
  ctx.lineWidth = 2;
  for (const a of G.projectiles) {
    const k = 0.03;
    ctx.strokeStyle = a.burn ? '#ffb347' : '#efe4cf';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(a.x - a.vx * k, a.y - a.vy * k); ctx.stroke();
    if (a.burn) { ctx.fillStyle = '#ff6a2b'; ctx.beginPath(); ctx.arc(a.x, a.y, 3, 0, 7); ctx.fill(); }
  }

  // particles
  for (const q of G.fx.particles) {
    if (q.x < v.x0 || q.x > v.x1 || q.y < v.y0 || q.y > v.y1) continue;
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.color;
    ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawLighting(ctx, G, time);
  // glowing embers stay bright above the dark
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const q of G.fx.particles) {
    if (!q.glow) continue;
    const s = cam.toScreen(q.x, q.y);
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.color;
    ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
  }
  ctx.restore();
  drawWeather(ctx, G, time, dt);
  drawAmbience(ctx, G, time, dt);
  drawFloatingText(ctx, G);
  if (G.fx.hurtFlash > 0) {
    const g = ctx.createRadialGradient(cam.vw / 2, cam.vh / 2, cam.vh * 0.3, cam.vw / 2, cam.vh / 2, cam.vw * 0.7);
    g.addColorStop(0, 'rgba(180,0,0,0)');
    g.addColorStop(1, `rgba(180,0,0,${0.45 * G.fx.hurtFlash})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, cam.vw, cam.vh);
  }
}

function drawFloatingText(ctx, G) {
  const cam = G.cam;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const t of G.fx.texts) {
    const s = cam.toScreen(t.x, t.y);
    const a = Math.min(1, t.life / (t.max * 0.4));
    const size = (t.big ? 26 : 18) * Math.min(1.3, cam.zoom);
    ctx.font = `bold ${size}px Georgia, 'Times New Roman', serif`;
    ctx.globalAlpha = a;
    ctx.strokeStyle = 'rgba(20,12,8,0.9)';
    ctx.lineWidth = 4;
    ctx.strokeText(t.text, s.x, s.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, s.x, s.y);
  }
  ctx.restore();
}
