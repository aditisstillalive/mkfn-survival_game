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
export const tileKey = (tx, ty) => tx * 4096 + ty;

export function makeStructure(type, tx, ty) {
  const def = STRUCTURES[type];
  return {
    id: nextId++, type, tx, ty, x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE,
    hp: def.hp, maxHp: def.hp, fuel: def.fuel ?? 0, flash: 0, water: 0, stash: {},
  };
}

export function isLit(s) {
  const def = STRUCTURES[s.type];
  return !!def.light && (def.fuel === undefined || s.fuel > 0);
}

export function structureAt(G, tx, ty) {
  return G.occupied.get(tileKey(tx, ty)) || null;
}

export function canPlace(G, type, tx, ty) {
  const def = STRUCTURES[type];
  const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE;
  if (!biomeAt(G.terrain, x, y).walk || biomeAt(G.terrain, x, y).water) return { ok: false, why: 'Not on water' };
  if (structureAt(G, tx, ty)) return { ok: false, why: 'Tile taken' };
  if (Math.hypot(G.player.x - x, G.player.y - y) > 190) return { ok: false, why: 'Too far' };
  for (const n of G.nodes.grid.query(x, y, 30)) {
    if (Math.hypot(n.x - x, n.y - y) < 20) return { ok: false, why: 'Clear the ground first' };
  }
  if (def.solid && Math.hypot(G.player.x - x, G.player.y - y) < 24) return { ok: false, why: 'Step aside' };
  if (!G.player.inv.has(def.cost)) return { ok: false, why: 'Missing materials' };
  return { ok: true };
}

export function addStructure(G, s) {
  G.structs.push(s);
  G.sgrid.insert(s);
  G.occupied.set(tileKey(s.tx, s.ty), s);
  return s;
}

export function placeStructure(G, type, tx, ty) {
  const check = canPlace(G, type, tx, ty);
  if (!check.ok) {
    floatText(G.fx, G.player.x, G.player.y - 30, check.why, '#ffb0a0');
    return null;
  }
  G.player.inv.take(STRUCTURES[type].cost);
  const s = addStructure(G, makeStructure(type, tx, ty));
  clearNodesAround(G.nodes, s.x, s.y, 10);
  G.stats.built[type] = (G.stats.built[type] || 0) + 1;
  burst(G.fx, G.rng, s.x, s.y, '#c9a26a', 14, 90, 0.5, 3);
  floatText(G.fx, s.x, s.y - 26, `Built ${STRUCTURES[type].name}`, '#ffe6a8');
  G.log.push(`Built ${STRUCTURES[type].name}`);
  play('build');
  shake(G.fx, 3);
  return s;
}

export function removeStructure(G, s) {
  G.structs.splice(G.structs.indexOf(s), 1);
  G.sgrid.remove(s);
  G.occupied.delete(tileKey(s.tx, s.ty));
}

export function damageStructure(G, s, dmg) {
  s.hp -= dmg;
  s.flash = 0.15;
  burst(G.fx, G.rng, s.x, s.y, '#8a6a4a', 4, 70, 0.4, 2.5);
  if (s.hp <= 0) {
    burst(G.fx, G.rng, s.x, s.y, '#6b4a2e', 20, 150, 0.7, 4, 200);
    G.log.push(`${STRUCTURES[s.type].name} was destroyed!`);
    floatText(G.fx, s.x, s.y - 20, 'DESTROYED', '#ff8a7a', true);
    removeStructure(G, s);
  }
}

// Fires burn fuel (faster in rain), barrels collect rain, embers drift up.
export function updateStructures(G, dt) {
  const wet = weatherWetness(G.weather);
  for (const s of G.structs) {
    const def = STRUCTURES[s.type];
    s.flash = Math.max(0, s.flash - dt);
    if (def.fuel !== undefined && s.fuel > 0) {
      s.fuel = Math.max(0, s.fuel - dt * (1 + wet * 0.6));
      if (s.fuel === 0) G.log.push(`${def.name} burned out`);
      if (G.rng() < dt * (s.type === 'campfire' ? 14 : 4)) ember(G.fx, G.rng, s.x, s.y - 8);
    }
    if (def.water) s.water = Math.min(100, s.water + wet * dt * 2.5);
    if (def.farm) s.growth = Math.min(1, (s.growth || 0) + (dt / 140) * (1 + wet));
    if (def.trap && !s.caught) {
      s.catchIn = (s.catchIn ?? 40) - dt;
      if (s.catchIn <= 0) s.caught = G.rng() < 0.6 ? 'hare' : 'marsh_crow';
    }
    if (s.type === 'beacon' && G.rng() < dt * 20) ember(G.fx, G.rng, s.x, s.y - 40);
  }
}

const MATERIAL_KINDS = new Set(['material']);

// E on a structure: feed a fire, sleep, drink, stash or cure meat.
export function interactStructure(G, s) {
  const def = STRUCTURES[s.type];
  const p = G.player;
  if (def.maxFuel !== undefined) {
    const fuel = p.inv.best((d) => d.fuel || 0);
    if (!fuel) return 'No fuel to feed the fire (wood, resin, charcoal)';
    if (s.fuel >= def.maxFuel - 5) return `${def.name} is roaring already`;
    p.inv.remove(fuel, 1);
    s.fuel = Math.min(def.maxFuel, s.fuel + ITEMS[fuel].fuel * 2);
    G.stats.fuelBurned += 1;
    for (let i = 0; i < 6; i++) ember(G.fx, G.rng, s.x, s.y - 6);
    play('fire');
    return `Fed the ${def.name.toLowerCase()} with ${ITEMS[fuel].name} (${Math.round(s.fuel)}s)`;
  }
  if (def.water) {
    if (s.water < 15) return 'The barrel is nearly dry';
    s.water -= 15;
    p.thirst = Math.min(100, p.thirst + 30);
    play('drink');
    return 'Drank rainwater (+30 thirst)';
  }
  if (def.farm) {
    if ((s.growth || 0) < 1) return `Emberberries growing (${Math.round((s.growth || 0) * 100)}%)`;
    s.growth = 0;
    p.inv.add('berries', 5);
    p.inv.add('seeds', 1);
    G.stats.gathered.berries = (G.stats.gathered.berries || 0) + 5;
    return 'Harvested 5 Emberberries and replanted';
  }
  if (def.trap) {
    if (!s.caught) return `Snare set (${Math.max(0, Math.round(s.catchIn ?? 40))}s)`;
    const drops = s.caught === 'hare' ? { raw_meat: 1, hide: 1 } : { feather: 3 };
    for (const [id, n] of Object.entries(drops)) p.inv.add(id, n);
    G.stats.slain[s.caught] = (G.stats.slain[s.caught] || 0) + 1;
    G.stats.seen[s.caught] = true;
    s.caught = null;
    s.catchIn = G.rng.range(35, 70);
    return 'Emptied the snare and reset it';
  }
  if (def.cures) {
    if (!p.inv.remove('raw_meat', 1)) return 'Hang raw meat here to cure it';
    p.inv.add('cooked_meat', 1);
    return 'Cured a strip of meat';
  }
  if (s.type === 'chest') {
    let moved = 0;
    for (let i = 0; i < p.inv.slots.length; i++) {
      const slot = p.inv.slots[i];
      if (slot && MATERIAL_KINDS.has(ITEMS[slot.id].kind) && i >= 8) {
        s.stash[slot.id] = (s.stash[slot.id] || 0) + slot.n;
        moved += slot.n;
        p.inv.slots[i] = null;
      }
    }
    if (moved) return `Stashed ${moved} materials`;
    for (const [id, n] of Object.entries(s.stash)) {
      const left = p.inv.add(id, n);
      s.stash[id] = left;
    }
    return 'Took materials from the chest';
  }
  if (def.sleep) return 'sleep';
  if (def.station) return `${def.name}: press C to craft here`;
  return null;
}
