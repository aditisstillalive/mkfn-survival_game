// Ambient life: fireflies after dusk, ash in the Ashwaste, pollen by day, and a closing vignette.

import { biomeAt } from '../world/terrain.js';
import { darknessAt } from '../systems/daynight.js';

const motes = [];
const COUNT = { firefly: 26, ash: 60, pollen: 18 };

export function drawAmbience(ctx, G, time, dt) {
  const cam = G.cam, biome = biomeAt(G.terrain, G.player.x, G.player.y).id, dark = darknessAt(G.clock.t);
  const kind = biome === 'ashwaste' ? 'ash' : dark > 0.25 && ['meadow', 'birchwood', 'fen'].includes(biome) ? 'firefly' : dark < 0.1 && biome === 'meadow' ? 'pollen' : null;
  while (motes.length < (COUNT[kind] || 0)) motes.push({ x: G.rng() * cam.vw, y: G.rng() * cam.vh, ph: G.rng() * 10, s: 0.5 + G.rng() });
  motes.length = COUNT[kind] || 0;
  ctx.save();
  if (kind === 'firefly') ctx.globalCompositeOperation = 'lighter';
  for (const m of motes) {
    m.x = (m.x + (kind === 'ash' ? (20 + Math.sin(time + m.ph) * 15) * m.s : Math.sin(time * 0.7 + m.ph) * 18) * dt + cam.vw) % cam.vw;
    m.y = (m.y + (kind === 'ash' ? 22 * m.s : Math.cos(time * 0.5 + m.ph * 1.3) * 14) * dt + cam.vh) % cam.vh;
    if (kind === 'firefly') {
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 7);
      g.addColorStop(0, `rgba(220,255,140,${Math.max(0, Math.sin(time * 2 + m.ph * 3)) * dark})`);
      g.addColorStop(1, 'rgba(220,255,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(m.x - 7, m.y - 7, 14, 14);
    } else {
      ctx.fillStyle = kind === 'ash' ? `rgba(70,60,60,${0.5 * m.s})` : `rgba(255,250,200,${0.35 * m.s})`;
      ctx.fillRect(m.x, m.y, 2 * m.s, 2 * m.s);
    }
  }
  ctx.restore();
  const g = ctx.createRadialGradient(cam.vw / 2, cam.vh / 2, cam.vh * 0.45, cam.vw / 2, cam.vh / 2, cam.vw * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(5,5,15,${0.28 + dark * 0.3})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cam.vw, cam.vh);
}
