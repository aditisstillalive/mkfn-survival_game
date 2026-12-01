// The ten biomes of the Gloamreach: their ground colours, temperature and which resource nodes grow there.
// temp is the base felt temperature in °C at noon; nodes lists [nodeType, density per tile].

export const BIOMES = [
  { id: 'deep',       name: 'Black Water',    ground: '#1d3c5a', alt: '#1a3652', temp: 8,  walk: false, nodes: [] },
  { id: 'shallows',   name: 'Glass Shallows', ground: '#3b7591', alt: '#3a6e88', temp: 10, walk: true, slow: 0.55, water: true, nodes: [['reeds', 0.04]] },
  { id: 'strand',     name: 'Bone Strand',    ground: '#d8c38c', alt: '#cfb882', temp: 15, walk: true, nodes: [['flint', 0.012], ['clay', 0.02], ['rock', 0.006]] },
  { id: 'meadow',     name: 'Ember Meadow',   ground: '#6f9a46', alt: '#668f40', temp: 17, walk: true, nodes: [['bush', 0.03], ['herb', 0.012], ['tree', 0.02], ['rock', 0.006]] },
  { id: 'birchwood',  name: 'Whitebark Wood', ground: '#4f7d3c', alt: '#4a7537', temp: 14, walk: true, nodes: [['tree', 0.12], ['bush', 0.02], ['mushroom', 0.01], ['rock', 0.006]] },
  { id: 'pinewood',   name: 'Needle Dark',    ground: '#365c37', alt: '#325433', temp: 9,  walk: true, nodes: [['pine', 0.16], ['rock', 0.01], ['mushroom', 0.008]] },
  { id: 'fen',        name: 'Sallow Fen',     ground: '#55613a', alt: '#4d5834', temp: 11, walk: true, slow: 0.8, nodes: [['reeds', 0.07], ['mushroom', 0.03], ['clay', 0.02], ['deadtree', 0.02]] },
  { id: 'stonecrown', name: 'Stonecrown',     ground: '#7d7b72', alt: '#75736a', temp: 6,  walk: true, nodes: [['rock', 0.07], ['ore', 0.025], ['flint', 0.015], ['pine', 0.02]] },
  { id: 'ashwaste',   name: 'Ashwaste',       ground: '#5d4f4a', alt: '#564844', temp: 21, walk: true, nodes: [['deadtree', 0.03], ['ore', 0.02], ['rock', 0.02]] },
  { id: 'frostpeak',  name: 'Frostpeak',      ground: '#dfe7ee', alt: '#d4dde6', temp: -6, walk: true, nodes: [['rock', 0.04], ['ore', 0.02], ['frost_lily', 0.01], ['pine', 0.03]] },
];

export const BIOME_INDEX = Object.fromEntries(BIOMES.map((b, i) => [b.id, i]));
