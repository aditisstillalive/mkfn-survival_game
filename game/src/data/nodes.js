// Gatherable resource nodes: hits to break, the tool and tier they need, and what they yield.

const N = (hp, tool, tier, r, yields, extra = {}) => ({ hp, tool, tier, r, solid: tool !== 'hand', yields, ...extra });

export const NODES = {
  tree: N(5, 'chop', 0, 13, { wood: [2, 3] }, { bonus: { resin: 0.25 } }),
  pine: N(6, 'chop', 0, 12, { wood: [2, 4] }, { bonus: { resin: 0.45 } }),
  deadtree: N(3, 'chop', 0, 10, { wood: [1, 2] }, { bonus: { charcoal: 0.3 } }),
  rock: N(6, 'mine', 0, 14, { stone: [2, 3] }, { bonus: { flint: 0.3 } }),
  ore: N(8, 'mine', 1, 14, { iron_ore: [1, 2], stone: [1, 1] }),
  flint: N(2, 'hand', 0, 8, { flint: [1, 2] }),
  clay: N(2, 'hand', 0, 9, { clay: [1, 2] }),
  bush: N(1, 'hand', 0, 10, { berries: [2, 3], fiber: [1, 1] }, { regrow: 90 }),
  herb: N(1, 'hand', 0, 7, { herb: [1, 2] }),
  reeds: N(1, 'hand', 0, 8, { fiber: [2, 3] }),
  mushroom: N(1, 'hand', 0, 7, { mushroom: [1, 2] }),
  frost_lily: N(1, 'hand', 0, 7, { frost_lily: [1, 1] }),
};
