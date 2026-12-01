// Seeds the island with gatherable nodes per biome and keeps them in a spatial index for gathering.

import { TILE } from '../core/config.js';
import { hash2 } from '../core/rng.js';
import { SpatialGrid } from '../core/spatial.js';
import { BIOMES } from '../data/biomes.js';
import { NODES } from '../data/nodes.js';

export function scatterNodes(t, clearings = []) {
  const grid = new SpatialGrid(96), list = [], n = t.n, h = (tx, ty, k) => hash2(tx, ty, t.seed + k);
  for (let ty = 1; ty < n - 1; ty++) {
    for (let tx = 1; tx < n - 1; tx++) {
      const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
      if (clearings.some((c) => Math.hypot(c.x - cx, c.y - cy) < c.r)) continue;
      let roll = h(tx, ty, 404);
      const hit = BIOMES[t.biome[ty * n + tx]].nodes.find(([, density]) => (roll -= density) < 0);
      if (!hit) continue;
      const node = makeNode(hit[0], cx + (h(tx, ty, 7) - 0.5) * TILE * 0.6, cy + (h(tx, ty, 9) - 0.5) * TILE * 0.6, h(tx, ty, 13));
      list.push(node);
      grid.insert(node);
    }
  }
  return { list, grid };
}

export const makeNode = (type, x, y, variant = 0.5) => ({ type, x, y, hp: NODES[type].hp, maxHp: NODES[type].hp, variant, shake: 0, depleted: false, regrowIn: 0 });

export function removeNode(nodes, node) {
  nodes.grid.remove(node);
  const i = nodes.list.indexOf(node);
  if (i >= 0) nodes.list.splice(i, 1);
}

export function clearNodesAround(nodes, x, y, r) {
  for (const node of nodes.grid.query(x, y, r)) if (Math.hypot(node.x - x, node.y - y) < r) removeNode(nodes, node);
}

export function updateNodes(nodes, dt) {
  for (const node of nodes.list) {
    node.shake = Math.max(0, node.shake - dt * 4);
    if (node.depleted && (node.regrowIn -= dt) <= 0) Object.assign(node, { depleted: false, hp: node.maxHp });
  }
}
