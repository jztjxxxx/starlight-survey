// Starlight Survey — everything the player sees, drawn on one canvas.
// Space, planets, the ship, the scan, the HUD, the log, the minimap and
// the title / complete / failed screens. Nothing here loads a file.

import { SCAN, VIEW_H, VIEW_W } from './config.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(6, 16, 34, 0.72)';
  ctx.strokeStyle = 'rgba(53, 208, 255, 0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 6);
  ctx.fill();
  ctx.stroke();
}

function bar(ctx, x, y, w, h, frac, color, label) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 3);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, Math.max(4, w * Math.max(0, Math.min(1, frac))), h, 3);
  ctx.fill();
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 6, y + h / 2 + 0.5);
}

function drawBackground(ctx, cam, system, time) {
  ctx.fillStyle = '#04081a';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (const neb of system.nebulae) {
    const sx = neb.x * 0.2 - cam.x * 0.2 + VIEW_W / 2;
    const sy = neb.y * 0.2 - cam.y * 0.2 + VIEW_H / 2;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, neb.r * 0.5);
    g.addColorStop(0, `rgba(${neb.color}, 0.20)`);
    g.addColorStop(1, `rgba(${neb.color}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(sx - neb.r * 0.5, sy - neb.r * 0.5, neb.r, neb.r);
  }
  for (const s of system.stars) {
    const sx = s.x - cam.x * s.depth + VIEW_W / 2;
    const sy = s.y - cam.y * s.depth + VIEW_H / 2;
    if (sx < -4 || sx > VIEW_W + 4 || sy < -4 || sy > VIEW_H + 4) continue;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(time * s.tw + s.x));
    ctx.fillStyle = `rgba(220, 235, 255, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStar(ctx, cam, star, time) {
  const sx = star.x - cam.x + VIEW_W / 2;
  const sy = star.y - cam.y + VIEW_H / 2;
  const pulse = 1 + 0.02 * Math.sin(time * 2);
  const glow = ctx.createRadialGradient(sx, sy, star.radius * 0.4, sx, sy, star.radius * 3.2);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
  glow.addColorStop(0.4, 'rgba(255, 160, 60, 0.18)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, star.radius * 3.2, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(sx - 18, sy - 18, 6, sx, sy, star.radius * pulse);
  core.addColorStop(0, '#fff7d6');
  core.addColorStop(0.6, '#ffd76e');
  core.addColorStop(1, '#ff9a3c');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(sx, sy, star.radius * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL PRIME', sx, sy + star.radius + 18);
}

function drawSite(ctx, cam, site) {
  const sx = site.x - cam.x + VIEW_W / 2;
  const sy = site.y - cam.y + VIEW_H / 2;
  if (sx < -200 || sx > VIEW_W + 200 || sy < -200 || sy > VIEW_H + 200) return;

  if (site.kind === 'station' || site.kind === 'derelict') {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.fillStyle = site.kind === 'station' ? '#c8d4e2' : '#7d8896';
    ctx.fillRect(-26, -8, 52, 16);
    ctx.fillRect(-8, -22, 16, 44);
    ctx.fillStyle = site.color;
    ctx.beginPath();
    ctx.arc(18, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200, 212, 226, 0.8)';
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    const g = ctx.createRadialGradient(sx - site.r * 0.4, sy - site.r * 0.4, site.r * 0.1, sx, sy, site.r);
    g.addColorStop(0, lighten(site.color));
    g.addColorStop(1, site.color);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, site.r, 0, Math.PI * 2);
    ctx.fill();
    if (site.kind === 'ringed') {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(site.ringTilt);
      ctx.strokeStyle = 'rgba(232, 194, 104, 0.75)';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, site.r * 1.7, site.r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.5)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, site.r * 1.95, site.r * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (const m of site.marks) {
      const mx = sx + Math.cos(m.a) * m.d * site.r;
      const my = sy + Math.sin(m.a) * m.d * site.r;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * site.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (site.kind === 'ice') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(sx, sy - site.r * 0.82, site.r * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#eaf6ff';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(site.name.toUpperCase(), sx, sy + site.r + 20);
  if (site.surveyed) {
    ctx.fillStyle = '#7ddc8a';
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText('✓ SURVEYED', sx, sy + site.r + 37);
  } else if (site.id !== 'ember') {
    ctx.fillStyle = '#ffb454';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`${site.resource} · ${site.value} cr`, sx, sy + site.r + 37);
  }
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 70);
  const g = Math.min(255, ((n >> 8) & 255) + 70);
  const b = Math.min(255, (n & 255) + 70);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawAsteroids(ctx, cam, system) {
  ctx.fillStyle = '#8b94a3';
  ctx.strokeStyle = 'rgba(160, 170, 185, 0.6)';
  for (const rock of system.asteroids) {
    const sx = rock.x - cam.x + VIEW_W / 2;
    const sy = rock.y - cam.y + VIEW_H / 2;
    if (sx < -40 || sx > VIEW_W + 40 || sy < -40 || sy > VIEW_H + 40) continue;
    ctx.beginPath();
    rock.verts.forEach((v, i) => {
      const px = sx + Math.cos(v.a + rock.rot) * v.r * rock.r;
      const py = sy + Math.sin(v.a + rock.rot) * v.r * rock.r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawShip(ctx, cam, ship, time) {
  const sx = ship.x - cam.x + VIEW_W / 2;
  const sy = ship.y - cam.y + VIEW_H / 2;
  ctx.save();
  ctx.translate(sx, sy);
  if (time < ship.invulnerableUntil && Math.floor(time * 10) % 2 === 0) {
    ctx.globalAlpha = 0.35;
  }
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 14 + Math.random() * 10;
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(-14, 7);
    ctx.lineTo(-14 - flick, 0);
    ctx.lineTo(-14, -7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.moveTo(-14, 4);
    ctx.lineTo(-14 - flick * 0.55, 0);
    ctx.lineTo(-14, -4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#eaf6ff';
  ctx.strokeStyle = '#35d0ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, 11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#35d0ff';
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScan(ctx, cam, ship, survey, system, time) {
  const sx = ship.x - cam.x + VIEW_W / 2;
  const sy = ship.y - cam.y + VIEW_H / 2;
  ctx.save();
  ctx.strokeStyle = 'rgba(53, 208, 255, 0.28)';
  ctx.setLineDash([6, 8]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(sx, sy, SCAN.range, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  if (survey.scan) {
    const site = survey.scan.site;
    const tx = site.x - cam.x + VIEW_W / 2;
    const ty = site.y - cam.y + VIEW_H / 2;
    ctx.strokeStyle = '#35d0ff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(tx, ty, site.r + 14, -Math.PI / 2, -Math.PI / 2 + survey.scan.progress * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#35d0ff';
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`SCANNING ${site.name.toUpperCase()}… ${Math.round(survey.scan.progress * 100)}%`, tx, ty - site.r - 24);
  }
}

function drawHud(ctx, ship, survey, time) {
  panel(ctx, 12, 12, 250, 64);
  bar(ctx, 22, 22, 230, 16, ship.fuel / 100, ship.fuel < 25 ? '#ff6b5e' : '#ffb454', `FUEL ${Math.round(ship.fuel)}`);
  bar(ctx, 22, 46, 230, 16, ship.hull / 100, '#7ddc8a', `HULL ${Math.round(ship.hull)}`);

  panel(ctx, VIEW_W / 2 - 190, 12, 380, 64);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`SITES SURVEYED  ${survey.surveyed} / ${survey.total}`, VIEW_W / 2, 34);
  ctx.fillStyle = '#ffb454';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`${survey.credits} CREDITS`, VIEW_W / 2, 58);

  panel(ctx, VIEW_W - 162, 12, 150, 64);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const m = Math.floor(time / 60);
  const s = Math.floor(time % 60);
  ctx.fillText(`T+ ${m}:${String(s).padStart(2, '0')}`, VIEW_W - 87, 34);
  ctx.fillStyle = '#9fb8cc';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('MISSION CLOCK', VIEW_W - 87, 58);
}

function drawLog(ctx, survey) {
  panel(ctx, VIEW_W - 322, 92, 310, 252);
  ctx.fillStyle = '#35d0ff';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SURVEY LOG', VIEW_W - 308, 112);
  ctx.fillStyle = '#cfe9ff';
  ctx.font = '12.5px system-ui, sans-serif';
  let y = 134;
  if (survey.log.length === 0) {
    ctx.fillStyle = '#9fb8cc';
    ctx.fillText('No finds yet. Fly to a site', VIEW_W - 308, y);
    ctx.fillText('and press SPACE to scan it.', VIEW_W - 308, y + 18);
  }
  for (const entry of survey.log.slice(0, 4)) {
    ctx.fillStyle = '#eaf6ff';
    ctx.fillText('▸ ' + entry.text, VIEW_W - 308, y);
    y += 18;
    if (entry.blurb) {
      ctx.fillStyle = '#9fb8cc';
      ctx.font = '11.5px system-ui, sans-serif';
      wrapText(ctx, entry.blurb, VIEW_W - 308, y, 282, 15);
      ctx.font = '12.5px system-ui, sans-serif';
      y += 30;
    }
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, yy);
}

function drawMinimap(ctx, ship, system, survey) {
  const size = 168;
  const x0 = 12;
  const y0 = VIEW_H - size - 12;
  panel(ctx, x0, y0, size, size);
  const scale = (size / 2 - 12) / 2100;
  const cx = x0 + size / 2;
  const cy = y0 + size / 2;
  ctx.fillStyle = '#ffd76e';
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fill();
  for (const site of system.sites) {
    ctx.fillStyle = site.surveyed ? '#7ddc8a' : '#ffb454';
    ctx.beginPath();
    ctx.arc(cx + site.x * scale, cy + site.y * scale, site.id === 'ember' ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#8b94a3';
  for (const rock of system.asteroids) {
    ctx.fillRect(cx + rock.x * scale - 1, cy + rock.y * scale - 1, 2, 2);
  }
  ctx.fillStyle = '#ffffff';
  ctx.save();
  ctx.translate(cx + ship.x * scale, cy + ship.y * scale);
  ctx.rotate(ship.angle);
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(-4, 3.5);
  ctx.lineTo(-4, -3.5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#9fb8cc';
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('KESTREL REACH', x0 + 8, y0 + 14);
}

function drawHint(ctx, ship, survey, nearest, phase) {
  if (phase === 'complete' || phase === 'failed') return;
  let hint = 'WASD / ARROWS — thrust   ·   M — mute   ·   R — restart';
  if (survey.scan) hint = 'SCANNING… hold steady';
  else if (nearest) hint = `SPACE or CLICK — scan ${nearest.name}   ·   WASD — thrust`;
  else if (ship.fuel < 25) hint = 'FUEL LOW — dock at Ember Station or scoop near the star';
  ctx.fillStyle = 'rgba(6, 16, 34, 0.72)';
  ctx.font = '600 13px system-ui, sans-serif';
  const w = ctx.measureText(hint).width + 24;
  panel(ctx, VIEW_W / 2 - w / 2, VIEW_H - 34, w, 24);
  ctx.fillStyle = '#cfe9ff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hint, VIEW_W / 2, VIEW_H - 21);
  ctx.textBaseline = 'alphabetic';
}

function overlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(3, 6, 16, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = accent;
  ctx.font = '700 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW_W / 2, 250);
  ctx.fillStyle = '#eaf6ff';
  ctx.font = '16px system-ui, sans-serif';
  let y = 300;
  for (const line of lines) {
    ctx.fillText(line, VIEW_W / 2, y);
    y += 28;
  }
}

export function render(ctx, state) {
  const { system, ship, survey, time, phase, cam, nearest } = state;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawBackground(ctx, cam, system, time);
  drawStar(ctx, cam, system.star, time);
  for (const site of system.sites) drawSite(ctx, cam, site);
  drawAsteroids(ctx, cam, system);
  drawScan(ctx, cam, ship, survey, system, time);
  drawShip(ctx, cam, ship, time);
  drawHud(ctx, ship, survey, time);
  drawLog(ctx, survey);
  drawMinimap(ctx, ship, system, survey);
  drawHint(ctx, ship, survey, nearest, phase);

  if (phase === 'title') {
    overlay(ctx, 'STARLIGHT SURVEY', [
      'Five worlds to chart. One ship. A tank of fuel and a long way home.',
      'Survey every site in the Kestrel Reach before your fuel runs out.',
      '',
      'WASD / ARROWS — thrust      SPACE — scan a site in range',
      'Dock at Ember Station to refuel · scoop near the star in a pinch',
      '',
      'CLICK or press ENTER to launch',
    ], '#35d0ff');
  } else if (phase === 'complete') {
    const score = survey.credits + Math.max(0, 300 - Math.floor(time));
    overlay(ctx, 'SURVEY COMPLETE', [
      `All five sites surveyed — ${survey.credits} credits of finds.`,
      `Time bonus +${Math.max(0, 300 - Math.floor(time))}  ·  Final score ${score}`,
      '',
      'The Kestrel Reach is charted. Ember Station is pouring the coffee.',
      '',
      'Press R to fly it again',
    ], '#7ddc8a');
  } else if (phase === 'failed') {
    const reason = ship.hull <= 0
      ? 'Hull breached in the asteroid belt. The ship came home in pieces.'
      : 'Out of fuel, adrift between the stars. The beacon is still blinking.';
    overlay(ctx, 'MISSION FAILED', [
      reason,
      `Sites surveyed ${survey.surveyed} / ${survey.total}  ·  ${survey.credits} credits banked`,
      '',
      'Press R to try again',
    ], '#ff6b5e');
  }
}
