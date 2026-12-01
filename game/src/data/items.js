// Every item in the Gloamreach: materials, food, tools, weapons and wearables, with what each does.
// food/water/heal restore vitals when used; tool tiers gate which nodes yield; fuel feeds fires.

export const ITEMS = {
  // raw materials
  wood:       { name: 'Wood',        kind: 'material', stack: 99, fuel: 18, color: '#9b6a3c' },
  stone:      { name: 'Stone',       kind: 'material', stack: 99, color: '#9aa0a6' },
  fiber:      { name: 'Fiber',       kind: 'material', stack: 99, color: '#b8c86a' },
  flint:      { name: 'Flint',       kind: 'material', stack: 99, color: '#59606b' },
  resin:      { name: 'Resin',       kind: 'material', stack: 99, fuel: 30, color: '#e8a93a' },
  clay:       { name: 'Clay',        kind: 'material', stack: 99, color: '#b86b4b' },
  iron_ore:   { name: 'Iron Ore',    kind: 'material', stack: 99, color: '#a0715a' },
  iron:       { name: 'Iron Ingot',  kind: 'material', stack: 99, color: '#c9d0d6' },
  charcoal:   { name: 'Charcoal',    kind: 'material', stack: 99, fuel: 45, color: '#2b2b2e' },
  hide:       { name: 'Hide',        kind: 'material', stack: 99, color: '#a07a52' },
  bone:       { name: 'Bone',        kind: 'material', stack: 99, color: '#ece3cf' },
  feather:    { name: 'Feather',     kind: 'material', stack: 99, color: '#e6e6e6' },
  gloam_shard:{ name: 'Gloam Shard', kind: 'material', stack: 99, color: '#9b7bff' },
  frost_lily: { name: 'Frost Lily',  kind: 'material', stack: 20, color: '#bfe9ff' },
  rope:       { name: 'Rope',        kind: 'material', stack: 40, color: '#c8a86a' },
  plank:      { name: 'Plank',       kind: 'material', stack: 60, fuel: 12, color: '#c08a52' },
  shell:      { name: 'Crab Shell',  kind: 'material', stack: 40, color: '#e07a5a' },
  seeds:      { name: 'Ember Seeds', kind: 'material', stack: 40, color: '#8a5a2a' },
  // food and drink
  berries:    { name: 'Emberberries', kind: 'food', stack: 40, food: 12, water: 4, color: '#d0344a' },
  mushroom:   { name: 'Fen Cap',     kind: 'food', stack: 40, food: 9, hp: -4, color: '#c7a37a' },
  herb:       { name: 'Moonwort',    kind: 'food', stack: 40, hp: 8, color: '#6fd18a' },
  raw_meat:   { name: 'Raw Meat',    kind: 'food', stack: 30, food: 14, hp: -6, color: '#d86a6a' },
  cooked_meat:{ name: 'Seared Meat', kind: 'food', stack: 30, food: 34, hp: 4, color: '#9c4a28' },
  stew:       { name: 'Hearth Stew', kind: 'food', stack: 10, food: 48, water: 20, hp: 10, warm: 25, color: '#c87a3a' },
  flask:      { name: 'Water Flask', kind: 'food', stack: 6, water: 38, color: '#5ab8ef' },
  raw_fish:   { name: 'Glassfin',    kind: 'food', stack: 30, food: 10, hp: -3, color: '#8ac8d8' },
  cooked_fish:{ name: 'Smoked Glassfin', kind: 'food', stack: 30, food: 26, water: 6, hp: 3, color: '#c89a5a' },
  tea:        { name: 'Moonwort Tea', kind: 'food', stack: 10, water: 30, warm: 35, hp: 6, color: '#9ad8a0' },
  // healing
  bandage:    { name: 'Bandage',     kind: 'medicine', stack: 10, hp: 26, color: '#efe7d8' },
  salve:      { name: 'Moon Salve',  kind: 'medicine', stack: 10, hp: 55, color: '#7fe0b0' },
  // tools and weapons: tier decides which nodes yield, dmg is melee damage
  stone_axe:  { name: 'Stone Axe',   kind: 'tool', stack: 1, chop: 1, dmg: 9, color: '#8b8f94' },
  stone_pick: { name: 'Stone Pick',  kind: 'tool', stack: 1, mine: 1, dmg: 8, color: '#8b8f94' },
  spear:      { name: 'Flint Spear', kind: 'weapon', stack: 1, dmg: 16, reach: 60, color: '#59606b' },
  bow:        { name: 'Ashwood Bow', kind: 'weapon', stack: 1, ranged: true, dmg: 20, color: '#8a5d36' },
  arrow:      { name: 'Arrow',       kind: 'ammo', stack: 60, color: '#d9c49a' },
  fire_arrow: { name: 'Ember Arrow', kind: 'ammo', stack: 40, burn: 14, color: '#ff8a3a' },
  rod:        { name: 'Fishing Rod', kind: 'tool', stack: 1, fish: true, dmg: 4, color: '#a07a4a' },
  torch:      { name: 'Torch',       kind: 'light', stack: 10, light: 170, dmg: 7, burns: 120, color: '#ffb347' },
  iron_axe:   { name: 'Iron Axe',    kind: 'tool', stack: 1, chop: 2, dmg: 16, color: '#c9d0d6' },
  iron_pick:  { name: 'Iron Pick',   kind: 'tool', stack: 1, mine: 2, dmg: 14, color: '#c9d0d6' },
  iron_blade: { name: 'Iron Blade',  kind: 'weapon', stack: 1, dmg: 28, reach: 54, color: '#dfe6ec' },
  lantern:    { name: 'Gloam Lantern', kind: 'light', stack: 1, light: 240, dmg: 5, color: '#a98bff' },
  // wearables (held in pack, worn automatically)
  fur_cloak:  { name: 'Fur Cloak',   kind: 'wear', stack: 1, insulation: 0.45, color: '#7c5a3a' },
  hide_armor: { name: 'Hide Armor',  kind: 'wear', stack: 1, armor: 0.3, color: '#8a6440' },
  ember_charm:{ name: 'Ember Charm', kind: 'wear', stack: 1, insulation: 0.25, armor: 0.1, color: '#ff8a3a' },
  frost_mantle:{ name: 'Frost Mantle', kind: 'wear', stack: 1, insulation: 0.6, color: '#cfe8f8' },
  shell_guard:{ name: 'Shell Guard', kind: 'wear', stack: 1, armor: 0.35, color: '#e07a5a' },
};

export const itemName = (id) => (ITEMS[id] ? ITEMS[id].name : id);
