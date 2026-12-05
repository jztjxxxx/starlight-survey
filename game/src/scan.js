// Starlight Survey — scanning, discoveries and the survey log.
// Fly inside a site's scan range, hold the scan, and the site gives up
// its resource and one line of fiction. Six sites, six finds, one mission.

import { SCAN, SITES } from './config.js';

export function makeSurvey() {
  return {
    credits: 0,
    surveyed: 0,
    // Ember Station is home base, not a find: five remote sites to survey.
    total: SITES.filter((s) => s.id !== 'ember').length,
    scan: null,
    log: [],
  };
}

export function nearestUnsurveyed(ship, system) {
  let best = null;
  let bestD = Infinity;
  for (const site of system.sites) {
    if (site.surveyed || site.id === 'ember') continue;
    const d = Math.hypot(ship.x - site.x, ship.y - site.y);
    if (d < SCAN.range + site.r && d < bestD) {
      best = site;
      bestD = d;
    }
  }
  return best;
}

export function startScan(survey, site, time) {
  if (survey.scan || !site) return false;
  survey.scan = { site, startedAt: time, progress: 0 };
  return true;
}

export function updateScan(survey, time, onFound) {
  const scan = survey.scan;
  if (!scan) return;
  scan.progress = Math.min(1, (time - scan.startedAt) / SCAN.duration);
  if (scan.progress >= 1) {
    const site = scan.site;
    site.surveyed = true;
    survey.surveyed += 1;
    survey.credits += site.value;
    survey.log.unshift({
      time,
      text: `${site.name} — ${site.resource} +${site.value} cr`,
      blurb: site.blurb,
    });
    survey.log = survey.log.slice(0, 6);
    survey.scan = null;
    onFound(site);
  }
}

export function addLog(survey, text) {
  survey.log.unshift({ time: 0, text, blurb: '' });
  survey.log = survey.log.slice(0, 6);
}
