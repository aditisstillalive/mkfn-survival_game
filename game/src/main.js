// Kindlewild boot: sizes the canvas to the window, wires input, runs the fixed-cap frame loop,
// and hands off to the screenshot director when the page is opened with ?shot=<name>.

import { createInput } from './core/input.js';
import { createGame, updateGame, renderGame } from './game.js';
import { stageShot } from './shots.js';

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

// a handle for play-testing from the browser console
window.kindlewild = { get state() { return G; } };

const shot = params.get('shot');
if (shot) {
  stageShot(G, shot, input, ctx);
  renderGame(ctx, G, input, 1 / 60);
  window.__shotReady = true;
} else {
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
