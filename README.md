# Kindlewild — keep the flame, outlast the Gloam

[![bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/aditisstillalive/mkfn-survival_game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/aditisstillalive/mkfn-survival_game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

An original top-down survival game for the make.fun bounty
[Make the best survival game](https://make.fun/bounty/best-survival-game-20261130-2200).
It runs from static files in a desktop browser with no network, played with keyboard and mouse.

![Dusk siege on day 6](screenshots/1-cover-dusk-siege.jpg)

## The game

You are the Lamplighter, stranded on **the Gloamreach**, a fog-bound island where the light dies every
night. By day you gather, craft and build; by night the **Gloam** rise out of the dark, shun your
firelight and gnaw at your walls. Keep a fire fed, survive ten nights and kindle the Beacon.

- **Vitals:** health, hunger, thirst, warmth (felt temperature from biome, hour, weather, fires and
  clothing) and stamina.
- **World:** a generated island of 10 biomes, from Ember Meadow and Needle Dark to Sallow Fen,
  Ashwaste and Frostpeak, with 12 kinds of gatherable node.
- **Crafting:** 30 recipes over 4 stations (by hand, Workbench, Furnace, Campfire), 47 items.
- **Building:** 18 structures — palisades, stone walls, spike fences, gates, torch posts, campfire,
  bonfire, ember ward, workbench, furnace, tent, chest, rain barrel, drying rack, farm plot, snare,
  watchtower and the Beacon.
- **Food:** foraging, hunting, fishing with a rod, farm plots, snares, cooking and curing.
- **Threats:** 12 creatures, from Dune Hares, Marsh Crows and Ember Crabs to Briar Wolf packs, Fen
  Lurkers, Ash Crawlers, Rime Stalkers, Mossback Bears, and the night-born Gloamlings and Gloam Brutes.
- **Day and night, weather:** a full day clock with dusk and dawn, rain, storms with lightning, fog
  and snow on the peaks; fires burn fuel faster in the rain. Every fourth night is a **Gloamtide**:
  twice the Gloam, and no sleeping through it.
- **Progress:** 14 milestones on the road to the Beacon, a bestiary and an atlas in the journal.

## Controls

| Key | Action |
| --- | --- |
| WASD / arrows | walk (Shift to sprint) |
| Mouse, left click | aim; swing, gather, eat what you hold |
| E | drink, pick plants, feed a fire, use the rain barrel, chest, drying rack, sleep in a tent |
| C / B / J | crafting tree / build menu / journal |
| 1–8, wheel | hotbar |
| R | eat your best food |
| M | mute |

## Run it

Serve `game/` with any static server (for example `node serve.ts`) and open it in Chrome.
The screenshots are real renders: `node tools/shoot.mjs` opens the game with `?shot=<scene>`, and
`tools/stage-shots.js` sets up each scene through the game's own API (`window.kindlewild.api`)
before the game's renderer draws it.

## Layout

- `game/src/core` — config, seeded noise, input, spatial index
- `game/src/data` — items, recipes, structures, creatures, biomes, nodes, objectives
- `game/src/world` — island terrain and resource scattering
- `game/src/systems` — player, survival vitals, day/night, weather, crafting, building, combat,
  creature AI, spawning, progression, effects, synthesized audio
- `game/src/render` — camera, terrain, sprites, lighting, weather effects, scene compositor
- `game/src/ui` — HUD, minimap, crafting panel, build menu, journal, title and end screens
- `main.ts` — hands the game and screenshots in and writes the dossier

MIT licensed.
