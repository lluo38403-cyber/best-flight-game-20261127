// Keyboard and pointer input. Held keys steer and work the throttle; one-shot
// presses (drop, gear, start, restart, pause) are queued as bit flags and taken
// once by the loop, so a press between two frames is never lost or counted twice.

export const ACTION_DROP = 1;
export const ACTION_GEAR = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_FLAPS = 16;

const PITCH_UP = new Set(['ArrowUp', 'KeyW']);
const PITCH_DOWN = new Set(['ArrowDown', 'KeyS']);
const THROTTLE_UP = new Set(['ArrowRight', 'KeyD']);
const THROTTLE_DOWN = new Set(['ArrowLeft', 'KeyA']);
const DROP = new Set(['Space']);
const GEAR = new Set(['KeyG']);
const FLAPS = new Set(['KeyF']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);
const BRAKE = new Set(['KeyB']);

export function createInput(target) {
  const state = {
    stick: 0,
    throttleDelta: 0,
    brake: false,
    actions: 0,
    mouseX: 0,
    mouseY: 0,
    mouseActive: false,
  };

  let pitchUp = false;
  let pitchDown = false;
  let throttleUp = false;
  let throttleDown = false;
  let brake = false;

  function recompute() {
    state.stick = (pitchUp ? 1 : 0) - (pitchDown ? 1 : 0);
    state.throttleDelta = (throttleUp ? 1 : 0) - (throttleDown ? 1 : 0);
    state.brake = brake;
  }

  target.addEventListener('keydown', (event) => {
    if (PITCH_UP.has(event.code)) pitchUp = true;
    else if (PITCH_DOWN.has(event.code)) pitchDown = true;
    else if (THROTTLE_UP.has(event.code)) throttleUp = true;
    else if (THROTTLE_DOWN.has(event.code)) throttleDown = true;
    else if (DROP.has(event.code)) state.actions |= ACTION_DROP;
    else if (GEAR.has(event.code)) state.actions |= ACTION_GEAR;
    else if (FLAPS.has(event.code)) state.actions |= ACTION_FLAPS;
    else if (CONFIRM.has(event.code)) state.actions |= ACTION_CONFIRM;
    else if (PAUSE.has(event.code)) state.actions |= ACTION_PAUSE;
    else if (BRAKE.has(event.code)) brake = true;
    else return;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    recompute();
  });

  target.addEventListener('keyup', (event) => {
    if (PITCH_UP.has(event.code)) pitchUp = false;
    else if (PITCH_DOWN.has(event.code)) pitchDown = false;
    else if (THROTTLE_UP.has(event.code)) throttleUp = false;
    else if (THROTTLE_DOWN.has(event.code)) throttleDown = false;
    else if (BRAKE.has(event.code)) brake = false;
    else return;
    recompute();
  });

  // The mouse steers too: hold the button and the plane chases the pointer's height.
  target.addEventListener('pointermove', (event) => {
    const rect = event.target.getBoundingClientRect();
    state.mouseX = event.clientX - rect.left;
    state.mouseY = event.clientY - rect.top;
    state.mouseActive = true;
  });
  target.addEventListener('pointerdown', (event) => {
    if (event.button === 0) state.actions |= ACTION_CONFIRM;
  });

  state.takeActions = function takeActions() {
    const taken = state.actions;
    state.actions = 0;
    return taken;
  };

  return state;
}
