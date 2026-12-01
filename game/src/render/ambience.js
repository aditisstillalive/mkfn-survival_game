// Ambient life drawn over the world: fireflies over meadow and wood at dusk and night, drifting
// ash in the Ashwaste, pollen by day, and a soft vignette that closes in as the light fails.

import { biomeAt } from '../world/terrain.js';
import { darknessAt } from '../systems/daynight.js';

const motes = [];

export function drawAmbience(ctx, G, time, dt) {
  const cam = G.cam;
  const biome = biomeAt(G.terrain, G.player.x, G.player.y).id;
  const dark = darknessAt(G.clock.t);
  const kind = biome === 'ashwaste' ? 'ash' : dark > 0.25 && (biome === 'meadow' || biome === 'birchwood' || biome === 'fen') ? 'firefly' : dark < 0.1 && biome === 'meadow' ? 'pollen' : null;
  const want = kind === 'firefly' ? 26 : kind === 'ash' ? 60 : kind === 'pollen' ? 18 : 0;
  while (motes.length < want) motes.push({ x: G.rng() * cam.vw, y: G.rng() * cam.vh, ph: G.rng() * 10, s: 0.5 + G.rng() });
  if (motes.length > want) motes.length = want;
  if (!kind) return drawVignette(ctx, cam, dark);
  ctx.save();
  if (kind === 'firefly') ctx.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    if (kind === 'ash') {
      m.x += (20 + Math.sin(time + m.ph) * 15) * dt * m.s;
      m.y += 22 * dt * m.s;
    } else {
      m.x += Math.sin(time * 0.7 + m.ph) * 18 * dt;
      m.y += Math.cos(time * 0.5 + m.ph * 1.3) * 14 * dt;
    }
    if (m.x > cam.vw) m.x -= cam.vw;
    if (m.y > cam.vh) m.y -= cam.vh;
    if (m.x < 0) m.x += cam.vw;
    if (m.y < 0) m.y += cam.vh;
    if (kind === 'firefly') {
      const a = Math.max(0, Math.sin(time * 2 + m.ph * 3)) * dark;
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 7);
      g.addColorStop(0, `rgba(220,255,140,${a})`);
      g.addColorStop(1, 'rgba(220,255,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(m.x - 7, m.y - 7, 14, 14);
    } else {
      ctx.fillStyle = kind === 'ash' ? `rgba(70,60,60,${0.5 * m.s})` : `rgba(255,250,200,${0.35 * m.s})`;
      ctx.fillRect(m.x, m.y, 2 * m.s, 2 * m.s);
    }
  }
  ctx.restore();
  drawVignette(ctx, cam, dark);
}

function drawVignette(ctx, cam, dark) {
  const g = ctx.createRadialGradient(cam.vw / 2, cam.vh / 2, cam.vh * 0.45, cam.vw / 2, cam.vh / 2, cam.vw * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(5,5,15,${0.28 + dark * 0.3})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cam.vw, cam.vh);
}
