// The painter: every pixel of the game is drawn here in canvas code — the dusk sea
// through the windows, the lamp room, the keeper, the lamp itself, and all the HUD.
// No image files, no fonts from the network; the painted look comes from layered
// gradients, soft glows and a warm lamp against a cold storm sky.
import {
  DIALOGUE_H, DIALOGUE_Y, HOTSPOTS, INVENTORY_H, INVENTORY_Y, PALETTE,
  SCENE_H, SCREEN_PLAY, SCREEN_STORM, SCREEN_TITLE, SCREEN_WIN, STORM_SECONDS,
  VIEW_H, VIEW_W,
} from './config.js';
import { ITEM_DEFS } from './config.js';
import { inventorySlots, selectionHint } from './inventory.js';

const TITLE_FONT = 'Georgia, "Times New Roman", serif';
const UI_FONT = '"Trebuchet MS", Verdana, sans-serif';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Word-wrap a line of text into at most `maxLines` lines at the given width.
function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  // ---- the world outside the windows ----
  function drawSky(world, time) {
    const g = ctx.createLinearGradient(0, 0, 0, 300);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW_W, 300);
    // Stars, twinkling with time.
    for (const star of world.stars) {
      const a = 0.35 + 0.45 * Math.abs(Math.sin(time * 0.7 + star.tw));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffeecf';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // A low moon, pale over the sea.
    ctx.fillStyle = '#f4e7c4';
    ctx.beginPath();
    ctx.arc(1060, 96, 30, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = PALETTE.skyTop;
    ctx.beginPath();
    ctx.arc(1072, 88, 26, 0, 6.2832);
    ctx.fill();
    // Storm clouds rolling in from the right, darker as the storm nears.
    const storm = 1 - world.stormFraction();
    ctx.fillStyle = `rgba(24, 20, 44, ${0.55 + storm * 0.4})`;
    for (let i = 0; i < 4; i += 1) {
      const cx = 700 + i * 150 - storm * 60 + Math.sin(time * 0.12 + i * 2) * 8;
      const cy = 52 + i * 16;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 150, 34, 0, 0, 6.2832);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx + 60, cy + 12, 110, 26, 0, 0, 6.2832);
      ctx.fill();
    }
    // The sea, with slow waves and a far-off ship looking for the light.
    const sea = ctx.createLinearGradient(0, 210, 0, 320);
    sea.addColorStop(0, PALETTE.seaLight);
    sea.addColorStop(1, PALETTE.seaDeep);
    ctx.fillStyle = sea;
    ctx.fillRect(0, 210, VIEW_W, 110);
    ctx.strokeStyle = 'rgba(180, 205, 235, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const y = 228 + i * 18;
      ctx.beginPath();
      for (let x = 0; x <= VIEW_W; x += 32) {
        const yy = y + Math.sin(x * 0.02 + time * 1.1 + i * 1.7) * 4;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // A small ship on the horizon, dark against the sunset.
    const shipX = 180 + Math.sin(time * 0.05) * 12;
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(shipX, 196, 54, 10);
    ctx.fillRect(shipX + 22, 178, 6, 20);
    ctx.fillRect(shipX + 8, 186, 10, 10);
    // Gulls crossing the dusk.
    ctx.strokeStyle = '#1a2233';
    ctx.lineWidth = 2.5;
    for (const gull of world.gulls) {
      const gx = ((gull.x + time * gull.speed) % 1400) - 60;
      const gy = gull.y + Math.sin(time * 0.9 + gull.phase) * 10;
      const flap = Math.sin(time * 5 + gull.phase) * 5;
      ctx.beginPath();
      ctx.moveTo(gx - 12, gy - flap);
      ctx.quadraticCurveTo(gx - 4, gy + 3, gx, gy);
      ctx.quadraticCurveTo(gx + 4, gy + 3, gx + 12, gy - flap);
      ctx.stroke();
    }
  }

  // ---- the lamp room ----
  function drawRoom(world, time) {
    const s = world.state;
    // Back wall: warm wood, dark at the edges, lit faintly by the lamp.
    const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
    wall.addColorStop(0, PALETTE.wall);
    wall.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    // Planks.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let y = 40; y < SCENE_H; y += 46) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
    // Floor boards.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 500, VIEW_W, SCENE_H - 500);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let x = 0; x < VIEW_W; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, 500);
      ctx.lineTo(x - 24, SCENE_H);
      ctx.stroke();
    }
    // Three arched windows showing the sea, framed in brass.
    drawWindow(40, 70, 230, 240, world, time);
    drawWindow(1010, 70, 230, 240, world, time);
    // The great lamp's glow washes the wall when it burns.
    if (s.lampLit) {
      const glow = ctx.createRadialGradient(670, 260, 40, 670, 260, 420);
      glow.addColorStop(0, 'rgba(255, 214, 120, 0.5)');
      glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    }
  }

  function drawWindow(x, y, w, h, world, time) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 60);
    ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 60);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.clip();
    drawSky(world, time);
    // Rain streaks on the glass.
    ctx.strokeStyle = 'rgba(220, 235, 255, 0.35)';
    ctx.lineWidth = 1.5;
    for (const drop of world.rain) {
      if (drop.x < x || drop.x > x + w || drop.y < y || drop.y > y + h) continue;
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 3, drop.y + drop.len);
      ctx.stroke();
    }
    ctx.restore();
    // Brass frame and mullions.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 60);
    ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 60);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 8);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h * 0.55);
    ctx.lineTo(x + w, y + h * 0.55);
    ctx.stroke();
  }

  // ---- furniture and fittings ----
  function drawDesk(world) {
    const s = world.state;
    // The keeper's desk, left of the lamp.
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(190, 380, 200, 18);
    ctx.fillRect(200, 398, 14, 110);
    ctx.fillRect(366, 398, 14, 110);
    // Drawer front: closed, or open with the lens inside.
    if (s.drawerOpen) {
      ctx.fillStyle = '#6b4526';
      ctx.fillRect(216, 402, 148, 46);
      ctx.fillStyle = '#2c1a0e';
      ctx.fillRect(224, 410, 132, 30);
      if (!s.lensTaken) drawLensIcon(290, 425, 1);
    } else {
      ctx.fillStyle = '#5d3a20';
      ctx.fillRect(216, 402, 148, 46);
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(290, 425, 7, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#2c1a0e';
      ctx.beginPath();
      ctx.arc(290, 425, 3, 0, 6.2832);
      ctx.fill();
    }
    // A logbook and a stubby candle on the desk.
    ctx.fillStyle = '#7a5a34';
    ctx.fillRect(330, 366, 44, 12);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(332, 368, 40, 8);
    ctx.fillStyle = '#e8ddc0';
    ctx.fillRect(222, 362, 10, 18);
    ctx.fillStyle = '#f2c766';
    ctx.beginPath();
    ctx.arc(227, 358, 4, 0, 6.2832);
    ctx.fill();
  }

  function drawShelf(world) {
    const s = world.state;
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(1000, 236, 170, 12);
    ctx.fillRect(1010, 248, 10, 26);
    ctx.fillRect(1150, 248, 10, 26);
    // Jars and a dead plant on the shelf.
    ctx.fillStyle = '#3d5a4a';
    ctx.fillRect(1120, 196, 30, 40);
    ctx.fillStyle = '#6b7a5a';
    ctx.beginPath();
    ctx.moveTo(1078, 236);
    ctx.quadraticCurveTo(1070, 200, 1090, 186);
    ctx.quadraticCurveTo(1096, 210, 1088, 236);
    ctx.fill();
    if (!s.oilTaken) drawOilIcon(1044, 212, 1);
  }

  function drawKeyHook(world) {
    const s = world.state;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(164, 168, 5, 0, 6.2832);
    ctx.fill();
    ctx.fillRect(160, 168, 8, 22);
    if (!s.keyTaken) drawKeyIcon(164, 224, 1);
  }

  function drawMatchbox(world) {
    const s = world.state;
    // A small side table by the lamp, with the red tin on it.
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(866, 458, 108, 10);
    ctx.fillRect(874, 468, 10, 40);
    ctx.fillRect(956, 468, 10, 40);
    if (s.matchesTaken) return;
    // A red tin on the small side table by the lamp.
    ctx.fillStyle = '#7a2a1e';
    ctx.fillRect(880, 440, 76, 18);
    ctx.fillStyle = '#a83a28';
    ctx.fillRect(880, 440, 76, 6);
    ctx.fillStyle = '#f4ead6';
    ctx.fillRect(898, 458, 40, 4);
    ctx.strokeStyle = '#f4ead6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(916, 440);
    ctx.lineTo(916, 432);
    ctx.stroke();
    ctx.fillStyle = '#f2c766';
    ctx.beginPath();
    ctx.arc(916, 430, 3, 0, 6.2832);
    ctx.fill();
  }

  function drawDoor() {
    ctx.fillStyle = '#2e2a33';
    ctx.fillRect(1150, 250, 96, 258);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.strokeRect(1150, 250, 96, 258);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1232, 380, 6, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#6b4e2e';
    ctx.font = 'bold 15px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('99 STEPS', 1198, 300);
    ctx.textAlign = 'left';
  }

  // ---- the great lamp ----
  function drawLamp(world, time) {
    const s = world.state;
    const cx = 670;
    // Pedestal.
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(cx - 70, 470, 140, 38);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(cx - 58, 452, 116, 18);
    // The glass: cracked while broken, whole once the lens is fitted, blazing once lit.
    const glass = s.lampLit ? PALETTE.lampGlass : s.lensFitted ? '#cfe0d8' : '#9aa8a0';
    if (s.lampLit) {
      const glow = ctx.createRadialGradient(cx, 300, 10, cx, 300, 260);
      glow.addColorStop(0, 'rgba(255, 226, 140, 0.85)');
      glow.addColorStop(1, 'rgba(255, 226, 140, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, 300, 260, 0, 6.2832);
      ctx.fill();
    }
    ctx.fillStyle = glass;
    ctx.beginPath();
    ctx.moveTo(cx - 66, 452);
    ctx.lineTo(cx - 66, 200);
    ctx.quadraticCurveTo(cx, 150, cx + 66, 200);
    ctx.lineTo(cx + 66, 452);
    ctx.closePath();
    ctx.fill();
    // Fresnel rings.
    ctx.strokeStyle = s.lampLit ? '#b98a2e' : 'rgba(60, 70, 60, 0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i += 1) {
      const y = 220 + i * 62;
      ctx.beginPath();
      ctx.ellipse(cx, y, 62 - i * 4, 14, 0, 0, 6.2832);
      ctx.stroke();
    }
    // The crack, until the lens is fitted.
    if (!s.lensFitted) {
      ctx.strokeStyle = '#2c2620';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 20, 210);
      ctx.lineTo(cx + 6, 260);
      ctx.lineTo(cx - 12, 310);
      ctx.lineTo(cx + 16, 360);
      ctx.stroke();
    }
    // Brass ribs and cap, drawn over the glass so the frame reads.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx - 78, 452);
    ctx.lineTo(cx - 78, 180);
    ctx.moveTo(cx + 78, 452);
    ctx.lineTo(cx + 78, 180);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 78, 180);
    ctx.quadraticCurveTo(cx, 120, cx + 78, 180);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, 132, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 16, 128, 32, 8);
    // The flame and the beam, once lit.
    if (s.lampLit) {
      const flick = Math.sin(time * 9) * 4;
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(cx, 330 + flick, 16, 30 + flick, 0, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#ff9d3c';
      ctx.beginPath();
      ctx.ellipse(cx, 340, 9, 16, 0, 0, 6.2832);
      ctx.fill();
      const angle = time * 0.55;
      const bx = cx + Math.cos(angle) * 420;
      const by = 300 + Math.sin(angle) * 120;
      const beam = ctx.createLinearGradient(cx, 300, bx, by);
      beam.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
      beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - 10, 290);
      ctx.lineTo(bx, by - 46);
      ctx.lineTo(bx, by + 46);
      ctx.lineTo(cx + 10, 312);
      ctx.closePath();
      ctx.fill();
    }
    // The oil reservoir gauge on the pedestal.
    ctx.fillStyle = '#241a12';
    ctx.fillRect(cx - 40, 478, 80, 10);
    ctx.fillStyle = s.oilPoured || s.lampLit ? '#c9973f' : '#5a3d2b';
    ctx.fillRect(cx - 38, 480, s.oilPoured || s.lampLit ? 76 : 8, 6);
  }

  // ---- Old Keeper Marlow ----
  function drawKeeper(world, time) {
    const s = world.state;
    const x = 456;
    const bob = Math.sin(time * 1.4) * 2;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(x, 508, 52, 10, 0, 0, 6.2832);
    ctx.fill();
    // Cane.
    ctx.strokeStyle = '#6b4e2e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 52, 340);
    ctx.lineTo(x + 58, 506);
    ctx.stroke();
    // Navy coat — a long, readable silhouette.
    ctx.fillStyle = '#22344f';
    ctx.beginPath();
    ctx.moveTo(x - 42, 508);
    ctx.lineTo(x - 34, 330);
    ctx.quadraticCurveTo(x, 306, x + 34, 330);
    ctx.lineTo(x + 42, 508);
    ctx.closePath();
    ctx.fill();
    // Coat buttons and a brass badge.
    ctx.fillStyle = PALETTE.brass;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(x, 372 + i * 34, 4, 0, 6.2832);
      ctx.fill();
    }
    // Arms: one resting, one gesturing toward the lamp when the work is close.
    ctx.strokeStyle = '#22344f';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(x - 30, 350);
    ctx.lineTo(x - 44, 430);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 30, 350);
    ctx.lineTo(s.lensFitted ? x + 66 : x + 44, s.lensFitted ? 380 : 430);
    ctx.stroke();
    // White beard and face.
    ctx.fillStyle = '#e8d9c0';
    ctx.beginPath();
    ctx.arc(x, 296, 24, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#f4f0e4';
    ctx.beginPath();
    ctx.moveTo(x - 18, 306);
    ctx.quadraticCurveTo(x, 352 + bob, x + 18, 306);
    ctx.quadraticCurveTo(x, 322, x - 18, 306);
    ctx.fill();
    // Eyes and a bushy brow.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(x - 8, 292, 2.5, 0, 6.2832);
    ctx.arc(x + 8, 292, 2.5, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#f4f0e4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 14, 284);
    ctx.lineTo(x - 2, 286);
    ctx.moveTo(x + 2, 286);
    ctx.lineTo(x + 14, 284);
    ctx.stroke();
    // Keeper's cap.
    ctx.fillStyle = '#1c2a40';
    ctx.beginPath();
    ctx.moveTo(x - 26, 282);
    ctx.quadraticCurveTo(x, 252, x + 26, 282);
    ctx.lineTo(x + 26, 276);
    ctx.quadraticCurveTo(x, 258, x - 26, 276);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 26, 276, 52, 6);
    // A small lantern hanging from his belt, unlit.
    ctx.fillStyle = '#3a2a1e';
    ctx.fillRect(x - 52, 420, 14, 20);
    ctx.fillStyle = s.lampLit ? PALETTE.lampGlass : '#5a5a4a';
    ctx.fillRect(x - 49, 424, 8, 12);
  }

  // ---- hotspot sparkles: the affordance that says "this answers back" ----
  function drawSparkles(world, time) {
    const s = world.state;
    const spots = [];
    for (const hot of HOTSPOTS) {
      if (!world.hotspotVisible(hot)) continue;
      spots.push({ x: hot.x + hot.w / 2, y: hot.y + 8, hot });
    }
    const lens = world.lensHotspot();
    if (lens) spots.push({ x: lens.x + lens.w / 2, y: lens.y + 4, hot: lens });
    for (const spot of spots) {
      const pulse = 0.55 + 0.35 * Math.sin(time * 2.4 + spot.x * 0.01);
      const hovered = s.hover && s.hover.id === spot.hot.id;
      ctx.globalAlpha = hovered ? 1 : pulse;
      ctx.fillStyle = PALETTE.brassBright;
      const r = hovered ? 7 : 5;
      ctx.beginPath();
      ctx.moveTo(spot.x, spot.y - r * 1.6);
      ctx.quadraticCurveTo(spot.x + 1, spot.y - 1, spot.x + r * 1.6, spot.y);
      ctx.quadraticCurveTo(spot.x + 1, spot.y + 1, spot.x, spot.y + r * 1.6);
      ctx.quadraticCurveTo(spot.x - 1, spot.y + 1, spot.x - r * 1.6, spot.y);
      ctx.quadraticCurveTo(spot.x - 1, spot.y - 1, spot.x, spot.y - r * 1.6);
      ctx.fill();
      if (hovered) {
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = PALETTE.brassBright;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, r + 9, 0, 6.2832);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  // ---- item icons (drawn, never images) ----
  function drawKeyIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, 0, 10, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(26, 0);
    ctx.lineTo(26, 10);
    ctx.lineTo(20, 10);
    ctx.lineTo(20, 4);
    ctx.lineTo(14, 4);
    ctx.lineTo(14, 10);
    ctx.lineTo(8, 10);
    ctx.lineTo(8, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawLensIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#dfe9e2';
    ctx.fillStyle = 'rgba(207, 224, 216, 0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 12, 0, 0, 6.2832);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 7, 0, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 3.5, 0, 0, 6.2832);
    ctx.stroke();
    ctx.restore();
  }

  function drawOilIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#3d5a4a';
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.lineTo(-14, -6);
    ctx.quadraticCurveTo(-14, -14, -6, -14);
    ctx.lineTo(6, -14);
    ctx.quadraticCurveTo(14, -14, 14, -6);
    ctx.lineTo(14, 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, -12);
    ctx.quadraticCurveTo(22, -18, 26, -4);
    ctx.lineTo(20, -2);
    ctx.quadraticCurveTo(16, -12, 6, -8);
    ctx.stroke();
    ctx.fillStyle = '#c9973f';
    ctx.fillRect(-4, -20, 8, 8);
    ctx.restore();
  }

  function drawMatchesIcon(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#a83a28';
    ctx.fillRect(-18, -8, 36, 16);
    ctx.fillStyle = '#f4ead6';
    ctx.font = 'bold 9px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('MATCHES', 0, 3);
    ctx.textAlign = 'left';
    ctx.strokeStyle = '#e8d9b0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, -6);
    ctx.lineTo(22, -12);
    ctx.stroke();
    ctx.fillStyle = '#f2c766';
    ctx.beginPath();
    ctx.arc(23, -13, 2.5, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  function drawItemIcon(itemId, cx, cy, scale) {
    if (itemId === 'brass-key') drawKeyIcon(cx, cy, scale);
    else if (itemId === 'spare-lens') drawLensIcon(cx, cy, scale);
    else if (itemId === 'oil-can') drawOilIcon(cx, cy, scale);
    else if (itemId === 'matches') drawMatchesIcon(cx, cy, scale);
  }

  // ---- HUD: dialogue bar, inventory strip, storm meter ----
  function drawDialogue(world) {
    const s = world.state;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, DIALOGUE_Y, VIEW_W, DIALOGUE_H);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, DIALOGUE_Y, VIEW_W, 3);
    if (!s.line) {
      ctx.fillStyle = PALETTE.inkDim;
      ctx.font = 'italic 17px ' + TITLE_FONT;
      ctx.fillText('Click something in the room — the keeper, the lamp, the desk — and see what answers.', 28, DIALOGUE_Y + 46);
      return;
    }
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 16px ' + UI_FONT;
    ctx.fillText(s.speaker.toUpperCase(), 28, DIALOGUE_Y + 26);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '18px ' + TITLE_FONT;
    const lines = wrapText(ctx, s.line, VIEW_W - 56, 2);
    lines.forEach((line, i) => ctx.fillText(line, 28, DIALOGUE_Y + 50 + i * 22));
  }

  function drawInventory(world) {
    const s = world.state;
    ctx.fillStyle = '#1c130c';
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, INVENTORY_H);
    ctx.fillStyle = PALETTE.panelEdge;
    ctx.fillRect(0, INVENTORY_Y, VIEW_W, 2);
    const slots = inventorySlots();
    slots.forEach((slot, i) => {
      const itemId = s.inventory[i];
      const selected = itemId && s.selected === itemId;
      ctx.fillStyle = selected ? '#4a3416' : '#2c2015';
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.brassBright : PALETTE.panelEdge;
      ctx.lineWidth = selected ? 3 : 2;
      roundRect(ctx, slot.x, slot.y, slot.w, slot.h, 8);
      ctx.stroke();
      if (itemId) {
        drawItemIcon(itemId, slot.x + slot.w / 2, slot.y + slot.h / 2, 0.9);
        ctx.fillStyle = PALETTE.inkDim;
        ctx.font = '11px ' + UI_FONT;
        ctx.textAlign = 'center';
        ctx.fillText(ITEM_DEFS[itemId].name, slot.x + slot.w / 2, slot.y + slot.h - 6);
        ctx.textAlign = 'left';
      }
    });
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 15px ' + UI_FONT;
    ctx.fillText('POCKETS', slots[slots.length - 1].x + 74 + 16, INVENTORY_Y + 30);
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '14px ' + UI_FONT;
    const hint = selectionHint(world);
    const hintLines = wrapText(ctx, hint, VIEW_W - 620, 2);
    hintLines.forEach((line, i) => ctx.fillText(line, 620, INVENTORY_Y + 32 + i * 20));
    // Toast: short feedback above the strip.
    if (s.toast && s.elapsed < s.toastUntil) {
      ctx.fillStyle = 'rgba(20, 12, 6, 0.92)';
      ctx.font = 'bold 16px ' + UI_FONT;
      const w = ctx.measureText(s.toast).width + 28;
      roundRect(ctx, (VIEW_W - w) / 2, INVENTORY_Y - 42, w, 32, 8);
      ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.textAlign = 'center';
      ctx.fillText(s.toast, VIEW_W / 2, INVENTORY_Y - 20);
      ctx.textAlign = 'left';
    }
  }

  function drawStormMeter(world) {
    const s = world.state;
    const frac = world.stormFraction();
    const x = 1010;
    const y = 16;
    const w = 244;
    ctx.fillStyle = 'rgba(16, 10, 6, 0.72)';
    roundRect(ctx, x - 10, y - 6, w + 20, 46, 8);
    ctx.fill();
    ctx.fillStyle = frac < 0.25 ? PALETTE.danger : PALETTE.ink;
    ctx.font = 'bold 14px ' + UI_FONT;
    const mins = Math.floor(s.stormLeft / 60);
    const secs = Math.floor(s.stormLeft % 60);
    ctx.fillText(`STORM IN ${mins}:${String(secs).padStart(2, '0')}`, x, y + 14);
    ctx.fillStyle = '#241a12';
    ctx.fillRect(x, y + 20, w, 10);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#7a9cc9');
    grad.addColorStop(1, '#e0654a');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y + 20, w * frac, 10);
  }

  function drawHoverLabel(world) {
    const s = world.state;
    if (!s.hover || !world.state.started) return;
    const label = s.selected
      ? `Use ${ITEM_DEFS[s.selected].name} on ${s.hover.label}`
      : s.hover.label;
    ctx.font = 'bold 15px ' + UI_FONT;
    const w = ctx.measureText(label).width + 24;
    const x = clamp(s.hover.x + s.hover.w / 2 - w / 2, 8, VIEW_W - w - 8);
    const y = clamp(s.hover.y - 34, 8, SCENE_H - 34);
    ctx.fillStyle = 'rgba(20, 12, 6, 0.92)';
    roundRect(ctx, x, y, w, 28, 7);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w / 2, y + 19);
    ctx.textAlign = 'left';
  }

  function drawCursorLabel(world) {
    // The mouse itself: a small brass ring that follows the pointer over the scene.
    const input = world._input;
    if (!input || !input.mouse.inside) return;
    const { x, y } = input.mouse;
    ctx.strokeStyle = world.state.hover ? PALETTE.brassBright : 'rgba(244, 234, 214, 0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, world.state.hover ? 12 : 8, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 2, 0, 6.2832);
    ctx.fillStyle = world.state.hover ? PALETTE.brassBright : 'rgba(244, 234, 214, 0.9)';
    ctx.fill();
  }

  // ---- screens ----
  function drawTitle(world, time) {
    drawSky(world, time);
    ctx.fillStyle = 'rgba(12, 10, 24, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    // The lamp room in miniature behind the title: the lamp, dark, waits.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(620, 330, 40, 120);
    ctx.fillStyle = '#9aa8a0';
    ctx.beginPath();
    ctx.ellipse(640, 290, 60, 80, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#f4ead6';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px ' + TITLE_FONT;
    ctx.fillText("THE KEEPER'S", VIEW_W / 2, 170);
    ctx.fillText('LAST LIGHT', VIEW_W / 2, 244);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'italic 22px ' + TITLE_FONT;
    ctx.fillText('A point-and-click tale of one lamp, one storm, and one old keeper.', VIEW_W / 2, 292);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '18px ' + TITLE_FONT;
    ctx.fillText('The great lamp is dark. The storm is coming. Find the lens, pour the oil,', VIEW_W / 2, 350);
    ctx.fillText('strike the match — and bring the light back before the black water arrives.', VIEW_W / 2, 378);
    const pulse = 0.6 + 0.4 * Math.sin(time * 2.2);
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 20px ' + UI_FONT;
    ctx.fillText('CLICK OR PRESS ENTER TO BEGIN', VIEW_W / 2, 452);
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.inkDim;
    ctx.font = '15px ' + UI_FONT;
    ctx.fillText('Mouse: click things to use them · Click an item in your pockets to take it in hand · R: restart', VIEW_W / 2, 500);
    ctx.textAlign = 'left';
    drawDialogue(world);
    drawInventory(world);
  }

  function drawWin(world) {
    const s = world.state;
    drawSky(world, 0);
    // The lamp itself, burning at the left, and its beam sweeping out over the sea.
    const lx = 190;
    const ly = 210;
    const glow = ctx.createRadialGradient(lx, ly, 8, lx, ly, 230);
    glow.addColorStop(0, 'rgba(255, 232, 150, 0.95)');
    glow.addColorStop(1, 'rgba(255, 232, 150, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 230, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(lx - 26, ly + 40, 52, 90);
    ctx.fillStyle = PALETTE.lampGlass;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 44, 62, 0, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 6, 18, 30, 0, 0, 6.2832);
    ctx.fill();
    const beam = ctx.createLinearGradient(lx, ly, 1280, 150);
    beam.addColorStop(0, 'rgba(255, 240, 180, 0.75)');
    beam.addColorStop(1, 'rgba(255, 240, 180, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(lx + 10, ly - 34);
    ctx.lineTo(1280, 60);
    ctx.lineTo(1280, 260);
    ctx.lineTo(lx + 10, ly + 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(12, 10, 24, 0.45)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 58px ' + TITLE_FONT;
    ctx.fillText('THE LIGHT IS LIT', VIEW_W / 2, 210);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 22px ' + TITLE_FONT;
    ctx.fillText('The beam turns out over the black water, and the ships turn toward home.', VIEW_W / 2, 262);
    ctx.font = '19px ' + TITLE_FONT;
    const mins = Math.floor(s.winSeconds / 60);
    const secs = Math.floor(s.winSeconds % 60);
    ctx.fillText(`Lit with ${mins}:${String(secs).padStart(2, '0')} to spare, in ${s.moves} moves.`, VIEW_W / 2, 318);
    ctx.fillText('Marlow leans on his cane and smiles. “Fifty years I kept her — tonight she burns for you.”', VIEW_W / 2, 352);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 20px ' + UI_FONT;
    ctx.fillText('PRESS R OR CLICK TO PLAY AGAIN', VIEW_W / 2, 430);
    ctx.textAlign = 'left';
    drawDialogue(world);
    drawInventory(world);
  }

  function drawStorm(world) {
    const s = world.state;
    drawSky(world, 0);
    ctx.fillStyle = 'rgba(10, 8, 20, 0.66)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
    ctx.fillStyle = '#e0654a';
    ctx.textAlign = 'center';
    ctx.font = 'bold 56px ' + TITLE_FONT;
    ctx.fillText('THE STORM ARRIVED', VIEW_W / 2, 210);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 22px ' + TITLE_FONT;
    ctx.fillText('Black water over the rocks, and the lamp still dark. The ships out there are on their own tonight.', VIEW_W / 2, 262);
    ctx.font = '19px ' + TITLE_FONT;
    ctx.fillText('Marlow puts a hand on your shoulder. “Again, lad. The light is worth another try.”', VIEW_W / 2, 318);
    ctx.fillStyle = PALETTE.brassBright;
    ctx.font = 'bold 20px ' + UI_FONT;
    ctx.fillText('PRESS R OR CLICK TO TRY AGAIN', VIEW_W / 2, 400);
    ctx.textAlign = 'left';
    drawDialogue(world);
    drawInventory(world);
  }

  function drawPlay(world, time) {
    const s = world.state;
    drawRoom(world, time);
    drawDesk(world);
    drawShelf(world);
    drawKeyHook(world);
    drawMatchbox(world);
    drawDoor();
    drawKeeper(world, time);
    drawLamp(world, time);
    drawSparkles(world, time);
    drawStormMeter(world);
    drawDialogue(world);
    drawInventory(world);
    drawHoverLabel(world);
    drawCursorLabel(world);
  }

  return {
    draw(world, screen, time) {
      fit();
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (screen === SCREEN_TITLE) drawTitle(world, time);
      else if (screen === SCREEN_WIN) drawWin(world);
      else if (screen === SCREEN_STORM) drawStorm(world);
      else drawPlay(world, time);
    },
    drawItemIcon,
  };
}

export { VIEW_W, VIEW_H, SCENE_H };
