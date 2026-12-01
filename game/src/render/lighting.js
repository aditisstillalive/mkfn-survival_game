// Light and dark: a cold night mask carved open by fires, torches and eyes, with warm glow and lightning.

import { darknessAt, skyTint } from '../systems/daynight.js';
import { weatherFog } from '../systems/weather.js';
import { lightSources } from '../systems/creature-ai.js';
import { CREATURES } from '../data/creatures.js';

let mask = null;
const WEATHER_DIM = { storm: 0.22, rain: 0.1, overcast: 0.06 };

export const sceneDarkness = (G) => Math.min(0.94, darknessAt(G.clock.t) + (WEATHER_DIM[G.weather.kind] || 0) * G.weather.level + weatherFog(G.weather) * 0.1);

function glowLights(G) {
  const cam = G.cam, lights = lightSources(G);
  lights.push({ x: G.player.x, y: G.player.y - 10, r: 80 });
  for (const c of G.creatures) {
    if (c.type.startsWith('gloam')) lights.push({ x: c.x + 6, y: c.y - 14, r: c.type === 'gloam_brute' ? 44 : 30 });
    else if (CREATURES[c.type].mood !== 'passive') lights.push({ x: c.x, y: c.y - c.r, r: 26 + c.r });
  }
  for (const n of G.nodes.list) {
    if ((n.type === 'herb' || n.type === 'frost_lily') && Math.abs(n.x - cam.x) < cam.vw && Math.abs(n.y - cam.y) < cam.vh) lights.push({ x: n.x, y: n.y, r: 26 });
  }
  return lights;
}

export function drawLighting(ctx, G, time) {
  const cam = G.cam, dark = sceneDarkness(G);
  const tint = G.gloamtide ? 'rgba(110,40,170,0.2)' : skyTint(G.clock.t);
  if (tint) {
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, cam.vw, cam.vh);
  }
  if (dark > 0.02) {
    const w = Math.ceil(cam.vw / 2), h = Math.ceil(cam.vh / 2);
    if (mask?.width !== w || mask?.height !== h) mask = new OffscreenCanvas(w, h);
    const m = mask.getContext('2d');
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, w, h);
    m.fillStyle = G.gloamtide ? `rgba(18,4,34,${dark})` : `rgba(8,14,46,${dark})`;
    m.fillRect(0, 0, w, h);
    m.globalCompositeOperation = 'destination-out';
    const lights = glowLights(G);
    for (const L of lights) {
      const p = cam.toScreen(L.x, L.y);
      const r = (L.r * cam.zoom * (L.s || L.held ? 1 + Math.sin(time * 13 + L.x) * 0.03 + Math.sin(time * 7.3 + L.y) * 0.03 : 1)) / 2;
      if (p.x < -r * 2 || p.y < -r * 2 || p.x > cam.vw + r * 2 || p.y > cam.vh + r * 2) continue;
      const g = m.createRadialGradient(p.x / 2, p.y / 2, 0, p.x / 2, p.y / 2, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.55, 'rgba(0,0,0,0.8)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = g;
      m.fillRect(p.x / 2 - r, p.y / 2 - r, r * 2, r * 2);
    }
    ctx.drawImage(mask, 0, 0, cam.vw, cam.vh);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const L of lights.filter((o) => o.s || o.held)) {
      const p = cam.toScreen(L.x, L.y), r = L.r * cam.zoom * 0.85;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      g.addColorStop(0, L.s?.type === 'beacon' ? `rgba(170,120,255,${0.35 * dark})` : `rgba(255,140,50,${0.42 * dark + 0.06})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.restore();
  }
  if (G.weather.flash > 0) {
    ctx.fillStyle = `rgba(225,235,255,${G.weather.flash * 0.55})`;
    ctx.fillRect(0, 0, cam.vw, cam.vh);
  }
}
