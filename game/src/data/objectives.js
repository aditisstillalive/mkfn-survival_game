// The road to the Beacon: milestones tracked in the journal, each checked against the run's stats.

const walls = (b) => (b.wood_wall || 0) + (b.stone_wall || 0) + (b.spike_fence || 0);

export const OBJECTIVES = [
  ['gather', 'Gather 10 wood', (s) => s.gathered.wood >= 10],
  ['tools', 'Craft a stone axe and pick', (s) => s.crafted.stone_axe && s.crafted.stone_pick],
  ['fire', 'Light a campfire', (s) => s.built.campfire > 0],
  ['night1', 'Survive the first night', (s) => s.nightsSurvived >= 1],
  ['bench', 'Build a workbench', (s) => s.built.workbench > 0],
  ['walls', 'Raise 8 walls around camp', (s) => walls(s.built) >= 8],
  ['hunt', 'Slay a Briar Wolf', (s) => s.slain.briar_wolf > 0],
  ['fish', 'Land a Glassfin', (s) => s.gathered.raw_fish > 0],
  ['furnace', 'Fire a furnace and smelt iron', (s) => s.crafted.iron > 0],
  ['shards', 'Collect 8 Gloam Shards', (s) => s.gathered.gloam_shard >= 8],
  ['brute', 'Fell a Gloam Brute', (s) => s.slain.gloam_brute > 0],
  ['tide', 'Hold the camp through a Gloamtide', (s) => s.tidesSurvived > 0],
  ['nights', 'Survive 10 nights', (s) => s.nightsSurvived >= 10],
  ['beacon', 'Kindle the Beacon', (s) => s.built.beacon > 0],
].map(([id, text, test]) => ({ id, text, test }));
