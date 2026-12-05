// Starlight Survey — the Kestrel Reach star system.
// Builds the whole map from one seed: the star, the six survey sites with
// their procedural surface marks, the drifting asteroid belt, and the
// background starfield and nebulae the camera flies through.

import { ASTEROIDS, SEED, SITES, STAR, WORLD_RADIUS } from './config.js';
import { mulberry32, range } from './random.js';

export function buildSystem(seed = SEED) {
  const rng = mulberry32(seed);

  const sites = SITES.map((s) => {
    const marks = [];
    const markCount = s.kind === 'ringed' ? 5 : s.kind === 'station' || s.kind === 'derelict' ? 0 : 9;
    for (let i = 0; i < markCount; i++) {
      marks.push({
        a: range(rng, 0, Math.PI * 2),
        d: range(rng, 0.15, 0.8),
        r: range(rng, 0.06, 0.18),
      });
    }
    return { ...s, surveyed: false, marks, ringTilt: range(rng, -0.35, 0.35) };
  });

  const asteroids = [];
  for (let i = 0; i < ASTEROIDS.count; i++) {
    const angle = range(rng, 0, Math.PI * 2);
    const dist = range(rng, ASTEROIDS.beltMin, ASTEROIDS.beltMax);
    const verts = [];
    const n = 7 + Math.floor(rng() * 4);
    for (let v = 0; v < n; v++) {
      verts.push({ a: (v / n) * Math.PI * 2, r: range(rng, 0.7, 1.15) });
    }
    asteroids.push({
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      r: range(rng, 11, 26),
      angle,
      dist,
      spin: range(rng, -0.4, 0.4),
      orbit: range(rng, 0.008, 0.02) * (rng() < 0.5 ? 1 : -1),
      rot: range(rng, 0, Math.PI * 2),
      verts,
    });
  }

  const stars = [];
  for (let i = 0; i < 260; i++) {
    stars.push({
      x: range(rng, -WORLD_RADIUS * 1.4, WORLD_RADIUS * 1.4),
      y: range(rng, -WORLD_RADIUS * 1.4, WORLD_RADIUS * 1.4),
      r: range(rng, 0.6, 2.1),
      tw: range(rng, 0.4, 1),
      depth: range(rng, 0.25, 0.8),
    });
  }

  const nebulae = [
    { x: -1400, y: -1100, r: 900, color: '58, 80, 180' },
    { x: 1500, y: -900, r: 800, color: '120, 50, 140' },
    { x: -300, y: 1500, r: 950, color: '30, 110, 110' },
    { x: 900, y: 1300, r: 700, color: '150, 70, 60' },
    { x: -1700, y: 600, r: 750, color: '60, 60, 160' },
  ];

  return { star: { ...STAR }, sites, asteroids, stars, nebulae };
}
