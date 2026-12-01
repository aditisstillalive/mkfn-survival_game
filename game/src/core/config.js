// Kindlewild tuning constants: world size, the day clock, vitals drain and the player's body.

export const TILE = 32, WORLD_TILES = 176, WORLD_PX = TILE * WORLD_TILES;

export const DAY_SECONDS = 300, DAWN = 0.22, DAY = 0.3, DUSK = 0.72, NIGHT = 0.8, NIGHTS_TO_WIN = 10;

export const PLAYER = { radius: 11, walk: 118, sprint: 190, maxHp: 100, hitCooldown: 0.42, reach: 46 };

export const DRAIN = { hunger: 0.42, thirst: 0.58, sprintStamina: 22, staminaRegen: 16, starveHp: 1.6, freezeHp: 2.2 };

export const HOTBAR_SLOTS = 8, PACK_SLOTS = 16;

export const PALETTE = { hp: '#d8434a', hunger: '#e0a03a', thirst: '#3fa9e6', warmth: '#ff7a3a', stamina: '#7fd16a' };
