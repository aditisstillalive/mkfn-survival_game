// Kindlewild boot: canvas, input, the frame loop, and window.kindlewild for tests and shot staging.

import { onClockEvent } from './systems/gloamtide.js';
import { craft, stationsNear } from './systems/crafting.js';
import { spawnCreature, updateCreatures } from './systems/creature-ai.js';
import { addStructure, makeStructure, placeStructure } from './systems/building.js';
import { updateWeather } from './systems/weather.js';
import { drawLighting } from './render/lighting.js';
import { updateVitals } from './systems/survival.js';
import { playerAttack, dropItem, gatherNode } from './systems/combat.js';
import { floatText } from './systems/effects.js';
import { biomeAtTile } from './world/terrain.js';
import { clearNodesAround, makeNode } from './world/resources.js';
import { preloadChunksAround } from './render/terrain-render.js';
import { TILE } from './core/config.js';
import { createInput } from './core/input.js';
import { createGame, updateGame, renderGame } from './game.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const input = createInput(canvas);
let G = createGame(seed);

function fit() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  G.cam.vw = canvas.width;
  G.cam.vh = canvas.height;
}
addEventListener('resize', fit);
fit();

window.kindlewild = {
  get state() { return G; },
  input,
  draw: () => renderGame(ctx, G, input, 1 / 60),
  api: {
    TILE, updateGame, onClockEvent, craft, stationsNear, spawnCreature, updateCreatures, addStructure, makeStructure,
    placeStructure, updateWeather, drawLighting, updateVitals, playerAttack, gatherNode, dropItem, floatText, biomeAtTile,
    clearNodesAround, makeNode, preloadChunksAround,
  },
};

if (!params.get('shot')) {
  let last = performance.now();
  let statusT = 0;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if ((G.mode === 'dead' || G.mode === 'won') && input.pressed('Enter')) {
      G = createGame(seed + Math.floor(Math.random() * 1000));
      fit();
      G.mode = 'play';
    }
    updateGame(G, input, dt);
    renderGame(ctx, G, input, dt);
    input.endFrame();
    statusT -= dt;
    if (statusT <= 0) {
      statusT = 2;
      const p = G.player;
      status.textContent = `Day ${G.clock.day}. Health ${Math.ceil(p.hp)}, hunger ${Math.ceil(p.hunger)}, thirst ${Math.ceil(p.thirst)}, warmth ${Math.ceil(p.warmth)}.`;
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
