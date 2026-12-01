// The day-night clock: time of day, phase names, how dark the world is and the sky's colour cast.

import { DAY_SECONDS, DAWN, DAY, DUSK, NIGHT } from '../core/config.js';

export const createClock = (t = 0.32, day = 1) => ({ t, day, nightsSurvived: day - 1 });

export function advanceClock(clock, dt) {
  const before = clock.t, events = [];
  clock.t += dt / DAY_SECONDS;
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

export const isNight = (t) => t >= NIGHT || t < DAWN;
export const phaseOf = (t) => (t >= DAY && t < DUSK ? 'Day' : t >= DUSK && t < NIGHT ? 'Dusk' : t >= DAWN && t < DAY ? 'Dawn' : 'Night');

export function darknessAt(t) {
  if (t >= DAY && t < DUSK) return 0;
  if (t >= DUSK && t < NIGHT) return ((t - DUSK) / (NIGHT - DUSK)) * 0.72;
  if (t >= NIGHT) return 0.72 + Math.min(1, (t - NIGHT) / 0.05) * 0.18;
  return t < DAWN ? 0.9 : 0.9 * (1 - (t - DAWN) / (DAY - DAWN));
}

export function skyTint(t) {
  if (t >= DUSK - 0.04 && t < NIGHT) return `rgba(220,110,120,${0.14 * Math.min(1, (t - DUSK + 0.04) / 0.06)})`;
  if (t >= DAWN && t < DAY + 0.03) return 'rgba(255,190,120,0.14)';
  return isNight(t) ? 'rgba(30,40,110,0.18)' : null;
}

export function clockHours(t) {
  const mins = Math.floor(t * 1440);
  return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
}
