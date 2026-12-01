// Creature minds: grazers flee, neutrals fight back, hunters chase, and the Gloam shuns firelight,
// gnaws at walls, and burns away at dawn.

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
  const c = {
    type, x, y, r: def.r, hp: def.hp, maxHp: def.hp, dir: G.rng() * Math.PI * 2, anim: G.rng() * 10,
    wanderT: 0, attackCd: 0, flash: 0, angry: 0, scared: 0, kx: 0, ky: 0, lunge: 0, dead: false, moving: false,
  };
  G.creatures.push(c);
  return c;
}

// Every light that carves the dark: lit fires, torch posts, the beacon and a torch in hand.
export function lightSources(G) {
  const out = [];
  for (const s of G.structs) {
    const def = STRUCTURES[s.type];
    if (def.light && isLit(s)) out.push({ x: s.x, y: s.y, r: def.light, scares: !!def.scares || s.type === 'beacon', s });
  }
  const id = heldId(G);
  if (id && ITEMS[id].light) out.push({ x: G.player.x, y: G.player.y, r: ITEMS[id].light, scares: true, held: true });
  return out;
}

export function updateCreatures(G, dt) {
  const p = G.player;
  const dark = darknessAt(G.clock.t);
  const lights = dark > 0.2 ? lightSources(G) : [];
  for (const c of G.creatures) {
    if (c.dead) continue;
    const def = CREATURES[c.type];
    c.anim += dt * (c.moving ? 10 : 2);
    c.flash = Math.max(0, c.flash - dt);
    c.attackCd = Math.max(0, c.attackCd - dt);
    c.lunge = Math.max(0, c.lunge - dt * 4);
    c.angry = Math.max(0, c.angry - dt);
    c.scared = Math.max(0, c.scared - dt);
    applyKnockback(G, c, dt, true);

    // ember arrows leave them burning
    if (c.burning > 0) {
      c.burning -= dt;
      c.hp -= (def.active === 'night' ? 14 : 7) * dt;
      if (G.rng() < dt * 25) burst(G.fx, G.rng, c.x, c.y - c.r, '#ff8a2e', 1, 40, 0.5, 3, -60);
      if (c.hp <= 0) damageCreature(G, c, 1, c.x, c.y);
    }
    // night-born things burn away in daylight
    if (def.active === 'night' && dark < 0.3) {
      c.hp -= 25 * dt;
      if (G.rng() < dt * 20) burst(G.fx, G.rng, c.x, c.y, '#3a2a5a', 2, 40, 0.8, 4, -40);
      if (c.hp <= 0) c.dead = true;
    }

    const dp = Math.hypot(p.x - c.x, p.y - c.y);
    if (dp < 420) G.stats.seen[c.type] = true;
    let goal = null, speed = def.speed * 0.35, target = null;

    // fear of light: flee to the rim of the nearest scaring light
    if (def.fearsLight) {
      for (const L of lights) {
        if (!L.scares) continue;
        const d = Math.hypot(c.x - L.x, c.y - L.y);
        if (d < L.r * 0.72) {
          goal = { x: c.x + (c.x - L.x) / (d || 1) * 80, y: c.y + (c.y - L.y) / (d || 1) * 80 };
          speed = def.speed * 1.1;
          break;
        }
      }
    }

    if (!goal) {
      const hostile = def.mood === 'hostile' || c.angry > 0;
      const sense = (dark > 0.5 ? 360 : 280) * (G.weather.kind === 'fog' ? 0.7 : 1);
      if (def.mood === 'passive' || c.scared > 0) {
        if (dp < 140 || c.scared > 0) {
          goal = { x: c.x - (p.x - c.x), y: c.y - (p.y - c.y) };
          speed = def.speed;
        }
      } else if (hostile && G.mode === 'play' && (dp < sense || c.angry > 0)) {
        target = p;
        goal = { x: p.x, y: p.y };
        speed = def.speed;
      }
      // the Gloam goes for the camp when the Lamplighter is out of reach
      if (!target && def.active === 'night' && G.structs.length) {
        let near = null, nd = c.type === 'gloam_brute' ? 700 : 340;
        for (const s of G.sgrid.query(c.x, c.y, nd)) {
          const d = Math.hypot(s.x - c.x, s.y - c.y);
          if (d < nd && (c.type === 'gloam_brute' ? STRUCTURES[s.type].light : true)) { nd = d; near = s; }
        }
        if (near) { goal = { x: near.x, y: near.y }; speed = def.speed * 0.8; c.siege = near; }
      }
    }

    if (!goal) {
      c.wanderT -= dt;
      if (c.wanderT <= 0) {
        c.dir += G.rng.range(-1.6, 1.6);
        c.wanderT = G.rng.range(1, 3);
        c.idle = G.rng() < 0.35;
      }
      if (!c.idle) goal = { x: c.x + Math.cos(c.dir) * 50, y: c.y + Math.sin(c.dir) * 50 };
    }

    c.moving = false;
    if (goal) {
      const dx = goal.x - c.x, dy = goal.y - c.y, d = Math.hypot(dx, dy);
      if (d > 4) {
        c.dir = Math.atan2(dy, dx);
        const v = speed * speedFactor(G, c.x, c.y) * dt;
        const bumped = moveBody(G, c, (dx / d) * v, (dy / d) * v, true);
        c.moving = true;
        if (bumped && (def.mood === 'hostile' || c.angry > 0) && c.attackCd <= 0) {
          damageStructure(G, bumped, def.dmg * 0.8);
          if (STRUCTURES[bumped.type].thorns) damageCreature(G, c, STRUCTURES[bumped.type].thorns, bumped.x, bumped.y);
          c.attackCd = 1;
          c.lunge = 1;
        }
      }
    }
    if (c.siege && c.attackCd <= 0 && G.structs.includes(c.siege) && Math.hypot(c.siege.x - c.x, c.siege.y - c.y) < c.r + 24) {
      damageStructure(G, c.siege, def.dmg);
      if (c.siege.fuel > 0 && c.type === 'gloam_brute') c.siege.fuel = Math.max(0, c.siege.fuel - 25);
      c.attackCd = 1.2;
      c.lunge = 1;
    }
    if (target && dp < c.r + p.r + 8 && c.attackCd <= 0) {
      damagePlayer(G, def.dmg, c.x, c.y, def.name);
      c.attackCd = 1.1;
      c.lunge = 1;
    }
  }
  G.creatures = G.creatures.filter((c) => !c.dead);
}
