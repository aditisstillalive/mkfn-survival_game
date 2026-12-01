// Screenshot staging for Kindlewild, injected by tools/shoot.mjs into the game page opened with
// ?shot=<name>. It sets up a real moment of play through the game's own API (window.kindlewild.api:
// a camp built from blueprints, a pack, creatures, the hour and weather), runs the live simulation
// for a beat, then the game's renderer draws the frame. Nothing here draws pixels itself.

(() => {
  const K = window.kindlewild;
  const A = K.api;
  const TILE = A.TILE;

  const LEGEND = {
    W: 'wood_wall', S: 'stone_wall', X: 'spike_fence', G: 'wood_gate', F: 'campfire', B: 'workbench',
    K: 'furnace', T: 'tent', C: 'chest', R: 'rain_barrel', D: 'drying_rack', L: 'torch_post', H: 'watchtower',
    P: 'farm_plot', N: 'snare', E: 'ember_ward', O: 'bonfire',
  };
  const CAMP_COVER = ['...WWWWWWW...', '..WL.....LW..', '.W..T...H..W.', 'W...........X', 'W..B..F..C..G', 'W.P..K......X', '.W..R..PD..W.', '..WL.....LW..', '...WWSSSWW...'];
  const CAMP_NIGHT = ['..SSSSSSSSS..', '.SL.......LS.', 'S...T.....H.S', 'S...........S', 'S..B..F..C..G', 'S...........S', 'S..R.....K..S', '.SL.......LS.', '..SSSXXXSSS..'];
  const CAMP_SMALL = ['.........', '..B...K..', '....F....', '..R...T..', '.........'];
  const FUEL = { campfire: 200, torch_post: 140 };
  const FULL_KIT = [['iron_blade', 1], ['torch', 4], ['bow', 1], ['arrow', 24], ['cooked_meat', 5], ['flask', 2], ['wood', 38], ['stone', 22]];
  const PACK = [['fiber', 17], ['resin', 6], ['flint', 9], ['hide', 7], ['bone', 5], ['iron', 3], ['iron_ore', 4], ['charcoal', 6], ['berries', 12], ['herb', 4], ['clay', 6], ['gloam_shard', 5], ['bandage', 2], ['fur_cloak', 1], ['stone_pick', 1], ['raw_meat', 3]];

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
            const b = A.biomeAtTile(G.terrain, tx + x, ty + y);
            if (!b.walk || b.water) ok = false;
            if (prefer.includes(b.id)) liked++;
          }
        }
        if (ok && liked > (w + 28) * (h + 6) * 0.85) return { tx, ty };
      }
    }
    return { tx: c - 6, ty: c - 4 };
  }

  // A camp site whose own ground (box `ok`, relative to the camp) is dry and mostly `prefer`, with a
  // second biome filling the `edge` box beside it, so the shot shows where one land gives way to another.
  // The site nearest the island's middle wins; null when the island has no such edge.
  function findEdgeSite(G, w, h, prefer, ok, edgeIds, edge, frac) {
    const n = G.terrain.n, c = n / 2, at = (x, y) => A.biomeAtTile(G.terrain, x, y);
    let best = null, bestD = Infinity;
    for (let ty = 4; ty < n - h - 12; ty++) {
      for (let tx = 4; tx < n - w - 30; tx++) {
        const d = Math.hypot(tx - c, ty - c);
        if (d >= bestD) continue;
        let good = true, liked = 0, cnt = 0, hits = 0, total = 0;
        for (let y = ok[2]; y < h + ok[3] && good; y++) {
          for (let x = ok[0]; x < w + ok[1] && good; x++, cnt++) {
            const b = at(tx + x, ty + y);
            if (!b.walk || b.water) good = false;
            else if (prefer.includes(b.id)) liked++;
          }
        }
        if (!good || liked < cnt * 0.8) continue;
        for (let y = edge[2]; y < edge[3]; y++) for (let x = edge[0]; x < edge[1]; x++, total++) if (edgeIds.includes(at(tx + x, ty + y).id)) hits++;
        if (hits >= total * frac) { best = { tx, ty }; bestD = d; }
      }
    }
    return best;
  }

  // The stone fort holds the treeline under Frostpeak: snowfield to the east, woods to the west.
  // Shot 3 (the day-8 Gloamtide) and shot 4 (the morning after) both stand here.
  const fortSite = (G, site) => findEdgeSite(G, 13, 9, ['birchwood', 'meadow', 'pinewood', 'stonecrown'], [-2, 4, -2, 2], ['frostpeak'], [16, 22, -3, 12], 0.5) || site;

  function buildCamp(G, tx, ty, rows) {
    A.clearNodesAround(G.nodes, (tx + rows[0].length / 2) * TILE, (ty + rows.length / 2) * TILE, Math.max(rows.length, rows[0].length) * TILE * 0.62);
    rows.forEach((row, y) => [...row].forEach((ch, x) => {
      if (LEGEND[ch]) A.addStructure(G, A.makeStructure(LEGEND[ch], tx + x, ty + y));
    }));
    for (const s of G.structs) {
      G.stats.built[s.type] = (G.stats.built[s.type] || 0) + 1;
      if (FUEL[s.type]) s.fuel = FUEL[s.type];
      if (s.type === 'farm_plot') s.growth = s.tx % 2 ? 1 : 0.65;
    }
  }

  function fillPack(G, hotbar, pack) {
    const inv = G.player.inv;
    inv.slots.fill(null);
    hotbar.forEach(([id, n], i) => { inv.slots[i] = { id, n }; });
    pack.forEach(([id, n], i) => { inv.slots[8 + i] = { id, n }; });
  }

  function markProgress(G, ids, slain, seenAll = []) {
    for (const id of ids) G.stats.done[id] = true;
    Object.assign(G.stats.slain, slain);
    for (const t of [...Object.keys(slain), ...seenAll]) G.stats.seen[t] = true;
  }

  function simulate(G, seconds) {
    for (let i = 0; i < Math.round(seconds * 60); i++) {
      A.updateGame(G, K.input, 1 / 60);
      K.input.endFrame();
    }
  }

  function frame(G, x, y) {
    Object.assign(G.cam, { x, y, sx: 0, sy: 0 });
    G.fx.shake = 0;
    G.player.invuln = 0;
    G.ui.toast = null;
    A.preloadChunksAround(G, x, y, 900);
  }

  const spawn = (G, type, x, y, dir) => {
    const c = A.spawnCreature(G, type, x, y);
    if (dir !== undefined) c.dir = dir;
    return c;
  };

  const SCENES = {
    cover(G, site, p) {
      // the camp stands in the woods a short run from the east shore, so the Gloam come in off the strand
      site = findEdgeSite(G, 13, 9, ['birchwood', 'meadow', 'pinewood'], [-2, 4, -3, 3], ['strand', 'shallows', 'deep'], [18, 25, -3, 11], 0.7) || site;
      G.clock.t = 0.777; G.clock.day = 6; G.clock.nightsSurvived = 5;
      Object.assign(G.weather, { kind: 'rain', level: 0.5, timer: 999 });
      buildCamp(G, site.tx, site.ty, CAMP_COVER);
      // outworks toward the shore: an ember ward on the approach and a torch post at the waterline path
      for (const [type, x, y] of [['ember_ward', 19, 0], ['torch_post', 18, 8]]) {
        const s = A.makeStructure(type, site.tx + x, site.ty + y);
        A.addStructure(G, s);
        if (FUEL[type]) s.fuel = FUEL[type];
      }
      fillPack(G, FULL_KIT, PACK);
      markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt', 'fish', 'furnace'], { briar_wolf: 4, tusk_boar: 2, gloamling: 9 });
      Object.assign(p, { x: (site.tx + 14) * TILE, y: (site.ty + 4.6) * TILE, hp: 71, hunger: 58, thirst: 64, warmth: 47, stamina: 62, sel: 0, invuln: 99 });
      // clear the ground around the wolf clash so the fight reads; a whitebark stands a couple of paces behind
      A.clearNodesAround(G.nodes, p.x + 60, p.y, 130);
      const pine = A.makeNode('tree', p.x + 6, p.y + 92, 0.2);
      G.nodes.list.push(pine);
      G.nodes.grid.insert(pine);
      for (const [dx, dy] of [[210, -130], [250, -30], [240, 90], [320, 150], [190, 180], [330, -110]]) spawn(G, 'gloamling', p.x + dx, p.y + dy, Math.PI);
      spawn(G, 'gloam_brute', p.x + 320, p.y + 30, Math.PI);
      spawn(G, 'shore_crab', p.x + 250, p.y + 200, Math.PI);
      G.log.push('Dusk. Feed the fire before the dark.', 'A Briar Wolf pack closes in');
      simulate(G, 0.4);
      // the flanking wolves hold the sand between the camp and the water
      spawn(G, 'briar_wolf', p.x + 150, p.y - 95, Math.PI);
      spawn(G, 'briar_wolf', p.x + 150, p.y + 125, Math.PI * 0.9);
      // the lead wolf lunges in a tile clear of the Lamplighter and meets the blade before it can bite
      spawn(G, 'briar_wolf', p.x + 62, p.y + 2, Math.PI).attackCd = 5;
      // two axe blows on the whitebark: the wood it yields is real, popping off the trunk
      A.gatherNode(G, pine, { chop: 2 });
      A.gatherNode(G, pine, { chop: 1 });
      G.log.push('Chopped a Whitebark for wood');
      // an ember arrow already found one of the Gloam
      const struck = G.creatures.find((c) => c.type === 'gloamling');
      if (struck) { struck.burning = 3; struck.hp = 14; }
      A.dropItem(G, 'raw_meat', 2, p.x + 70, p.y + 60);
      p.angle = 0.05;
      p.cooldown = 0;
      A.playerAttack(G);
      simulate(G, 0.06);
      p.angle = 0.05;
      frame(G, p.x - 20, p.y - 10);
      G.cam.zoom *= 1.12;
    },
    craft(G, site, p) {
      G.clock.t = 0.43; G.clock.day = 4; G.clock.nightsSurvived = 3;
      Object.assign(G.weather, { kind: 'clear', level: 1, timer: 999 });
      buildCamp(G, site.tx + 2, site.ty + 2, CAMP_SMALL);
      fillPack(G, [['stone_axe', 1], ['spear', 1], ['torch', 3], ['wood', 46], ['stone', 31], ['fiber', 24], ['resin', 7], ['cooked_meat', 4]],
        [['flint', 11], ['hide', 9], ['bone', 7], ['feather', 8], ['iron_ore', 6], ['charcoal', 4], ['iron', 5], ['herb', 5], ['clay', 8], ['frost_lily', 1], ['gloam_shard', 3], ['raw_meat', 4], ['mushroom', 4], ['flask', 2], ['berries', 9], ['stone_pick', 1]]);
      markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench'], { tusk_boar: 1, gloamling: 4 });
      Object.assign(p, { x: (site.tx + 7.9) * TILE, y: (site.ty + 5.4) * TILE, hp: 88, hunger: 72, thirst: 55, warmth: 76, stamina: 90, sel: 0 });
      spawn(G, 'tusk_boar', p.x + 70, p.y + 150, Math.PI);
      spawn(G, 'briar_wolf', p.x + 110, p.y - 70, Math.PI);
      spawn(G, 'marsh_crow', p.x + 20, p.y + 230);
      G.log.push('Built Workbench', 'Built Furnace', 'Crafted Iron Ingot', 'Crafted Flint Spear');
      simulate(G, 0.3);
      G.ui.panel = 'craft';
      frame(G, p.x - 300, p.y - 40);
    },
    night(G, site, p) {
      site = fortSite(G, site);
      G.clock.t = 0.93; G.clock.day = 8; G.clock.nightsSurvived = 7;
      Object.assign(G.weather, { kind: 'storm', level: 1, timer: 999, boltIn: 999 });
      buildCamp(G, site.tx, site.ty, CAMP_NIGHT);
      fillPack(G, [['torch', 3], ['iron_blade', 1], ['bow', 1], ['arrow', 11], ['stew', 2], ['salve', 1], ['wood', 9], ['charcoal', 2]], PACK.slice(0, 10));
      markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt', 'fish', 'furnace', 'shards', 'brute'], { briar_wolf: 6, gloamling: 31, gloam_brute: 1 });
      Object.assign(p, { x: (site.tx + 10.5) * TILE, y: (site.ty + 4.2) * TILE, hp: 54, hunger: 41, thirst: 47, warmth: 28, stamina: 35, sel: 0 });
      const cx = (site.tx + 6.5) * TILE, cy = (site.ty + 4.5) * TILE;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + 0.2, r = 250 + (i % 3) * 40;
        spawn(G, 'gloamling', cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.9);
      }
      spawn(G, 'gloam_brute', cx + 250, cy + 10, Math.PI);
      spawn(G, 'gloam_brute', cx - 230, cy + 160);
      for (const s of G.structs) if (s.type === 'stone_wall' && s.x > cx + 150) s.hp = s.maxHp * 0.4;
      G.gloamtide = true;
      G.log.push('GLOAMTIDE. The dark runs deep tonight.', 'Stone Wall was destroyed!', 'Fed the campfire with Charcoal (210s)', 'A Gloam Brute hunts the fire');
      simulate(G, 1.2);
      // a Rime Stalker comes down off the open snow, clear of the brute at the wall
      spawn(G, 'frost_stalker', cx + 340, cy + 130, Math.PI);
      G.weather.flash = 0.08;
      A.floatText(G.fx, p.x + 20, p.y - 40, 'The wall is cracking!', '#ffb0a0');
      frame(G, cx + 30, cy + 10);
    },
    journal(G, site, p) {
      G.clock.t = 0.52; G.clock.day = 9; G.clock.nightsSurvived = 8;
      Object.assign(G.weather, { kind: 'fog', level: 1, timer: 999 });
      // the morning after the day-8 Gloamtide: the stone fort, its scars, and the later kit
      site = fortSite(G, site);
      buildCamp(G, site.tx, site.ty, CAMP_NIGHT);
      for (const s of G.structs) if (s.type === 'stone_wall' && s.tx > site.tx + 9) s.hp = s.maxHp * 0.55;
      fillPack(G, [['iron_blade', 1], ['lantern', 1], ['bow', 1], ['fire_arrow', 12], ['stew', 3], ['salve', 2], ['plank', 14], ['iron', 4]],
        [['gloam_shard', 11], ['charcoal', 9], ['stone', 26], ['wood', 31], ['rope', 6], ['hide', 5], ['bone', 7], ['frost_mantle', 1], ['iron_pick', 1], ['iron_axe', 1], ['resin', 4], ['cooked_fish', 3], ['flask', 3], ['shell', 4], ['seeds', 5], ['arrow', 18]]);
      markProgress(G, ['gather', 'tools', 'fire', 'night1', 'bench', 'walls', 'hunt', 'fish', 'furnace', 'shards', 'brute', 'tide'],
        { briar_wolf: 11, tusk_boar: 4, hare: 6, stag: 3, marsh_crow: 7, shore_crab: 3, gloamling: 57, gloam_brute: 3, ash_crawler: 5, fen_lurker: 2, frost_stalker: 1 }, ['mossback']);
      G.stats.tidesSurvived = 2;
      for (const b of ['strand', 'meadow', 'birchwood', 'pinewood', 'fen', 'stonecrown', 'ashwaste', 'shallows', 'frostpeak']) G.stats.biomesVisited[b] = true;
      Object.assign(p, { x: (site.tx + 15) * TILE, y: (site.ty + 4.5) * TILE, hp: 92, hunger: 80, thirst: 71, warmth: 66, stamina: 100 });
      spawn(G, 'mossback', p.x + 80, p.y + 170, Math.PI);
      spawn(G, 'tusk_boar', p.x + 100, p.y - 120, Math.PI);
      G.log.push('Milestone: Fell a Gloam Brute', 'Dawn breaks. The Gloam burns away.', 'Crafted Gloam Lantern');
      simulate(G, 0.3);
      G.ui.panel = 'journal';
      frame(G, p.x - 300, p.y - 40);
    },
  };

  window.stageShot = (name) => {
    const G = K.state;
    G.mode = 'play';
    G.spawnTimer = 1e9;
    G.log = [];
    const site = findCampSite(G, 13, 9, ['birchwood', 'pinewood', 'meadow']);
    SCENES[name](G, site, G.player);
    K.draw();
    window.__shotReady = true;
  };
})();
