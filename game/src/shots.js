// Screenshot director: ?shot=cover|craft|night|journal stages a real moment of play (a camp built
// from blueprints, a pack, creatures, the hour and weather), runs the live simulation for a beat,
// then the normal renderer draws it. Used to take the entry's screenshots.

import { TILE } from './core/config.js';
import { biomeAtTile } from './world/terrain.js';
import { clearNodesAround } from './world/resources.js';
import { addStructure, makeStructure } from './systems/building.js';
import { spawnCreature } from './systems/creature-ai.js';
import { playerAttack, dropItem } from './systems/combat.js';
import { floatText } from './systems/effects.js';
import { updateGame } from './game.js';
import { preloadChunksAround } from './render/terrain-render.js';

const LEGEND = {
  W: 'wood_wall', S: 'stone_wall', X: 'spike_fence', G: 'wood_gate', F: 'campfire', B: 'workbench',
  K: 'furnace', T: 'tent', C: 'chest', R: 'rain_barrel', D: 'drying_rack', L: 'torch_post', H: 'watchtower',
  P: 'farm_plot', N: 'snare', E: 'ember_ward', O: 'bonfire',
};

const CAMP_COVER = [
  '...WWWWWWW...',
  '..WL.....LW..',
  '.W..T...H..W.',
  'W...........X',
  'W..B..F..C..G',
  'W.P..K......X',
  '.W..R..PD..W.',
  '..WL.....LW..',
  '...WWSSSWW...',
];

const CAMP_NIGHT = [
  '..SSSSSSSSS..',
  '.SL.......LS.',
  'S...T.....H.S',
  'S...........S',
  'S..B..F..C..G',
  'S...........S',
  'S..R.....K..S',
  '.SL.......LS.',
  '..SSSXXXSSS..',
];

const CAMP_SMALL = [
  '.........',
  '..B...K..',
  '....F....',
  '..R...T..',
  '.........',
];

// A patch of dry land big enough for the camp, near the island's woods.
function findCampSite(G, w, h, prefer) {
  const n = G.terrain.n, c = Math.floor(n / 2);
  for (let r = 0; r < n / 2; r += 2) {
    for (let a = 0; a < 24; a++) {
      const tx = Math.round(c + Math.cos((a / 24) * Math.PI * 2) * r) - Math.floor(w / 2);
      const ty = Math.round(c + Math.sin((a / 24) * Math.PI * 2) * r) - Math.floor(h / 2);
      let ok = true, liked = 0;
      for (let y = -3; y < h + 3 && ok; y++) {
        for (let x = -6; x < w + 22 && ok; x++) {
          const b = biomeAtTile(G.terrain, tx + x, ty + y);
          if (!b.walk || b.water) ok = false;
          if (prefer.includes(b.id)) liked++;
        }
      }
      if (ok && liked > (w + 28) * (h + 6) * 0.85) return { tx, ty };
    }
  }
  return { tx: c - 6, ty: c - 4 };
}

function buildCamp(G, tx, ty, rows) {
  clearNodesAround(G.nodes, (tx + rows[0].length / 2) * TILE, (ty + rows.length / 2) * TILE, Math.max(rows.length, rows[0].length) * TILE * 0.62);
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (LEGEND[ch]) addStructure(G, makeStructure(LEGEND[ch], tx + x, ty + y));
    });
  });
  for (const s of G.structs) {
    G.stats.built[s.type] = (G.stats.built[s.type] || 0) + 1;
    if (s.fuel !== undefined && STRUCTURE_FUEL[s.type]) s.fuel = STRUCTURE_FUEL[s.type];
    if (s.type === 'farm_plot') s.growth = s.tx % 2 ? 1 : 0.65;
  }
}
const STRUCTURE_FUEL = { campfire: 200, torch_post: 140 };

function fillPack(G, hotbar, pack) {
  const inv = G.player.inv;
  inv.slots.fill(null);
  hotbar.forEach(([id, n], i) => { inv.slots[i] = { id, n }; });
  pack.forEach(([id, n], i) => { inv.slots[8 + i] = { id, n }; });
}

function markProgress(G, ids, slain, seenAll) {
  for (const id of ids) G.stats.done[id] = true;
  Object.assign(G.stats.slain, slain);
  for (const t of Object.keys(slain)) G.stats.seen[t] = true;
  if (seenAll) for (const t of seenAll) G.stats.seen[t] = true;
}

function simulate(G, input, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) {
    updateGame(G, input, 1 / 60);
    input.endFrame();
  }
}

function frame(G, x, y) {
  G.cam.x = x;
  G.cam.y = y;
  G.cam.sx = G.cam.sy = 0;
  G.fx.shake = 0;
  G.player.invuln = 0;
  G.ui.toast = null;
  preloadChunksAround(G, x, y, 900);
}

const FULL_KIT = [['iron_blade', 1], ['torch', 4], ['bow', 1], ['arrow', 24], ['cooked_meat', 5], ['flask', 2], ['wood', 38], ['stone', 22]];
const PACK = [['fiber', 17], ['resin', 6], ['flint', 9], ['hide', 7], ['bone', 5], ['iron', 3], ['iron_ore', 4], ['charcoal', 6], ['berries', 12], ['herb', 4], ['clay', 6], ['gloam_shard', 5], ['bandage', 2], ['fur_cloak', 1], ['stone_pick', 1], ['raw_meat', 3]];

export function stageShot(G, name, input) {
  G.mode = 'play';
  G.spawnTimer = 1e9;
  G.log = [];
  const site = findCampSite(G, 13, 9, ['birchwood', 'pinewood', 'meadow']);
  const p = G.player;
  if (name === 'cover') {
    G.clock.t = 0.785; G.clock.day = 6; G.clock.nightsSurvived = 5;
    Object.assign(G.weather, { kind: 'rain', level: 0.5, timer: 999 });
    buildCamp(G, site.tx, site.ty, CAMP_COVER);
    fillPack(G, FULL_KIT, PACK);
    markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt'], { briar_wolf: 4, tusk_boar: 2, gloamling: 9 });
    Object.assign(p, { x: (site.tx + 14) * TILE, y: (site.ty + 4.6) * TILE, hp: 71, hunger: 58, thirst: 64, warmth: 47, stamina: 62, sel: 0 });
    const wolf = spawnCreature(G, 'briar_wolf', p.x + 44, p.y + 4);
    wolf.dir = Math.PI;
    spawnCreature(G, 'briar_wolf', p.x + 150, p.y - 90).dir = Math.PI;
    spawnCreature(G, 'briar_wolf', p.x + 120, p.y + 120).dir = Math.PI * 0.9;
    for (const [dx, dy] of [[250, -150], [300, -40], [280, 100], [380, 170], [220, 210], [400, -120]]) spawnCreature(G, 'gloamling', p.x + dx, p.y + dy).dir = Math.PI;
    spawnCreature(G, 'gloam_brute', p.x + 400, p.y + 30).dir = Math.PI;
    G.log.push('Dusk. Feed the fire before the dark.', '+3 Wood', 'A Briar Wolf pack closes in', 'Fed the campfire with Resin (200s)');
    simulate(G, input, 0.4);
    // an ember arrow already found one of the Gloam
    const struck = G.creatures.find((c) => c.type === 'gloamling');
    if (struck) { struck.burning = 3; struck.hp = 14; }
    dropItem(G, 'raw_meat', 2, p.x + 70, p.y + 60);
    dropItem(G, 'hide', 1, p.x + 90, p.y + 40);
    p.angle = 0.05;
    p.cooldown = 0;
    playerAttack(G);
    simulate(G, input, 0.08);
    floatText(G.fx, p.x - 120, p.y - 70, '+3 Wood', '#fff3c4');
    floatText(G.fx, p.x - 60, p.y + 50, '+1 Resin', '#fff3c4');
    frame(G, p.x - 10, p.y - 10);
  } else if (name === 'craft') {
    G.clock.t = 0.43; G.clock.day = 4; G.clock.nightsSurvived = 3;
    Object.assign(G.weather, { kind: 'clear', level: 1, timer: 999 });
    buildCamp(G, site.tx + 2, site.ty + 2, CAMP_SMALL);
    fillPack(G, [['stone_axe', 1], ['spear', 1], ['torch', 3], ['wood', 46], ['stone', 31], ['fiber', 24], ['resin', 7], ['cooked_meat', 4]],
      [['flint', 11], ['hide', 9], ['bone', 7], ['feather', 8], ['iron_ore', 6], ['charcoal', 4], ['iron', 5], ['herb', 5], ['clay', 8], ['frost_lily', 1], ['gloam_shard', 3], ['raw_meat', 4], ['mushroom', 4], ['flask', 2], ['berries', 9], ['stone_pick', 1]]);
    markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench'], { tusk_boar: 1, gloamling: 4 });
    Object.assign(p, { x: (site.tx + 6.5) * TILE, y: (site.ty + 5.3) * TILE, hp: 88, hunger: 72, thirst: 55, warmth: 76, stamina: 90, sel: 0 });
    spawnCreature(G, 'tusk_boar', p.x + 120, p.y + 110).dir = Math.PI;
    spawnCreature(G, 'briar_wolf', p.x + 160, p.y - 40).dir = Math.PI;
    spawnCreature(G, 'marsh_crow', p.x + 60, p.y + 190);
    G.log.push('Built Workbench', 'Built Furnace', 'Crafted Iron Ingot', 'Crafted Flint Spear');
    simulate(G, input, 0.3);
    G.ui.panel = 'craft';
    frame(G, p.x - 230, p.y - 40);
  } else if (name === 'night') {
    G.clock.t = 0.93; G.clock.day = 8; G.clock.nightsSurvived = 7;
    Object.assign(G.weather, { kind: 'storm', level: 1, timer: 999, boltIn: 999 });
    buildCamp(G, site.tx, site.ty, CAMP_NIGHT);
    fillPack(G, [['torch', 3], ['iron_blade', 1], ['bow', 1], ['arrow', 11], ['stew', 2], ['salve', 1], ['wood', 9], ['charcoal', 2]], PACK.slice(0, 10));
    markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt', 'furnace', 'shards'], { briar_wolf: 6, gloamling: 31, gloam_brute: 1 });
    Object.assign(p, { x: (site.tx + 10.5) * TILE, y: (site.ty + 4.2) * TILE, hp: 54, hunger: 41, thirst: 47, warmth: 28, stamina: 35, sel: 0 });
    const cx = (site.tx + 6.5) * TILE, cy = (site.ty + 4.5) * TILE;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.2, r = 250 + (i % 3) * 40;
      spawnCreature(G, 'gloamling', cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.9);
    }
    spawnCreature(G, 'gloam_brute', cx + 250, cy + 10).dir = Math.PI;
    spawnCreature(G, 'gloam_brute', cx - 230, cy + 160);
    for (const s of G.structs) if (s.type === 'stone_wall' && s.x > cx + 150) s.hp = s.maxHp * 0.4;
    G.gloamtide = true;
    G.log.push('GLOAMTIDE. The dark runs deep tonight.', 'Stone Wall was destroyed!','Fed the campfire with Charcoal (210s)', 'A Gloam Brute hunts the fire');
    simulate(G, input, 1.2);
    G.weather.flash = 0.08;
    floatText(G.fx, p.x + 20, p.y - 40, 'The wall is cracking!', '#ffb0a0');
    frame(G, cx + 30, cy + 10);
  } else if (name === 'journal') {
    G.clock.t = 0.52; G.clock.day = 9; G.clock.nightsSurvived = 8;
    Object.assign(G.weather, { kind: 'fog', level: 1, timer: 999 });
    buildCamp(G, site.tx, site.ty, CAMP_COVER);
    fillPack(G, FULL_KIT, PACK);
    markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt', 'fish', 'furnace', 'shards', 'brute', 'tide'],
      { briar_wolf: 11, tusk_boar: 4, hare: 6, stag: 3, marsh_crow: 7, shore_crab: 3, gloamling: 57, gloam_brute: 3, ash_crawler: 5, fen_lurker: 2, frost_stalker: 1 }, ['mossback']);
    G.stats.tidesSurvived = 2;
    for (const b of ['strand', 'meadow', 'birchwood', 'pinewood', 'fen', 'stonecrown', 'ashwaste', 'shallows']) G.stats.biomesVisited[b] = true;
    Object.assign(p, { x: (site.tx + 15) * TILE, y: (site.ty + 4.5) * TILE, hp: 92, hunger: 80, thirst: 71, warmth: 66, stamina: 100 });
    spawnCreature(G, 'mossback', p.x + 170, p.y + 140).dir = Math.PI;
    spawnCreature(G, 'tusk_boar', p.x + 260, p.y - 60).dir = Math.PI;
    G.log.push('Milestone: Fell a Gloam Brute', 'Dawn breaks. The Gloam burns away.', 'Crafted Gloam Lantern');
    simulate(G, input, 0.3);
    G.ui.panel = 'journal';
    frame(G, p.x - 300, p.y - 40);
  }
}
