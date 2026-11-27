// The courier plane: throttle, pitch, lift, stall, fuel and damage. Arcade flight
// with real trade-offs — throttle holds speed, pitch trades speed for height, and
// flying slow or dirty costs you the sortie.

import { PLANE, WORLD } from './config.js';

export function createPlane() {
  return {
    x: 200,
    y: 300,
    speed: 150,
    pitch: 0,
    throttle: PLANE.cruiseThrottle,
    fuel: PLANE.fuelCapacity,
    damage: 0,
    gearDown: false,
    flaps: false,
    stalled: false,
    propAngle: 0,
    crashed: false,
    landed: false,
  };
}

/**
 * Advance the plane one fixed step. `stick` is -1..1 (pull up is negative pitch
 * input on screen, positive here means nose up), `throttleDelta` is -1..1 from
 * the throttle keys, `brake` cuts speed for the landing flare.
 */
export function updatePlane(plane, input, dt) {
  if (plane.crashed || plane.landed) return;

  plane.throttle = clamp(plane.throttle + input.throttleDelta * PLANE.throttleResponse * dt, 0, 1);
  plane.pitch = clamp(plane.pitch + input.stick * PLANE.pitchRate * dt, -0.6, 0.6);
  plane.pitch *= Math.pow(0.4, dt); // the stick recentres when released

  const targetSpeed = 40 + plane.throttle * (PLANE.maxSpeed - 40);
  const drag = plane.gearDown ? 46 : 22;
  plane.speed += (targetSpeed - plane.speed) * 0.5 * dt - drag * dt * (plane.speed / PLANE.maxSpeed);
  if (input.brake) plane.speed -= 90 * dt;
  plane.speed = Math.max(0, plane.speed);

  // Lift needs speed: below the stall the nose drops no matter what the stick says.
  plane.stalled = plane.speed < PLANE.minSpeed;
  const climb = plane.stalled
    ? -PLANE.climbRate * 0.9
    : Math.sin(plane.pitch) * PLANE.climbRate * (plane.speed / PLANE.maxSpeed);
  plane.y -= climb * dt;
  plane.x += plane.speed * dt;

  // Fuel: throttle burns it, idle sips it; empty tanks mean a glide, not a fall.
  const burn = PLANE.fuelBurn * (0.1 + plane.throttle * 0.9);
  plane.fuel = Math.max(0, plane.fuel - burn * dt);
  if (plane.fuel <= 0) plane.throttle = Math.max(0, plane.throttle - 0.4 * dt);

  plane.propAngle += (2 + plane.throttle * 26) * dt;

  // Ceiling and the far end of the valley.
  plane.y = Math.max(40, plane.y);
  if (plane.x > WORLD.length - 120) plane.x = WORLD.length - 120;
}

/** Vertical speed in px/s, for the variometer and the touchdown check. */
export function verticalSpeed(plane, previousY, dt) {
  return (previousY - plane.y) / dt;
}

export function headingDegrees(plane) {
  // The courier flies east along the valley; pitch bends the heading readout.
  return Math.round(90 + (plane.pitch * 180) / Math.PI);
}

export function airspeedKnots(plane) {
  return Math.round(plane.speed * 0.55);
}

export function altitudeFeet(plane) {
  return Math.max(0, Math.round((WORLD.seaLevel - plane.y) * 1.6));
}

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}
