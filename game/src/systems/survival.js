// Vitals: hunger, thirst, warmth and stamina drain against the world; any at zero bleeds health.

import { DRAIN } from '../core/config.js';
import { clamp } from '../core/spatial.js';
import { ITEMS } from '../data/items.js';
import { STRUCTURES } from '../data/structures.js';
import { biomeAt } from '../world/terrain.js';
import { darknessAt } from './daynight.js';
import { weatherChill, weatherWetness } from './weather.js';
import { isLit } from './building.js';

export function feltTemperature(G) {
  const p = G.player;
  const biome = biomeAt(G.terrain, p.x, p.y);
  const air = biome.temp - darknessAt(G.clock.t) * 12 - weatherChill(G.weather);
  let heat = heldLight(G) ? 3 : 0;
  for (const s of G.sgrid.query(p.x, p.y, 260)) {
    const def = STRUCTURES[s.type];
    if (!def.warm || !isLit(s)) continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < 240) heat += def.warm * (1 - d / 240);
  }
  // a fire warms you toward comfort, never into a fever
  return heat > 0 ? Math.max(air, Math.min(air + heat, 24)) : air;
}

export function heldLight(G) {
  const slot = G.player.inv.slots[G.player.sel];
  if (!slot) return null;
  const def = ITEMS[slot.id];
  return def && def.light ? def : null;
}

export function insulation(G) {
  const inv = G.player.inv;
  let ins = 0;
  for (const id of ['fur_cloak', 'ember_charm']) if (inv.count(id) > 0) ins += ITEMS[id].insulation;
  return Math.min(0.7, ins);
}

export function armor(G) {
  const inv = G.player.inv;
  let a = 0;
  for (const id of ['hide_armor', 'ember_charm']) if (inv.count(id) > 0) a += ITEMS[id].armor;
  return Math.min(0.5, a);
}

export function updateVitals(G, dt) {
  const p = G.player;
  p.temp = feltTemperature(G);
  const ins = insulation(G);
  const cold = p.temp < 12 ? (12 - p.temp) * (1 - ins) : 0;
  const hot = p.temp > 26 ? p.temp - 26 : 0;
  const target = clamp(62 - cold * 3.4 + Math.max(0, p.temp - 12) * 1.2, 0, 100);
  p.warmth += (target - p.warmth) * Math.min(1, dt * 0.09);
  p.wet = clamp((p.wet || 0) + (weatherWetness(G.weather) * 0.08 - 0.05) * dt, 0, 1);
  if (p.wet > 0.4) p.warmth -= p.wet * 0.6 * dt;

  const work = p.sprinting ? 1.6 : 1;
  p.hunger = clamp(p.hunger - DRAIN.hunger * work * (cold > 6 ? 1.3 : 1) * dt, 0, 100);
  p.thirst = clamp(p.thirst - DRAIN.thirst * work * (hot > 0 ? 1.5 : 1) * dt, 0, 100);
  if (p.sprinting) p.stamina = clamp(p.stamina - DRAIN.sprintStamina * dt, 0, 100);
  else p.stamina = clamp(p.stamina + DRAIN.staminaRegen * (p.hunger > 20 ? 1 : 0.4) * dt, 0, 100);

  p.alarms = [];
  if (p.hunger <= 0) { p.hp -= DRAIN.starveHp * dt; p.alarms.push('Starving'); }
  if (p.thirst <= 0) { p.hp -= DRAIN.starveHp * 1.3 * dt; p.alarms.push('Parched'); }
  if (p.warmth <= 10) { p.hp -= DRAIN.freezeHp * dt; p.alarms.push('Freezing'); }
  if (p.hunger > 55 && p.thirst > 45 && p.warmth > 35 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 0.8 * dt);
  p.warmth = clamp(p.warmth, 0, 100);
}

// Eat, drink or apply an item from the pack; returns the words for the log, or null.
export function consume(G, id) {
  const def = ITEMS[id];
  if (!def || (def.kind !== 'food' && def.kind !== 'medicine')) return null;
  const p = G.player;
  if (!p.inv.remove(id, 1)) return null;
  if (def.food) p.hunger = clamp(p.hunger + def.food, 0, 100);
  if (def.water) p.thirst = clamp(p.thirst + def.water, 0, 100);
  if (def.hp) p.hp = clamp(p.hp + def.hp, 0, p.maxHp);
  if (def.warm) p.warmth = clamp(p.warmth + def.warm, 0, 100);
  G.stats.eaten += 1;
  return def.kind === 'medicine' ? `Applied ${def.name} (+${def.hp} HP)` : `Ate ${def.name}`;
}
