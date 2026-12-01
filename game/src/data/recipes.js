// The crafting tree: four tiers, each unlocked by standing near the station that makes it.

export const TIERS = [
  { id: 'hand', name: 'By Hand', station: null },
  { id: 'workbench', name: 'Workbench', station: 'workbench' },
  { id: 'furnace', name: 'Furnace', station: 'furnace' },
  { id: 'fire', name: 'Campfire', station: 'campfire' },
];

const R = (tier, out, n, cost) => ({ tier, out, n, cost });

export const RECIPES = [
  R('hand', 'stone_axe', 1, { wood: 3, stone: 2, fiber: 2 }),
  R('hand', 'stone_pick', 1, { wood: 3, stone: 3, fiber: 2 }),
  R('hand', 'torch', 2, { wood: 1, resin: 1 }),
  R('hand', 'spear', 1, { wood: 4, flint: 2, fiber: 3 }),
  R('hand', 'bandage', 1, { fiber: 4, herb: 1 }),
  R('hand', 'flask', 1, { clay: 2 }),
  R('hand', 'rope', 1, { fiber: 3 }),
  R('hand', 'seeds', 2, { berries: 3 }),
  R('hand', 'rod', 1, { wood: 2, rope: 1 }),
  R('workbench', 'plank', 2, { wood: 2 }),
  R('workbench', 'bow', 1, { wood: 5, rope: 2, resin: 1 }),
  R('workbench', 'arrow', 6, { wood: 2, flint: 1, feather: 2 }),
  R('workbench', 'frost_mantle', 1, { hide: 4, frost_lily: 2, rope: 2 }),
  R('workbench', 'shell_guard', 1, { shell: 6, rope: 2, hide: 2 }),
  R('workbench', 'fur_cloak', 1, { hide: 5, fiber: 6, bone: 2 }),
  R('workbench', 'hide_armor', 1, { hide: 6, bone: 4, fiber: 4 }),
  R('workbench', 'salve', 1, { herb: 3, resin: 1, frost_lily: 1 }),
  R('furnace', 'iron', 1, { iron_ore: 2, charcoal: 1 }),
  R('furnace', 'charcoal', 2, { wood: 3 }),
  R('furnace', 'iron_axe', 1, { iron: 3, wood: 2 }),
  R('furnace', 'iron_pick', 1, { iron: 3, wood: 2 }),
  R('furnace', 'iron_blade', 1, { iron: 4, hide: 1, resin: 1 }),
  R('furnace', 'lantern', 1, { iron: 2, gloam_shard: 3, resin: 2 }),
  R('furnace', 'ember_charm', 1, { gloam_shard: 2, bone: 2, resin: 2 }),
  R('fire', 'cooked_meat', 1, { raw_meat: 1 }),
  R('fire', 'stew', 1, { cooked_meat: 1, mushroom: 2, flask: 1 }),
  R('fire', 'cooked_fish', 1, { raw_fish: 1 }),
  R('fire', 'tea', 1, { herb: 2, flask: 1 }),
  R('fire', 'fire_arrow', 4, { arrow: 4, resin: 1, charcoal: 1 }),
  R('fire', 'charcoal', 1, { wood: 2 }),
];
