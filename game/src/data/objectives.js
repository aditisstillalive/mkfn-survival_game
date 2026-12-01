// The road to the Beacon: milestones tracked in the journal, each checked against the run's stats.

export const OBJECTIVES = [
  { id: 'gather',   text: 'Gather 10 wood',               test: (s) => s.gathered.wood >= 10 },
  { id: 'tools',    text: 'Craft a stone axe and pick',   test: (s) => s.crafted.stone_axe && s.crafted.stone_pick },
  { id: 'fire',     text: 'Light a campfire',             test: (s) => s.built.campfire > 0 },
  { id: 'night1',   text: 'Survive the first night',      test: (s) => s.nightsSurvived >= 1 },
  { id: 'bench',    text: 'Build a workbench',            test: (s) => s.built.workbench > 0 },
  { id: 'walls',    text: 'Raise 8 walls around camp',    test: (s) => (s.built.wood_wall || 0) + (s.built.stone_wall || 0) + (s.built.spike_fence || 0) >= 8 },
  { id: 'hunt',     text: 'Slay a Briar Wolf',            test: (s) => s.slain.briar_wolf > 0 },
  { id: 'fish',     text: 'Land a Glassfin',              test: (s) => s.gathered.raw_fish > 0 },
  { id: 'furnace',  text: 'Fire a furnace and smelt iron', test: (s) => s.crafted.iron > 0 },
  { id: 'shards',   text: 'Collect 8 Gloam Shards',       test: (s) => s.gathered.gloam_shard >= 8 },
  { id: 'brute',    text: 'Fell a Gloam Brute',           test: (s) => s.slain.gloam_brute > 0 },
  { id: 'tide',     text: 'Hold the camp through a Gloamtide', test: (s) => s.tidesSurvived > 0 },
  { id: 'nights',   text: 'Survive 10 nights',            test: (s) => s.nightsSurvived >= 10 },
  { id: 'beacon',   text: 'Kindle the Beacon',            test: (s) => s.built.beacon > 0 },
];
