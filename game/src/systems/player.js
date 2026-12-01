// The Lamplighter: walking and sprinting, aiming at the mouse, the hotbar, eating, interacting and sleeping.

import { PLAYER, TILE } from '../core/config.js';
import { ITEMS } from '../data/items.js';
import { NODES } from '../data/nodes.js';
import { Inventory } from './inventory.js';
import { biomeAt } from '../world/terrain.js';
import { moveBody, speedFactor } from './movement.js';
import { playerAttack, gatherNode, heldId, applyKnockback } from './combat.js';
import { consume } from './survival.js';
import { interactStructure, placeStructure } from './building.js';
import { floatText } from './effects.js';
import { isNight } from './daynight.js';
import { play } from './audio.js';
import { castLine } from './fishing.js';

export const createPlayer = (x, y) => ({
  x, y, r: PLAYER.radius, angle: 0, hp: PLAYER.maxHp, maxHp: PLAYER.maxHp, hunger: 85, thirst: 85, warmth: 70, stamina: 100,
  temp: 14, air: 14, wet: 0, inv: new Inventory(), sel: 0, swingT: 0, swingSide: 1, cooldown: 0, invuln: 0, flash: 0,
  kx: 0, ky: 0, sprinting: false, moving: false, step: 0, alarms: [], torchBurn: 0,
});

const say = (G, text, color = '#ffe6a8') => floatText(G.fx, G.player.x, G.player.y - 30, text, color);
const MOVES = [['KeyW', 'ArrowUp', 0, -1], ['KeyS', 'ArrowDown', 0, 1], ['KeyA', 'ArrowLeft', -1, 0], ['KeyD', 'ArrowRight', 1, 0]];

export function updatePlayer(G, input, dt) {
  const p = G.player;
  for (const k of ['cooldown', 'swingT', 'invuln', 'flash']) p[k] = Math.max(0, p[k] - dt);
  applyKnockback(G, p, dt, false);
  let mx = 0, my = 0;
  for (const [a, b, dx, dy] of MOVES) if (input.down(a) || input.down(b)) { mx += dx; my += dy; }
  const len = Math.hypot(mx, my);
  p.moving = len > 0;
  p.sprinting = p.moving && input.down('ShiftLeft') && p.stamina > 2;
  if (p.moving) {
    const sp = (p.sprinting ? PLAYER.sprint : PLAYER.walk) * speedFactor(G, p.x, p.y);
    moveBody(G, p, (mx / len) * sp * dt, (my / len) * sp * dt, false);
    p.step += dt * (p.sprinting ? 14 : 9);
  }
  const world = G.cam.toWorld(input.mouse.x, input.mouse.y);
  p.angle = Math.atan2(world.y - p.y, world.x - p.x);
  G.stats.biomesVisited[biomeAt(G.terrain, p.x, p.y).id] = true;
  for (let i = 0; i < 8; i++) if (input.pressed(`Digit${i + 1}`)) p.sel = i;
  if (input.wheel) p.sel = (p.sel + (input.wheel > 0 ? 1 : 7)) % 8;

  const held = heldId(G);
  if (held && ITEMS[held].burns && (p.torchBurn += dt) > ITEMS[held].burns) {
    p.torchBurn = 0;
    p.inv.remove(held, 1);
    say(G, 'Torch burned out', '#ffcf8a');
  }
  if (G.ui.panel === 'build') {
    if (input.clicked(0) && !input.uiConsumed) placeStructure(G, G.ui.buildType, Math.floor(world.x / TILE), Math.floor(world.y / TILE));
  } else if (!G.ui.panel && input.mouseDown(0) && !input.uiConsumed) useHeld(G, held);
  if (input.clicked(2) && !G.ui.panel && held) eatItem(G, held);
  if (input.pressed('KeyE')) interact(G);
  if (input.pressed('KeyR')) {
    const best = p.inv.best((d) => (d.food ? d.food + (d.hp || 0) : 0));
    if (best) eatItem(G, best);
    else say(G, 'Nothing to eat', '#ffb0a0');
  }
}

function useHeld(G, id) {
  const p = G.player;
  if (!id || !ITEMS[id].fish) return playerAttack(G);
  if (p.fishing || p.cooldown > 0) return;
  castLine(G);
  p.cooldown = 0.5;
}

function eatItem(G, id) {
  const msg = consume(G, id);
  if (!msg) return;
  say(G, msg, '#c8ffb0');
  play('eat');
}

const nearest = (list, p, max) => list.reduce((best, o) => {
  const d = Math.hypot(o.x - p.x, o.y - p.y);
  return d < best.d ? { o, d } : best;
}, { o: null, d: max }).o;

export function interact(G) {
  const p = G.player;
  const s = nearest(G.sgrid.query(p.x, p.y, 80), p, 64);
  if (s) {
    const msg = interactStructure(G, s);
    if (msg === 'sleep') return sleep(G);
    if (msg) floatText(G.fx, s.x, s.y - 30, msg, '#ffe6a8');
    return;
  }
  const node = nearest(G.nodes.grid.query(p.x, p.y, 70).filter((n) => !n.depleted && NODES[n.type].tool === 'hand'), p, 56);
  if (node) return gatherNode(G, node);
  const b = biomeAt(G.terrain, p.x + Math.cos(p.angle) * 30, p.y + Math.sin(p.angle) * 30);
  if (!b.water && b.walk && !biomeAt(G.terrain, p.x, p.y).water) return;
  p.thirst = Math.min(100, p.thirst + 22);
  say(G, 'Drank (+22 thirst)', '#9fdcff');
  play('drink');
}

function sleep(G) {
  const p = G.player;
  if (!isNight(G.clock.t)) return say(G, 'Sleep comes only at night');
  if (G.gloamtide) return say(G, 'No one sleeps through the Gloamtide', '#d8b8ff');
  if (G.creatures.some((c) => c.type.startsWith('gloam') && Math.hypot(c.x - p.x, c.y - p.y) < 380)) return say(G, 'Too dangerous to sleep', '#ffb0a0');
  G.ui.sleepFade = 1.5;
  if (G.clock.t > 0.5) G.clock.day += 1;
  G.clock.t = 0.225;
  G.clock.nightsSurvived += 1;
  Object.assign(p, { hunger: Math.max(0, p.hunger - 25), thirst: Math.max(0, p.thirst - 25), hp: Math.min(p.maxHp, p.hp + 30) });
  for (const c of G.creatures) if (c.type.startsWith('gloam')) c.dead = true;
  G.log.push(`Slept until dawn. Day ${G.clock.day}`);
}
