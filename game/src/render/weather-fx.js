// Weather on screen: slanting rain with splashes, snow on Frostpeak, drifting fog banks.

import { biomeAt } from '../world/terrain.js';
import { weatherFog, weatherWetness } from '../systems/weather.js';

const drops = [], fogBanks = [];

export function drawWeather(ctx, G, time, dt) {
  const cam = G.cam, wet = weatherWetness(G.weather), wind = G.weather.wind * 140;
  const snowy = biomeAt(G.terrain, G.player.x, G.player.y).id === 'frostpeak';
  const want = Math.floor(wet * (snowy ? 260 : 420));
  while (drops.length < want) drops.push({ x: G.rng() * cam.vw, y: G.rng() * cam.vh, z: 0.5 + G.rng() * 0.8 });
  drops.length = want;
  ctx.save();
  ctx.strokeStyle = 'rgba(190,210,240,0.45)';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (const d of drops) {
    d.x += (snowy ? wind * 0.4 + Math.sin(time * 2 + d.z * 9) * 20 : wind) * dt * d.z;
    d.y += (snowy ? 60 : 820) * dt * d.z;
    if (d.y > cam.vh) { d.y -= cam.vh + 20; d.x = G.rng() * cam.vw; }
    d.x = (d.x + cam.vw) % cam.vw;
    if (snowy) {
      ctx.moveTo(d.x + 1.8 * d.z, d.y);
      ctx.arc(d.x, d.y, 1.8 * d.z, 0, Math.PI * 2);
    } else {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - wind * 0.02 * d.z, d.y - 16 * d.z);
    }
  }
  if (snowy) ctx.fill();
  else {
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,220,255,0.35)';
    ctx.beginPath();
    for (let i = 0; i < wet * 30; i++) {
      const x = (Math.sin(i * 91.7 + Math.floor(time * 8) * 13.1) * 0.5 + 0.5) * cam.vw, y = (Math.sin(i * 47.3 + Math.floor(time * 8) * 7.7) * 0.5 + 0.5) * cam.vh;
      ctx.moveTo(x + 4, y);
      ctx.ellipse(x, y, 4, 1.5, 0, 0, Math.PI * 2);
    }
    ctx.stroke();
  }
  const fog = weatherFog(G.weather);
  while (fog > 0.05 && fogBanks.length < 14) fogBanks.push({ x: G.rng() * 1.4 - 0.2, y: G.rng(), r: 0.18 + G.rng() * 0.2, s: 0.006 + G.rng() * 0.01 });
  for (const f of fog > 0.05 ? fogBanks : []) {
    f.x += f.s * dt * (1 + G.weather.wind);
    if (f.x > 1.3) f.x = -0.3;
    const px = f.x * cam.vw, py = f.y * cam.vh, r = f.r * cam.vw;
    const g = ctx.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, `rgba(200,205,220,${0.32 * fog})`);
    g.addColorStop(1, 'rgba(200,205,220,0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
  ctx.restore();
}
