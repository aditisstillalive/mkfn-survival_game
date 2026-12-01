// Seeds the island with gatherable nodes per biome and keeps them in a spatial index for gathering.

import { TILE } from '../core/config.js';
import { hash2 } from '../core/rng.js';
import { SpatialGrid } from '../core/spatial.js';
import { BIOMES } from '../data/biomes.js';
import { NODES } from '../data/nodes.js';

export function scatterNodes(terrain, clearings = []) {
  const grid = new SpatialGrid(96);
  const list = [];
  const n = terrain.n;
  for (let ty = 1; ty < n - 1; ty++) {
    for (let tx = 1; tx < n - 1; tx++) {
      const b = BIOMES[terrain.biome[ty * n + tx]];
      const cx = (tx + 0.5) * TILE, cy = (ty + 0.5) * TILE;
      if (clearings.some((c) => Math.hypot(c.x - cx, c.y - cy) < c.r)) continue;
      let roll = hash2(tx, ty, terrain.seed + 404);
      for (const [type, density] of b.nodes) {
        if (roll < density) {
          const jx = (hash2(tx, ty, terrain.seed + 7) - 0.5) * TILE * 0.6;
          const jy = (hash2(tx, ty, terrain.seed + 9) - 0.5) * TILE * 0.6;
          const node = makeNode(type, cx + jx, cy + jy, hash2(tx, ty, terrain.seed + 13));
          list.push(node);
          grid.insert(node);
          break;
        }
        roll -= density;
      }
    }
  }
  return { list, grid };
}

export function makeNode(type, x, y, variant = 0.5) {
  const def = NODES[type];
  return { type, x, y, hp: def.hp, maxHp: def.hp, variant, shake: 0, depleted: false, regrowIn: 0 };
}

export function clearNodesAround(nodes, x, y, r) {
  for (const node of nodes.grid.query(x, y, r)) {
    if (Math.hypot(node.x - x, node.y - y) < r) removeNode(nodes, node);
  }
}

export function removeNode(nodes, node) {
  nodes.grid.remove(node);
  const i = nodes.list.indexOf(node);
  if (i >= 0) nodes.list.splice(i, 1);
}

// Berry bushes regrow; other spent nodes are gone for good.
export function updateNodes(nodes, dt) {
  for (const node of nodes.list) {
    if (node.shake > 0) node.shake = Math.max(0, node.shake - dt * 4);
    if (node.depleted && node.regrowIn > 0) {
      node.regrowIn -= dt;
      if (node.regrowIn <= 0) {
        node.depleted = false;
        node.hp = node.maxHp;
      }
    }
  }
}
