// Creature minds: grazers flee, hunters chase, and the Gloam shun firelight and gnaw at walls.

import { CREATURES } from '../data/creatures.js';
import { STRUCTURES } from '../data/structures.js';
import { ITEMS } from '../data/items.js';
import { darknessAt } from './daynight.js';
import { isLit, damageStructure } from './building.js';
import { damagePlayer, damageCreature, applyKnockback, heldId } from './combat.js';
import { moveBody, speedFactor } from './movement.js';
import { burst } from './effects.js';

export function spawnCreature(G, type, x, y) {
  const def = CREATURES[type];
  const c = { type, x, y, r: def.r, hp: def.hp, maxHp: def.hp, dir: G.rng() * Math.PI * 2, anim: G.rng() * 10, wanderT: 0, attackCd: 0, flash: 0, angry: 0, scared: 0, kx: 0, ky: 0, lunge: 0 };
  G.creatures.push(c);
  return c;
}

export function lightSources(G) {
  const out = G.structs.filter(isLit).map((s) => ({ x: s.x, y: s.y, r: STRUCTURES[s.type].light, scares: !!STRUCTURES[s.type].scares || s.type === 'beacon', s }));
  const id = heldId(G);
  if (id && ITEMS[id].light) out.push({ x: G.player.x, y: G.player.y, r: ITEMS[id].light, scares: true, held: true });
  return out;
}

const tick = (c, dt) => {
  for (const k of ['flash', 'attackCd', 'angry', 'scared']) c[k] = Math.max(0, c[k] - dt);
  c.lunge = Math.max(0, c.lunge - dt * 4);
};

function burn(G, c, def, dark, dt) {
  if (c.burning > 0) {
    c.burning -= dt;
    c.hp -= (def.active === 'night' ? 14 : 7) * dt;
    if (G.rng() < dt * 25) burst(G.fx, G.rng, c.x, c.y - c.r, '#ff8a2e', 1, 40, 0.5, 3, -60);
    if (c.hp <= 0) damageCreature(G, c, 1, c.x, c.y);
  }
  if (def.active === 'night' && dark < 0.3) {
    c.hp -= 25 * dt;
    if (G.rng() < dt * 20) burst(G.fx, G.rng, c.x, c.y, '#3a2a5a', 2, 40, 0.8, 4, -40);
    if (c.hp <= 0) c.dead = true;
  }
}

function chooseGoal(G, c, def, dark, lights, dp, dt) {
  const p = G.player;
  if (def.fearsLight) {
    for (const L of lights) {
      const d = Math.hypot(c.x - L.x, c.y - L.y) || 1;
      if (L.scares && d < L.r * 0.72) return { x: c.x + ((c.x - L.x) / d) * 80, y: c.y + ((c.y - L.y) / d) * 80, speed: def.speed * 1.1 };
    }
  }
  if (def.mood === 'passive' || c.scared > 0) {
    if (dp < 140 || c.scared > 0) return { x: 2 * c.x - p.x, y: 2 * c.y - p.y, speed: def.speed };
  } else if ((def.mood === 'hostile' || c.angry > 0) && G.mode === 'play' && (dp < (dark > 0.5 ? 360 : 280) * (G.weather.kind === 'fog' ? 0.7 : 1) || c.angry > 0)) {
    return { x: p.x, y: p.y, speed: def.speed, prey: true };
  }
  if (def.active === 'night' && G.structs.length) {
    const brute = c.type === 'gloam_brute';
    let near = null, nd = brute ? 700 : 340;
    for (const s of G.sgrid.query(c.x, c.y, nd)) {
      const d = Math.hypot(s.x - c.x, s.y - c.y);
      if (d < nd && (!brute || STRUCTURES[s.type].light)) { nd = d; near = s; }
    }
    if (near) return { x: near.x, y: near.y, speed: def.speed * 0.8, siege: near };
  }
  if ((c.wanderT -= dt) <= 0) Object.assign(c, { dir: c.dir + G.rng.range(-1.6, 1.6), wanderT: G.rng.range(1, 3), idle: G.rng() < 0.35 });
  return c.idle ? null : { x: c.x + Math.cos(c.dir) * 50, y: c.y + Math.sin(c.dir) * 50, speed: def.speed * 0.35 };
}

const strike = (c, cd) => { c.attackCd = cd; c.lunge = 1; };

export function updateCreatures(G, dt) {
  const p = G.player, dark = darknessAt(G.clock.t), lights = lightSources(G);
  for (const c of G.creatures) {
    if (c.dead) continue;
    const def = CREATURES[c.type];
    c.anim += dt * (c.moving ? 10 : 2);
    tick(c, dt);
    applyKnockback(G, c, dt, true);
    burn(G, c, def, dark, dt);
    const dp = Math.hypot(p.x - c.x, p.y - c.y);
    if (dp < 420) G.stats.seen[c.type] = true;
    const goal = chooseGoal(G, c, def, dark, lights, dp, dt);
    c.siege = goal?.siege || null;
    c.moving = false;
    const dx = goal ? goal.x - c.x : 0, dy = goal ? goal.y - c.y : 0, d = Math.hypot(dx, dy);
    if (d > 4) {
      c.dir = Math.atan2(dy, dx);
      const v = goal.speed * speedFactor(G, c.x, c.y) * dt;
      const bumped = moveBody(G, c, (dx / d) * v, (dy / d) * v, true);
      c.moving = true;
      if (bumped && (def.mood === 'hostile' || c.angry > 0) && c.attackCd <= 0) {
        damageStructure(G, bumped, def.dmg * 0.8);
        if (STRUCTURES[bumped.type].thorns) damageCreature(G, c, STRUCTURES[bumped.type].thorns, bumped.x, bumped.y);
        strike(c, 1);
      }
    }
    if (c.siege && c.attackCd <= 0 && G.structs.includes(c.siege) && Math.hypot(c.siege.x - c.x, c.siege.y - c.y) < c.r + 24) {
      damageStructure(G, c.siege, def.dmg);
      if (c.type === 'gloam_brute') c.siege.fuel = Math.max(0, c.siege.fuel - 25);
      strike(c, 1.2);
    }
    if (goal?.prey && dp < c.r + p.r + 8 && c.attackCd <= 0) {
      damagePlayer(G, def.dmg, c.x, c.y, def.name);
      strike(c, 1.1);
    }
  }
  G.creatures = G.creatures.filter((c) => !c.dead);
}
