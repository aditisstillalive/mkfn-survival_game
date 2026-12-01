// Combat and gathering: melee arcs, arrows, damage, knockback, loot drops and the pickup magnet.

import { PLAYER } from '../core/config.js';
import { ITEMS, itemName } from '../data/items.js';
import { NODES } from '../data/nodes.js';
import { CREATURES } from '../data/creatures.js';
import { removeNode } from '../world/resources.js';
import { burst, floatText, flyPickup, shake } from './effects.js';
import { armor } from './survival.js';
import { play } from './audio.js';
import { moveBody } from './movement.js';

export function heldId(G) {
  const s = G.player.inv.slots[G.player.sel];
  return s ? s.id : null;
}

const angleDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function playerAttack(G) {
  const p = G.player;
  if (p.cooldown > 0) return;
  const id = heldId(G);
  const item = id ? ITEMS[id] : {};
  if (item.ranged) {
    // ember arrows first: they set the target alight, and the Gloam burn twice as hard
    const ammo = p.inv.count('fire_arrow') > 0 ? 'fire_arrow' : 'arrow';
    if (!p.inv.remove(ammo, 1)) {
      floatText(G.fx, p.x, p.y - 30, 'No arrows', '#ffb0a0');
      p.cooldown = 0.3;
      return;
    }
    G.projectiles.push({ x: p.x, y: p.y - 6, vx: Math.cos(p.angle) * 520, vy: Math.sin(p.angle) * 520, life: 0.9, dmg: item.dmg, burn: ITEMS[ammo].burn || 0 });
    p.cooldown = 0.55;
    p.swingT = 0.2;
    play('bow');
    return;
  }
  p.swingT = 0.24;
  p.cooldown = PLAYER.hitCooldown;
  p.swingSide = -p.swingSide || 1;
  const reach = item.reach || PLAYER.reach;
  const dmg = item.dmg || 5;
  let hitAny = false;
  for (const c of G.creatures) {
    if (c.dead) continue;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d > reach + c.r || angleDiff(Math.atan2(c.y - p.y, c.x - p.x), p.angle) > 1.15) continue;
    damageCreature(G, c, dmg * G.rng.range(0.85, 1.15), p.x, p.y);
    hitAny = true;
  }
  if (hitAny) return;
  // nearest node in the arc
  let best = null, bestD = 1e9;
  for (const n of G.nodes.grid.query(p.x, p.y, reach + 20)) {
    if (n.depleted) continue;
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d > reach + NODES[n.type].r || angleDiff(Math.atan2(n.y - p.y, n.x - p.x), p.angle) > 1.2) continue;
    if (d < bestD) { bestD = d; best = n; }
  }
  if (best) gatherNode(G, best, item);
  else play('swing');
}

export function gatherNode(G, node, item = {}) {
  const def = NODES[node.type];
  const p = G.player;
  let power = 99;
  if (def.tool === 'chop' || def.tool === 'mine') {
    const level = item[def.tool] || 0;
    if (def.tier > level) {
      floatText(G.fx, node.x, node.y - 24, def.tool === 'mine' ? 'Needs a Stone Pick' : 'Needs an axe', '#ffb0a0');
      node.shake = 0.6;
      play('mine');
      return;
    }
    power = level ? level + 0.6 : 0.45;
    play(def.tool === 'chop' ? 'chop' : 'mine');
    const chip = def.tool === 'chop' ? '#c79a5e' : '#b8bcc2';
    burst(G.fx, G.rng, node.x, node.y - 10, chip, 7, 110, 0.45, 2.5, 260);
    if (node.type === 'tree' || node.type === 'pine') burst(G.fx, G.rng, node.x, node.y - 30, '#5f9a48', 4, 60, 0.9, 2.5, 60);
  } else play('pickup');
  node.shake = 1;
  node.hp -= power;
  const [primary] = Object.keys(def.yields);
  if (def.tool !== 'hand' && node.hp > 0 && G.rng() < Math.min(1, power * 0.55)) giveItem(G, primary, 1, node.x, node.y - 20);
  if (node.hp <= 0) {
    for (const [id, [a, b]] of Object.entries(def.yields)) giveItem(G, id, G.rng.int(a, b), node.x, node.y - 20);
    for (const [id, chance] of Object.entries(def.bonus || {})) if (G.rng() < chance) giveItem(G, id, 1, node.x, node.y - 34);
    if (def.regrow) {
      node.depleted = true;
      node.regrowIn = def.regrow;
    } else {
      removeNode(G.nodes, node);
      burst(G.fx, G.rng, node.x, node.y, '#7b6a4a', 12, 120, 0.6, 3, 200);
    }
    G.stats.nodesHarvested += 1;
  }
}

export function giveItem(G, id, n, x, y) {
  if (n <= 0) return;
  const left = G.player.inv.add(id, n);
  const got = n - left;
  if (got > 0) {
    floatText(G.fx, x, y, `+${got} ${itemName(id)}`, '#fff3c4');
    flyPickup(G.fx, x, y, id, got);
    G.stats.gathered[id] = (G.stats.gathered[id] || 0) + got;
  }
  if (left > 0) floatText(G.fx, x, y - 14, 'Pack full', '#ffb0a0');
}

export function damageCreature(G, c, dmg, sx, sy) {
  const def = CREATURES[c.type];
  dmg = Math.round(dmg);
  c.hp -= dmg;
  c.flash = 0.14;
  const a = Math.atan2(c.y - sy, c.x - sx);
  c.kx = Math.cos(a) * 260;
  c.ky = Math.sin(a) * 260;
  if (def.mood === 'neutral') c.angry = 12;
  if (def.mood === 'passive') c.scared = 4;
  floatText(G.fx, c.x, c.y - c.r - 8, `-${dmg}`, '#ff5a4a', dmg >= 20);
  burst(G.fx, G.rng, c.x, c.y, c.type.startsWith('gloam') ? '#a98bff' : '#c8323a', 8, 140, 0.45, 3);
  G.fx.hitStop = 0.04;
  shake(G.fx, 2.5);
  play('hit');
  if (c.hp <= 0 && !c.dead) {
    c.dead = true;
    G.stats.slain[c.type] = (G.stats.slain[c.type] || 0) + 1;
    G.stats.seen[c.type] = true;
    for (const [id, n] of Object.entries(def.drops)) dropItem(G, id, n, c.x, c.y);
    if (def.mood !== 'hostile' && G.rng() < 0.6) dropItem(G, 'feather', 2, c.x, c.y);
    burst(G.fx, G.rng, c.x, c.y, c.type.startsWith('gloam') ? '#7b4dff' : '#8a2a2a', 22, 170, 0.8, 4, 120);
    G.log.push(`Slew a ${def.name}`);
  }
}

export function damagePlayer(G, dmg, sx, sy, source) {
  const p = G.player;
  if (p.invuln > 0 || G.mode !== 'play') return;
  dmg = Math.round(dmg * (1 - armor(G)));
  p.hp -= dmg;
  p.invuln = 0.6;
  p.flash = 0.2;
  const a = Math.atan2(p.y - sy, p.x - sx);
  p.kx = Math.cos(a) * 220;
  p.ky = Math.sin(a) * 220;
  G.fx.hurtFlash = 1;
  shake(G.fx, 7);
  floatText(G.fx, p.x, p.y - 28, `-${dmg}`, '#ff3030', true);
  burst(G.fx, G.rng, p.x, p.y, '#d02a2a', 10, 140, 0.5, 3);
  play('hurt');
  p.lastHurtBy = source;
}

export function dropItem(G, id, n, x, y) {
  if (n <= 0) n = 1;
  G.drops.push({ id, n, x: x + G.rng.range(-10, 10), y: y + G.rng.range(-10, 10), vz: 120, z: 0, t: 0 });
}

export function updateDrops(G, dt) {
  const p = G.player;
  for (const d of G.drops) {
    d.t += dt;
    d.z = Math.max(0, d.z + d.vz * dt);
    d.vz -= 500 * dt;
    const dist = Math.hypot(p.x - d.x, p.y - d.y);
    if (dist < 90 && d.t > 0.35) {
      d.x += ((p.x - d.x) / dist) * 260 * dt;
      d.y += ((p.y - d.y) / dist) * 260 * dt;
    }
    if (dist < 16 && d.t > 0.35) {
      giveItem(G, d.id, d.n, d.x, d.y - 16);
      play('pickup');
      d.taken = true;
    }
  }
  G.drops = G.drops.filter((d) => !d.taken && d.t < 240);
}

export function updateProjectiles(G, dt) {
  for (const a of G.projectiles) {
    a.life -= dt;
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    for (const c of G.creatures) {
      if (c.dead || Math.hypot(c.x - a.x, c.y - a.y) > c.r + 4) continue;
      damageCreature(G, c, a.dmg, a.x - a.vx * 0.05, a.y - a.vy * 0.05);
      if (a.burn) c.burning = 3;
      a.life = 0;
      break;
    }
  }
  G.projectiles = G.projectiles.filter((a) => a.life > 0);
}

// Knockback slide shared by the player and creatures.
export function applyKnockback(G, body, dt, isCreature) {
  if (!body.kx && !body.ky) return;
  moveBody(G, body, body.kx * dt, body.ky * dt, isCreature);
  body.kx *= 1 - dt * 9;
  body.ky *= 1 - dt * 9;
  if (Math.abs(body.kx) + Math.abs(body.ky) < 5) body.kx = body.ky = 0;
}
