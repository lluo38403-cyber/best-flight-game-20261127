// Three sorties, flown in order. Each one has its own goal, its own markers on
// the valley, and its own way to earn — or lose — the flight.

import { RINGS, DROPS, LANDING, PLANE, WORLD } from './config.js';
import { overRiver, runwayStrip } from './terrain.js';

export const MISSION_LIST = [
  {
    id: 'rings',
    name: 'Sortie 1 — Ring Run',
    brief: 'Thread all six rings over the valley. Mind your throttle: too fast and you overshoot, too slow and you stall.',
  },
  {
    id: 'drops',
    name: 'Sortie 2 — River Drop',
    brief: 'Three villages wait along the river road. Press SPACE over a marked zone to drop a supply crate.',
  },
  {
    id: 'landing',
    name: 'Sortie 3 — Dusk Landing',
    brief: 'Bring her home. Gear down with G, flare gentle, and touch the runway slower than 95 ft/s of sink.',
  },
];

export function createMissionState() {
  return {
    index: 0,
    score: 0,
    ringsPassed: 0,
    dropsDone: 0,
    crates: [],
    message: MISSION_LIST[0].brief,
    messageTime: 0,
    complete: false,
  };
}

export function currentMission(state) {
  return MISSION_LIST[state.index];
}

/** Advance mission logic one step; returns 'ring' | 'drop' | 'landed' | 'crashed' | null. */
export function updateMissions(state, plane, valley, groundY, sinkRate, dt) {
  state.messageTime += dt;
  const mission = MISSION_LIST[state.index];

  if (mission.id === 'rings') {
    for (const ring of valley.rings) {
      if (ring.passed) continue;
      const dx = plane.x - ring.x;
      const dy = plane.y - ring.y;
      if (Math.abs(dx) < 34 && Math.abs(dy) < ring.radius) {
        ring.passed = true;
        state.ringsPassed += 1;
        state.score += RINGS.points;
        state.message = `Ring ${state.ringsPassed} of ${RINGS.count} — +${RINGS.points}`;
        state.messageTime = 0;
        if (state.ringsPassed >= RINGS.count) return finishMission(state, 'Ring run complete!');
        return 'ring';
      }
    }
  }

  if (mission.id === 'drops') {
    for (const crate of state.crates) {
      crate.y += DROPS.fallSpeed * dt;
      crate.x += 30 * dt;
      const ground = valley.groundHeight(crate.x);
      if (crate.y >= ground - 6) {
        crate.landed = true;
        const zone = valley.dropZones.find(
          (z) => Math.abs(crate.x - z.x) < z.width / 2 && !z.hit,
        );
        if (zone) {
          zone.hit = true;
          state.dropsDone += 1;
          state.score += DROPS.points;
          state.message = `Supplies delivered ${state.dropsDone} of ${DROPS.zones} — +${DROPS.points}`;
          state.messageTime = 0;
          if (state.dropsDone >= DROPS.zones) return finishMission(state, 'All villages supplied!');
          return 'drop';
        }
      }
    }
    state.crates = state.crates.filter((c) => !c.landed);
  }

  // Terrain contact, in every mission: a gentle runway touchdown lands, anything
  // else at speed is a crash, and ditching in the river costs the airframe.
  const onGround = plane.y + 14 >= groundY;
  if (onGround) {
    const strip = runwayStrip();
    const onRunway = plane.x > strip.x && plane.x < strip.x + strip.width;
    if (mission.id === 'landing' && onRunway && plane.gearDown && sinkRate < PLANE.softTouchdown && plane.speed < 190) {
      plane.landed = true;
      state.score += LANDING.points;
      state.message = `Touchdown! +${LANDING.points}`;
      state.messageTime = 0;
      return finishMission(state, 'Welcome home, courier.');
    }
    if (overRiver(valley, plane.x)) {
      plane.crashed = true;
      plane.damage = 100;
      state.message = 'Ditched in the river — the airframe is lost.';
      return 'crashed';
    }
    if (sinkRate > PLANE.hardImpact || plane.speed > 200) {
      plane.crashed = true;
      plane.damage = 100;
      state.message = 'Terrain strike — the courier is down.';
      return 'crashed';
    }
    // A soft brush with the ground at low speed: bounce off with damage.
    plane.y = groundY - 14;
    plane.damage = Math.min(100, plane.damage + 25);
    plane.speed *= 0.6;
    state.message = 'Ground brush — airframe damaged!';
    state.messageTime = 0;
  }

  if (plane.damage >= 100) {
    plane.crashed = true;
    return 'crashed';
  }
  if (plane.x >= WORLD.length - 140 && mission.id !== 'landing') {
    state.message = 'End of the valley — turn back is not an option here. Fly on!';
    state.messageTime = 0;
  }
  return null;
}

function finishMission(state, line) {
  state.message = line;
  state.messageTime = 0;
  if (state.index >= MISSION_LIST.length - 1) {
    state.complete = true;
    return 'landed';
  }
  state.index += 1;
  state.message = `${line} ${MISSION_LIST[state.index].name}`;
  return 'landed';
}

/** Drop a supply crate from the plane (mission two, SPACE). */
export function dropCrate(state, plane) {
  if (currentMission(state).id !== 'drops') return false;
  if (state.crates.length >= 3) return false;
  state.crates.push({ x: plane.x + 20, y: plane.y + 10, landed: false });
  return true;
}
