// Game state and the puzzle chain for GRAVITY ARCHIVE.
// Chain, in the order the room teaches it:
//   desk note riddle -> small key -> desk drawer -> crank + star chart
//   painting stars + ticket digits -> keypad code -> LOCK 1, room turns
//   painting sun/moon + crank -> twin dials -> LOCK 2, room turns, safe pops
//   safe -> brass key -> LOCK 3, room turns -> door handle -> escape
// The keypad and dial locks can be opened in either order; the brass key
// always comes last because the safe only opens when the dials agree.

import { generateRoom, GRAVITIES, ROMAN } from './puzzles.js';

export const ITEMS = {
  smallKey: { id: 'smallKey', name: 'Small Key', blurb: 'Cold, green with age. Fits something wooden.' },
  crank: { id: 'crank', name: 'Brass Crank', blurb: 'Its square shaft matches the orrery socket.' },
  starChart: { id: 'starChart', name: 'Star Chart', blurb: 'Four coloured stars, a sun, a moon, one order.' },
  brassKey: { id: 'brassKey', name: 'Brass Key', blurb: 'Heavy as a promise. The door knows this shape.' },
  note: { id: 'note', name: 'Keeper Note', blurb: 'A riddle in a careful hand.' },
};

export function createGame(seed) {
  const room = generateRoom(seed);
  return {
    mode: 'title', // title | play | escaped
    seed,
    room,
    startedAt: 0,
    elapsed: 0,
    inventory: [],
    selected: null,
    locks: { keypad: false, dial: false, brass: false },
    gravity: 0, // index into GRAVITIES, turns with every lock
    tilt: 0, // animated room tilt in degrees, settles after each turn
    tiltTarget: 0,
    shake: 0,
    keypadOpen: false,
    keypadEntry: '',
    keypadAttempts: 0,
    sunDial: 0,
    moonDial: 6,
    drawerOpen: false,
    safeOpen: false,
    doorOpen: false,
    found: {}, // hotspot ids already searched
    hintsUsed: 0,
    lastProgressAt: 0,
    stallHintShown: false,
    message: 'The archive door has three locks. The room is listening.',
    messageAt: 0,
    objective: 'Read the keeper note on the desk.',
    grade: null,
    muted: false,
    focusIndex: -1,
    events: [], // sound cues drained by main.js: click, pickup, unlock, ...
  };
}

export function locksOpen(game) {
  return (game.locks.keypad ? 1 : 0) + (game.locks.dial ? 1 : 0) + (game.locks.brass ? 1 : 0);
}

function say(game, text) {
  game.message = text;
  game.messageAt = game.elapsed;
}

function cue(game, name) {
  game.events.push(name);
}

function progress(game) {
  game.lastProgressAt = game.elapsed;
  game.stallHintShown = false;
  refreshObjective(game);
}

export function refreshObjective(game) {
  const n = locksOpen(game);
  if (game.doorOpen) game.objective = 'You are out. The room settles behind you.';
  else if (n === 3) game.objective = 'All three locks open. Take the door handle.';
  else if (!game.inventory.includes('smallKey') && !game.drawerOpen) {
    game.objective = 'Find the small key the note riddles about.';
  } else if (!game.drawerOpen) game.objective = 'Open the desk drawer with the small key.';
  else if (!game.locks.keypad && !game.locks.dial) {
    game.objective = 'Lock 1 and 2 wait: keypad code, or crank the twin dials.';
  } else if (!game.locks.keypad) game.objective = 'One lock left before the brass key: the keypad code.';
  else if (!game.locks.dial) game.objective = 'Turn the twin dials to the painting sun and moon.';
  else if (!game.inventory.includes('brassKey')) game.objective = 'The safe popped open. Take the brass key.';
  else game.objective = 'Turn the brass key in the final lock.';
}

function turnRoom(game, lockName) {
  game.gravity = (game.gravity + 1) % GRAVITIES.length;
  game.tiltTarget = [0, -2.2, 1.6, -1.2][game.gravity];
  cue(game, 'turn');
  say(game, `${lockName} open. The whole room turns: ${GRAVITIES[game.gravity]}.`);
  progress(game);
}

function give(game, itemId) {
  if (!game.inventory.includes(itemId)) game.inventory.push(itemId);
  cue(game, 'pickup');
}

const LORE = {
  bookshelfTop: 'Ledgers of tides that never happened. Someone filed the moon twice.',
  bookshelfMid: 'A shelf of atlases. Every map shows this room, and only this room.',
  window: 'Outside: a courtyard, upside down. Or the room is. Hard to say now.',
  clock: 'The clock ticks in fours. It is not telling the time, it is counting locks.',
  bell: 'A service bell. Ringing it would summon nobody, politely.',
  fireplace: 'Cold ash, shaped like a small staircase. Do not climb it.',
  globe: 'The globe spins to a stop with this building facing you. Always.',
  portrait: 'The keeper, smiling like she knows where the key is. She does.',
  rug: 'The rug pattern repeats four stars. Even the floor is giving hints.',
  lamp: 'The lamp flame leans toward whichever wall is down. A compass for gravity.',
  trunk: 'Travelling things: maps, gloves, a ticket stub. Nothing that turns.',
  coatHook: 'A coat with deep pockets. Lint, a button, no key this time.',
  vent: 'Warm air and dust. The room breathing out, slowly.',
  floorboard: 'The board sighs under your weight. Hollow, but empty.',
  plant: 'A fern that has survived three keepers and one flood.',
  shelfLow: 'The lowest stories: cookbooks, storm logs, a dictionary of doors.',
  beam: 'The ceiling beam is carved with four arrows. One of them is always right.',
};

export function interact(game, hotspotId) {
  if (game.mode !== 'play') return;
  const room = game.room;
  cue(game, 'click');

  if (hotspotId === 'deskNote') {
    give(game, 'note');
    say(game, `Keeper note: "${room.keySpot.riddle}"`);
    progress(game);
    return;
  }

  if (hotspotId === room.keySpot.id && !game.inventory.includes('smallKey') && !game.drawerOpen) {
    give(game, 'smallKey');
    say(game, 'There, hidden in plain sight: the small key. It is colder than the room.');
    progress(game);
    return;
  }

  if (hotspotId === 'deskDrawer') {
    if (game.drawerOpen) { say(game, 'The drawer holds dust, string, and a smell of cedar.'); return; }
    if (!game.inventory.includes('smallKey')) {
      say(game, 'Locked. A small, old keyhole. The note on the desk might know more.');
      return;
    }
    game.drawerOpen = true;
    give(game, 'crank');
    give(game, 'starChart');
    say(game, 'Drawer open: a brass crank and a star chart. The orrery socket just woke up.');
    progress(game);
    return;
  }

  if (hotspotId === 'painting') {
    const stars = room.starOrder.map((s) => s.name).join(', then ');
    say(game, `Painting: stars stand ${stars}. Sun points ${ROMAN[room.sunTarget]}, moon points ${ROMAN[room.moonTarget]}.`);
    return;
  }

  if (hotspotId === 'ticketFrame') {
    say(game, `Four tickets, four digits, four star colours. Carved under the frame: "${room.patternText}"`);
    return;
  }

  if (hotspotId === 'keypad') {
    if (game.locks.keypad) { say(game, 'The keypad glows green. One lock down, the room already turned.'); return; }
    game.keypadOpen = true;
    game.keypadEntry = '';
    say(game, 'Keypad waits for four digits. Stars order the tickets, tickets carry digits.');
    return;
  }

  if (hotspotId === 'sunDial' || hotspotId === 'moonDial') {
    turnDial(game, hotspotId === 'sunDial' ? 'sun' : 'moon', 1);
    return;
  }

  if (hotspotId === 'safe') {
    if (!game.safeOpen) {
      say(game, 'A wall safe with no handle and no dial. Its counterweight cable runs to the orrery.');
      return;
    }
    if (!game.inventory.includes('brassKey')) {
      give(game, 'brassKey');
      say(game, 'Inside the safe: the brass key, on a bed of star charts. Heavy as a promise.');
      progress(game);
    } else say(game, 'The safe is empty now, and oddly proud of it.');
    return;
  }

  if (hotspotId === 'brassLock') {
    if (game.locks.brass) { say(game, 'The brass lock hangs open. The handle is yours.'); return; }
    if (!game.inventory.includes('brassKey')) {
      say(game, 'The final lock wants a brass key. The safe is keeping it, for now.');
      return;
    }
    if (!game.locks.keypad || !game.locks.dial) {
      say(game, 'The brass key turns a quarter, then stops. The other locks hold the bolt.');
      cue(game, 'deny');
      return;
    }
    game.locks.brass = true;
    turnRoom(game, 'Final lock');
    return;
  }

  if (hotspotId === 'doorHandle') {
    if (locksOpen(game) < 3) {
      say(game, `The handle moves, the door does not. ${3 - locksOpen(game)} lock(s) still hold.`);
      cue(game, 'deny');
      game.shake = 6;
      return;
    }
    game.doorOpen = true;
    game.mode = 'escaped';
    game.grade = gradeFor(game);
    cue(game, 'win');
    say(game, 'The door opens onto morning. The room, behind you, quietly turns back.');
    refreshObjective(game);
    return;
  }

  if (LORE[hotspotId]) {
    game.found[hotspotId] = true;
    say(game, LORE[hotspotId]);
    return;
  }
  say(game, 'Nothing answers. The room keeps its counsel.');
}

export function turnDial(game, which, delta) {
  if (game.locks.dial) { say(game, 'The twin dials rest at the painting marks, locked in agreement.'); return; }
  if (!game.inventory.includes('crank')) {
    say(game, 'The orrery socket is empty. It wants a square-shafted crank.');
    cue(game, 'deny');
    return;
  }
  if (which === 'sun') game.sunDial = (game.sunDial + delta + 12) % 12;
  else game.moonDial = (game.moonDial + delta + 12) % 12;
  cue(game, 'dial');
  const sunOk = game.sunDial === game.room.sunTarget;
  const moonOk = game.moonDial === game.room.moonTarget;
  if (sunOk && moonOk) {
    game.locks.dial = true;
    game.safeOpen = true;
    turnRoom(game, 'Dial lock');
    say(game, 'Sun and moon agree with the painting. Dial lock open, the safe pops, the room turns.');
  } else {
    say(game, `Sun ${ROMAN[game.sunDial]}, moon ${ROMAN[game.moonDial]}. The painting wants sun ${ROMAN[game.room.sunTarget]}, moon ${ROMAN[game.room.moonTarget]}.`);
    if (sunOk || moonOk) cue(game, 'near');
  }
}

export function keypadPress(game, key) {
  if (!game.keypadOpen || game.locks.keypad) return;
  if (key === 'C') { game.keypadEntry = ''; cue(game, 'click'); return; }
  if (key === 'X') { game.keypadOpen = false; cue(game, 'click'); return; }
  if (!/^[0-9]$/.test(key) || game.keypadEntry.length >= 4) return;
  game.keypadEntry += key;
  cue(game, 'beep');
  if (game.keypadEntry.length < 4) return;
  if (game.keypadEntry === game.room.code) {
    game.locks.keypad = true;
    game.keypadOpen = false;
    turnRoom(game, 'Keypad lock');
  } else {
    game.keypadAttempts += 1;
    game.keypadEntry = '';
    game.shake = 8;
    cue(game, 'deny');
    say(game, 'Wrong code. The keypad buzzes, unimpressed. Stars order the tickets.');
  }
}

const HINTS = [
  'Hint: the desk note riddles where the small key sleeps. Search that place.',
  'Hint: the small key opens the desk drawer. Crank and chart live inside.',
  'Hint: painting stars order the ticket digits. That order is the keypad code.',
  'Hint: crank the sun and moon dials to the painting marks. The safe will pop.',
  'Hint: brass key last, after keypad and dial locks. Then the handle.',
];

export function hint(game) {
  let stage = 0;
  if (game.inventory.includes('smallKey') || game.drawerOpen) stage = 1;
  if (game.drawerOpen) stage = 2;
  if (game.locks.keypad) stage = 3;
  if (game.locks.dial) stage = 4;
  game.hintsUsed += 1;
  say(game, HINTS[stage]);
  cue(game, 'hint');
  return HINTS[stage];
}

export function gradeFor(game) {
  const minutes = game.elapsed / 60;
  const score = minutes + game.hintsUsed * 1.5 + game.keypadAttempts * 0.5;
  if (score <= 4) return 'S';
  if (score <= 7) return 'A';
  if (score <= 11) return 'B';
  return 'C';
}

export function tick(game, dt) {
  if (game.mode === 'play') {
    game.elapsed += dt;
    // A hint only once the room has stalled: 45 quiet seconds.
    if (!game.stallHintShown && game.elapsed - game.lastProgressAt > 45 && locksOpen(game) < 3) {
      game.stallHintShown = true;
      say(game, 'The room whispers: press H if you want a hint. No shame, only gravity.');
    }
  }
  game.tilt += (game.tiltTarget - game.tilt) * Math.min(1, dt * 2.2);
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 22);
}
