// The bestiary: twelve creatures of the Gloamreach, where they live, when they hunt, what they drop.

const C = (name, mood, active, hp, speed, dmg, r, biomes, drops, extra = {}) => ({ name, mood, active, hp, speed, dmg, r, biomes, drops, ...extra });

export const CREATURES = {
  hare: C('Dune Hare', 'passive', 'day', 12, 150, 0, 8, ['meadow', 'strand', 'birchwood'], { raw_meat: 1, hide: 1 }),
  stag: C('Pale Stag', 'passive', 'day', 40, 140, 0, 14, ['meadow', 'birchwood', 'pinewood'], { raw_meat: 3, hide: 2, bone: 1 }),
  marsh_crow: C('Marsh Crow', 'passive', 'day', 8, 170, 0, 7, ['fen', 'meadow', 'strand'], { feather: 3 }),
  shore_crab: C('Ember Crab', 'neutral', 'any', 30, 90, 7, 11, ['strand', 'shallows'], { shell: 2, raw_meat: 1 }),
  tusk_boar: C('Tusk Boar', 'neutral', 'any', 55, 120, 12, 14, ['birchwood', 'meadow', 'fen'], { raw_meat: 3, hide: 2, bone: 2 }),
  briar_wolf: C('Briar Wolf', 'hostile', 'any', 45, 150, 8, 12, ['pinewood', 'birchwood'], { raw_meat: 2, hide: 2, bone: 1 }, { pack: 3, fearsLight: true }),
  fen_lurker: C('Fen Lurker', 'hostile', 'any', 70, 80, 16, 15, ['fen'], { hide: 2, mushroom: 2, bone: 1 }),
  ash_crawler: C('Ash Crawler', 'hostile', 'any', 38, 105, 9, 11, ['ashwaste', 'stonecrown'], { charcoal: 2, bone: 1 }),
  mossback: C('Mossback Bear', 'neutral', 'day', 140, 115, 24, 20, ['stonecrown', 'pinewood', 'frostpeak'], { raw_meat: 5, hide: 4, bone: 3 }),
  frost_stalker: C('Rime Stalker', 'hostile', 'any', 60, 165, 14, 13, ['frostpeak', 'stonecrown'], { hide: 3, bone: 2 }),
  gloamling: C('Gloamling', 'hostile', 'night', 30, 135, 8, 10, ['*'], { gloam_shard: 1 }, { fearsLight: true }),
  gloam_brute: C('Gloam Brute', 'hostile', 'night', 160, 95, 22, 19, ['*'], { gloam_shard: 4, bone: 2 }),
};

export const CREATURE_ORDER = Object.keys(CREATURES);
