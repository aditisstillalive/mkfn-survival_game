// Population director: wildlife by biome by day, more Gloam each night, far-off creatures fade.

import { CREATURES } from '../data/creatures.js';
import { biomeAt } from '../world/terrain.js';
import { isNight } from './daynight.js';
import { spawnCreature } from './creature-ai.js';
import { solidAt } from './movement.js';
import { play } from './audio.js';
import { tidePressure } from './gloamtide.js';

export const nightPressure = (day) => ({ gloamlings: Math.min(22, 4 + Math.floor(day * 1.6)), brutes: day >= 3 ? Math.min(5, 1 + Math.floor((day - 3) / 2)) : 0 });

function randomSpot(G, rMin, rMax) {
  const p = G.player;
  for (let i = 0; i < 12; i++) {
    const a = G.rng() * Math.PI * 2, r = G.rng.range(rMin, rMax), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
    const b = biomeAt(G.terrain, x, y);
    if (b.walk && !b.water && !solidAt(G, x, y, 16, true)) return { x, y };
  }
  return null;
}

const trySpawn = (G, type, rMin, rMax) => {
  const s = randomSpot(G, rMin, rMax);
  return s && spawnCreature(G, type, s.x, s.y);
};

function pickWildlife(G, options) {
  const weight = (d) => (d.mood === 'hostile' ? Math.min(1, 0.2 + G.clock.day * 0.2) : 1);
  let roll = G.rng() * options.reduce((s, [, d]) => s + weight(d), 0);
  return options.find(([, d]) => (roll -= weight(d)) <= 0) || options[0];
}

export function updateSpawner(G, dt) {
  const p = G.player, dist = (c) => Math.hypot(c.x - p.x, c.y - p.y);
  for (const c of G.creatures) if (dist(c) > 1700) c.dead = true;
  if ((G.spawnTimer -= dt) > 0) return;
  G.spawnTimer = 1.4;
  const near = G.creatures.filter((c) => dist(c) < 1300), count = (t) => near.filter((c) => c.type === t).length;
  if (isNight(G.clock.t)) {
    const cap = nightPressure(G.clock.day), tide = tidePressure(G);
    if (count('gloamling') < cap.gloamlings * tide) trySpawn(G, 'gloamling', 520, 820);
    if (count('gloam_brute') < Math.ceil(cap.brutes * tide) && G.rng() < 0.25 * tide && trySpawn(G, 'gloam_brute', 600, 900)) play('gloam');
    return;
  }
  if (near.filter((c) => CREATURES[c.type].active !== 'night').length >= 9) return;
  const spot = randomSpot(G, 560, 900);
  const biome = spot && biomeAt(G.terrain, spot.x, spot.y).id;
  const options = Object.entries(CREATURES).filter(([, d]) => d.active !== 'night' && d.biomes.includes(biome));
  if (!options.length) return;
  const [type, def] = pickWildlife(G, options);
  for (let i = Math.min(def.pack || 1, 1 + Math.floor(G.clock.day / 2)); i > 0; i--) spawnCreature(G, type, spot.x + G.rng.range(-30, 30), spot.y + G.rng.range(-30, 30));
  if (type === 'briar_wolf') play('howl');
}
