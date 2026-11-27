// Deterministic screenshot poses: the same ?shot= URL always renders the same
// frame, so the cover and the other screenshots are repeatable renders of the
// game's own code. Shots are named in shots.json; the first by name is the cover.

import { createPlane } from './plane.js';
import { createMissionState, currentMission } from './missions.js';

export const SHOT_POSES = {
  // Cover: mid ring-run, plane banking through a ring over the river valley.
  start: { mission: 0, ringsPassed: 2, plane: { x: 4900, y: 320, speed: 240, pitch: -0.12, throttle: 0.7, fuel: 78 } },
  // Second: low over the river road, a crate falling toward a drop zone.
  play: { mission: 1, dropsDone: 1, plane: { x: 6100, y: 420, speed: 190, pitch: 0.08, throttle: 0.5, fuel: 55 }, crates: [{ x: 6140, y: 470, landed: false }] },
  // Third: final approach, gear down, runway lights ahead.
  end: { mission: 2, plane: { x: 500, y: 520, speed: 130, pitch: -0.05, throttle: 0.3, fuel: 22, gearDown: true } },
};

/** Apply a pose to a fresh state object; returns the state ready to render. */
export function applyShot(state, name) {
  const pose = SHOT_POSES[name];
  if (!pose) return state;
  const plane = createPlane();
  Object.assign(plane, pose.plane);
  state.plane = plane;
  state.missions = createMissionState();
  state.missions.index = pose.mission;
  state.mission = currentMission(state.missions);
  state.missions.ringsPassed = pose.ringsPassed || 0;
  state.missions.dropsDone = pose.dropsDone || 0;
  state.missions.score = (pose.ringsPassed || 0) * 100 + (pose.dropsDone || 0) * 150;
  state.missions.message = pose.mission === 0 ? 'Ring 2 of 6 — threading the valley' : pose.mission === 1 ? 'Supplies delivered 1 of 3' : 'Final approach — gear down, flare gentle';
  state.missions.messageTime = 0;
  if (pose.crates) state.missions.crates = pose.crates;
  if (pose.mission === 0) {
    state.valley.rings.forEach((ring, i) => {
      ring.passed = i < (pose.ringsPassed || 0);
    });
  }
  if (pose.mission === 1) {
    state.valley.dropZones.forEach((zone, i) => {
      zone.hit = i < (pose.dropsDone || 0);
    });
  }
  state.screen = 'flying';
  state.time = 12.5;
  state.sinkRate = pose.mission === 2 ? 60 : -20;
  return state;
}
