# Kindlewild — design notes

An original top-down survival game set in **the Gloamreach**, a fog-bound island where the
light dies every night and the Gloam comes out of the dark. You are a lone Lamplighter who must
keep a hearth burning, gather, craft and build, and survive ten nights to kindle the Beacon.

## Judge checklist (ranked) and how each is won

1. **Complete survival game in the screenshots** — every shot shows the character on the world,
   the day/night clock, health + hunger (+ thirst, warmth, stamina) bars, the hotbar inventory with
   counts, a gathered pickup floater, built structures, and a threat on screen.
2. **Fun and depth** — gather (12 resource nodes, fishing, farm plots, snares) → craft (30 recipes,
   4 stations: hand, workbench, furnace, campfire) → build (18 structures) → answer dangers
   (12 creatures, night-only Gloam that fear light, a Gloamtide every fourth night). Fire burns
   wood as fuel: wood spent on walls is wood not spent on light (resource trade-offs everywhere:
   meat cooked vs eaten raw, torches vs fuel, water flasks vs time).
3. **Feel and polish** — hit flash, knockback, damage numbers, pickup floaters that fly to the
   hotbar, screen shake, look-ahead camera biased toward threats, edge arrows for off-screen danger.
4. **Look and originality** — weather (rain, storm with lightning, fog, snow), real light
   (darkness mask carved by fires/torches), 10 named biomes, a carved-wood HUD drawn with the same
   procedural sprite code as the world.
5. **Structure** — `game/src/` split into core/, data/, world/, systems/, render/, ui/ with one job
   per file.

## Cover-shot spec (screenshot 1, the large one)

Dusk on day 6, pinewood edge by a fen. Centre: the Lamplighter swinging an iron blade at a briar
wolf, damage numbers flying. Around: a walled camp (wood + stone walls, spike fence, workbench,
furnace, tent, rain barrel, torch posts), a roaring campfire carving warm light out of the blue
dusk. From the fog at the right edge, three Gloamlings and a Gloam Brute advance, eyes glowing,
edge arrow pointing at more. Light rain. HUD full: five vital bars, 8-slot hotbar with counts,
clock dial "DAY 6 · DUSK", temperature + weather readout, minimap with biomes, event log showing
"+3 Wood", objective tracker. No empty background anywhere.

## Pillar shots

2. **Crafting & inventory depth** — crafting tree panel open at the workbench: all recipes in
   tiers with icons, the 24-slot pack, headline counts (recipes / items / structures).
3. **Night & weather survival** — midnight thunderstorm, lightning flash, Gloam horde pressing a
   lit stone-walled camp, warmth bar falling, "NIGHT 8 · STORM · -4°C".
4. **Goal & progression** — the Lamplighter's journal: objectives toward the Beacon, bestiary of 9
   creatures, biome atlas map, days survived and stats.
