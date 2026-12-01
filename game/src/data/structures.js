// Everything the Lamplighter can build, placed on the tile grid from the build menu (B).
// light = radius of carved darkness, warm = heat added to nearby felt temperature, fuel = seconds of burn.

export const STRUCTURES = {
  campfire:    { name: 'Campfire',     cost: { wood: 5, stone: 3 }, hp: 120, solid: false, light: 230, warm: 22, fuel: 90, maxFuel: 240, station: true, scares: true },
  wood_wall:   { name: 'Wood Palisade', cost: { wood: 4 }, hp: 140, solid: true },
  stone_wall:  { name: 'Stone Wall',   cost: { stone: 5, clay: 1 }, hp: 360, solid: true },
  spike_fence: { name: 'Spike Fence',  cost: { wood: 3, flint: 1 }, hp: 110, solid: true, thorns: 9 },
  wood_gate:   { name: 'Gate',         cost: { wood: 6, fiber: 2 }, hp: 160, solid: false, gate: true },
  workbench:   { name: 'Workbench',    cost: { wood: 8, stone: 2 }, hp: 160, solid: true, station: true },
  furnace:     { name: 'Furnace',      cost: { stone: 10, clay: 4 }, hp: 260, solid: true, station: true, light: 110, warm: 10 },
  tent:        { name: 'Hide Tent',    cost: { hide: 4, wood: 4, fiber: 4 }, hp: 140, solid: true, sleep: true },
  chest:       { name: 'Storage Chest', cost: { wood: 6 }, hp: 120, solid: true },
  rain_barrel: { name: 'Rain Barrel',  cost: { wood: 5, clay: 2 }, hp: 120, solid: true, water: true },
  drying_rack: { name: 'Drying Rack',  cost: { wood: 4, fiber: 4 }, hp: 90, solid: false, cures: true },
  torch_post:  { name: 'Torch Post',   cost: { wood: 2, resin: 1 }, hp: 60, solid: false, light: 150, fuel: 160, maxFuel: 160, scares: true },
  watchtower:  { name: 'Watchtower',   cost: { plank: 8, stone: 4, rope: 2 }, hp: 240, solid: true, reveal: 900 },
  bonfire:     { name: 'Bonfire',      cost: { wood: 14, stone: 6 }, hp: 160, solid: false, light: 360, warm: 30, fuel: 120, maxFuel: 300, station: true, scares: true },
  farm_plot:   { name: 'Farm Plot',    cost: { wood: 2, seeds: 3 }, hp: 60, solid: false, farm: true },
  snare:       { name: 'Snare',        cost: { rope: 2, wood: 2 }, hp: 40, solid: false, trap: true },
  ember_ward:  { name: 'Ember Ward',   cost: { gloam_shard: 3, stone: 6, resin: 2 }, hp: 200, solid: true, light: 180, scares: true },
  beacon:      { name: 'The Beacon',   cost: { stone: 20, iron: 6, gloam_shard: 8, resin: 6 }, hp: 999, solid: true, light: 420, goal: true },
};

export const BUILD_ORDER = [
  'campfire', 'wood_wall', 'stone_wall', 'spike_fence', 'wood_gate', 'torch_post', 'workbench',
  'furnace', 'tent', 'chest', 'rain_barrel', 'drying_rack', 'farm_plot', 'snare', 'bonfire',
  'ember_ward', 'watchtower', 'beacon',
];
