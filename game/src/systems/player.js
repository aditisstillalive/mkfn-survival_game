// The Lamplighter: walking and sprinting, aiming at the mouse, the hotbar, eating, interacting and sleeping.

import { PLAYER, TILE } from '../core/config.js';
import { ITEMS } from '../data/items.js';
import { NODES } from '../data/nodes.js';
import { STRUCTURES } from '../data/structures.js';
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

export function createPlayer(x, y) {
  const inv = new Inventory();
  return {
    x, y, r: PLAYER.radius, angle: 0, hp: PLAYER.maxHp, maxHp: PLAYER.maxHp,
    hunger: 85, thirst: 85, warmth: 70, stamina: 100, temp: 14, wet: 0,
    inv, sel: 0, swingT: 0, swingSide: 1, cooldown: 0, invuln: 0, flash: 0, kx: 0, ky: 0,
    sprinting: false, moving: false, step: 0, alarms: [], torchBurn: 0,
  };
}

export function updatePlayer(G, input, dt) {
  const p = G.player;
  p.cooldown = Math.max(0, p.cooldown - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  p.invuln = Math.max(0, p.invuln - dt);
  p.flash = Math.max(0, p.flash - dt);
  applyKnockback(G, p, dt, false);

  let mx = 0, my = 0;
  if (input.down('KeyW') || input.down('ArrowUp')) my -= 1;
  if (input.down('KeyS') || input.down('ArrowDown')) my += 1;
  if (input.down('KeyA') || input.down('ArrowLeft')) mx -= 1;
  if (input.down('KeyD') || input.down('ArrowRight')) mx += 1;
  const len = Math.hypot(mx, my);
  p.moving = len > 0;
  p.sprinting = p.moving && input.down('ShiftLeft') && p.stamina > 2;
  if (p.moving) {
    const sp = (p.sprinting ? PLAYER.sprint : PLAYER.walk) * speedFactor(G, p.x, p.y);
    moveBody(G, p, (mx / len) * sp * dt, (my / len) * sp * dt, false);
    p.step += dt * (p.sprinting ? 14 : 9);
    p.vx = (mx / len) * sp;
    p.vy = (my / len) * sp;
  } else {
    p.vx = p.vy = 0;
  }
  const world = G.cam.toWorld(input.mouse.x, input.mouse.y);
  p.angle = Math.atan2(world.y - p.y, world.x - p.x);
  G.stats.biomesVisited[biomeAt(G.terrain, p.x, p.y).id] = true;

  for (let i = 0; i < 8; i++) if (input.pressed(`Digit${i + 1}`)) p.sel = i;
  if (input.wheel) p.sel = (p.sel + (input.wheel > 0 ? 1 : 7)) % 8;

  // torches burn down while held
  const held = heldId(G);
  if (held && ITEMS[held].burns) {
    p.torchBurn += dt;
    if (p.torchBurn > ITEMS[held].burns) {
      p.torchBurn = 0;
      p.inv.remove(held, 1);
      floatText(G.fx, p.x, p.y - 30, 'Torch burned out', '#ffcf8a');
    }
  }

  if (G.ui.panel === 'build' && G.ui.buildType) {
    if (input.clicked(0) && !input.uiConsumed) {
      const tx = Math.floor(world.x / TILE), ty = Math.floor(world.y / TILE);
      placeStructure(G, G.ui.buildType, tx, ty);
    }
  } else if (!G.ui.panel && input.mouseDown(0) && !input.uiConsumed) {
    useHeld(G);
  }
  if (input.clicked(2) && !G.ui.panel) {
    const id = heldId(G);
    if (id) eatItem(G, id);
  }
  if (input.pressed('KeyE')) interact(G);
  if (input.pressed('KeyR')) eatBest(G);
}

// Left click swings: a tool or weapon if held, bare hands otherwise; a rod casts. Right click eats.
function useHeld(G) {
  const id = heldId(G);
  if (id && ITEMS[id].fish) {
    if (!G.player.fishing && G.player.cooldown <= 0) {
      castLine(G);
      G.player.cooldown = 0.5;
    }
    return;
  }
  playerAttack(G);
}

function eatItem(G, id) {
  const msg = consume(G, id);
  if (msg) {
    floatText(G.fx, G.player.x, G.player.y - 30, msg, '#c8ffb0');
    play('eat');
  }
}

function eatBest(G) {
  const p = G.player;
  const id = p.inv.best((d) => (d.food ? d.food + (d.hp || 0) : 0));
  if (!id) return floatText(G.fx, p.x, p.y - 30, 'Nothing to eat', '#ffb0a0');
  eatItem(G, id);
}

// E: the nearest thing worth touching — a structure, a pickable plant, or water to drink.
export function interact(G) {
  const p = G.player;
  let bestS = null, bd = 64;
  for (const s of G.sgrid.query(p.x, p.y, 80)) {
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d < bd) { bd = d; bestS = s; }
  }
  if (bestS) {
    const msg = interactStructure(G, bestS);
    if (msg === 'sleep') return sleep(G);
    if (msg) floatText(G.fx, bestS.x, bestS.y - 30, msg, '#ffe6a8');
    return;
  }
  let bestN = null, bn = 56;
  for (const n of G.nodes.grid.query(p.x, p.y, 70)) {
    if (n.depleted || NODES[n.type].tool !== 'hand') continue;
    const d = Math.hypot(n.x - p.x, n.y - p.y);
    if (d < bn) { bn = d; bestN = n; }
  }
  if (bestN) return gatherNode(G, bestN);
  const ahead = { x: p.x + Math.cos(p.angle) * 30, y: p.y + Math.sin(p.angle) * 30 };
  const b = biomeAt(G.terrain, ahead.x, ahead.y);
  if (b.water || !b.walk || biomeAt(G.terrain, p.x, p.y).water) {
    p.thirst = Math.min(100, p.thirst + 22);
    floatText(G.fx, p.x, p.y - 30, 'Drank (+22 thirst)', '#9fdcff');
    play('drink');
    G.stats.drinks = (G.stats.drinks || 0) + 1;
    return;
  }
}

function sleep(G) {
  const p = G.player;
  if (!isNight(G.clock.t)) return floatText(G.fx, p.x, p.y - 30, 'Sleep comes only at night', '#ffe6a8');
  if (G.gloamtide) return floatText(G.fx, p.x, p.y - 30, 'No one sleeps through the Gloamtide', '#d8b8ff');
  const threat = G.creatures.some((c) => c.type.startsWith('gloam') && Math.hypot(c.x - p.x, c.y - p.y) < 380);
  if (threat) return floatText(G.fx, p.x, p.y - 30, 'Too dangerous to sleep', '#ffb0a0');
  G.ui.sleepFade = 1.5;
  if (G.clock.t > 0.5) G.clock.day += 1;
  G.clock.t = 0.225;
  G.clock.nightsSurvived += 1;
  p.hunger = Math.max(0, p.hunger - 25);
  p.thirst = Math.max(0, p.thirst - 25);
  p.hp = Math.min(p.maxHp, p.hp + 30);
  for (const c of G.creatures) if (c.type.startsWith('gloam')) c.dead = true;
  G.log.push(`Slept until dawn. Day ${G.clock.day}`);
}

export const describeStructure = (s) => STRUCTURES[s.type].name;
