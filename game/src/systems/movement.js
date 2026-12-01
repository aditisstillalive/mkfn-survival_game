// Body movement with collision: deep water, solid trees and rocks, and walls on the build grid.

import { TILE } from '../core/config.js';
import { NODES } from '../data/nodes.js';
import { STRUCTURES } from '../data/structures.js';
import { biomeAt } from '../world/terrain.js';
import { structureAt } from './building.js';

// Moves body by (dx, dy); returns the structure it bumped into, if any (creatures gnaw at it).
export function moveBody(G, body, dx, dy, isCreature = false) {
  let bumped = null;
  const tryAxis = (ax, ay) => {
    const nx = body.x + ax, ny = body.y + ay;
    const b = biomeAt(G.terrain, nx, ny);
    if (!b.walk) return false;
    const hit = solidAt(G, nx, ny, body.r, isCreature);
    if (hit && hit.structure) bumped = hit.structure;
    if (hit) return false;
    body.x = nx;
    body.y = ny;
    return true;
  };
  if (!tryAxis(dx, 0)) tryAxis(dx * 0.2, 0);
  if (!tryAxis(0, dy)) tryAxis(0, dy * 0.2);
  return bumped;
}

export function solidAt(G, x, y, r, isCreature) {
  for (const n of G.nodes.grid.query(x, y, r + 24)) {
    const def = NODES[n.type];
    if (!def.solid || n.depleted) continue;
    const rr = def.r * 0.7 + r;
    if ((n.x - x) ** 2 + (n.y - y) ** 2 < rr * rr) return { node: n };
  }
  const tx0 = Math.floor((x - r) / TILE), tx1 = Math.floor((x + r) / TILE);
  const ty0 = Math.floor((y - r) / TILE), ty1 = Math.floor((y + r) / TILE);
  for (let tx = tx0; tx <= tx1; tx++) {
    for (let ty = ty0; ty <= ty1; ty++) {
      const s = structureAt(G, tx, ty);
      if (!s) continue;
      const def = STRUCTURES[s.type];
      if (!def.solid && !(def.gate && isCreature)) continue;
      const pad = def.solid ? 2 : 0;
      const cx = Math.max(tx * TILE + pad, Math.min(x, (tx + 1) * TILE - pad));
      const cy = Math.max(ty * TILE + pad, Math.min(y, (ty + 1) * TILE - pad));
      if ((cx - x) ** 2 + (cy - y) ** 2 < r * r) return { structure: s };
    }
  }
  return null;
}

export function speedFactor(G, x, y) {
  const b = biomeAt(G.terrain, x, y);
  return b.slow || 1;
}
