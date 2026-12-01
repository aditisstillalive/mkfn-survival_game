// The ten biomes of the Gloamreach: ground colours, noon °C, and [node, density per tile] spawns.

const B = (id, name, ground, alt, temp, nodes, extra = {}) => ({ id, name, ground, alt, temp, walk: true, nodes, ...extra });

export const BIOMES = [
  B('deep', 'Black Water', '#1d3c5a', '#1a3652', 8, [], { walk: false }),
  B('shallows', 'Glass Shallows', '#3b7591', '#3a6e88', 10, [['reeds', 0.04]], { slow: 0.55, water: true }),
  B('strand', 'Bone Strand', '#d8c38c', '#cfb882', 15, [['flint', 0.012], ['clay', 0.02], ['rock', 0.006]]),
  B('meadow', 'Ember Meadow', '#6f9a46', '#668f40', 17, [['bush', 0.03], ['herb', 0.012], ['tree', 0.02], ['rock', 0.006]]),
  B('birchwood', 'Whitebark Wood', '#4f7d3c', '#4a7537', 14, [['tree', 0.12], ['bush', 0.02], ['mushroom', 0.01], ['rock', 0.006]]),
  B('pinewood', 'Needle Dark', '#365c37', '#325433', 9, [['pine', 0.16], ['rock', 0.01], ['mushroom', 0.008]]),
  B('fen', 'Sallow Fen', '#55613a', '#4d5834', 11, [['reeds', 0.07], ['mushroom', 0.03], ['clay', 0.02], ['deadtree', 0.02]], { slow: 0.8 }),
  B('stonecrown', 'Stonecrown', '#7d7b72', '#75736a', 6, [['rock', 0.07], ['ore', 0.025], ['flint', 0.015], ['pine', 0.02]]),
  B('ashwaste', 'Ashwaste', '#5d4f4a', '#564844', 21, [['deadtree', 0.03], ['ore', 0.02], ['rock', 0.02]]),
  B('frostpeak', 'Frostpeak', '#dfe7ee', '#d4dde6', -6, [['rock', 0.04], ['ore', 0.02], ['frost_lily', 0.01], ['pine', 0.03]]),
];

export const BIOME_INDEX = Object.fromEntries(BIOMES.map((b, i) => [b.id, i]));
