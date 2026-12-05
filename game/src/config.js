// Starlight Survey — tuning constants and the survey manifest.
// Every number the game balances on lives here so the rest of the code
// reads like the fiction: fuel, thrust, scan range, sites worth reaching.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_RADIUS = 2100;

export const SEED = 7;

export const STAR = {
  x: 0,
  y: 0,
  radius: 92,
  gravity: 9000,
  maxPull: 14,
  scoopRange: 340,
  scoopRate: 10,
};

export const SHIP = {
  radius: 14,
  thrust: 260,
  drag: 0.6,
  fuelMax: 100,
  fuelBurn: 6,
  hullMax: 100,
  asteroidDamage: 12,
};

export const SCAN = {
  range: 280,
  duration: 1.2,
};

export const STATION = {
  refuelRange: 170,
  refuelRate: 30,
};

export const ASTEROIDS = {
  count: 26,
  beltMin: 1450,
  beltMax: 1780,
};

// The six sites of the Kestrel Reach survey. Each is a place on the map
// with a resource worth hauling home and one line of fiction for the log.
export const SITES = [
  {
    id: 'ember',
    name: 'Ember Station',
    kind: 'station',
    x: 268,
    y: 128,
    r: 34,
    color: '#ffb454',
    resource: 'Home base',
    value: 0,
    blurb: 'Docked. Tanks refilled, hull patched, coffee terrible.',
  },
  {
    id: 'cinder',
    name: 'Cinder',
    kind: 'volcanic',
    x: -720,
    y: -430,
    r: 46,
    color: '#ff7a3c',
    resource: 'Basalt glass',
    value: 28,
    blurb: 'Lava flows still warm under a thin crust. Glass panes like black mirrors.',
  },
  {
    id: 'frostbite',
    name: 'Frostbite',
    kind: 'ice',
    x: 920,
    y: -660,
    r: 52,
    color: '#bfe9ff',
    resource: 'Glacier water ice',
    value: 34,
    blurb: 'Blue ice a kilometre deep. The drills will love it.',
  },
  {
    id: 'verdant',
    name: 'Verdant',
    kind: 'garden',
    x: -1080,
    y: 580,
    r: 58,
    color: '#7ddc8a',
    resource: 'Spore samples',
    value: 22,
    blurb: 'Something green is growing under the cloud deck. Samples sealed twice.',
  },
  {
    id: 'halcyon',
    name: 'Halcyon',
    kind: 'ringed',
    x: 1180,
    y: 720,
    r: 78,
    color: '#e8c268',
    resource: 'Helium-3',
    value: 41,
    blurb: 'The rings sing on the radio. Helium-3 scoops filled in one pass.',
  },
  {
    id: 'kestrel',
    name: 'Kestrel Derelict',
    kind: 'derelict',
    x: 150,
    y: 1100,
    r: 30,
    color: '#9aa7b8',
    resource: 'Old star charts',
    value: 19,
    blurb: 'A survey ship from the first wave, cold and quiet. Her charts still work.',
  },
];

export const MISSION_MINUTES = 9;
