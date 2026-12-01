// The day-night clock: time of day, phase names, how dark the world is and the sky's colour cast.

import { DAY_SECONDS, DAWN, DAY, DUSK, NIGHT } from '../core/config.js';

export function createClock(t = 0.32, day = 1) {
  return { t, day, nightsSurvived: day - 1 };
}

// Advances time and reports the moments other systems react to.
export function advanceClock(clock, dt) {
  const before = clock.t;
  clock.t += dt / DAY_SECONDS;
  const events = [];
  if (before < DUSK && clock.t >= DUSK) events.push('dusk');
  if (before < NIGHT && clock.t >= NIGHT) events.push('nightfall');
  if (clock.t >= 1) {
    clock.t -= 1;
    clock.day += 1;
  }
  if (before < DAWN && clock.t >= DAWN && clock.t < DAY) {
    clock.nightsSurvived += 1;
    events.push('dawn');
  }
  return events;
}

export function phaseOf(t) {
  if (t >= DAY && t < DUSK) return 'Day';
  if (t >= DUSK && t < NIGHT) return 'Dusk';
  if (t >= DAWN && t < DAY) return 'Dawn';
  return 'Night';
}

export const isNight = (t) => t >= NIGHT || t < DAWN;

// 0 at full day, ~0.9 at deep night.
export function darknessAt(t) {
  const deep = 0.9;
  if (t >= DAY && t < DUSK) return 0;
  if (t >= DUSK && t < NIGHT) return ((t - DUSK) / (NIGHT - DUSK)) * deep * 0.8;
  if (t >= NIGHT) return deep * 0.8 + Math.min(1, (t - NIGHT) / 0.05) * deep * 0.2;
  if (t < DAWN) return deep;
  return deep * (1 - (t - DAWN) / (DAY - DAWN));
}

// Colour wash laid over the world: amber at dawn, rose-gold at dusk, deep blue at night.
export function skyTint(t) {
  if (t >= DUSK - 0.04 && t < NIGHT) {
    const k = Math.min(1, (t - (DUSK - 0.04)) / 0.06);
    return `rgba(255, 112, 60, ${0.22 * k})`;
  }
  if (t >= DAWN && t < DAY + 0.03) return 'rgba(255, 190, 120, 0.14)';
  if (isNight(t)) return 'rgba(30, 40, 110, 0.18)';
  return null;
}

export function clockHours(t) {
  const mins = Math.floor(t * 24 * 60);
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
