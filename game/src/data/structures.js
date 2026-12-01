// Everything the Lamplighter can build, in build-menu order, placed on the tile grid (B).

const S = (name, cost, hp, extra = {}) => ({ name, cost, hp, ...extra });
const fire = { station: true, scares: true };

export const STRUCTURES = {
  campfire: S('Campfire', { wood: 5, stone: 3 }, 120, { light: 230, warm: 22, fuel: 90, maxFuel: 240, ...fire }),
  wood_wall: S('Wood Palisade', { wood: 4 }, 140, { solid: true }),
  stone_wall: S('Stone Wall', { stone: 5, clay: 1 }, 360, { solid: true }),
  spike_fence: S('Spike Fence', { wood: 3, flint: 1 }, 110, { solid: true, thorns: 9 }),
  wood_gate: S('Gate', { wood: 6, fiber: 2 }, 160, { gate: true }),
  torch_post: S('Torch Post', { wood: 2, resin: 1 }, 60, { light: 150, fuel: 160, maxFuel: 160, scares: true }),
  workbench: S('Workbench', { wood: 8, stone: 2 }, 160, { solid: true, station: true }),
  furnace: S('Furnace', { stone: 10, clay: 4 }, 260, { solid: true, station: true, light: 110, warm: 10 }),
  tent: S('Hide Tent', { hide: 4, wood: 4, fiber: 4 }, 140, { solid: true, sleep: true }),
  chest: S('Storage Chest', { wood: 6 }, 120, { solid: true }),
  rain_barrel: S('Rain Barrel', { wood: 5, clay: 2 }, 120, { solid: true, water: true }),
  drying_rack: S('Drying Rack', { wood: 4, fiber: 4 }, 90, { cures: true }),
  farm_plot: S('Farm Plot', { wood: 2, seeds: 3 }, 60, { farm: true }),
  snare: S('Snare', { rope: 2, wood: 2 }, 40, { trap: true }),
  bonfire: S('Bonfire', { wood: 14, stone: 6 }, 160, { light: 360, warm: 30, fuel: 120, maxFuel: 300, ...fire }),
  ember_ward: S('Ember Ward', { gloam_shard: 3, stone: 6, resin: 2 }, 200, { solid: true, light: 180, scares: true }),
  watchtower: S('Watchtower', { plank: 8, stone: 4, rope: 2 }, 240, { solid: true }),
  beacon: S('The Beacon', { stone: 20, iron: 6, gloam_shard: 8, resin: 6 }, 999, { solid: true, light: 420 }),
};

export const BUILD_ORDER = Object.keys(STRUCTURES);
