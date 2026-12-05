// Starlight Survey — game loop and state machine.
// Title → playing → complete / failed, with restart. The loop runs on
// requestAnimationFrame with a clamped delta; a ?shot= query freezes the
// clock on a preset scene instead, for screenshots.

import { SEED, VIEW_H, VIEW_W } from './config.js';
import { buildSystem } from './world.js';
import { makeShip, updateShip, collideAsteroids } from './ship.js';
import { makeSurvey, nearestUnsurveyed, startScan, updateScan, addLog } from './scan.js';
import { makeAudio, unlockAudio, playScan, playFound, playHit, playWarn, playClick } from './audio.js';
import { makeInput, bindInput, clearEdgeTriggers } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const system = buildSystem(SEED);
const home = system.sites[0];
const ship = makeShip(home.x - 60, home.y + 90);
const survey = makeSurvey();
const audio = makeAudio();
const input = makeInput();
bindInput(input, canvas);

const state = {
  system,
  ship,
  survey,
  time: 0,
  phase: 'title',
  cam: { x: ship.x, y: ship.y },
  nearest: null,
  warnedLowFuel: false,
};

function reset() {
  const fresh = buildSystem(SEED);
  state.system = fresh;
  const h = fresh.sites[0];
  ship.x = h.x - 60;
  ship.y = h.y + 90;
  ship.vx = 0;
  ship.vy = 0;
  ship.angle = -Math.PI / 2;
  ship.fuel = 100;
  ship.hull = 100;
  ship.thrusting = false;
  ship.invulnerableUntil = 0;
  ship.dead = false;
  survey.credits = 0;
  survey.surveyed = 0;
  survey.scan = null;
  survey.log = [];
  state.time = 0;
  state.phase = 'playing';
  state.warnedLowFuel = false;
}

function update(dt) {
  if (state.phase === 'playing') {
    state.time += dt;
    updateShip(ship, input, dt, state.time, state.system);
    for (const rock of state.system.asteroids) {
      rock.angle += rock.orbit * dt;
      rock.x = Math.cos(rock.angle) * rock.dist;
      rock.y = Math.sin(rock.angle) * rock.dist;
      rock.rot += rock.spin * dt;
    }
    state.nearest = nearestUnsurveyed(ship, state.system);

    if (input.scanPressed && !survey.scan && state.nearest) {
      if (startScan(survey, state.nearest, state.time)) playScan(audio);
    }
    if (input.clicked && !survey.scan && state.nearest) {
      if (startScan(survey, state.nearest, state.time)) playScan(audio);
    }
    updateScan(survey, state.time, (site) => {
      playFound(audio);
      if (survey.surveyed >= survey.total) state.phase = 'complete';
    });
    collideAsteroids(ship, state.system, state.time, () => {
      playHit(audio);
      addLog(survey, 'Hull hit in the belt — 12% gone. Steer clear of the rocks.');
    });

    if (ship.fuel < 25 && !state.warnedLowFuel) {
      state.warnedLowFuel = true;
      playWarn(audio);
      addLog(survey, 'Fuel low. Dock at Ember Station or scoop near the star.');
    }
    if (ship.fuel >= 30) state.warnedLowFuel = false;

    if (ship.dead) state.phase = 'failed';
  }

  if (input.mutePressed) {
    audio.muted = !audio.muted;
  }
  if (input.restartPressed && state.phase !== 'title') {
    playClick(audio);
    reset();
  }
  if (state.phase === 'title' && input.anyPressed) {
    unlockAudio(audio);
    playClick(audio);
    state.phase = 'playing';
  }

  // Camera eases after the ship and never leaves the charted map.
  const tx = Math.max(-700, Math.min(700, ship.x));
  const ty = Math.max(-500, Math.min(500, ship.y));
  state.cam.x += (tx - state.cam.x) * Math.min(1, dt * 4);
  state.cam.y += (ty - state.cam.y) * Math.min(1, dt * 4);

  clearEdgeTriggers(input);
}

function frame(now) {
  const dt = Math.min(0.033, (now - (frame.last ?? now)) / 1000);
  frame.last = now;
  update(dt);
  render(ctx, state);
  if (state.phase === 'title') {
    document.getElementById('status').textContent =
      'Starlight Survey. Six sites to survey. Press Enter to launch.';
  }
  requestAnimationFrame(frame);
}

if (shot) {
  // Screenshot mode: set the preset scene, draw one frame, stop the clock.
  state.phase = 'playing';
  applyShot(shot, state);
  state.cam.x = Math.max(-700, Math.min(700, ship.x));
  state.cam.y = Math.max(-500, Math.min(500, ship.y));
  state.nearest = nearestUnsurveyed(ship, state.system);
  render(ctx, state);
  window.__ready = true;
} else {
  window.__state = state;
  requestAnimationFrame(frame);
}
