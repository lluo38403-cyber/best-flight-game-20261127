# Sky Courier: Ring Run

[![make.fun · best-flight-game-20261126-0057](https://make.fun/badge/best-flight-game-20261126-0057.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![rank](https://make.fun/badge/best-flight-game-20261126-0057/lluo38403-cyber/best-flight-game-20261127/rank.svg)](https://make.fun/bounty/best-flight-game-20261126-0057/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)
[![reward](https://make.fun/badge/best-flight-game-20261126-0057/lluo38403-cyber/best-flight-game-20261127/reward.svg)](https://make.fun/bounty/best-flight-game-20261126-0057?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261126-0057)

A complete, original flight game for the make.fun best flight game bounty. See the bounty at https://make.fun/bounty/best-flight-game-20261126-0057.
Fly the courier plane through three sorties over a dawn valley: thread six
gold rings, drop supplies to three villages along the river road, and bring
her home onto runway 09.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit
http://localhost:8080). No network, no build step — every file the game loads
lives under `game/`.

- **↑ / ↓ (W / S)** — pitch up / down
- **→ / ← (D / A)** — throttle up / down
- **Mouse** — hold and move to steer by height
- **SPACE** — drop a supply crate (sortie 2)
- **G** — landing gear down / up
- **B** — brake for the landing flare
- **P** — pause, **ENTER** — start / fly again

## The flight model

Throttle holds speed, pitch trades speed for height, and flying below stall
speed drops the nose. Fuel burns with the throttle; empty tanks mean a glide.
A hard terrain strike or a river ditching ends the sortie; a gentle touchdown
on the runway with the gear down completes it.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop and screens
- `game/src/config.js` — tuning and palette; `game/src/random.js` — seeded RNG
- `game/src/terrain.js` — the valley, runway, river, trees, rings, drop zones
- `game/src/plane.js` — flight physics; `game/src/missions.js` — the sorties
- `game/src/input.js` — keyboard and mouse; `game/src/audio.js` — synth sound
- `game/src/render.js` — sky, terrain, plane and the lit instrument panel
- `game/src/shots.js` — deterministic screenshot poses (`?shot=start|play|end`)
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes the dossier)
- `screenshots/` — three renders of the game's own code in a browser

## License

MIT — see LICENSE.
