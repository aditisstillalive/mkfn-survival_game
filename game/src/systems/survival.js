// Vitals: hunger, thirst, warmth and stamina drain against the world; any at zero bleeds health.

import { DRAIN } from '../core/config.js';
import { clamp } from '../core/spatial.js';
import { ITEMS } from '../data/items.js';
import { STRUCTURES } from '../data/structures.js';
import { biomeAt } from '../world/terrain.js';
import { darknessAt } from './daynight.js';
import { weatherChill, weatherWetness } from './weather.js';
import { isLit } from './building.js';

export const airTemperature = (G) => biomeAt(G.terrain, G.player.x, G.player.y).temp - darknessAt(G.clock.t) * 12 - weatherChill(G.weather);

export function heldLight(G) {
  const slot = G.player.inv.slots[G.player.sel];
  return slot && ITEMS[slot.id].light ? ITEMS[slot.id] : null;
}

const worn = (G, key) => G.player.inv.slots.reduce((sum, s) => sum + (s && ITEMS[s.id].kind === 'wear' ? ITEMS[s.id][key] || 0 : 0), 0);
export const insulation = (G) => Math.min(0.75, worn(G, 'insulation'));
export const armor = (G) => Math.min(0.55, worn(G, 'armor'));

export function feltTemperature(G) {
  const p = G.player, air = airTemperature(G);
  let heat = 0;
  for (const s of G.sgrid.query(p.x, p.y, 260)) {
    const def = STRUCTURES[s.type], d = Math.hypot(s.x - p.x, s.y - p.y);
    if (def.warm && isLit(s) && d < 240) heat += def.warm * (1 - d / 240);
  }
  p.fireHeat = heat;
  heat += heldLight(G) ? 3 : 0;
  const warmed = heat > 0 ? Math.max(air, Math.min(air + heat, 24)) : air;
  return warmed < 14 ? warmed + (14 - warmed) * insulation(G) : warmed;
}

const bump = (p, key, by) => { p[key] = clamp(p[key] + by, 0, 100); };

export function updateVitals(G, dt) {
  const p = G.player;
  p.air = airTemperature(G);
  p.temp = feltTemperature(G);
  const cold = Math.max(0, 12 - p.temp), work = p.sprinting ? 1.6 : 1;
  p.warmth += (clamp(62 - cold * 3.4 + Math.max(0, p.temp - 12) * 1.2, 0, 100) - p.warmth) * Math.min(1, dt * 0.09);
  p.wet = clamp(p.wet + (weatherWetness(G.weather) * 0.08 - 0.05) * dt, 0, 1);
  if (p.wet > 0.4) p.warmth -= p.wet * 0.6 * dt;
  bump(p, 'hunger', -DRAIN.hunger * work * (cold > 6 ? 1.3 : 1) * dt);
  bump(p, 'thirst', -DRAIN.thirst * work * (p.temp > 26 ? 1.5 : 1) * dt);
  bump(p, 'stamina', p.sprinting ? -DRAIN.sprintStamina * dt : DRAIN.staminaRegen * (p.hunger > 20 ? 1 : 0.4) * dt);
  p.alarms = [];
  for (const [bad, label, loss] of [[p.hunger <= 0, 'Starving', DRAIN.starveHp], [p.thirst <= 0, 'Parched', DRAIN.starveHp * 1.3], [p.warmth <= 10, 'Freezing', DRAIN.freezeHp]]) {
    if (!bad) continue;
    p.hp -= loss * dt;
    p.alarms.push(label);
  }
  p.statuses = statusesOf(G, p);
  if (p.hp > 0 && p.hunger > 55 && p.thirst > 45 && p.warmth > 35) p.hp = Math.min(p.maxHp, p.hp + 0.8 * dt);
  p.warmth = clamp(p.warmth, 0, 100);
}

function statusesOf(G, p) {
  const ins = insulation(G), arm = armor(G);
  const lit = heldLight(G) || G.sgrid.query(p.x, p.y, 380).some((s) => STRUCTURES[s.type].scares && isLit(s) && Math.hypot(s.x - p.x, s.y - p.y) < STRUCTURES[s.type].light * 0.72);
  return [
    darknessAt(G.clock.t) > 0.45 && (lit ? ['In firelight', 'good'] : ['In the dark', 'bad']),
    p.fireHeat > 4 && ['By the fire', 'good'],
    p.wet > 0.4 && ['Soaked', 'warn'],
    ins > 0 && [`Insulated ${Math.round(ins * 100)}%`, 'good'],
    arm > 0 && [`Armour ${Math.round(arm * 100)}%`, 'good'],
    p.hunger > 70 && p.thirst > 60 && ['Well fed', 'good'],
    p.sprinting && ['Sprinting', 'warn'],
    ...p.alarms.map((a) => [a, 'bad']),
  ].filter(Boolean).slice(0, 4);
}

export function consume(G, id) {
  const def = ITEMS[id], p = G.player;
  if ((def.kind !== 'food' && def.kind !== 'medicine') || !p.inv.remove(id, 1)) return null;
  for (const [stat, key] of [['food', 'hunger'], ['water', 'thirst'], ['warm', 'warmth']]) if (def[stat]) bump(p, key, def[stat]);
  if (def.hp) p.hp = clamp(p.hp + def.hp, 0, p.maxHp);
  G.stats.eaten += 1;
  return def.kind === 'medicine' ? `Applied ${def.name} (+${def.hp} HP)` : `Ate ${def.name}`;
}
