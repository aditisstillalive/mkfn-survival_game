// Fishing: cast a rod into water, wait without moving for the bite, reel in a Glassfin.
// Time at the shore is time away from the fire: a trade of daylight for food.

import { biomeAt } from '../world/terrain.js';
import { giveItem } from './combat.js';
import { burst, floatText } from './effects.js';
import { play } from './audio.js';

export function castLine(G) {
  const p = G.player;
  for (const reach of [40, 70, 100]) {
    const x = p.x + Math.cos(p.angle) * reach, y = p.y + Math.sin(p.angle) * reach;
    const b = biomeAt(G.terrain, x, y);
    if (b.water || !b.walk) {
      p.fishing = { x, y, t: G.rng.range(2.5, 6), max: 0 };
      p.fishing.max = p.fishing.t;
      burst(G.fx, G.rng, x, y, '#bfe6ff', 6, 50, 0.4, 2);
      play('swing');
      return true;
    }
  }
  floatText(G.fx, p.x, p.y - 30, 'Face the water to cast', '#ffe6a8');
  return false;
}

export function updateFishing(G, dt) {
  const p = G.player;
  const f = p.fishing;
  if (!f) return;
  if (p.moving) {
    p.fishing = null;
    return;
  }
  f.t -= dt;
  if (f.t <= 0) {
    const catchId = G.rng() < 0.12 ? 'shell' : 'raw_fish';
    burst(G.fx, G.rng, f.x, f.y, '#dff4ff', 14, 110, 0.6, 2.5, 200);
    giveItem(G, catchId, 1, f.x, f.y - 20);
    G.stats.fishCaught = (G.stats.fishCaught || 0) + 1;
    play('pickup');
    p.fishing = null;
  }
}
