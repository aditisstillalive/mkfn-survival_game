// Run stats, the Beacon objectives, the bestiary of creatures seen, and win or loss.

import { OBJECTIVES } from '../data/objectives.js';
import { floatText } from './effects.js';
import { play } from './audio.js';

export function createStats() {
  return {
    gathered: {}, crafted: {}, built: {}, slain: {}, seen: {},
    nightsSurvived: 0, craftCount: 0, nodesHarvested: 0, eaten: 0, fuelBurned: 0,
    done: {}, biomesVisited: {},
  };
}

export function nextObjective(G) {
  return OBJECTIVES.find((o) => !G.stats.done[o.id]) || null;
}

export function objectiveProgress(G) {
  return OBJECTIVES.filter((o) => G.stats.done[o.id]).length;
}

export function checkObjectives(G) {
  G.stats.nightsSurvived = G.clock.nightsSurvived;
  for (const o of OBJECTIVES) {
    if (G.stats.done[o.id] || !o.test(G.stats)) continue;
    G.stats.done[o.id] = true;
    G.log.push(`Milestone: ${o.text}`);
    G.ui.toast = { text: o.text, t: 3.5 };
    floatText(G.fx, G.player.x, G.player.y - 50, 'MILESTONE', '#ffd86a', true);
    play('bell');
  }
  if (G.stats.built.beacon > 0 && G.mode === 'play') {
    G.mode = 'won';
    G.log.push('The Beacon burns. The Gloam recedes.');
  }
}

export function checkDeath(G) {
  if (G.player.hp > 0 || G.mode !== 'play') return;
  G.mode = 'dead';
  G.player.hp = 0;
  G.log.push(`You fell on day ${G.clock.day}`);
  play('death');
}
