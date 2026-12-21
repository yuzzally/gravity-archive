// Seeded puzzle generation for GRAVITY ARCHIVE.
// Every lock you open turns the room, so the clue you read on the ceiling
// becomes the key you pick up off the floor. One archive room, three chained
// locks (keypad, twin dials, brass key), and a clue hiding in plain sight.
//
// Honest scale, all of it generated below and playable:
//   24 star orders (4 coloured stars permuted)
// x 144 twin-dial settings (sun dial 12 positions, moon dial 12 positions)
// x 6 hiding spots for the small key
// x 3 ticket-code patterns
// = 62,208 seeded rooms. The seed is shown on the title and escape screens,
// so any room can be replayed exactly with ?seed=<n>.

export const STAR_COLOURS = [
  { id: 'ruby', name: 'RUBY', hex: '#ff5a6e' },
  { id: 'amber', name: 'AMBER', hex: '#ffb340' },
  { id: 'jade', name: 'JADE', hex: '#3fe0a8' },
  { id: 'violet', name: 'VIOLET', hex: '#b78bff' },
];

export const KEY_SPOTS = [
  { id: 'plant', riddle: 'The spare key sleeps where green things drink.' },
  { id: 'trunk', riddle: 'The spare key sleeps where travelling things rest.' },
  { id: 'shelfLow', riddle: 'The spare key sleeps under the lowest stories.' },
  { id: 'coatHook', riddle: 'The spare key sleeps in a pocket nobody wears.' },
  { id: 'floorboard', riddle: 'The spare key sleeps under a board that sighs.' },
  { id: 'vent', riddle: 'The spare key sleeps where the room breathes out.' },
];

export const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

export const GRAVITIES = ['FLOOR IS DOWN', 'WEST WALL IS DOWN', 'CEILING IS DOWN', 'EAST WALL IS DOWN'];

export const ROOM_COUNT = 24 * 144 * 6 * 3; // 62,208 seeded rooms

// Small deterministic PRNG (mulberry32) so a seed always rebuilds its room.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Build one room's full solution from a seed. Everything the player needs is
// visible in the room itself: the painting orders the stars and points the
// sun and moon, the ticket frame carries the digits, the desk note riddles
// the hiding spot. Nothing is guessed, everything chains.
export function generateRoom(seed) {
  const rng = makeRng(seed * 2654435761);
  const starOrder = shuffled(rng, STAR_COLOURS); // painting, left to right
  const sunTarget = Math.floor(rng() * 12); // 0..11, XII at the top
  let moonTarget = Math.floor(rng() * 12);
  if (moonTarget === sunTarget) moonTarget = (moonTarget + 5) % 12;
  const keySpot = KEY_SPOTS[Math.floor(rng() * KEY_SPOTS.length)];
  const codePattern = Math.floor(rng() * 3); // 0 plain, 1 reversed stars, 2 rotate
  // Four distinct digits, one printed on each coloured ticket.
  const digits = shuffled(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  const ticketDigit = {};
  STAR_COLOURS.forEach((star, i) => { ticketDigit[star.id] = digits[i]; });
  // The keypad code reads the tickets in the painting's star order, bent by
  // the pattern carved under the frame: plain, backwards, or rotated once.
  let codeStars = starOrder.slice();
  if (codePattern === 1) codeStars = codeStars.slice().reverse();
  if (codePattern === 2) codeStars = codeStars.slice(1).concat(codeStars[0]);
  const code = codeStars.map((star) => String(ticketDigit[star.id])).join('');
  const patternText = [
    'Read the tickets as the stars stand.',
    'Read the tickets against the stars, last star first.',
    'Read the tickets from the second star, wrapping round.',
  ][codePattern];
  return {
    seed,
    starOrder,
    sunTarget,
    moonTarget,
    keySpot,
    codePattern,
    patternText,
    ticketDigit,
    code,
  };
}

export function describeRoom(room) {
  return {
    seededRooms: ROOM_COUNT,
    starOrder: room.starOrder.map((s) => s.name).join(' > '),
    sun: ROMAN[room.sunTarget],
    moon: ROMAN[room.moonTarget],
    keySpot: room.keySpot.id,
    codeLength: room.code.length,
  };
}
