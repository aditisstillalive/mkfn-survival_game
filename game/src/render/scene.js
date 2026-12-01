// Draws one frame: ground, depth-sorted sprites, arrows, particles, then light, weather and numbers.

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
import { oval, lines } from './pen.js';
import { heldId } from '../systems/combat.js';
import { canPlace } from '../systems/building.js';

export function drawScene(ctx, G, time, dt, input) {
  const cam = G.cam, p = G.player, v = viewRect(cam), pad = 80;
  const inView = (o) => o.x > v.x0 - pad && o.x < v.x1 + pad && o.y > v.y0 - pad && o.y < v.y1 + pad + 60;
  ctx.save();
  ctx.translate(cam.vw / 2 + cam.sx, cam.vh / 2 + cam.sy);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
  drawTerrain(ctx, G, time);
  for (const d of G.drops.filter(inView)) {
    oval(ctx, 'rgba(0,0,0,0.25)', d.x, d.y + 4, 7, 3);
    drawItemIcon(ctx, d.id, d.x, d.y - 6 - d.z * 0.1 + Math.sin(time * 4 + d.x) * 2, 18);
  }
  const list = [
    ...G.nodes.grid.query(cam.x, cam.y, Math.max(v.x1 - v.x0, v.y1 - v.y0) / 2 + pad).filter(inView).map((o) => ({ y: o.y, o, draw: () => {
      const behind = (o.type === 'tree' || o.type === 'pine') && Math.abs(o.x - p.x) < 24 && p.y < o.y && p.y > o.y - 60;
      drawNode(ctx, o, time, behind);
    } })),
    ...G.structs.filter(inView).map((o) => ({ y: o.y + (STRUCTURES[o.type].solid ? 8 : -4), draw: () => drawStructure(ctx, o, time, G) })),
    ...G.creatures.filter(inView).map((o) => ({ y: o.y, draw: () => drawCreature(ctx, o, time) })),
    { y: p.y, draw: () => G.mode !== 'dead' && drawPlayer(ctx, p, heldId(G), time) },
  ];
  list.sort((a, b) => a.y - b.y).forEach((e) => e.draw());
  if (G.ui.panel === 'build' && input) {
    const w = cam.toWorld(input.mouse.x, input.mouse.y), tx = Math.floor(w.x / TILE), ty = Math.floor(w.y / TILE);
    drawGhost(ctx, G.ui.buildType, tx, ty, canPlace(G, G.ui.buildType, tx, ty).ok, time);
  }
  drawFishingLine(ctx, G, time);
  for (const a of G.projectiles) {
    lines(ctx, a.burn ? '#ffb347' : '#efe4cf', 2, [a.x, a.y, a.x - a.vx * 0.03, a.y - a.vy * 0.03]);
    if (a.burn) oval(ctx, '#ff6a2b', a.x, a.y, 3);
  }
  for (const q of G.fx.particles) {
    if (q.x < v.x0 || q.x > v.x1 || q.y < v.y0 || q.y > v.y1) continue;
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.color;
    ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
  }
  ctx.restore();
  drawLighting(ctx, G, time);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const q of G.fx.particles.filter((q) => q.glow)) {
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
  ctx.save();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(20,12,8,0.9)';
  ctx.lineWidth = 4;
  for (const t of G.fx.texts) {
    const s = G.cam.toScreen(t.x, t.y);
    ctx.font = `bold ${(t.big ? 26 : 18) * Math.min(1.3, G.cam.zoom)}px Georgia, serif`;
    ctx.globalAlpha = Math.min(1, t.life / (t.max * 0.4));
    ctx.strokeText(t.text, s.x, s.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, s.x, s.y);
  }
  ctx.restore();
}
