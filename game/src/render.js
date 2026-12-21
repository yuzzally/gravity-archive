// Painting the archive room for GRAVITY ARCHIVE.
// One room in a single frame, composed so the eye lands in order: the great
// door with its three locks, the star painting that orders the clues, the
// twin dials, then the desk, shelf and hiding places. Everything is drawn in
// code on canvas, no image assets, so the screenshots are the game itself.

import { GRAVITIES, ROMAN, STAR_COLOURS } from './puzzles.js';
import { ITEMS, locksOpen } from './state.js';

export const W = 1280;
export const H = 720;

// 27 hotspots. Big furniture first, small mechanisms last: hit-testing walks
// this list backwards, so a dial wins over the stand it sits on.
export const HOTSPOTS = [
  { id: 'beam', x: 36, y: 64, w: 880, h: 26, label: 'CEILING BEAM' },
  { id: 'bookshelfTop', x: 40, y: 118, w: 176, h: 104, label: 'LEDGERS' },
  { id: 'bookshelfMid', x: 40, y: 232, w: 176, h: 104, label: 'ATLASES' },
  { id: 'shelfLow', x: 40, y: 346, w: 176, h: 104, label: 'LOWEST STORIES' },
  { id: 'trunk', x: 40, y: 468, w: 196, h: 124, label: 'TRUNK' },
  { id: 'window', x: 238, y: 100, w: 118, h: 158, label: 'WINDOW' },
  { id: 'vent', x: 238, y: 272, w: 84, h: 52, label: 'VENT' },
  { id: 'fireplace', x: 238, y: 340, w: 118, h: 92, label: 'COLD HEARTH' },
  { id: 'portrait', x: 368, y: 104, w: 76, h: 104, label: 'THE KEEPER' },
  { id: 'coatHook', x: 368, y: 232, w: 76, h: 150, label: 'COAT' },
  { id: 'painting', x: 462, y: 96, w: 300, h: 196, label: 'STAR PAINTING' },
  { id: 'ticketFrame', x: 782, y: 96, w: 132, h: 138, label: 'TICKETS' },
  { id: 'clock', x: 838, y: 248, w: 76, h: 76, label: 'LOCK CLOCK' },
  { id: 'deskNote', x: 292, y: 404, w: 92, h: 40, label: 'KEEPER NOTE' },
  { id: 'bell', x: 404, y: 404, w: 52, h: 40, label: 'BELL' },
  { id: 'lamp', x: 486, y: 356, w: 64, h: 96, label: 'LAMP' },
  { id: 'deskDrawer', x: 258, y: 478, w: 196, h: 84, label: 'DESK DRAWER' },
  { id: 'globe', x: 578, y: 306, w: 72, h: 84, label: 'GLOBE' },
  { id: 'rug', x: 300, y: 592, w: 250, h: 40, label: 'STAR RUG' },
  { id: 'floorboard', x: 566, y: 592, w: 170, h: 40, label: 'FLOORBOARD' },
  { id: 'sunDial', x: 632, y: 404, w: 116, h: 116, label: 'SUN DIAL' },
  { id: 'moonDial', x: 762, y: 404, w: 116, h: 116, label: 'MOON DIAL' },
  { id: 'safe', x: 782, y: 338, w: 132, h: 58, label: 'WALL SAFE' },
  { id: 'plant', x: 848, y: 470, w: 76, h: 122, label: 'FERN' },
  { id: 'keypad', x: 958, y: 292, w: 86, h: 156, label: 'KEYPAD LOCK' },
  { id: 'brassLock', x: 1062, y: 292, w: 84, h: 104, label: 'BRASS LOCK' },
  { id: 'doorHandle', x: 1062, y: 428, w: 128, h: 64, label: 'DOOR HANDLE' },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const s = HOTSPOTS[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function star(ctx, cx, cy, r, colour) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.shadowColor = colour;
  ctx.shadowBlur = 12;
  ctx.fill();
  ctx.shadowBlur = 0;
}

function label(ctx, str, x, y) {
  ctx.font = "700 11px Georgia, serif";
  const w = ctx.measureText(str).width + 14;
  rr(ctx, x - w / 2, y - 10, w, 20, 10);
  ctx.fillStyle = 'rgba(12,10,24,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.45)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, str, x, y + 1, 11, '#f3d9a4', 'center');
}

function drawWall(ctx, game) {
  const g = ctx.createLinearGradient(0, 64, 0, 640);
  g.addColorStop(0, '#2b2340');
  g.addColorStop(0.55, '#3a2c4e');
  g.addColorStop(1, '#241a33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 64, W, 576);
  // Wallpaper: a faint repeating star, the room's motif, clue in plain sight.
  ctx.fillStyle = 'rgba(255,220,150,0.07)';
  for (let y = 96; y < 580; y += 44) {
    for (let x = 28; x < 930; x += 44) {
      ctx.beginPath();
      ctx.arc(x + ((y / 44) % 2) * 22, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Ceiling beam and floorboards.
  ctx.fillStyle = '#171021';
  ctx.fillRect(0, 64, W, 26);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 592, W, 48);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 0; x < W; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, 592); ctx.lineTo(x - 26, 640); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,90,0.10)';
  ctx.fillRect(0, 592, W, 4);
  // Gravity arrow: which wall is down right now.
  const dirs = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  const [dx, dy] = dirs[game.gravity];
  const cx = 640; const cy = 332;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.fillStyle = 'rgba(255,205,120,0.10)';
  ctx.beginPath();
  ctx.moveTo(150, 0); ctx.lineTo(96, -30); ctx.lineTo(96, 30); ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShelf(ctx, game) {
  ctx.fillStyle = '#3d2817';
  rr(ctx, 34, 108, 188, 356, 8); ctx.fill();
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 3; ctx.stroke();
  const rows = [118, 232, 346];
  const palette = ['#7a2e35', '#274b63', '#5d6b2f', '#6b4a8a', '#8a5a2b', '#2f6b5d'];
  rows.forEach((y, row) => {
    ctx.fillStyle = '#54381d';
    ctx.fillRect(40, y + 96, 176, 10);
    let x = 48;
    let i = 0;
    while (x < 196) {
      const bw = 14 + ((i * 7 + row * 5) % 12);
      const bh = 66 + ((i * 11 + row * 7) % 24);
      ctx.fillStyle = palette[(i + row * 2) % palette.length];
      rr(ctx, x, y + 96 - bh, bw, bh, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,230,170,0.55)';
      ctx.fillRect(x + 2, y + 96 - bh + 8, bw - 4, 3);
      x += bw + 3;
      i++;
    }
  });
  // Trunk under the shelf.
  ctx.fillStyle = '#5a3a1e';
  rr(ctx, 40, 482, 196, 110, 12); ctx.fill();
  ctx.fillStyle = '#6e4a26';
  rr(ctx, 40, 482, 196, 34, 12); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(86, 482); ctx.lineTo(86, 592); ctx.moveTo(190, 482); ctx.lineTo(190, 592); ctx.stroke();
  rr(ctx, 124, 520, 28, 34, 5); ctx.fillStyle = '#c9a35c'; ctx.fill();
  label(ctx, 'TRUNK', 138, 606);
  label(ctx, 'BOOKSHELF', 128, 100);
}

function drawWindowPortrait(ctx, game) {
  // Window onto an upside-down courtyard.
  const g = ctx.createLinearGradient(0, 100, 0, 258);
  g.addColorStop(0, '#101c3d'); g.addColorStop(1, '#3d5a7a');
  ctx.fillStyle = g;
  rr(ctx, 238, 100, 118, 158, 40); ctx.fill();
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 6; ctx.stroke();
  star(ctx, 272, 138, 9, '#ffe9b0');
  star(ctx, 322, 176, 6, '#cfd8ff');
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath(); ctx.arc(326, 128, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16264a';
  ctx.beginPath(); ctx.arc(334, 122, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(10,16,32,0.85)';
  ctx.beginPath();
  ctx.moveTo(238, 258); ctx.lineTo(238, 224); ctx.lineTo(282, 202); ctx.lineTo(326, 224); ctx.lineTo(356, 210); ctx.lineTo(356, 258);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(297, 100); ctx.lineTo(297, 258); ctx.moveTo(238, 180); ctx.lineTo(356, 180); ctx.stroke();
  // Vent and cold hearth.
  ctx.fillStyle = '#1c1628';
  rr(ctx, 238, 272, 84, 52, 6); ctx.fill();
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(246, 284 + i * 10); ctx.lineTo(314, 284 + i * 10); ctx.stroke(); }
  ctx.fillStyle = '#33241c';
  rr(ctx, 238, 340, 118, 92, 8); ctx.fill();
  ctx.fillStyle = '#120c10';
  rr(ctx, 262, 366, 70, 66, 26); ctx.fill();
  ctx.fillStyle = '#5c5c66';
  ctx.beginPath(); ctx.ellipse(297, 420, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'COLD HEARTH', 297, 446);
  // Portrait of the keeper and her coat.
  ctx.fillStyle = '#201830';
  rr(ctx, 368, 104, 76, 104, 6); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(406, 142, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a2c4e';
  ctx.beginPath(); ctx.ellipse(406, 188, 24, 22, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#2b1c33';
  ctx.beginPath(); ctx.arc(406, 128, 19, Math.PI, 0); ctx.fill();
  star(ctx, 430, 122, 7, '#ffb340');
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(368, 240); ctx.lineTo(444, 240); ctx.stroke();
  ctx.fillStyle = '#37455e';
  ctx.beginPath();
  ctx.moveTo(388, 248); ctx.lineTo(424, 248); ctx.lineTo(434, 372); ctx.lineTo(378, 372);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c3850';
  rr(ctx, 392, 318, 28, 30, 4); ctx.fill();
  label(ctx, 'COAT', 406, 392);
}

function drawPainting(ctx, game) {
  const room = game.room;
  // The clue in plain sight: star order across the top, sun and moon marks.
  ctx.fillStyle = '#0e1430';
  rr(ctx, 462, 96, 300, 196, 10); ctx.fill();
  const g = ctx.createRadialGradient(612, 190, 20, 612, 190, 230);
  g.addColorStop(0, 'rgba(90,110,200,0.5)');
  g.addColorStop(1, 'rgba(10,14,40,0)');
  ctx.fillStyle = g;
  rr(ctx, 462, 96, 300, 196, 10); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 6; ctx.stroke();
  // Faint background stars.
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 42; i++) {
    const x = 478 + ((i * 67) % 268);
    const y = 110 + ((i * 41) % 150);
    ctx.fillRect(x, y, 2, 2);
  }
  // The four coloured stars, left to right, numbered by position.
  room.starOrder.forEach((s, i) => {
    const x = 522 + i * 60;
    star(ctx, x, 142, 21, s.hex);
    text(ctx, s.name, x, 176, 13, s.hex, 'center');
    text(ctx, String(i + 1), x, 114, 14, '#ffe9b0', 'center');
    if (i < 3) text(ctx, '›', x + 30, 142, 22, '#ffe9b0', 'center');
  });
  // Sun and moon dial marks painted under the stars.
  ctx.fillStyle = 'rgba(255,205,120,0.14)';
  rr(ctx, 492, 196, 240, 78, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  drawSunGlyph(ctx, 548, 226, 17);
  text(ctx, `SUN ${ROMAN[room.sunTarget]}`, 548, 258, 17, '#ffd98a', 'center');
  drawMoonGlyph(ctx, 676, 226, 15);
  text(ctx, `MOON ${ROMAN[room.moonTarget]}`, 676, 258, 17, '#cfd8ff', 'center');
  label(ctx, 'STAR PAINTING · THE CLUE', 612, 306);
}

function drawSunGlyph(ctx, cx, cy, r) {
  ctx.strokeStyle = '#ffb340'; ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 3), cy + Math.sin(a) * (r + 3));
    ctx.lineTo(cx + Math.cos(a) * (r + 10), cy + Math.sin(a) * (r + 10));
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}

function drawMoonGlyph(ctx, cx, cy, r) {
  ctx.fillStyle = '#e6ebff';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a2044';
  ctx.beginPath(); ctx.arc(cx + r * 0.45, cy - r * 0.25, r * 0.85, 0, Math.PI * 2); ctx.fill();
}

function drawTickets(ctx, game) {
  const room = game.room;
  ctx.fillStyle = '#241a33';
  rr(ctx, 782, 96, 132, 138, 8); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 4; ctx.stroke();
  STAR_COLOURS.forEach((s, i) => {
    const x = 792 + (i % 2) * 60;
    const y = 106 + Math.floor(i / 2) * 62;
    ctx.fillStyle = '#f0e2c4';
    rr(ctx, x, y, 52, 54, 5); ctx.fill();
    star(ctx, x + 26, y + 15, 9, s.hex);
    text(ctx, String(room.ticketDigit[s.id]), x + 26, y + 40, 26, '#33241c', 'center');
  });
  label(ctx, 'TICKETS', 848, 248);
  // Lock clock: hands count the locks still shut.
  ctx.fillStyle = '#f0e2c4';
  ctx.beginPath(); ctx.arc(876, 286, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 5; ctx.stroke();
  const shut = 3 - locksOpen(game);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.fillStyle = i < shut * 4 ? '#b03a48' : '#8a7a5c';
    ctx.beginPath();
    ctx.arc(876 + Math.cos(a) * 26, 286 + Math.sin(a) * 26, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#33241c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(876, 286); ctx.lineTo(876 + shut * 7, 286 - 20); ctx.stroke();
  // Wall safe under the clock, cable running to the orrery.
  ctx.strokeStyle = 'rgba(201,163,92,0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(820, 360); ctx.quadraticCurveTo(790, 400, 800, 440); ctx.stroke();
  ctx.fillStyle = game.safeOpen ? '#2f4a3e' : '#2c3444';
  rr(ctx, 782, 338, 132, 58, 8); ctx.fill();
  ctx.strokeStyle = '#9fb2c8'; ctx.lineWidth = 3; ctx.stroke();
  if (game.safeOpen) {
    ctx.fillStyle = '#ffd98a';
    ctx.shadowColor = '#ffb340'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(848, 367, 13, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    text(ctx, 'SAFE OPEN', 848, 367, 14, '#33241c', 'center');
  } else {
    text(ctx, 'WALL SAFE', 848, 360, 15, '#cfd8ff', 'center');
    text(ctx, 'no handle · no dial', 848, 380, 12, '#8fa3c8', 'center', '400');
  }
}

function drawDesk(ctx, game) {
  // Desk body, drawer, note, bell, lamp with gravity-leaning flame.
  ctx.fillStyle = '#4a3220';
  rr(ctx, 246, 448, 330, 144, 8); ctx.fill();
  ctx.fillStyle = '#5d4028';
  rr(ctx, 246, 448, 330, 22, 8); ctx.fill();
  ctx.fillStyle = game.drawerOpen ? '#2c1e12' : '#54381d';
  rr(ctx, 258, 478, 196, 84, 6); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 3; ctx.stroke();
  if (game.drawerOpen) {
    ctx.fillStyle = '#6e4a26';
    rr(ctx, 268, 492, 176, 54, 5); ctx.fill();
    text(ctx, 'CRANK + CHART TAKEN', 356, 520, 14, '#ffd98a', 'center');
  } else {
    ctx.fillStyle = '#c9a35c';
    ctx.beginPath(); ctx.arc(356, 514, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#33241c';
    ctx.fillRect(353, 514, 6, 14);
    text(ctx, 'LOCKED DRAWER', 356, 548, 13, '#f3d9a4', 'center');
  }
  // Keeper note on the desk.
  ctx.save();
  ctx.translate(338, 424);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#f4ead0';
  rr(ctx, -46, -20, 92, 40, 3); ctx.fill();
  ctx.strokeStyle = '#8a7a5c'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'KEEPER NOTE', 0, -6, 12, '#5a4632', 'center');
  ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-34, 6); ctx.lineTo(34, 6); ctx.moveTo(-34, 13); ctx.lineTo(20, 13); ctx.stroke();
  ctx.restore();
  // Service bell.
  ctx.fillStyle = '#e8c877';
  ctx.beginPath(); ctx.ellipse(430, 432, 24, 15, 0, Math.PI, 0); ctx.fill();
  ctx.fillRect(404, 432, 52, 6);
  ctx.beginPath(); ctx.arc(430, 414, 6, 0, Math.PI * 2); ctx.fill();
  // Lamp: flame leans toward the down wall.
  const lean = [-0, -14, 0, 14][game.gravity];
  const glow = ctx.createRadialGradient(518, 392, 6, 518, 392, 130);
  glow.addColorStop(0, 'rgba(255,190,90,0.5)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(388, 262, 260, 260);
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(518, 448); ctx.lineTo(518, 404); ctx.stroke();
  ctx.fillStyle = '#2f6b5d';
  ctx.beginPath();
  ctx.moveTo(486, 404); ctx.lineTo(550, 404); ctx.lineTo(534, 362); ctx.lineTo(502, 362);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.shadowColor = '#ffb340'; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.ellipse(518 + lean, 392, 9, 15, lean * 0.02, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  // Globe beside the orrery.
  ctx.fillStyle = '#274b63';
  ctx.beginPath(); ctx.arc(614, 338, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3f7a52';
  ctx.beginPath(); ctx.ellipse(602, 328, 15, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(628, 350, 11, 8, -0.4, 0, Math.PI * 2); ctx.fill();
  star(ctx, 614, 338, 7, '#ffb340');
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(614, 368); ctx.lineTo(614, 392); ctx.moveTo(592, 392); ctx.lineTo(636, 392); ctx.stroke();
}

function drawDial(ctx, cx, cy, value, target, kind, solved) {
  ctx.fillStyle = '#1c1628';
  ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = solved ? '#3fe0a8' : '#c9a35c';
  ctx.lineWidth = 5; ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 6;
    const isTarget = i === target;
    ctx.fillStyle = isTarget ? (kind === 'sun' ? '#ffb340' : '#cfd8ff') : 'rgba(240,226,196,0.55)';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 47, cy + Math.sin(a) * 47, isTarget ? 5 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  const a = -Math.PI / 2 + (value * Math.PI) / 6;
  ctx.strokeStyle = kind === 'sun' ? '#ffb340' : '#b9c8ff';
  ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40); ctx.stroke();
  ctx.lineCap = 'butt';
  if (kind === 'sun') drawSunGlyph(ctx, cx, cy, 13);
  else drawMoonGlyph(ctx, cx, cy, 13);
  text(ctx, ROMAN[value], cx, cy + 74, 18, solved ? '#3fe0a8' : '#f3d9a4', 'center');
}

function drawOrrery(ctx, game) {
  // Stand and twin dials: the dial lock, big enough to read at a glance.
  ctx.fillStyle = '#33241c';
  rr(ctx, 612, 520, 284, 72, 8); ctx.fill();
  ctx.fillStyle = '#4a3220';
  rr(ctx, 612, 520, 284, 18, 8); ctx.fill();
  ctx.strokeStyle = '#6b4a26'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(690, 520); ctx.lineTo(690, 478); ctx.moveTo(820, 520); ctx.lineTo(820, 478); ctx.stroke();
  // Crank socket between the dials.
  ctx.fillStyle = '#171021';
  rr(ctx, 738, 478, 34, 34, 6); ctx.fill();
  ctx.strokeStyle = game.inventory.includes('crank') ? '#3fe0a8' : '#8a7a5c';
  ctx.lineWidth = 3; ctx.stroke();
  text(ctx, game.inventory.includes('crank') ? 'CRANK IN' : 'SOCKET', 755, 534, 12, '#f3d9a4', 'center');
  drawDial(ctx, 690, 462, game.sunDial, game.room.sunTarget, 'sun', game.locks.dial);
  drawDial(ctx, 820, 462, game.moonDial, game.room.moonTarget, 'moon', game.locks.dial);
  label(ctx, game.locks.dial ? 'DIAL LOCK OPEN' : 'TWIN DIALS · CLICK TO TURN', 755, 398);
}

function drawPlantRug(ctx, game) {
  // Fern in a brass pot.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(862, 540); ctx.lineTo(912, 540); ctx.lineTo(904, 592); ctx.lineTo(870, 592);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3f7a52'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    ctx.beginPath();
    ctx.moveTo(887, 542);
    ctx.quadraticCurveTo(887 + Math.cos(a) * 34, 542 + Math.sin(a) * 44, 887 + Math.cos(a) * 52, 542 + Math.sin(a) * 66 + 16);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  label(ctx, 'FERN', 887, 606);
  // Star rug on the floorboards.
  ctx.fillStyle = '#5d2c3e';
  rr(ctx, 300, 596, 436, 36, 8); ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 2; ctx.stroke();
  game.room.starOrder.forEach((s, i) => star(ctx, 372 + i * 92, 614, 11, s.hex));
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  rr(ctx, 566, 600, 170, 28, 4); ctx.fill();
  text(ctx, 'FLOORBOARD', 651, 614, 12, '#d8c9a8', 'center');
}

function lockLamp(ctx, x, y, open, name) {
  ctx.fillStyle = open ? '#3fe0a8' : '#ff5a6e';
  ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  text(ctx, open ? `${name} OPEN` : `${name} LOCKED`, x, y + 24, 12, open ? '#3fe0a8' : '#ffb3ba', 'center');
}

function drawDoor(ctx, game) {
  // The great door: hero of the room, three locks in a row down its face.
  const open = game.doorOpen;
  const g = ctx.createLinearGradient(940, 0, 1210, 0);
  g.addColorStop(0, '#4e3421'); g.addColorStop(0.5, '#6b4a26'); g.addColorStop(1, '#3d2817');
  ctx.fillStyle = open ? '#ffe9b0' : g;
  ctx.beginPath();
  ctx.moveTo(940, 592);
  ctx.lineTo(940, 190);
  ctx.quadraticCurveTo(940, 96, 1075, 96);
  ctx.quadraticCurveTo(1210, 96, 1210, 190);
  ctx.lineTo(1210, 592);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 7; ctx.stroke();
  if (open) {
    const glow = ctx.createRadialGradient(1075, 340, 30, 1075, 340, 340);
    glow.addColorStop(0, 'rgba(255,240,200,0.95)');
    glow.addColorStop(1, 'rgba(255,190,90,0.15)');
    ctx.fillStyle = glow;
    ctx.fillRect(920, 80, 320, 540);
    text(ctx, 'MORNING', 1075, 300, 34, '#7a5a20', 'center');
    return;
  }
  // Planks and rivets.
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3;
  for (let x = 985; x < 1210; x += 45) {
    ctx.beginPath(); ctx.moveTo(x, 120); ctx.lineTo(x, 592); ctx.stroke();
  }
  ctx.fillStyle = '#2c1e12';
  for (let y = 150; y < 580; y += 62) {
    [958, 1192].forEach((x) => { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); });
  }
  text(ctx, 'THE ARCHIVE DOOR', 1075, 150, 24, '#ffe9b0', 'center');
  text(ctx, 'three locks · every lock turns the room', 1075, 178, 15, '#f3d9a4', 'center', '400');
  // Lock 1: keypad panel with readable digits.
  ctx.fillStyle = '#171c2c';
  rr(ctx, 958, 292, 86, 156, 10); ctx.fill();
  ctx.strokeStyle = game.locks.keypad ? '#3fe0a8' : '#9fb2c8'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = game.locks.keypad ? '#123528' : '#0c2a1e';
  rr(ctx, 968, 302, 66, 26, 5); ctx.fill();
  text(ctx, game.locks.keypad ? 'OPEN' : (game.keypadEntry || '····'), 1001, 316, 17, '#3fe0a8', 'center');
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const n = r * 3 + c + 1;
      const x = 970 + c * 24;
      const y = 338 + r * 26;
      ctx.fillStyle = '#2c3444';
      rr(ctx, x, y, 20, 20, 4); ctx.fill();
      text(ctx, n <= 9 ? String(n) : (n === 11 ? '0' : '·'), x + 10, y + 11, 13, '#e6ebff', 'center');
    }
  }
  lockLamp(ctx, 1001, 466, game.locks.keypad, 'KEYPAD');
  // Lock 3: brass keyhole plate.
  ctx.fillStyle = '#8a6a34';
  rr(ctx, 1062, 292, 84, 104, 12); ctx.fill();
  ctx.strokeStyle = game.locks.brass ? '#3fe0a8' : '#5d4028'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#241a10';
  ctx.beginPath(); ctx.arc(1104, 332, 17, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1096, 340); ctx.lineTo(1112, 340); ctx.lineTo(1116, 374); ctx.lineTo(1092, 374);
  ctx.closePath(); ctx.fill();
  if (game.locks.brass) {
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(1104, 332, 26, 0.4, 2.4); ctx.stroke();
  }
  lockLamp(ctx, 1104, 414, game.locks.brass, 'BRASS');
  // Lock 2 lamp mirrors the twin dials across the room.
  ctx.fillStyle = '#241a33';
  rr(ctx, 958, 500, 232, 52, 10); ctx.fill();
  ctx.strokeStyle = game.locks.dial ? '#3fe0a8' : '#8a7a5c'; ctx.lineWidth = 3; ctx.stroke();
  drawSunGlyph(ctx, 992, 526, 11);
  drawMoonGlyph(ctx, 1036, 526, 10);
  text(ctx, game.locks.dial ? 'DIAL LOCK OPEN' : 'DIAL LOCK', 1114, 526, 17, game.locks.dial ? '#3fe0a8' : '#f3d9a4', 'center');
  // Handle.
  ctx.strokeStyle = '#e8c877'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1078, 460); ctx.lineTo(1174, 460); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath(); ctx.arc(1078, 460, 13, 0, Math.PI * 2); ctx.fill();
  label(ctx, locksOpen(game) === 3 ? 'HANDLE · ESCAPE' : 'HANDLE', 1126, 486);
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'smallKey' || id === 'brassKey') {
    ctx.strokeStyle = id === 'brassKey' ? '#ffd98a' : '#b9c8a8';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-14, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(16, 10); ctx.moveTo(26, 0); ctx.lineTo(26, 13); ctx.stroke();
  } else if (id === 'crank') {
    ctx.strokeStyle = '#e8c877'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, 12); ctx.lineTo(2, 12); ctx.lineTo(2, -12); ctx.lineTo(24, -12); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#8a5a2b';
    rr(ctx, 16, -20, 16, 16, 4); ctx.fill();
  } else if (id === 'starChart') {
    ctx.fillStyle = '#14204a';
    rr(ctx, -26, -18, 52, 36, 4); ctx.fill();
    STAR_COLOURS.forEach((s, i) => star(ctx, -16 + i * 11, -4, 6, s.hex));
    drawSunGlyph(ctx, -10, 10, 5);
    drawMoonGlyph(ctx, 12, 10, 5);
  } else if (id === 'note') {
    ctx.fillStyle = '#f4ead0';
    rr(ctx, -20, -16, 40, 32, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,50,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-13, -6); ctx.lineTo(13, -6); ctx.moveTo(-13, 2); ctx.lineTo(8, 2); ctx.moveTo(-13, 10); ctx.lineTo(13, 10); ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, game, hover) {
  // Top bar: title, objective, locks, timer, gravity.
  ctx.fillStyle = '#120d20';
  ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = 'rgba(255,205,120,0.35)';
  ctx.fillRect(0, 63, W, 1);
  text(ctx, 'GRAVITY ARCHIVE', 24, 24, 24, '#ffe9b0');
  text(ctx, `seed ${game.seed} · 62,208 seeded rooms`, 24, 48, 13, '#b9a8d8', 'left', '400');
  rr(ctx, 300, 10, 560, 44, 10);
  ctx.fillStyle = 'rgba(255,205,120,0.12)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `OBJECTIVE · ${game.objective}`, 580, 33, 17, '#fff3d6', 'center');
  const mins = Math.floor(game.elapsed / 60);
  const secs = Math.floor(game.elapsed % 60);
  text(ctx, `${locksOpen(game)} / 3 LOCKS`, 1010, 24, 22, locksOpen(game) === 3 ? '#3fe0a8' : '#ffe9b0', 'center');
  text(ctx, `${mins}:${String(secs).padStart(2, '0')} · ${GRAVITIES[game.gravity]}`, 1010, 48, 14, '#b9a8d8', 'center', '400');
  text(ctx, game.muted ? 'MUTED (M)' : 'SOUND (M)', 1216, 24, 13, '#8fa3c8', 'center', '400');
  text(ctx, 'H hint · R restart', 1216, 48, 13, '#8fa3c8', 'center', '400');

  // Message strip: what the room just told you.
  ctx.fillStyle = 'rgba(10,8,20,0.92)';
  ctx.fillRect(0, 640, 880, 34);
  text(ctx, game.message, 24, 658, 17, '#f7ead0', 'left', '400');

  // Inventory bar.
  ctx.fillStyle = '#120d20';
  ctx.fillRect(0, 674, W, 46);
  ctx.fillRect(880, 640, 400, 34);
  text(ctx, 'INVENTORY', 24, 697, 14, '#b9a8d8');
  const slots = ['note', 'smallKey', 'crank', 'starChart', 'brassKey'];
  slots.forEach((id, i) => {
    const x = 128 + i * 148;
    const held = game.inventory.includes(id);
    rr(ctx, x, 678, 140, 38, 8);
    ctx.fillStyle = held ? 'rgba(255,205,120,0.16)' : 'rgba(255,255,255,0.04)';
    ctx.fill();
    ctx.strokeStyle = game.selected === id ? '#3fe0a8' : 'rgba(255,205,120,0.35)';
    ctx.lineWidth = game.selected === id ? 3 : 1;
    ctx.stroke();
    if (held) {
      ctx.save();
      ctx.translate(x + 28, 697);
      ctx.scale(0.78, 0.78);
      ctx.translate(-(x + 28), -697);
      drawItemIcon(ctx, id, x + 28, 697);
      ctx.restore();
      text(ctx, ITEMS[id].name, x + 94, 697, 14, '#fff3d6', 'center');
    } else {
      text(ctx, '· · ·', x + 70, 697, 15, '#5c5478', 'center', '400');
    }
  });
  text(ctx, hover ? `▸ ${hover.label}` : 'click the room · Tab + Enter works too', 1080, 658, 15, '#ffd98a', 'center', '400');
  text(ctx, `hints ${game.hintsUsed} · keypad tries ${game.keypadAttempts}`, 1080, 697, 14, '#8fa3c8', 'center', '400');
}

function drawKeypadOverlay(ctx, game) {
  ctx.fillStyle = 'rgba(6,4,14,0.72)';
  ctx.fillRect(0, 64, W, 576);
  rr(ctx, 440, 150, 400, 420, 18);
  ctx.fillStyle = '#171c2c'; ctx.fill();
  ctx.strokeStyle = '#c9a35c'; ctx.lineWidth = 4; ctx.stroke();
  text(ctx, 'KEYPAD LOCK', 640, 192, 30, '#ffe9b0', 'center');
  const stars = game.room.starOrder.map((s) => s.name).join(' › ');
  text(ctx, `stars: ${stars}`, 640, 224, 17, '#b9a8d8', 'center', '400');
  text(ctx, game.room.patternText, 640, 248, 15, '#8fa3c8', 'center', '400');
  rr(ctx, 520, 268, 240, 52, 10);
  ctx.fillStyle = '#0c2a1e'; ctx.fill();
  text(ctx, (game.keypadEntry + '····').slice(0, 4).split('').join(' '), 640, 295, 34, '#3fe0a8', 'center');
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'X'];
  keys.forEach((k, i) => {
    const x = 520 + (i % 3) * 84;
    const y = 338 + Math.floor(i / 3) * 56;
    rr(ctx, x, y, 72, 46, 10);
    ctx.fillStyle = k === 'X' ? '#5d2c3e' : '#2c3444'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,205,120,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, k === 'X' ? '✕' : k, x + 36, y + 24, 24, '#e6ebff', 'center');
  });
  text(ctx, 'type digits, or click · Esc closes', 640, 574, 14, '#8fa3c8', 'center', '400');
}

export function keypadKeyAt(x, y) {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'X'];
  for (let i = 0; i < keys.length; i++) {
    const kx = 520 + (i % 3) * 84;
    const ky = 338 + Math.floor(i / 3) * 56;
    if (x >= kx && x <= kx + 72 && y >= ky && y <= ky + 46) return keys[i];
  }
  return null;
}

function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(8,6,18,0.78)';
  ctx.fillRect(0, 64, W, 576);
  text(ctx, 'GRAVITY ARCHIVE', 640, 168, 72, '#ffe9b0', 'center');
  text(ctx, 'Every lock you open turns the room.', 640, 222, 30, '#ffd98a', 'center', '400');
  text(ctx, 'The ceiling clue becomes the floor key.', 640, 258, 30, '#ffd98a', 'center', '400');
  rr(ctx, 340, 296, 600, 168, 16);
  ctx.fillStyle = 'rgba(18,13,32,0.92)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  const lines = [
    'One room. Three chained locks: keypad, twin dials, brass key.',
    'A clue hides in plain sight in the star painting.',
    '62,208 seeded rooms · 24 star orders · 144 dial settings',
    '27 hotspots · 6 hiding spots · 4 gravities',
    'Click to search and use · H hint · M mute · R new room',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 330 + i * 30, 19, '#f7ead0', 'center', '400'));
  rr(ctx, 520, 492, 240, 58, 14);
  ctx.fillStyle = '#c9a35c'; ctx.fill();
  text(ctx, '▶  ENTER THE ROOM', 640, 522, 22, '#241a10', 'center');
  text(ctx, `seed ${game.seed} · press Space or click`, 640, 584, 15, '#b9a8d8', 'center', '400');
}

function drawEscaped(ctx, game) {
  ctx.fillStyle = 'rgba(8,6,18,0.66)';
  ctx.fillRect(0, 64, W, 576);
  rr(ctx, 360, 150, 560, 400, 20);
  ctx.fillStyle = 'rgba(18,13,32,0.94)'; ctx.fill();
  ctx.strokeStyle = '#3fe0a8'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, 'YOU ESCAPED', 640, 210, 52, '#3fe0a8', 'center');
  text(ctx, 'The room turns back, and keeps your secret.', 640, 256, 20, '#f7ead0', 'center', '400');
  ctx.fillStyle = '#c9a35c';
  ctx.beginPath(); ctx.arc(640, 336, 46, 0, Math.PI * 2); ctx.fill();
  text(ctx, game.grade || 'C', 640, 340, 52, '#241a10', 'center');
  const mins = Math.floor(game.elapsed / 60);
  const secs = Math.floor(game.elapsed % 60);
  text(ctx, `time ${mins}:${String(secs).padStart(2, '0')} · hints ${game.hintsUsed} · keypad tries ${game.keypadAttempts}`, 640, 424, 20, '#fff3d6', 'center', '400');
  text(ctx, `seed ${game.seed} solved · 62,207 seeded rooms remain`, 640, 458, 18, '#b9a8d8', 'center', '400');
  rr(ctx, 500, 486, 280, 48, 12);
  ctx.fillStyle = '#c9a35c'; ctx.fill();
  text(ctx, '↻  NEW ROOM (R)', 640, 511, 20, '#241a10', 'center');
}

export function draw(ctx, game, hover = null, focus = null) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#120d20';
  ctx.fillRect(0, 0, W, H);
  const shakeX = game.shake > 0 ? Math.sin(game.elapsed * 70) * game.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  // The room itself tilts as gravity turns; HUD and inventory stay level.
  ctx.save();
  ctx.translate(640, 352);
  ctx.rotate((game.tilt * Math.PI) / 180);
  ctx.translate(-640, -352);
  drawWall(ctx, game);
  drawShelf(ctx, game);
  drawWindowPortrait(ctx, game);
  drawPainting(ctx, game);
  drawTickets(ctx, game);
  drawDesk(ctx, game);
  drawOrrery(ctx, game);
  drawPlantRug(ctx, game);
  drawDoor(ctx, game);
  ctx.restore();
  // Hover and keyboard focus outlines.
  const mark = focus || hover;
  if (mark && game.mode === 'play' && !game.keypadOpen) {
    ctx.strokeStyle = 'rgba(255,217,138,0.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    rr(ctx, mark.x - 3, mark.y - 3, mark.w + 6, mark.h + 6, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  drawHud(ctx, game, hover);
  if (game.keypadOpen && game.mode === 'play') drawKeypadOverlay(ctx, game);
  if (game.mode === 'title') drawTitle(ctx, game);
  if (game.mode === 'escaped') drawEscaped(ctx, game);
}
