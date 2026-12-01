// The Gloamtide: every fourth night runs violet, twice the Gloam rise, and the camp must hold.

import { play } from './audio.js';

export const TIDE_EVERY = 4;

export const isTideNight = (day) => day % TIDE_EVERY === 0;

export function onClockEvent(G, ev) {
  if (ev === 'nightfall' && isTideNight(G.clock.day)) {
    G.gloamtide = true;
    G.log.push('GLOAMTIDE. The dark runs deep tonight.');
    G.ui.toast = { text: 'The Gloamtide rises', t: 4, warn: true };
    play('gloam');
  }
  if (ev === 'dawn' && G.gloamtide) {
    G.gloamtide = false;
    G.stats.tidesSurvived = (G.stats.tidesSurvived || 0) + 1;
    G.log.push('The Gloamtide ebbs.');
  }
}

export const tidePressure = (G) => (G.gloamtide ? 1.9 : 1);
