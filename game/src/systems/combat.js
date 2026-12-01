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

export const heldId = (G) => G.player.inv.slots[G.player.sel]?.id ?? null;

const angleDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const inArc = (p, o, reach, width) => Math.hypot(o.x - p.x, o.y - p.y) <= reach && angleDiff(Math.atan2(o.y - p.y, o.x - p.x), p.angle) <= width;

export function playerAttack(G) {
  const p = G.player;
  if (p.cooldown > 0) return;
  const id = heldId(G), item = id ? ITEMS[id] : {};
  if (item.ranged) {
    const ammo = p.inv.count('fire_arrow') > 0 ? 'fire_arrow' : 'arrow';
    if (!p.inv.remove(ammo, 1)) return floatText(G.fx, p.x, p.y - 30, 'No arrows', '#ffb0a0'), (p.cooldown = 0.3);
    G.projectiles.push({ x: p.x, y: p.y - 6, vx: Math.cos(p.angle) * 520, vy: Math.sin(p.angle) * 520, life: 0.9, dmg: item.dmg, burn: ITEMS[ammo].burn || 0 });
    Object.assign(p, { cooldown: 0.55, swingT: 0.2 });
    return play('bow');
  }
  Object.assign(p, { swingT: 0.24, cooldown: PLAYER.hitCooldown, swingSide: -p.swingSide || 1 });
  const reach = item.reach || PLAYER.reach;
  const hits = G.creatures.filter((c) => !c.dead && inArc(p, c, reach + c.r, 1.15));
  for (const c of hits) damageCreature(G, c, (item.dmg || 5) * G.rng.range(0.85, 1.15), p.x, p.y);
  if (hits.length) return;
  const nodes = G.nodes.grid.query(p.x, p.y, reach + 20).filter((n) => !n.depleted && inArc(p, n, reach + NODES[n.type].r, 1.2));
  nodes.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  if (nodes.length) gatherNode(G, nodes[0], item);
  else play('swing');
}

export function gatherNode(G, node, item = {}) {
  const def = NODES[node.type];
  let power = 99;
  if (def.tool !== 'hand') {
    const level = item[def.tool] || 0;
    if (def.tier > level) {
      floatText(G.fx, node.x, node.y - 24, def.tool === 'mine' ? 'Needs a Stone Pick' : 'Needs an axe', '#ffb0a0');
      node.shake = 0.6;
      return play('mine');
    }
    power = level ? level + 0.6 : 0.45;
    play(def.tool);
    burst(G.fx, G.rng, node.x, node.y - 10, def.tool === 'chop' ? '#c79a5e' : '#b8bcc2', 7, 110, 0.45, 2.5, 260);
    if (node.type === 'tree' || node.type === 'pine') burst(G.fx, G.rng, node.x, node.y - 30, '#5f9a48', 4, 60, 0.9, 2.5, 60);
  } else play('pickup');
  node.shake = 1;
  node.hp -= power;
  if (def.tool !== 'hand' && node.hp > 0 && G.rng() < Math.min(1, power * 0.55)) giveItem(G, Object.keys(def.yields)[0], 1, node.x, node.y - 20);
  if (node.hp > 0) return;
  for (const [id, [a, b]] of Object.entries(def.yields)) giveItem(G, id, G.rng.int(a, b), node.x, node.y - 20);
  for (const [id, chance] of Object.entries(def.bonus || {})) if (G.rng() < chance) giveItem(G, id, 1, node.x, node.y - 34);
  if (def.regrow) Object.assign(node, { depleted: true, regrowIn: def.regrow });
  else {
    removeNode(G.nodes, node);
    burst(G.fx, G.rng, node.x, node.y, '#7b6a4a', 12, 120, 0.6, 3, 200);
  }
  G.stats.nodesHarvested += 1;
}

export function giveItem(G, id, n, x, y) {
  if (n <= 0) return;
  const left = G.player.inv.add(id, n), got = n - left;
  if (got > 0) {
    floatText(G.fx, x, y, `+${got} ${itemName(id)}`, '#fff3c4');
    flyPickup(G.fx, x, y, id, got);
    G.stats.gathered[id] = (G.stats.gathered[id] || 0) + got;
  }
  if (left > 0) floatText(G.fx, x, y - 14, 'Pack full', '#ffb0a0');
}

const knock = (body, sx, sy, force) => {
  const a = Math.atan2(body.y - sy, body.x - sx);
  body.kx = Math.cos(a) * force;
  body.ky = Math.sin(a) * force;
};

export function damageCreature(G, c, dmg, sx, sy) {
  const def = CREATURES[c.type], gloam = c.type.startsWith('gloam');
  dmg = Math.round(dmg);
  c.hp -= dmg;
  c.flash = 0.14;
  knock(c, sx, sy, 260);
  if (def.mood === 'neutral') c.angry = 12;
  if (def.mood === 'passive') c.scared = 4;
  floatText(G.fx, c.x + 14, c.y - c.r * 2.6 - 24, `-${dmg}`, '#ff5a4a', dmg >= 20);
  burst(G.fx, G.rng, c.x, c.y, gloam ? '#a98bff' : '#c8323a', 8, 140, 0.45, 3);
  G.fx.hitStop = 0.04;
  shake(G.fx, 2.5);
  play('hit');
  if (c.hp > 0 || c.dead) return;
  c.dead = true;
  G.stats.slain[c.type] = (G.stats.slain[c.type] || 0) + 1;
  G.stats.seen[c.type] = true;
  for (const [id, n] of Object.entries(def.drops)) dropItem(G, id, n, c.x, c.y);
  if (def.mood !== 'hostile' && G.rng() < 0.6) dropItem(G, 'feather', 2, c.x, c.y);
  burst(G.fx, G.rng, c.x, c.y, gloam ? '#7b4dff' : '#8a2a2a', 22, 170, 0.8, 4, 120);
  G.log.push(`Slew a ${def.name}`);
}

export function damagePlayer(G, dmg, sx, sy, source) {
  const p = G.player;
  if (p.invuln > 0 || G.mode !== 'play') return;
  dmg = Math.round(dmg * (1 - armor(G)));
  Object.assign(p, { hp: p.hp - dmg, invuln: 0.6, flash: 0.2, lastHurtBy: source });
  knock(p, sx, sy, 220);
  G.fx.hurtFlash = 1;
  shake(G.fx, 7);
  floatText(G.fx, p.x, p.y - 28, `-${dmg}`, '#ff3030', true);
  burst(G.fx, G.rng, p.x, p.y, '#d02a2a', 10, 140, 0.5, 3);
  play('hurt');
}

export function dropItem(G, id, n, x, y) {
  G.drops.push({ id, n: Math.max(1, n), x: x + G.rng.range(-10, 10), y: y + G.rng.range(-10, 10), vz: 120, z: 0, t: 0 });
}

export function updateDrops(G, dt) {
  const p = G.player;
  for (const d of G.drops) {
    d.t += dt;
    d.z = Math.max(0, d.z + d.vz * dt);
    d.vz -= 500 * dt;
    const dist = Math.hypot(p.x - d.x, p.y - d.y);
    if (d.t < 0.35) continue;
    if (dist < 90) {
      d.x += ((p.x - d.x) / dist) * 260 * dt;
      d.y += ((p.y - d.y) / dist) * 260 * dt;
    }
    if (dist < 16) {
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
    const c = G.creatures.find((o) => !o.dead && Math.hypot(o.x - a.x, o.y - a.y) <= o.r + 4);
    if (!c) continue;
    damageCreature(G, c, a.dmg, a.x - a.vx * 0.05, a.y - a.vy * 0.05);
    if (a.burn) c.burning = 3;
    a.life = 0;
  }
  G.projectiles = G.projectiles.filter((a) => a.life > 0);
}

export function applyKnockback(G, body, dt, isCreature) {
  if (!body.kx && !body.ky) return;
  moveBody(G, body, body.kx * dt, body.ky * dt, isCreature);
  body.kx *= 1 - dt * 9;
  body.ky *= 1 - dt * 9;
  if (Math.abs(body.kx) + Math.abs(body.ky) < 5) body.kx = body.ky = 0;
}
