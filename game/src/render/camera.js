// Look-ahead camera: leads toward the aim and the nearest threat so danger is on screen before it
// arrives, eases smoothly, and shakes on hits.

import { WORLD_PX } from '../core/config.js';
import { clamp } from '../core/spatial.js';

export function createCamera(x, y) {
  const cam = {
    x, y, zoom: 1, vw: 1280, vh: 800, sx: 0, sy: 0,
    toWorld: (mx, my) => ({ x: (mx - cam.vw / 2) / cam.zoom + cam.x, y: (my - cam.vh / 2) / cam.zoom + cam.y }),
    toScreen: (wx, wy) => ({ x: (wx - cam.x) * cam.zoom + cam.vw / 2, y: (wy - cam.y) * cam.zoom + cam.vh / 2 }),
  };
  return cam;
}

export function updateCamera(G, dt, mouse, snap = false) {
  const cam = G.cam, p = G.player;
  cam.zoom = clamp(cam.vh / 560, 0.9, 2.2);
  // lead toward the cursor
  const ax = clamp((mouse.x - cam.vw / 2) / cam.vw, -0.5, 0.5) * 160;
  const ay = clamp((mouse.y - cam.vh / 2) / cam.vh, -0.5, 0.5) * 120;
  // and toward the closest hostile, so it enters the frame early
  let tx = 0, ty = 0, best = 560;
  for (const c of G.creatures) {
    if (c.dead || c.type === 'hare' || c.type === 'stag') continue;
    const d = Math.hypot(c.x - p.x, c.y - p.y);
    if (d < best) { best = d; tx = (c.x - p.x) * 0.25; ty = (c.y - p.y) * 0.25; }
  }
  const gx = p.x + ax + tx, gy = p.y + ay + ty;
  const k = snap ? 1 : 1 - Math.exp(-dt * 5);
  cam.x += (gx - cam.x) * k;
  cam.y += (gy - cam.y) * k;
  const hw = cam.vw / 2 / cam.zoom, hh = cam.vh / 2 / cam.zoom;
  cam.x = clamp(cam.x, hw, WORLD_PX - hw);
  cam.y = clamp(cam.y, hh, WORLD_PX - hh);
  const s = G.fx.shake;
  cam.sx = s ? (G.rng() - 0.5) * s : 0;
  cam.sy = s ? (G.rng() - 0.5) * s : 0;
}

export function viewRect(cam) {
  const hw = cam.vw / 2 / cam.zoom, hh = cam.vh / 2 / cam.zoom;
  return { x0: cam.x - hw, y0: cam.y - hh, x1: cam.x + hw, y1: cam.y + hh };
}
