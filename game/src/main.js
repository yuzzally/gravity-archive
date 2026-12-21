// Entry point for GRAVITY ARCHIVE: canvas loop, mouse and keyboard input,
// sound cue draining, and deterministic screenshot poses (?shot=cover etc).
// The game is static files only: no network, no assets, no build step.

import { createGame, interact, keypadPress, turnDial, hint, tick, locksOpen, refreshObjective } from './state.js';
import { draw, hotspotAt, keypadKeyAt, HOTSPOTS, W, H } from './render.js';
import { playCue, ensureAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
let game = createGame(seed);
let hover = null;

function start() {
  if (game.mode === 'title') {
    game.mode = 'play';
    game.message = 'The archive door has three locks. Start with the keeper note.';
    refreshObjective(game);
    ensureAudio();
    playCue('click', game.muted);
  }
}

function restart(newSeed) {
  const muted = game.muted;
  game = createGame(newSeed ?? Math.floor(Math.random() * 900000) + 1);
  game.muted = muted;
  game.mode = 'play';
  refreshObjective(game);
  expose();
}

function drainCues() {
  while (game.events.length) playCue(game.events.shift(), game.muted);
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const p = canvasPos(event);
  hover = game.mode === 'play' && !game.keypadOpen ? hotspotAt(p.x, p.y) : null;
  canvas.style.cursor = hover || game.mode !== 'play' ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const p = canvasPos(event);
  if (game.mode === 'title') { start(); return; }
  if (game.mode === 'escaped') { restart(); return; }
  if (game.keypadOpen) {
    const key = keypadKeyAt(p.x, p.y);
    if (key) keypadPress(game, key);
    drainCues();
    return;
  }
  // Inventory selection: click a held item to inspect it.
  if (p.y >= 674) {
    const slots = ['note', 'smallKey', 'crank', 'starChart', 'brassKey'];
    const i = Math.floor((p.x - 128) / 148);
    const id = slots[i];
    if (id && game.inventory.includes(id)) {
      game.selected = game.selected === id ? null : id;
      playCue('click', game.muted);
      if (id === 'starChart') interact(game, 'painting');
      if (id === 'note') interact(game, 'deskNote');
    }
    drainCues();
    return;
  }
  const spot = hotspotAt(p.x, p.y);
  if (!spot) return;
  if ((spot.id === 'sunDial' || spot.id === 'moonDial') && event.shiftKey) {
    turnDial(game, spot.id === 'sunDial' ? 'sun' : 'moon', -1);
  } else {
    interact(game, spot.id);
  }
  drainCues();
});

window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key;
  if (game.mode === 'title' && (key === ' ' || key === 'Enter')) { start(); event.preventDefault(); return; }
  if (game.mode === 'escaped' && (key === 'r' || key === 'R' || key === 'Enter')) { restart(); return; }
  if (key === 'm' || key === 'M') { game.muted = !game.muted; return; }
  if (game.mode !== 'play') return;
  if (game.keypadOpen) {
    if (/^[0-9]$/.test(key)) keypadPress(game, key);
    else if (key === 'Backspace') keypadPress(game, 'C');
    else if (key === 'Escape') keypadPress(game, 'X');
    drainCues();
    event.preventDefault();
    return;
  }
  if (key === 'h' || key === 'H') hint(game);
  else if (key === 'r' || key === 'R') restart();
  else if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowDown') {
    game.focusIndex = (game.focusIndex + 1) % HOTSPOTS.length;
    event.preventDefault();
  } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
    game.focusIndex = (game.focusIndex - 1 + HOTSPOTS.length) % HOTSPOTS.length;
    event.preventDefault();
  } else if (key === 'Enter' || key === ' ') {
    const spot = HOTSPOTS[game.focusIndex];
    if (spot) interact(game, spot.id);
    event.preventDefault();
  }
  drainCues();
});

// Screenshot poses: real game states reached through the real rules, posed
// for the dossier. Cover shows one room, two locks shut and one open, the
// painting clue, keypad and twin dials, and a three-item inventory.
function poseCover() {
  start();
  interact(game, 'deskNote');
  interact(game, game.room.keySpot.id);
  interact(game, 'deskDrawer');
  interact(game, 'keypad');
  for (const digit of game.room.code) keypadPress(game, digit);
  game.sunDial = game.room.sunTarget; // one dial agrees, moon still to turn
  game.elapsed = 154;
  game.lastProgressAt = game.elapsed;
  game.stallHintShown = true;
  game.tilt = game.tiltTarget;
  game.message = 'Keypad lock open. The room turned: WEST WALL IS DOWN. Turn the moon dial.';
  refreshObjective(game);
  game.events.length = 0;
}

function poseKeypad() {
  start();
  interact(game, 'deskNote');
  interact(game, game.room.keySpot.id);
  interact(game, 'deskDrawer');
  interact(game, 'keypad');
  keypadPress(game, game.room.code[0]);
  keypadPress(game, game.room.code[1]);
  game.elapsed = 96;
  game.lastProgressAt = game.elapsed;
  game.stallHintShown = true;
  game.message = 'Stars order the tickets. Two digits in, two to go.';
  game.events.length = 0;
}

function poseEscaped() {
  start();
  interact(game, 'deskNote');
  interact(game, game.room.keySpot.id);
  interact(game, 'deskDrawer');
  interact(game, 'keypad');
  for (const digit of game.room.code) keypadPress(game, digit);
  while (game.sunDial !== game.room.sunTarget) turnDial(game, 'sun', 1);
  while (game.moonDial !== game.room.moonTarget) turnDial(game, 'moon', 1);
  interact(game, 'safe');
  interact(game, 'brassLock');
  game.elapsed = 228;
  game.lastProgressAt = game.elapsed;
  game.stallHintShown = true;
  interact(game, 'doorHandle');
  game.tilt = game.tiltTarget;
  game.events.length = 0;
}

const shot = params.get('shot');
if (shot === 'cover') poseCover();
else if (shot === 'keypad') poseKeypad();
else if (shot === 'escaped') poseEscaped();
else if (shot === 'title') { /* title is the boot state */ }

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  tick(game, dt);
  const focus = game.focusIndex >= 0 ? HOTSPOTS[game.focusIndex] : null;
  draw(ctx, game, hover, focus);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest hooks: the same state and rules the player uses.
function expose() {
  window.__game = game;
  window.__api = {
    start,
    restart,
    interact: (id) => { interact(game, id); drainCues(); return game.message; },
    keypad: (digits) => { for (const d of String(digits)) keypadPress(game, d); drainCues(); },
    dial: (which, delta = 1) => { turnDial(game, which, delta); drainCues(); },
    hint: () => hint(game),
    locksOpen: () => locksOpen(game),
    hotspots: HOTSPOTS.map((s) => s.id),
  };
}
expose();
