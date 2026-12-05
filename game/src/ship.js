// Starlight Survey — the survey ship: thrust, drift, fuel and hull.
// The ship flies on inertia: thrust adds velocity, drag bleeds it slowly,
// the star tugs gently, and every burn costs fuel. Fuel comes back at
// Ember Station or by scooping close to the star.

import { SHIP, STATION, STAR } from './config.js';

export function makeShip(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.fuelMax,
    hull: SHIP.hullMax,
    thrusting: false,
    invulnerableUntil: 0,
    dead: false,
  };
}

export function updateShip(ship, input, dt, time, system) {
  if (ship.dead) return;

  let tx = 0;
  let ty = 0;
  if (input.left) tx -= 1;
  if (input.right) tx += 1;
  if (input.up) ty -= 1;
  if (input.down) ty += 1;

  ship.thrusting = (tx !== 0 || ty !== 0) && ship.fuel > 0;
  if (ship.thrusting) {
    const len = Math.hypot(tx, ty);
    ship.vx += (tx / len) * SHIP.thrust * dt;
    ship.vy += (ty / len) * SHIP.thrust * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurn * dt);
    ship.angle = Math.atan2(ty, tx);
  }

  // The star's pull: gentle, capped, and part of every route decision.
  const dx = system.star.x - ship.x;
  const dy = system.star.y - ship.y;
  const d = Math.hypot(dx, dy);
  if (d > system.star.radius + 10) {
    const pull = Math.min(STAR.maxPull, STAR.gravity / (d * d));
    ship.vx += (dx / d) * pull * dt;
    ship.vy += (dy / d) * pull * dt;
  }

  // Drift decays slowly, so thrust and drift are both visible.
  const drag = Math.pow(SHIP.drag, dt);
  ship.vx *= drag;
  ship.vy *= drag;

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // Soft edge of the charted map: the nav computer pushes back.
  const fromCentre = Math.hypot(ship.x, ship.y);
  const limit = 2050;
  if (fromCentre > limit) {
    const nx = ship.x / fromCentre;
    const ny = ship.y / fromCentre;
    ship.x = nx * limit;
    ship.y = ny * limit;
    ship.vx -= nx * 60 * dt * 10;
    ship.vy -= ny * 60 * dt * 10;
  }

  // Refuel at Ember Station, scoop near the star.
  const station = system.sites[0];
  const ds = Math.hypot(ship.x - station.x, ship.y - station.y);
  if (ds < STATION.refuelRange) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + STATION.refuelRate * dt);
  } else if (d < STAR.scoopRange) {
    ship.fuel = Math.min(SHIP.fuelMax, ship.fuel + STAR.scoopRate * dt);
  }

  if (ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4) {
    ship.dead = true;
  }
}

export function collideAsteroids(ship, system, time, onHit) {
  if (ship.dead || time < ship.invulnerableUntil) return;
  for (const rock of system.asteroids) {
    const dx = ship.x - rock.x;
    const dy = ship.y - rock.y;
    const d = Math.hypot(dx, dy);
    const min = rock.r + SHIP.radius;
    if (d < min && d > 0.01) {
      const nx = dx / d;
      const ny = dy / d;
      ship.x = rock.x + nx * min;
      ship.y = rock.y + ny * min;
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) {
        ship.vx -= 1.7 * dot * nx;
        ship.vy -= 1.7 * dot * ny;
      }
      ship.hull = Math.max(0, ship.hull - SHIP.asteroidDamage);
      ship.invulnerableUntil = time + 1;
      onHit(rock);
      if (ship.hull <= 0) ship.dead = true;
      return;
    }
  }
}
