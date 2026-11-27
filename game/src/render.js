// Everything the pilot sees: dawn sky, layered mountains, the valley floor with
// its river and runway, the courier plane, and the lit instrument panel. The
// world scrolls horizontally under a fixed chase camera; the HUD is a glass
// panel along the bottom, so the runway stays visible ahead of the plane.

import { FIELD, PALETTE, FONT, WORLD } from './config.js';
import { altitudeFeet, airspeedKnots, headingDegrees } from './plane.js';
import { runwayStrip } from './terrain.js';

const WORLD_SHIFT_Y = -70;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function drawSky(time) {
    const gradient = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, PALETTE.skyTop);
    gradient.addColorStop(0.55, PALETTE.skyMid);
    gradient.addColorStop(0.85, PALETTE.skyLow);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Low dawn sun with a warm halo.
    const sunX = FIELD.width - 230;
    const sunY = 150;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
    glow.addColorStop(0, PALETTE.sunGlow);
    glow.addColorStop(1, 'rgba(255, 190, 110, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 190, sunY - 190, 380, 380);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawClouds(valley, cameraX, time) {
    ctx.fillStyle = 'rgba(255, 244, 230, 0.85)';
    for (const cloud of valley.clouds) {
      const sx = ((cloud.x + time * cloud.speed - cameraX * 0.25) % (WORLD.length + 400)) - 200;
      if (sx < -260 || sx > FIELD.width + 260) continue;
      const y = cloud.y + WORLD_SHIFT_Y * 0.4;
      const puffs = [
        [0, 0, 90, 22],
        [-55, 8, 55, 16],
        [60, 6, 60, 17],
      ];
      for (const [dx, dy, rx, ry] of puffs) {
        ctx.beginPath();
        ctx.ellipse(sx + dx * cloud.scale, y + dy, rx * cloud.scale, ry * cloud.scale, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function ridge(cameraX, factor, baseY, amplitude, colour, seed) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height);
    for (let sx = 0; sx <= FIELD.width; sx += 16) {
      const wx = cameraX * factor + sx;
      const y =
        baseY +
        Math.sin(wx * 0.0011 + seed) * amplitude +
        Math.sin(wx * 0.0027 + seed * 2) * amplitude * 0.4;
      ctx.lineTo(sx, y);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }

  function drawTerrain(valley, cameraX) {
    ctx.save();
    ctx.translate(0, WORLD_SHIFT_Y);
    // The valley floor.
    ctx.fillStyle = PALETTE.ground;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height + 80);
    for (let sx = 0; sx <= FIELD.width; sx += 12) {
      ctx.lineTo(sx, valley.groundHeight(cameraX + sx));
    }
    ctx.lineTo(FIELD.width, FIELD.height + 80);
    ctx.closePath();
    ctx.fill();

    // Near hill shading: a darker band hugging the ground line.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.height + 80);
    for (let sx = 0; sx <= FIELD.width; sx += 12) {
      ctx.lineTo(sx, valley.groundHeight(cameraX + sx) + 26);
    }
    ctx.lineTo(FIELD.width, FIELD.height + 80);
    ctx.closePath();
    ctx.fill();

    // The river: a bright band where the ground dips to water.
    const rx0 = valley.river.x0 - cameraX;
    const rx1 = valley.river.x1 - cameraX;
    if (rx1 > 0 && rx0 < FIELD.width) {
      ctx.fillStyle = PALETTE.river;
      ctx.fillRect(Math.max(0, rx0), WORLD.seaLevel - 52, Math.min(FIELD.width, rx1) - Math.max(0, rx0), 60);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.fillRect(Math.max(0, rx0), WORLD.seaLevel - 50, Math.min(FIELD.width, rx1) - Math.max(0, rx0), 3);
    }

    drawRunway(cameraX);
    drawTrees(valley, cameraX);
    ctx.restore();
  }

  function drawRunway(cameraX) {
    const strip = runwayStrip();
    const sx = strip.x - cameraX;
    if (sx + strip.width < 0 || sx > FIELD.width) return;
    const y = strip.y;
    ctx.fillStyle = PALETTE.runway;
    ctx.fillRect(sx, y, strip.width, 14);
    ctx.fillStyle = PALETTE.runwayLine;
    for (let x = sx + 14; x < sx + strip.width - 14; x += 46) {
      ctx.fillRect(x, y + 6, 26, 3);
    }
    // Edge lights, amber and lit.
    for (let x = sx; x <= sx + strip.width; x += 62) {
      ctx.fillStyle = PALETTE.gaugeAmber;
      ctx.beginPath();
      ctx.arc(x, y - 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y + 17, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText('RWY 09', sx + 8, y - 12);
  }

  function drawTrees(valley, cameraX) {
    for (const tree of valley.trees) {
      const sx = tree.x - cameraX;
      if (sx < -40 || sx > FIELD.width + 40) continue;
      const gy = valley.groundHeight(tree.x);
      const size = tree.size;
      ctx.fillStyle = '#1d3319';
      ctx.fillRect(sx - 2, gy - size * 0.35, 4, size * 0.35);
      ctx.fillStyle = '#2c5a24';
      ctx.beginPath();
      ctx.moveTo(sx, gy - size);
      ctx.lineTo(sx - size * 0.45, gy - size * 0.3);
      ctx.lineTo(sx + size * 0.45, gy - size * 0.3);
      ctx.closePath();
      ctx.fill();
    }
  }

  function drawRings(valley, cameraX, time) {
    for (const ring of valley.rings) {
      if (ring.passed) continue;
      const sx = ring.x - cameraX;
      const sy = ring.y + WORLD_SHIFT_Y;
      if (sx < -80 || sx > FIELD.width + 80) continue;
      const pulse = 1 + Math.sin(time * 3 + ring.x) * 0.06;
      ctx.strokeStyle = PALETTE.ringGlow;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(sx, sy, ring.radius * pulse + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = PALETTE.ring;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(sx, sy, ring.radius * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.ring;
      ctx.font = 'bold 16px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('RING', sx, sy - ring.radius - 12);
      ctx.textAlign = 'left';
    }
  }

  function drawDropZones(valley, cameraX, plane, state) {
    for (const zone of valley.dropZones) {
      const sx = zone.x - cameraX;
      if (sx < -120 || sx > FIELD.width + 120) continue;
      const gy = zone.y + WORLD_SHIFT_Y;
      ctx.strokeStyle = zone.hit ? PALETTE.gaugeLit : PALETTE.gaugeAmber;
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 3;
      ctx.strokeRect(sx - zone.width / 2, gy - 34, zone.width, 34);
      ctx.setLineDash([]);
      ctx.fillStyle = zone.hit ? PALETTE.gaugeLit : PALETTE.gaugeAmber;
      ctx.font = 'bold 15px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText(zone.hit ? 'SUPPLIED ✓' : 'DROP ZONE — SPACE', sx, gy - 42);
      ctx.textAlign = 'left';
    }
    for (const crate of state.crates) {
      const sx = crate.x - cameraX;
      const sy = crate.y + WORLD_SHIFT_Y;
      ctx.fillStyle = '#e8e0c8';
      ctx.beginPath();
      ctx.arc(sx, sy - 16, 16, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#8a7a52';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 14, sy - 16);
      ctx.lineTo(sx - 6, sy - 2);
      ctx.moveTo(sx + 14, sy - 16);
      ctx.lineTo(sx + 6, sy - 2);
      ctx.stroke();
      ctx.fillStyle = '#a8763e';
      ctx.fillRect(sx - 7, sy - 2, 14, 12);
    }
  }

  function drawPlane(plane, cameraX, time) {
    const sx = plane.x - cameraX;
    const sy = plane.y + WORLD_SHIFT_Y;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(-plane.pitch * 0.9);
    // Exhaust puffs at high throttle.
    if (plane.throttle > 0.7) {
      ctx.fillStyle = 'rgba(200, 210, 220, 0.35)';
      ctx.beginPath();
      ctx.arc(-52 - Math.random() * 8, 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tail.
    ctx.fillStyle = PALETTE.planeTrim;
    ctx.beginPath();
    ctx.moveTo(-34, -2);
    ctx.lineTo(-46, -20);
    ctx.lineTo(-38, -20);
    ctx.lineTo(-26, -4);
    ctx.closePath();
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#c8d4de';
    ctx.beginPath();
    ctx.moveTo(-6, 2);
    ctx.lineTo(8, 16);
    ctx.lineTo(20, 16);
    ctx.lineTo(12, 0);
    ctx.closePath();
    ctx.fill();
    // Fuselage.
    ctx.fillStyle = PALETTE.planeBody;
    ctx.beginPath();
    ctx.moveTo(-44, 0);
    ctx.quadraticCurveTo(-30, -14, 4, -12);
    ctx.quadraticCurveTo(34, -10, 42, -2);
    ctx.quadraticCurveTo(30, 8, 0, 9);
    ctx.quadraticCurveTo(-30, 9, -44, 0);
    ctx.fill();
    // Red cheatline.
    ctx.fillStyle = PALETTE.planeTrim;
    ctx.fillRect(-38, -1, 72, 4);
    // Cockpit glass.
    ctx.fillStyle = PALETTE.planeGlass;
    ctx.beginPath();
    ctx.moveTo(6, -11);
    ctx.quadraticCurveTo(20, -11, 28, -4);
    ctx.lineTo(10, -3);
    ctx.closePath();
    ctx.fill();
    // Propeller blur disc.
    ctx.fillStyle = PALETTE.propBlur;
    ctx.beginPath();
    ctx.ellipse(46, -2, 4, 20 + Math.sin(plane.propAngle) * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a6a78';
    ctx.beginPath();
    ctx.arc(44, -2, 4, 0, Math.PI * 2);
    ctx.fill();
    // Navigation lights.
    const blink = Math.sin(time * 6) > 0;
    if (blink) {
      ctx.fillStyle = '#ff4d4d';
      ctx.beginPath();
      ctx.arc(-40, -14, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4dff88';
      ctx.beginPath();
      ctx.arc(30, 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Landing gear.
    if (plane.gearDown) {
      ctx.strokeStyle = '#33404f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-18, 8);
      ctx.lineTo(-18, 20);
      ctx.moveTo(14, 8);
      ctx.lineTo(14, 20);
      ctx.stroke();
      ctx.fillStyle = '#222c38';
      ctx.beginPath();
      ctx.arc(-18, 21, 4, 0, Math.PI * 2);
      ctx.arc(14, 21, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawHud(plane, state, sinkRate, time) {
    const panelY = FIELD.height - FIELD.hudHeight;
    ctx.fillStyle = 'rgba(20, 26, 36, 0.92)';
    ctx.fillRect(0, panelY, FIELD.width, FIELD.hudHeight);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, panelY, FIELD.width, 2);

    // Airspeed dial.
    drawDial(78, panelY + 58, 46, airspeedKnots(plane), 0, 220, 'AIRSPEED', 'kt');
    // Altimeter dial.
    drawDial(196, panelY + 58, 46, altitudeFeet(plane), 0, 9000, 'ALTITUDE', 'ft');
    // Heading strip.
    drawHeading(330, panelY + 58, headingDegrees(plane));
    // Vertical speed.
    drawVsi(470, panelY + 58, sinkRate);
    // Fuel and damage bars.
    drawBar(560, panelY + 30, 170, 16, plane.fuel / 100, 'FUEL', fuelColour(plane.fuel));
    drawBar(560, panelY + 66, 170, 16, 1 - plane.damage / 100, 'AIRFRAME', plane.damage > 60 ? PALETTE.gaugeRed : PALETTE.gaugeLit);
    // Throttle lever.
    drawThrottle(760, panelY + 58, plane.throttle, plane.gearDown, plane.stalled);
    // Mission block.
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 17px ' + FONT;
    const mission = state.mission;
    ctx.fillText(mission.name, 880, panelY + 26);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px ' + FONT;
    ctx.fillText(missionStatus(state), 880, panelY + 50);
    ctx.fillStyle = state.missions.messageTime < 6 ? PALETTE.gaugeAmber : PALETTE.muted;
    ctx.font = 'bold 14px ' + FONT;
    const shown = state.missions.message.length > 52
      ? state.missions.message.slice(0, 52) + '…'
      : state.missions.message;
    ctx.fillText(shown, 880, panelY + 74);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 20px ' + FONT;
    ctx.fillText('SCORE ' + state.missions.score, 880, panelY + 100);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px ' + FONT;
    ctx.fillText('BEST ' + state.best, 1060, panelY + 100);
  }

  function fuelColour(fuel) {
    if (fuel < 20) return PALETTE.gaugeRed;
    if (fuel < 45) return PALETTE.gaugeAmber;
    return PALETTE.gaugeLit;
  }

  function missionStatus(state) {
    if (state.mission.id === 'rings') return `Rings ${state.missions.ringsPassed} / 6 — fly through the gold rings`;
    if (state.mission.id === 'drops') return `Drops ${state.missions.dropsDone} / 3 — SPACE over a marked zone`;
    return 'Land on RWY 09 — gear G, gentle flare';
  }

  function drawDial(cx, cy, radius, value, min, max, label, unit) {
    ctx.fillStyle = PALETTE.gaugeFace;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)));
    const angle = -Math.PI * 0.75 + fraction * Math.PI * 1.5;
    ctx.strokeStyle = PALETTE.gaugeLit;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * (radius - 8), cy + Math.sin(angle) * (radius - 8));
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 17px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.round(value)), cx, cy + 6);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px ' + FONT;
    ctx.fillText(label + ' ' + unit, cx, cy + radius + 14);
    ctx.textAlign = 'left';
  }

  function drawHeading(cx, cy, degrees) {
    ctx.fillStyle = PALETTE.gaugeFace;
    ctx.fillRect(cx - 62, cy - 30, 124, 60);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 62, cy - 30, 124, 60);
    const points = [
      [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
      [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW'],
    ];
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px ' + FONT;
    ctx.textAlign = 'center';
    for (const [deg, name] of points) {
      let diff = ((deg - degrees + 540) % 360) - 180;
      const x = cx + diff * 0.9;
      if (x < cx - 58 || x > cx + 58) continue;
      ctx.fillText(name, x, cy + 4);
    }
    ctx.fillStyle = PALETTE.gaugeLit;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 28);
    ctx.lineTo(cx - 6, cy - 18);
    ctx.lineTo(cx + 6, cy - 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText(String(degrees).padStart(3, '0') + '°', cx, cy + 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px ' + FONT;
    ctx.fillText('HEADING', cx, cy + 44);
    ctx.textAlign = 'left';
  }

  function drawVsi(cx, cy, sinkRate) {
    ctx.fillStyle = PALETTE.gaugeFace;
    ctx.fillRect(cx - 46, cy - 30, 92, 60);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 46, cy - 30, 92, 60);
    const clamped = Math.max(-200, Math.min(200, sinkRate));
    const y = cy - (clamped / 200) * 24;
    ctx.strokeStyle = sinkRate > 120 ? PALETTE.gaugeRed : PALETTE.gaugeLit;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 30, y);
    ctx.lineTo(cx + 30, y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText((sinkRate > 0 ? '+' : '') + Math.round(sinkRate), cx, cy + 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px ' + FONT;
    ctx.fillText('VERT ft/s', cx, cy + 44);
    ctx.textAlign = 'left';
  }

  function drawBar(x, y, width, height, fraction, label, colour) {
    ctx.fillStyle = PALETTE.gaugeFace;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = colour;
    ctx.fillRect(x, y, Math.max(0, width * fraction), height);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 12px ' + FONT;
    ctx.fillText(label + ' ' + Math.round(fraction * 100) + '%', x, y - 6);
  }

  function drawThrottle(x, cy, throttle, gearDown, stalled) {
    ctx.fillStyle = PALETTE.gaugeFace;
    ctx.fillRect(x - 14, cy - 44, 28, 88);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 14, cy - 44, 28, 88);
    const leverY = cy + 40 - throttle * 80;
    ctx.fillStyle = PALETTE.gaugeAmber;
    ctx.fillRect(x - 10, leverY - 4, 20, 8);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('THR ' + Math.round(throttle * 100) + '%', x, cy + 58);
    ctx.fillStyle = gearDown ? PALETTE.gaugeLit : PALETTE.muted;
    ctx.fillText('GEAR ' + (gearDown ? 'DOWN' : 'UP'), x, cy + 76);
    if (stalled) {
      ctx.fillStyle = PALETTE.gaugeRed;
      ctx.font = 'bold 14px ' + FONT;
      ctx.fillText('STALL!', x, cy - 52);
    }
    ctx.textAlign = 'left';
  }

  function drawOverlay(title, lines, accent) {
    ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height - FIELD.hudHeight);
    ctx.fillStyle = accent || PALETTE.text;
    ctx.font = 'bold 44px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 210);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '18px ' + FONT;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 260 + i * 30);
    });
    ctx.textAlign = 'left';
  }

  return {
    render(state, time) {
      const cameraX = Math.max(0, state.plane.x - FIELD.width * 0.35);
      drawSky(time);
      drawClouds(state.valley, cameraX, time);
      ridge(cameraX, 0.3, 430, 60, PALETTE.mountainFar, 3);
      ridge(cameraX, 0.55, 480, 46, PALETTE.mountainNear, 8);
      ridge(cameraX, 0.75, 520, 30, PALETTE.hillFar, 12);
      drawTerrain(state.valley, cameraX);
      drawRings(state.valley, cameraX, time);
      drawDropZones(state.valley, cameraX, state.plane, state.missions);
      drawPlane(state.plane, cameraX, time);
      drawHud(state.plane, state, state.sinkRate, time);
      if (state.screen === 'title') {
        drawOverlay('SKY COURIER', [
          'Ring Run — three sorties over the dawn valley',
          '↑ ↓ pitch   ← → throttle   SPACE drop   G gear   P pause',
          'Fly the rings, feed the villages, land on RWY 09.',
          'Press ENTER or click to fly',
        ]);
      } else if (state.screen === 'paused') {
        drawOverlay('PAUSED', ['Press P to keep flying.'], PALETTE.gaugeAmber);
      } else if (state.screen === 'crashed') {
        drawOverlay('COURIER DOWN', [
          state.missions.message,
          'Score ' + state.missions.score + '   Best ' + state.best,
          'Press ENTER to fly again',
        ], PALETTE.gaugeRed);
      } else if (state.screen === 'complete') {
        drawOverlay('ALL SORTIES FLOWN', [
          'The valley is fed, the rings are threaded, the courier is home.',
          'Score ' + state.missions.score + '   Best ' + state.best,
          'Press ENTER to fly again',
        ], PALETTE.gaugeLit);
      }
    },
  };
}
