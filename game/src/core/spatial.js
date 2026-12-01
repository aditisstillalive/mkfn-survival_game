// Bucketed spatial index: finds the trees, walls and creatures near a point without scanning them all.

export class SpatialGrid {
  constructor(cell = 96) {
    this.cell = cell;
    this.buckets = new Map();
  }
  key(cx, cy) {
    return cx * 73856093 ^ cy * 19349663;
  }
  insert(obj) {
    const k = this.key(Math.floor(obj.x / this.cell), Math.floor(obj.y / this.cell));
    let b = this.buckets.get(k);
    if (!b) this.buckets.set(k, (b = []));
    b.push(obj);
    obj._bucket = k;
  }
  remove(obj) {
    const b = this.buckets.get(obj._bucket);
    if (!b) return;
    const i = b.indexOf(obj);
    if (i >= 0) b.splice(i, 1);
  }
  move(obj) {
    const k = this.key(Math.floor(obj.x / this.cell), Math.floor(obj.y / this.cell));
    if (k === obj._bucket) return;
    this.remove(obj);
    this.insert(obj);
  }
  query(x, y, r, out = []) {
    const c = this.cell;
    const x0 = Math.floor((x - r) / c), x1 = Math.floor((x + r) / c);
    const y0 = Math.floor((y - r) / c), y1 = Math.floor((y + r) / c);
    for (let cx = x0; cx <= x1; cx++) {
      for (let cy = y0; cy <= y1; cy++) {
        const b = this.buckets.get(this.key(cx, cy));
        if (b) for (const o of b) out.push(o);
      }
    }
    return out;
  }
}

export const dist2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
