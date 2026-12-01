// The Lamplighter's pack: 8 hotbar slots plus 16 pack slots of stacked items.

import { ITEMS } from '../data/items.js';
import { HOTBAR_SLOTS, PACK_SLOTS } from '../core/config.js';

export class Inventory {
  constructor(size = HOTBAR_SLOTS + PACK_SLOTS) {
    this.slots = new Array(size).fill(null);
  }

  count(id) {
    return this.slots.reduce((n, s) => n + (s?.id === id ? s.n : 0), 0);
  }

  add(id, n = 1) {
    const max = ITEMS[id]?.stack ?? 99;
    for (const s of this.slots) {
      if (s?.id !== id || s.n >= max) continue;
      const put = Math.min(max - s.n, n);
      s.n += put;
      n -= put;
    }
    for (let i = 0; i < this.slots.length && n > 0; i++) {
      if (this.slots[i]) continue;
      this.slots[i] = { id, n: Math.min(max, n) };
      n -= this.slots[i].n;
    }
    return n;
  }

  remove(id, n = 1) {
    if (this.count(id) < n) return false;
    for (let i = this.slots.length - 1; i >= 0 && n > 0; i--) {
      const s = this.slots[i];
      if (s?.id !== id) continue;
      const take = Math.min(s.n, n);
      s.n -= take;
      n -= take;
      if (!s.n) this.slots[i] = null;
    }
    return true;
  }

  has(cost) {
    return Object.entries(cost).every(([id, n]) => this.count(id) >= n);
  }

  take(cost) {
    if (!this.has(cost)) return false;
    for (const [id, n] of Object.entries(cost)) this.remove(id, n);
    return true;
  }

  best(score) {
    let pick = null, top = 0;
    for (const s of this.slots) {
      const v = s ? score(ITEMS[s.id]) : 0;
      if (v > top) { top = v; pick = s.id; }
    }
    return pick;
  }

  usedSlots() {
    return this.slots.filter(Boolean).length;
  }
}
