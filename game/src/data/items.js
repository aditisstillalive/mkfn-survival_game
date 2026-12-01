// Every item in the Gloamreach: materials, food, medicine, tools, weapons, lights and wearables.

const I = (name, kind, stack, color, stats = {}) => ({ name, kind, stack, color, ...stats });
const mat = (name, color, stats, stack = 99) => I(name, 'material', stack, color, stats);
const food = (name, stack, color, stats) => I(name, 'food', stack, color, stats);
const gear = (name, kind, color, stats) => I(name, kind, 1, color, stats);

export const ITEMS = {
  wood: mat('Wood', '#9b6a3c', { fuel: 18 }),
  stone: mat('Stone', '#9aa0a6'),
  fiber: mat('Fiber', '#b8c86a'),
  flint: mat('Flint', '#59606b'),
  resin: mat('Resin', '#e8a93a', { fuel: 30 }),
  clay: mat('Clay', '#b86b4b'),
  iron_ore: mat('Iron Ore', '#a0715a'),
  iron: mat('Iron Ingot', '#c9d0d6'),
  charcoal: mat('Charcoal', '#2b2b2e', { fuel: 45 }),
  hide: mat('Hide', '#a07a52'),
  bone: mat('Bone', '#ece3cf'),
  feather: mat('Feather', '#e6e6e6'),
  gloam_shard: mat('Gloam Shard', '#9b7bff'),
  frost_lily: mat('Frost Lily', '#bfe9ff', {}, 20),
  rope: mat('Rope', '#c8a86a', {}, 40),
  plank: mat('Plank', '#c08a52', { fuel: 12 }, 60),
  shell: mat('Crab Shell', '#e07a5a', {}, 40),
  seeds: mat('Ember Seeds', '#8a5a2a', {}, 40),
  berries: food('Emberberries', 40, '#d0344a', { food: 12, water: 4 }),
  mushroom: food('Fen Cap', 40, '#c7a37a', { food: 9, hp: -4 }),
  herb: food('Moonwort', 40, '#6fd18a', { hp: 8 }),
  raw_meat: food('Raw Meat', 30, '#d86a6a', { food: 14, hp: -6 }),
  cooked_meat: food('Seared Meat', 30, '#9c4a28', { food: 34, hp: 4 }),
  stew: food('Hearth Stew', 10, '#c87a3a', { food: 48, water: 20, hp: 10, warm: 25 }),
  flask: food('Water Flask', 6, '#5ab8ef', { water: 38 }),
  raw_fish: food('Glassfin', 30, '#8ac8d8', { food: 10, hp: -3 }),
  cooked_fish: food('Smoked Glassfin', 30, '#c89a5a', { food: 26, water: 6, hp: 3 }),
  tea: food('Moonwort Tea', 10, '#9ad8a0', { water: 30, warm: 35, hp: 6 }),
  bandage: I('Bandage', 'medicine', 10, '#efe7d8', { hp: 26 }),
  salve: I('Moon Salve', 'medicine', 10, '#7fe0b0', { hp: 55 }),
  stone_axe: gear('Stone Axe', 'tool', '#8b8f94', { chop: 1, dmg: 9 }),
  stone_pick: gear('Stone Pick', 'tool', '#8b8f94', { mine: 1, dmg: 8 }),
  spear: gear('Flint Spear', 'weapon', '#59606b', { dmg: 16, reach: 60 }),
  bow: gear('Ashwood Bow', 'weapon', '#8a5d36', { ranged: true, dmg: 20 }),
  arrow: I('Arrow', 'ammo', 60, '#d9c49a'),
  fire_arrow: I('Ember Arrow', 'ammo', 40, '#ff8a3a', { burn: 14 }),
  rod: gear('Fishing Rod', 'tool', '#a07a4a', { fish: true, dmg: 4 }),
  torch: I('Torch', 'light', 10, '#ffb347', { light: 170, dmg: 7, burns: 120 }),
  iron_axe: gear('Iron Axe', 'tool', '#c9d0d6', { chop: 2, dmg: 16 }),
  iron_pick: gear('Iron Pick', 'tool', '#c9d0d6', { mine: 2, dmg: 14 }),
  iron_blade: gear('Iron Blade', 'weapon', '#dfe6ec', { dmg: 28, reach: 54 }),
  lantern: gear('Gloam Lantern', 'light', '#a98bff', { light: 240, dmg: 5 }),
  fur_cloak: gear('Fur Cloak', 'wear', '#7c5a3a', { insulation: 0.45 }),
  hide_armor: gear('Hide Armor', 'wear', '#8a6440', { armor: 0.3 }),
  ember_charm: gear('Ember Charm', 'wear', '#ff8a3a', { insulation: 0.25, armor: 0.1 }),
  frost_mantle: gear('Frost Mantle', 'wear', '#cfe8f8', { insulation: 0.6 }),
  shell_guard: gear('Shell Guard', 'wear', '#e07a5a', { armor: 0.35 }),
};

export const itemName = (id) => ITEMS[id]?.name ?? id;
