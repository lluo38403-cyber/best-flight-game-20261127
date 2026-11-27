// Sky Courier: Ring Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, hudHeight: 118 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The world strip the plane flies over, in world pixels. */
export const WORLD = { length: 13200, skyTop: 0, seaLevel: 660 };

export const PLANE = {
  width: 86,
  height: 26,
  /** Cruise throttle position (0..1) that holds level flight. */
  cruiseThrottle: 0.55,
  maxSpeed: 340,
  minSpeed: 62,
  /** Pitch authority, radians per second at full stick. */
  pitchRate: 1.15,
  /** Climb and sink from pitch, world px/s at full speed. */
  climbRate: 150,
  /** How fast the plane answers the throttle. */
  throttleResponse: 0.55,
  /** Fuel burn per second at full throttle; idle burns a tenth of this. */
  fuelBurn: 0.55,
  fuelCapacity: 100,
  /** Hitting terrain harder than this vertical speed (px/s) is a crash. */
  hardImpact: 170,
  /** A runway touchdown gentler than this (px/s) with gear down is a landing. */
  softTouchdown: 95,
};

export const RINGS = { radius: 46, points: 100, count: 6 };

export const DROPS = { zones: 3, points: 150, fallSpeed: 260 };

export const LANDING = { points: 500, runwayX: 380, runwayWidth: 620 };

export const PALETTE = {
  skyTop: '#1c2f5e',
  skyMid: '#4a6fa5',
  skyLow: '#e8935a',
  sun: '#ffd9a0',
  sunGlow: 'rgba(255, 190, 110, 0.45)',
  mountainFar: '#5d6f92',
  mountainNear: '#3e5238',
  hillFar: '#4c6b43',
  hillNear: '#33502e',
  ground: '#2c4a26',
  river: '#7fb3d5',
  runway: '#3a3f47',
  runwayLine: '#f5d76e',
  ring: '#ffd94d',
  ringGlow: 'rgba(255, 217, 77, 0.55)',
  planeBody: '#e8eef4',
  planeTrim: '#d84a35',
  planeGlass: '#9fd8ef',
  propBlur: 'rgba(220, 230, 240, 0.35)',
  panel: '#141a24',
  panelEdge: '#2c3648',
  gaugeFace: '#0d1420',
  gaugeLit: '#7dffb0',
  gaugeAmber: '#ffc857',
  gaugeRed: '#ff5d4d',
  text: '#eef1f5',
  muted: '#9aa7ba',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sky-courier.best';
