// The game state and its tick: builds a run, steps every system each frame, routes UI, renders.

import { makeRng } from './core/rng.js';
import { SpatialGrid } from './core/spatial.js';
import { generateTerrain, findSpawn } from './world/terrain.js';
import { scatterNodes, updateNodes } from './world/resources.js';
import { createPlayer, updatePlayer } from './systems/player.js';
import { createClock, advanceClock } from './systems/daynight.js';
import { createWeather, updateWeather } from './systems/weather.js';
import { createEffects, updateEffects, floatText } from './systems/effects.js';
import { updateVitals } from './systems/survival.js';
import { updateStructures } from './systems/building.js';
import { updateCreatures } from './systems/creature-ai.js';
import { updateSpawner } from './systems/spawner.js';
import { updateProjectiles, updateDrops } from './systems/combat.js';
import { createStats, checkObjectives, checkDeath } from './systems/progression.js';
import { play, toggleMute } from './systems/audio.js';
import { updateFishing } from './systems/fishing.js';
import { onClockEvent } from './systems/gloamtide.js';
import { createCamera, updateCamera } from './render/camera.js';
import { drawScene } from './render/scene.js';
import { drawHud, uiScale } from './ui/hud.js';
import { drawCraftPanel } from './ui/craft-panel.js';
import { drawBuildMenu } from './ui/build-menu.js';
import { drawJournal } from './ui/journal.js';
import { drawTitle, drawEnd } from './ui/screens.js';

export function createGame(seed = 7) {
  const terrain = generateTerrain(seed), spawn = findSpawn(terrain);
  const G = {
    seed, rng: makeRng(seed * 7919 + 1), terrain, nodes: scatterNodes(terrain, [{ ...spawn, r: 100 }]),
    structs: [], sgrid: new SpatialGrid(96), occupied: new Map(), creatures: [], projectiles: [], drops: [],
    player: createPlayer(spawn.x, spawn.y), clock: createClock(), weather: createWeather(), fx: createEffects(),
    stats: createStats(), log: ['You wake on the shore of the Gloamreach.'],
    ui: { panel: null, buildType: null, hits: [], toast: null, sleepFade: 0 },
    cam: createCamera(spawn.x, spawn.y), mode: 'title', time: 0, spawnTimer: 3, objectiveTimer: 0,
  };
  G.player.inv.add('berries', 4);
  return G;
}

const PANEL_KEYS = { KeyC: 'craft', KeyB: 'build', KeyJ: 'journal', Tab: 'journal' };

function handleUi(G, input) {
  if (input.clicked(0)) {
    const u = uiScale(G), mx = input.mouse.x / u, my = input.mouse.y / u;
    const h = G.ui.hits.findLast((b) => mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h);
    if (h) h.fn();
    input.uiConsumed = !!h || G.ui.panel === 'craft' || G.ui.panel === 'journal';
  }
  for (const [key, name] of Object.entries(PANEL_KEYS)) {
    if (!input.pressed(key)) continue;
    G.ui.panel = G.ui.panel === name ? null : name;
    if (G.ui.panel === 'build') G.ui.buildType ||= 'campfire';
  }
  if (input.pressed('Escape') || (G.ui.panel === 'build' && input.clicked(2))) G.ui.panel = null;
  if (input.pressed('KeyM')) floatText(G.fx, G.player.x, G.player.y - 40, toggleMute() ? 'Sound off' : 'Sound on', '#fff');
}

const CLOCK_LINES = {
  dusk: 'Dusk. Feed the fire before the dark.',
  nightfall: 'Night falls. The Gloam stirs.',
  dawn: 'Dawn breaks. The Gloam burns away.',
};

export function updateGame(G, input, dt) {
  G.time += dt;
  if (G.mode !== 'play') {
    if (G.mode === 'title') {
      if (input.anyPressed()) G.mode = 'play';
      updateWeather(G.weather, dt, G.rng, G.clock.day);
      updateCamera(G, dt, { x: G.cam.vw / 2, y: G.cam.vh / 2 });
    }
    return updateEffects(G.fx, dt);
  }
  handleUi(G, input);
  if (G.fx.hitStop > 0) {
    G.fx.hitStop -= dt;
    dt *= 0.15;
  }
  updatePlayer(G, input, dt);
  updateVitals(G, dt);
  updateCreatures(G, dt);
  updateProjectiles(G, dt);
  updateDrops(G, dt);
  updateStructures(G, dt);
  updateNodes(G.nodes, dt);
  updateSpawner(G, dt);
  updateFishing(G, dt);
  for (const ev of advanceClock(G.clock, dt)) {
    G.log.push(CLOCK_LINES[ev]);
    if (ev !== 'dusk') play('bell');
    onClockEvent(G, ev);
  }
  if (updateWeather(G.weather, dt, G.rng, G.clock.day) === 'thunder') play('thunder');
  if ((G.objectiveTimer -= dt) <= 0) {
    G.objectiveTimer = 0.5;
    checkObjectives(G);
  }
  if (G.ui.toast) G.ui.toast.t -= dt;
  G.ui.sleepFade = Math.max(0, G.ui.sleepFade - dt);
  if (G.log.length > 40) G.log.splice(0, G.log.length - 40);
  checkDeath(G);
  updateEffects(G.fx, dt);
  updateCamera(G, dt, input.mouse);
}

const PANELS = { craft: drawCraftPanel, build: drawBuildMenu, journal: drawJournal };

export function renderGame(ctx, G, input, dt) {
  G.ui.hits = [];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#1d3c5a';
  ctx.fillRect(0, 0, G.cam.vw, G.cam.vh);
  drawScene(ctx, G, G.time, dt, input);
  const u = uiScale(G), W = G.cam.vw / u, H = G.cam.vh / u;
  if (G.mode !== 'title') drawHud(ctx, G, G.time);
  ctx.save();
  ctx.scale(u, u);
  if (G.mode === 'title') drawTitle(ctx, W, H, G.time);
  else if (PANELS[G.ui.panel]) PANELS[G.ui.panel](ctx, G, W, H, G.time);
  if (G.mode === 'dead' || G.mode === 'won') drawEnd(ctx, G, W, H);
  ctx.restore();
  if (G.ui.sleepFade > 0) {
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, G.ui.sleepFade)})`;
    ctx.fillRect(0, 0, G.cam.vw, G.cam.vh);
  }
}
