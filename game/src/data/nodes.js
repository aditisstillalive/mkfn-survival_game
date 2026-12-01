// Gatherable resource nodes: how many hits they take, which tool they need and what they yield.
// tool: 'chop' or 'mine' with a minimum tier; hand nodes are picked with E or a bare swing.

export const NODES = {
  tree:       { name: 'Whitebark',   hp: 5, tool: 'chop', tier: 0, r: 13, solid: true, yields: { wood: [2, 3] }, bonus: { resin: 0.25 }, regrow: 0 },
  pine:       { name: 'Needle Pine', hp: 6, tool: 'chop', tier: 0, r: 12, solid: true, yields: { wood: [2, 4] }, bonus: { resin: 0.45 } },
  deadtree:   { name: 'Ashen Snag',  hp: 3, tool: 'chop', tier: 0, r: 10, solid: true, yields: { wood: [1, 2] }, bonus: { charcoal: 0.3 } },
  rock:       { name: 'Boulder',     hp: 6, tool: 'mine', tier: 0, r: 14, solid: true, yields: { stone: [2, 3] }, bonus: { flint: 0.3 } },
  ore:        { name: 'Iron Vein',   hp: 8, tool: 'mine', tier: 1, r: 14, solid: true, yields: { iron_ore: [1, 2], stone: [1, 1] } },
  flint:      { name: 'Flint Bed',   hp: 2, tool: 'hand', tier: 0, r: 8,  solid: false, yields: { flint: [1, 2] } },
  clay:       { name: 'Clay Bank',   hp: 2, tool: 'hand', tier: 0, r: 9,  solid: false, yields: { clay: [1, 2] } },
  bush:       { name: 'Emberberry',  hp: 1, tool: 'hand', tier: 0, r: 10, solid: false, yields: { berries: [2, 3], fiber: [1, 1] }, regrow: 90 },
  herb:       { name: 'Moonwort',    hp: 1, tool: 'hand', tier: 0, r: 7,  solid: false, yields: { herb: [1, 2] } },
  reeds:      { name: 'Reeds',       hp: 1, tool: 'hand', tier: 0, r: 8,  solid: false, yields: { fiber: [2, 3] } },
  mushroom:   { name: 'Fen Cap',     hp: 1, tool: 'hand', tier: 0, r: 7,  solid: false, yields: { mushroom: [1, 2] } },
  frost_lily: { name: 'Frost Lily',  hp: 1, tool: 'hand', tier: 0, r: 7,  solid: false, yields: { frost_lily: [1, 1] } },
};
