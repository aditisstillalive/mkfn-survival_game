// Base building: placing structures on the grid, fuelling fires, walls that take damage, camp utilities.

import { TILE } from '../core/config.js';
import { STRUCTURES } from '../data/structures.js';
import { ITEMS } from '../data/items.js';
import { biomeAt } from '../world/terrain.js';
import { clearNodesAround } from '../world/resources.js';
import { burst, floatText, shake, ember } from './effects.js';
import { weatherWetness } from './weather.js';
import { play } from './audio.js';

let nextId = 1;
const tileKey = (tx, ty) => tx * 4096 + ty;

export const makeStructure = (type, tx, ty) => ({
  id: nextId++, type, tx, ty, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE,
  hp: STRUCTURES[type].hp, maxHp: STRUCTURES[type].hp, fuel: STRUCTURES[type].fuel ?? 0, flash: 0, water: 0, stash: {},
});

export const isLit = (s) => !!STRUCTURES[s.type].light && (STRUCTURES[s.type].fuel === undefined || s.fuel > 0);
export const structureAt = (G, tx, ty) => G.occupied.get(tileKey(tx, ty)) || null;

export function canPlace(G, type, tx, ty) {
  const def = STRUCTURES[type], x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE, b = biomeAt(G.terrain, x, y);
  const d = Math.hypot(G.player.x - x, G.player.y - y);
  const why = !b.walk || b.water ? 'Not on water' : structureAt(G, tx, ty) ? 'Tile taken' : d > 190 ? 'Too far'
    : G.nodes.grid.query(x, y, 30).some((n) => Math.hypot(n.x - x, n.y - y) < 20) ? 'Clear the ground first'
      : def.solid && d < 24 ? 'Step aside' : !G.player.inv.has(def.cost) ? 'Missing materials' : null;
  return { ok: !why, why };
}

export function addStructure(G, s) {
  G.structs.push(s);
  G.sgrid.insert(s);
  G.occupied.set(tileKey(s.tx, s.ty), s);
  return s;
}

export function placeStructure(G, type, tx, ty) {
  const check = canPlace(G, type, tx, ty), name = STRUCTURES[type].name;
  if (!check.ok) return floatText(G.fx, G.player.x, G.player.y - 30, check.why, '#ffb0a0');
  G.player.inv.take(STRUCTURES[type].cost);
  const s = addStructure(G, makeStructure(type, tx, ty));
  clearNodesAround(G.nodes, s.x, s.y, 10);
  G.stats.built[type] = (G.stats.built[type] || 0) + 1;
  burst(G.fx, G.rng, s.x, s.y, '#c9a26a', 14, 90, 0.5, 3);
  floatText(G.fx, s.x, s.y - 26, `Built ${name}`, '#ffe6a8');
  G.log.push(`Built ${name}`);
  play('build');
  shake(G.fx, 3);
}

export function damageStructure(G, s, dmg) {
  s.hp -= dmg;
  s.flash = 0.15;
  burst(G.fx, G.rng, s.x, s.y, '#8a6a4a', 4, 70, 0.4, 2.5);
  if (s.hp > 0) return;
  burst(G.fx, G.rng, s.x, s.y, '#6b4a2e', 20, 150, 0.7, 4, 200);
  G.log.push(`${STRUCTURES[s.type].name} was destroyed!`);
  floatText(G.fx, s.x, s.y - 20, 'DESTROYED', '#ff8a7a', true);
  G.structs.splice(G.structs.indexOf(s), 1);
  G.sgrid.remove(s);
  G.occupied.delete(tileKey(s.tx, s.ty));
}

export function updateStructures(G, dt) {
  const wet = weatherWetness(G.weather);
  for (const s of G.structs) {
    const def = STRUCTURES[s.type];
    s.flash = Math.max(0, s.flash - dt);
    if (def.fuel !== undefined && s.fuel > 0) {
      s.fuel = Math.max(0, s.fuel - dt * (1 + wet * 0.6));
      if (!s.fuel) G.log.push(`${def.name} burned out`);
      if (G.rng() < dt * (s.type === 'campfire' ? 14 : 4)) ember(G.fx, G.rng, s.x, s.y - 8);
    }
    if (def.water) s.water = Math.min(100, s.water + wet * dt * 2.5);
    if (def.farm) s.growth = Math.min(1, (s.growth || 0) + (dt / 140) * (1 + wet));
    if (def.trap && !s.caught && (s.catchIn = (s.catchIn ?? 40) - dt) <= 0) s.caught = G.rng() < 0.6 ? 'hare' : 'marsh_crow';
    if (s.type === 'beacon' && G.rng() < dt * 20) ember(G.fx, G.rng, s.x, s.y - 40);
  }
}

const give = (G, id, n) => {
  G.player.inv.add(id, n);
  G.stats.gathered[id] = (G.stats.gathered[id] || 0) + n;
};

const USE = {
  maxFuel(G, s, def, p) {
    const fuel = p.inv.best((d) => d.fuel || 0);
    if (!fuel) return 'No fuel to feed the fire (wood, resin, charcoal)';
    if (s.fuel >= def.maxFuel - 5) return `${def.name} is roaring already`;
    p.inv.remove(fuel, 1);
    s.fuel = Math.min(def.maxFuel, s.fuel + ITEMS[fuel].fuel * 2);
    G.stats.fuelBurned += 1;
    for (let i = 0; i < 6; i++) ember(G.fx, G.rng, s.x, s.y - 6);
    play('fire');
    return `Fed the ${def.name.toLowerCase()} with ${ITEMS[fuel].name} (${Math.round(s.fuel)}s)`;
  },
  water(G, s, def, p) {
    if (s.water < 15) return 'The barrel is nearly dry';
    s.water -= 15;
    p.thirst = Math.min(100, p.thirst + 30);
    play('drink');
    return 'Drank rainwater (+30 thirst)';
  },
  farm(G, s) {
    if ((s.growth || 0) < 1) return `Emberberries growing (${Math.round((s.growth || 0) * 100)}%)`;
    s.growth = 0;
    give(G, 'berries', 5);
    give(G, 'seeds', 1);
    return 'Harvested 5 Emberberries and replanted';
  },
  trap(G, s) {
    if (!s.caught) return `Snare set (${Math.max(0, Math.round(s.catchIn ?? 40))}s)`;
    if (s.caught === 'hare') { give(G, 'raw_meat', 1); give(G, 'hide', 1); } else give(G, 'feather', 3);
    G.stats.slain[s.caught] = (G.stats.slain[s.caught] || 0) + 1;
    G.stats.seen[s.caught] = true;
    Object.assign(s, { caught: null, catchIn: G.rng.range(35, 70) });
    return 'Emptied the snare and reset it';
  },
  cures(G, s, def, p) {
    if (!p.inv.remove('raw_meat', 1)) return 'Hang raw meat here to cure it';
    p.inv.add('cooked_meat', 1);
    return 'Cured a strip of meat';
  },
  stash(G, s, def, p) {
    let moved = 0;
    p.inv.slots.forEach((slot, i) => {
      if (i < 8 || !slot || ITEMS[slot.id].kind !== 'material') return;
      s.stash[slot.id] = (s.stash[slot.id] || 0) + slot.n;
      moved += slot.n;
      p.inv.slots[i] = null;
    });
    if (moved) return `Stashed ${moved} materials`;
    for (const [id, n] of Object.entries(s.stash)) s.stash[id] = p.inv.add(id, n);
    return 'Took materials from the chest';
  },
  sleep: () => 'sleep',
  station: (G, s, def) => `${def.name}: press C to craft here`,
};

export function interactStructure(G, s) {
  const def = { ...STRUCTURES[s.type], stash: s.type === 'chest' };
  const use = Object.keys(USE).find((k) => def[k]);
  return use ? USE[use](G, s, def, G.player) : null;
}
