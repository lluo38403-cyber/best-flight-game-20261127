// Sky Courier: Ring Run — the game loop and the screen state machine.
// Title, flying, paused, crashed and complete; the fixed-step simulation runs
// underneath so the flight feels the same on any display.

import { FIELD, STEP, BEST_KEY } from './config.js';
import { buildValley } from './terrain.js';
import { createPlane, updatePlane, verticalSpeed } from './plane.js';
import { createMissionState, updateMissions, currentMission, dropCrate } from './missions.js';
import { createInput, ACTION_DROP, ACTION_GEAR, ACTION_CONFIRM, ACTION_PAUSE, ACTION_FLAPS } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const SEED = 20261127;

export function createState(canvas) {
  const valley = buildValley(SEED);
  const state = {
    canvas,
    valley,
    plane: createPlane(),
    missions: createMissionState(),
    input: createInput(canvas),
    renderer: createRenderer(canvas),
    audio: createAudio(),
    screen: 'title',
    time: 0,
    sinkRate: 0,
    best: 0,
    accumulator: 0,
    lastTime: 0,
  };
  state.mission = currentMission(state.missions);
  try {
    state.best = Number(localStorage.getItem(BEST_KEY) || 0);
  } catch (error) {
    state.best = 0;
  }
  return state;
}

function resetFlight(state) {
  state.valley = buildValley(SEED);
  state.plane = createPlane();
  state.missions = createMissionState();
  state.mission = currentMission(state.missions);
  state.screen = 'flying';
  state.time = 0;
  state.sinkRate = 0;
}

function saveBest(state) {
  if (state.missions.score > state.best) {
    state.best = state.missions.score;
    try {
      localStorage.setItem(BEST_KEY, String(state.best));
    } catch (error) {
      // Best score is a nicety; a browser without storage still plays.
    }
  }
}

function step(state, dt) {
  const plane = state.plane;
  const previousY = plane.y;
  const input = state.input;

  // The mouse steers by height when it has moved recently and no keys are held.
  let stick = input.stick;
  if (stick === 0 && input.mouseActive) {
    const rect = state.canvas.getBoundingClientRect();
    const scale = FIELD.height / rect.height;
    const mouseY = input.mouseY * scale;
    const planeScreenY = plane.y - 70;
    if (Math.abs(mouseY - planeScreenY) > 24) {
      stick = mouseY < planeScreenY ? 1 : -1;
    }
  }

  updatePlane(plane, { stick, throttleDelta: input.throttleDelta, brake: input.brake }, dt);
  state.sinkRate = verticalSpeed(plane, previousY, dt);
  const event = updateMissions(state.missions, plane, state.valley, state.valley.groundHeight(plane.x), state.sinkRate, dt);
  state.mission = currentMission(state.missions);

  if (event === 'ring') state.audio.ring();
  if (event === 'drop') state.audio.drop();
  if (event === 'crashed') {
    state.audio.crash();
    state.screen = 'crashed';
    saveBest(state);
  }
  if (event === 'landed' && state.missions.complete) {
    state.audio.land();
    state.screen = 'complete';
    saveBest(state);
  }
  if (event === 'landed' && !state.missions.complete && state.missions.index > 0) {
    state.audio.land();
  }
  state.audio.setThrottle(plane.throttle, plane.speed);
}

function handleActions(state) {
  const actions = state.input.takeActions();
  if (actions & ACTION_PAUSE) {
    if (state.screen === 'flying') state.screen = 'paused';
    else if (state.screen === 'paused') state.screen = 'flying';
  }
  if (actions & ACTION_CONFIRM) {
    if (state.screen === 'title' || state.screen === 'crashed' || state.screen === 'complete') {
      state.audio.start();
      resetFlight(state);
    }
  }
  if (state.screen !== 'flying') return;
  if (actions & ACTION_DROP) {
    if (dropCrate(state.missions, state.plane)) state.audio.drop();
  }
  if (actions & ACTION_GEAR) {
    state.plane.gearDown = !state.plane.gearDown;
  }
  if (actions & ACTION_FLAPS) {
    state.plane.flaps = !state.plane.flaps;
  }
}

export function startGame(canvas) {
  const state = createState(canvas);

  // A ?shot= pose renders one frozen frame for screenshots, no loop needed.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(state, shot);
    state.renderer.render(state, state.time);
    return state;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.1, (now - state.lastTime) / 1000 || 0);
    state.lastTime = now;
    state.time += elapsed;
    handleActions(state);
    if (state.screen === 'flying') {
      state.accumulator += elapsed;
      while (state.accumulator >= STEP) {
        step(state, STEP);
        state.accumulator -= STEP;
      }
    }
    state.renderer.render(state, state.time);
  }

  requestAnimationFrame(frame);
  return state;
}
