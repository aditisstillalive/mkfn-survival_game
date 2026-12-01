// The bestiary: twelve creatures of the Gloamreach, where they live, when they hunt and what they drop.
// mood: passive flees, neutral fights back, hostile hunts; active: day | night | any.

export const CREATURES = {
  hare:        { name: 'Dune Hare',      mood: 'passive', active: 'day',   hp: 12,  speed: 150, dmg: 0,  r: 8,  biomes: ['meadow', 'strand', 'birchwood'], drops: { raw_meat: 1, hide: 1 }, lore: 'Quick, skittish, the easiest meal on the island.' },
  stag:        { name: 'Pale Stag',      mood: 'passive', active: 'day',   hp: 40,  speed: 140, dmg: 0,  r: 14, biomes: ['meadow', 'birchwood', 'pinewood'], drops: { raw_meat: 3, hide: 2, bone: 1 }, lore: 'Its antlers catch the last light at dusk.' },
  marsh_crow:  { name: 'Marsh Crow',     mood: 'passive', active: 'day',   hp: 8,   speed: 170, dmg: 0,  r: 7,  biomes: ['fen', 'meadow', 'strand'], drops: { feather: 3 }, flies: true, lore: 'Lifts in a black cloud at the first footstep.' },
  shore_crab:  { name: 'Ember Crab',     mood: 'neutral', active: 'any',   hp: 30,  speed: 90,  dmg: 7,  r: 11, biomes: ['strand', 'shallows'], drops: { shell: 2, raw_meat: 1 }, lore: 'Its shell glows like coals. Pinches hard when pried at.' },
  tusk_boar:  { name: 'Tusk Boar',      mood: 'neutral', active: 'any',   hp: 55,  speed: 120, dmg: 12, r: 14, biomes: ['birchwood', 'meadow', 'fen'], drops: { raw_meat: 3, hide: 2, bone: 2 }, lore: 'Leave it be and it roots. Strike it and it charges.' },
  briar_wolf:  { name: 'Briar Wolf',     mood: 'hostile', active: 'any',   hp: 45,  speed: 150, dmg: 8,  r: 12, biomes: ['pinewood', 'birchwood'], drops: { raw_meat: 2, hide: 2, bone: 1 }, pack: 3, fearsLight: true, lore: 'Hunts in threes. Thorns grow along its spine.' },
  fen_lurker:  { name: 'Fen Lurker',     mood: 'hostile', active: 'any',   hp: 70,  speed: 80,  dmg: 16, r: 15, biomes: ['fen'], drops: { hide: 2, mushroom: 2, bone: 1 }, lore: 'Waits half-sunk in the reeds for anything that wades.' },
  ash_crawler: { name: 'Ash Crawler',    mood: 'hostile', active: 'any',   hp: 38,  speed: 105, dmg: 9,  r: 11, biomes: ['ashwaste', 'stonecrown'], drops: { charcoal: 2, bone: 1 }, lore: 'A beetle with embers under its shell. Burns what it bites.' },
  mossback:    { name: 'Mossback Bear',  mood: 'neutral', active: 'day',   hp: 140, speed: 115, dmg: 24, r: 20, biomes: ['stonecrown', 'pinewood', 'frostpeak'], drops: { raw_meat: 5, hide: 4, bone: 3 }, lore: 'Old as the stones. Slow to anger, slower to forgive.' },
  frost_stalker:{ name: 'Rime Stalker',  mood: 'hostile', active: 'any',   hp: 60,  speed: 165, dmg: 14, r: 13, biomes: ['frostpeak', 'stonecrown'], drops: { hide: 3, bone: 2 }, lore: 'White on white. You see the breath before the cat.' },
  gloamling:  { name: 'Gloamling',      mood: 'hostile', active: 'night', hp: 30,  speed: 135, dmg: 8,  r: 10, biomes: ['*'], drops: { gloam_shard: 1 }, fearsLight: true, lore: 'Born where the light dies. Flinches from fire, gnaws at walls.' },
  gloam_brute: { name: 'Gloam Brute',    mood: 'hostile', active: 'night', hp: 160, speed: 95,  dmg: 22, r: 19, biomes: ['*'], drops: { gloam_shard: 4, bone: 2 }, fearsLight: false, minDay: 3, lore: 'From the third night on. It does not fear the fire. It hunts it.' },
};

export const CREATURE_ORDER = Object.keys(CREATURES);
