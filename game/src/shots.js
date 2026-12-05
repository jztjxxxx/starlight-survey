// Starlight Survey — deterministic screenshot scenes.
// ?shot=start  title screen over the home station
// ?shot=play   mid-flight near Halcyon, two sites already surveyed
// ?shot=scan   mid-scan at Frostbite, progress ring half drawn
// ?shot=end    mission complete, all five sites surveyed
// Shots freeze the clock: the frame the browser captures is the frame set
// here, so every screenshot is a real render of the game's own code.

import { SCAN } from './config.js';

function surveySite(survey, site, time) {
  site.surveyed = true;
  survey.surveyed += 1;
  survey.credits += site.value;
  survey.log.unshift({ time, text: `${site.name} — ${site.resource} +${site.value} cr`, blurb: site.blurb });
  survey.log = survey.log.slice(0, 6);
}

export function applyShot(shot, state) {
  const { system, ship, survey } = state;
  const byId = (id) => system.sites.find((s) => s.id === id);

  if (shot === 'start') {
    state.phase = 'title';
    ship.x = byId('ember').x - 60;
    ship.y = byId('ember').y + 90;
    ship.angle = -Math.PI / 4;
    state.time = 4;
    return true;
  }

  if (shot === 'play') {
    state.phase = 'playing';
    surveySite(survey, byId('cinder'), 120);
    surveySite(survey, byId('verdant'), 240);
    const halcyon = byId('halcyon');
    ship.x = halcyon.x - 260;
    ship.y = halcyon.y - 190;
    ship.vx = 60;
    ship.vy = 42;
    ship.angle = Math.atan2(42, 60);
    ship.fuel = 62;
    ship.thrusting = true;
    state.time = 312;
    return true;
  }

  if (shot === 'scan') {
    state.phase = 'playing';
    surveySite(survey, byId('cinder'), 120);
    const frost = byId('frostbite');
    ship.x = frost.x - 190;
    ship.y = frost.y + 120;
    ship.vx = 8;
    ship.vy = -6;
    ship.angle = Math.atan2(-6, 8);
    ship.fuel = 74;
    survey.scan = { site: frost, startedAt: state.time, progress: 0.62 };
    state.time = 208;
    return true;
  }

  if (shot === 'end') {
    state.phase = 'complete';
    for (const site of system.sites) {
      if (site.id !== 'ember') surveySite(survey, site, 60 + survey.surveyed * 70);
    }
    const ember = byId('ember');
    ship.x = ember.x - 70;
    ship.y = ember.y + 110;
    ship.angle = -Math.PI / 3;
    ship.fuel = 18;
    state.time = 286;
    return true;
  }

  return false;
}

export function scanRange() {
  return SCAN.range;
}
