// The valley the courier flies over: ground height, the runway, the river, the
// pine trees, the drifting clouds and the mission markers (rings and drop zones).
// Everything is derived from the seed, so the same seed always builds the same valley.

import { WORLD, LANDING, RINGS, DROPS } from './config.js';
import { createRandom, noise1, range } from './random.js';

export function buildValley(seed) {
  const random = createRandom(seed);

  // Ground height at world x: rolling hills from layered noise, flattened where
  // the runway sits so a landing is possible.
  function groundHeight(x) {
    const hills =
      noise1(x * 0.00045, seed) * 120 +
      noise1(x * 0.0016, seed + 7) * 55 +
      noise1(x * 0.006, seed + 13) * 18;
    let h = WORLD.seaLevel - 60 - hills;
    // The river cuts a low channel through the valley floor.
    const riverCentre = 8650;
    const rd = Math.abs(x - riverCentre) / 450;
    if (rd < 1.2) {
      const water = WORLD.seaLevel - 46;
      const blend = Math.max(0, 1 - (rd - 0.7) / 0.5);
      h = h * (1 - blend) + water * blend;
    }
    const runwayCentre = LANDING.runwayX + LANDING.runwayWidth / 2;
    const d = Math.abs(x - runwayCentre) / (LANDING.runwayWidth / 2);
    if (d < 1.4) {
      const flat = WORLD.seaLevel - 40;
      const blend = Math.max(0, 1 - (d - 1) / 0.4);
      h = h * (1 - blend) + flat * blend;
    }
    return h;
  }

  // The river cuts the valley about two thirds along: low, flat and wide.
  const river = { x0: 8200, x1: 9100 };

  const trees = [];
  for (let i = 0; i < 240; i++) {
    const x = range(random, 120, WORLD.length - 120);
    if (x > LANDING.runwayX - 80 && x < LANDING.runwayX + LANDING.runwayWidth + 80) continue;
    if (x > river.x0 - 60 && x < river.x1 + 60) continue;
    trees.push({ x, size: range(random, 14, 34), lean: range(random, -0.12, 0.12) });
  }
  trees.sort((a, b) => a.x - b.x);

  const clouds = [];
  for (let i = 0; i < 26; i++) {
    clouds.push({
      x: range(random, 0, WORLD.length),
      y: range(random, 40, 260),
      scale: range(random, 0.6, 1.9),
      speed: range(random, 4, 12),
    });
  }

  // Six rings arc over the valley for mission one, high enough to reward climbing.
  const rings = [];
  for (let i = 0; i < RINGS.count; i++) {
    const x = 1500 + i * 1700 + range(random, -120, 120);
    const y = groundHeight(x) - range(random, 190, 330);
    rings.push({ x, y, radius: RINGS.radius, passed: false });
  }

  // Three marked drop zones along the river road for mission two.
  const dropZones = [];
  for (let i = 0; i < DROPS.zones; i++) {
    const x = 3400 + i * 2600 + range(random, -150, 150);
    dropZones.push({ x, y: groundHeight(x), width: 130, hit: false });
  }

  return { groundHeight, river, trees, clouds, rings, dropZones, seed };
}

/** True when world x is over the river (water, not ground, below the plane). */
export function overRiver(valley, x) {
  return x > valley.river.x0 && x < valley.river.x1;
}

/** The runway strip, in world coordinates. */
export function runwayStrip() {
  return { x: LANDING.runwayX, width: LANDING.runwayWidth, y: WORLD.seaLevel - 40 };
}
