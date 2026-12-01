// Kindlewild tuning constants: world size, the day clock, vitals drain and the player's body.

export const TILE = 32;
export const WORLD_TILES = 176;
export const WORLD_PX = TILE * WORLD_TILES;

// One full day (midnight to midnight) in real seconds. Clock t runs 0..1, 0 = midnight, 0.5 = noon.
export const DAY_SECONDS = 300;
export const DAWN = 0.22, DAY = 0.3, DUSK = 0.72, NIGHT = 0.8;
export const NIGHTS_TO_WIN = 10;

export const PLAYER = {
  radius: 11,
  walk: 118,
  sprint: 190,
  maxHp: 100,
  hitCooldown: 0.42,
  reach: 46,
};

// Points lost per real second; warmth is pulled toward the felt temperature instead.
export const DRAIN = {
  hunger: 0.42,
  thirst: 0.58,
  sprintStamina: 22,
  staminaRegen: 16,
  starveHp: 1.6,
  freezeHp: 2.2,
};

export const HOTBAR_SLOTS = 8;
export const PACK_SLOTS = 16;

export const PALETTE = {
  ink: '#1b120c',
  wood: '#5a3b22',
  woodLight: '#8a5d36',
  parchment: '#e9d6ae',
  ember: '#ffb347',
  emberHot: '#ff6a2b',
  gloam: '#7b4dff',
  gloamEye: '#7ff7ff',
  blood: '#e0373b',
  hp: '#d8434a',
  hunger: '#e0a03a',
  thirst: '#3fa9e6',
  warmth: '#ff7a3a',
  stamina: '#7fd16a',
};
