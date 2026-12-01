// Population director: wildlife by biome during the day, the Gloam rising out of the dark at night,
// more of them every night; far-off creatures fade away.

import { CREATURES } from '../data/creatures.js';
import { biomeAt } from '../world/terrain.js';
import { isNight } from './daynight.js';
import { spawnCreature } from './creature-ai.js';
import { solidAt } from './movement.js';
import { play } from './audio.js';
import { tidePressure } from './gloamtide.js';

export function nightPressure(day) {
  return { gloamlings: Math.min(22, 4 + Math.floor(day * 1.6)), brutes: day >= 3 ? Math.min(5, 1 + Math.floor((day - 3) / 2)) : 0 };
}

export function updateSpawner(G, dt) {
  G.spawnTimer -= dt;
  const p = G.player;
  for (const c of G.creatures) if (Math.hypot(c.x - p.x, c.y - p.y) > 1700) c.dead = true;
  if (G.spawnTimer > 0) return;
  G.spawnTimer = 1.4;
  const near = G.creatures.filter((c) => Math.hypot(c.x - p.x, c.y - p.y) < 1300);
  const night = isNight(G.clock.t);
  if (night) {
    const cap = nightPressure(G.clock.day);
    const tide = tidePressure(G);
    const gl = near.filter((c) => c.type === 'gloamling').length;
    const br = near.filter((c) => c.type === 'gloam_brute').length;
    if (gl < cap.gloamlings * tide) trySpawn(G, 'gloamling', 520, 820);
    if (br < Math.ceil(cap.brutes * tide) && G.rng() < 0.25 * tide) {
      if (trySpawn(G, 'gloam_brute', 600, 900)) play('gloam');
    }
    return;
  }
  const wild = near.filter((c) => CREATURES[c.type].active !== 'night').length;
  if (wild >= 9) return;
  const spot = randomSpot(G, 560, 900);
  if (!spot) return;
  const biome = biomeAt(G.terrain, spot.x, spot.y).id;
  const options = Object.entries(CREATURES).filter(([, d]) => d.active !== 'night' && d.biomes.includes(biome));
  if (!options.length) return;
  const [type, def] = G.rng.pick(options);
  const count = def.pack || 1;
  for (let i = 0; i < count; i++) spawnCreature(G, type, spot.x + G.rng.range(-30, 30), spot.y + G.rng.range(-30, 30));
  if (type === 'briar_wolf') play('howl');
}

function randomSpot(G, rMin, rMax) {
  const p = G.player;
  for (let i = 0; i < 12; i++) {
    const a = G.rng() * Math.PI * 2, r = G.rng.range(rMin, rMax);
    const x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
    const b = biomeAt(G.terrain, x, y);
    if (b.walk && !b.water && !solidAt(G, x, y, 16, true)) return { x, y };
  }
  return null;
}

function trySpawn(G, type, rMin, rMax) {
  const spot = randomSpot(G, rMin, rMax);
  if (!spot) return null;
  return spawnCreature(G, type, spot.x, spot.y);
}
