// Crafting: which stations stand near the Lamplighter, what each recipe needs, and making it.

import { RECIPES } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';
import { STRUCTURES } from '../data/structures.js';
import { isLit } from './building.js';
import { floatText, flyPickup, burst } from './effects.js';
import { play } from './audio.js';

export function stationsNear(G) {
  const set = new Set(['hand']);
  const p = G.player;
  for (const s of G.sgrid.query(p.x, p.y, 140)) {
    const def = STRUCTURES[s.type];
    if (!def.station || Math.hypot(s.x - p.x, s.y - p.y) > 130) continue;
    if (s.type === 'campfire') {
      if (isLit(s)) set.add('fire');
    } else set.add(s.type);
  }
  return set;
}

export function recipeStatus(G, recipe, stations = stationsNear(G)) {
  return { afford: G.player.inv.has(recipe.cost), station: stations.has(recipe.tier) };
}

export function craft(G, recipe) {
  const st = recipeStatus(G, recipe);
  const p = G.player;
  if (!st.station) {
    floatText(G.fx, p.x, p.y - 30, 'Needs a station nearby', '#ffb0a0');
    return false;
  }
  if (!p.inv.take(recipe.cost)) {
    floatText(G.fx, p.x, p.y - 30, 'Missing materials', '#ffb0a0');
    return false;
  }
  const left = p.inv.add(recipe.out, recipe.n);
  if (left > 0) floatText(G.fx, p.x, p.y - 44, 'Pack full!', '#ffb0a0');
  G.stats.crafted[recipe.out] = (G.stats.crafted[recipe.out] || 0) + recipe.n;
  G.stats.craftCount += 1;
  const name = ITEMS[recipe.out].name;
  floatText(G.fx, p.x, p.y - 30, `Crafted ${name}${recipe.n > 1 ? ` x${recipe.n}` : ''}`, '#ffe6a8');
  flyPickup(G.fx, p.x, p.y, recipe.out, recipe.n);
  burst(G.fx, G.rng, p.x, p.y - 10, '#ffd77a', 10, 80, 0.5, 2.5);
  G.log.push(`Crafted ${name}`);
  play('craft');
  return true;
}

export const recipesFor = (tier) => RECIPES.filter((r) => r.tier === tier);
