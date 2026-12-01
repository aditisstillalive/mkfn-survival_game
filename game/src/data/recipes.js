// The crafting tree: four tiers, each unlocked by standing near the station that makes it.
// tier 0 by hand, 1 at a Workbench, 2 at a Furnace, 3 at the Hearthstone (campfire) for cooking.

export const TIERS = [
  { id: 'hand', name: 'By Hand', station: null },
  { id: 'workbench', name: 'Workbench', station: 'workbench' },
  { id: 'furnace', name: 'Furnace', station: 'furnace' },
  { id: 'fire', name: 'Campfire', station: 'campfire' },
];

export const RECIPES = [
  // by hand
  { out: 'stone_axe', n: 1, tier: 'hand', cost: { wood: 3, stone: 2, fiber: 2 } },
  { out: 'stone_pick', n: 1, tier: 'hand', cost: { wood: 3, stone: 3, fiber: 2 } },
  { out: 'torch', n: 2, tier: 'hand', cost: { wood: 1, resin: 1 } },
  { out: 'spear', n: 1, tier: 'hand', cost: { wood: 4, flint: 2, fiber: 3 } },
  { out: 'bandage', n: 1, tier: 'hand', cost: { fiber: 4, herb: 1 } },
  { out: 'flask', n: 1, tier: 'hand', cost: { clay: 2 } },
  { out: 'rope', n: 1, tier: 'hand', cost: { fiber: 3 } },
  { out: 'seeds', n: 2, tier: 'hand', cost: { berries: 3 } },
  { out: 'rod', n: 1, tier: 'hand', cost: { wood: 2, rope: 1 } },
  // workbench
  { out: 'plank', n: 2, tier: 'workbench', cost: { wood: 2 } },
  { out: 'bow', n: 1, tier: 'workbench', cost: { wood: 5, rope: 2, resin: 1 } },
  { out: 'arrow', n: 6, tier: 'workbench', cost: { wood: 2, flint: 1, feather: 2 } },
  { out: 'fire_arrow', n: 4, tier: 'workbench', cost: { arrow: 4, resin: 1, charcoal: 1 } },
  { out: 'frost_mantle', n: 1, tier: 'workbench', cost: { hide: 4, frost_lily: 2, rope: 2 } },
  { out: 'shell_guard', n: 1, tier: 'workbench', cost: { shell: 6, rope: 2, hide: 2 } },
  { out: 'fur_cloak', n: 1, tier: 'workbench', cost: { hide: 5, fiber: 6, bone: 2 } },
  { out: 'hide_armor', n: 1, tier: 'workbench', cost: { hide: 6, bone: 4, fiber: 4 } },
  { out: 'salve', n: 1, tier: 'workbench', cost: { herb: 3, resin: 1, frost_lily: 1 } },
  { out: 'ember_charm', n: 1, tier: 'workbench', cost: { gloam_shard: 2, bone: 2, resin: 2 } },
  // furnace
  { out: 'iron', n: 1, tier: 'furnace', cost: { iron_ore: 2, charcoal: 1 } },
  { out: 'charcoal', n: 2, tier: 'furnace', cost: { wood: 3 } },
  { out: 'iron_axe', n: 1, tier: 'furnace', cost: { iron: 3, wood: 2 } },
  { out: 'iron_pick', n: 1, tier: 'furnace', cost: { iron: 3, wood: 2 } },
  { out: 'iron_blade', n: 1, tier: 'furnace', cost: { iron: 4, hide: 1, resin: 1 } },
  { out: 'lantern', n: 1, tier: 'furnace', cost: { iron: 2, gloam_shard: 3, resin: 2 } },
  // campfire cooking
  { out: 'cooked_meat', n: 1, tier: 'fire', cost: { raw_meat: 1 } },
  { out: 'stew', n: 1, tier: 'fire', cost: { cooked_meat: 1, mushroom: 2, flask: 1 } },
  { out: 'cooked_fish', n: 1, tier: 'fire', cost: { raw_fish: 1 } },
  { out: 'tea', n: 1, tier: 'fire', cost: { herb: 2, flask: 1 } },
  { out: 'charcoal', n: 1, tier: 'fire', cost: { wood: 2 } },
];

export const recipeKey = (r) => `${r.tier}:${r.out}`;
