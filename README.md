# Gravity Archive

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/yuzzally/gravity-archive/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/yuzzally/gravity-archive/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

Entry for the [make.fun best escape room game bounty](https://make.fun/c/best-escape-room-game-20261221-1600)
(referral code `fsk7668w`).

**Every lock you open turns the room: the ceiling clue becomes the floor
key.** One archive room in a single frame, three chained locks, and a clue
hiding in plain sight in the star painting.

## The chain

1. The keeper note on the desk riddles where the small key sleeps.
2. The small key opens the desk drawer: brass crank and star chart inside.
3. Painting stars order the ticket digits: that order is the keypad code.
   Lock 1 opens, the room turns, the west wall is down.
4. Crank the twin dials to the painting's sun and moon marks. Lock 2
   opens, the safe pops, the room turns again.
5. The brass key from the safe turns the final lock, but only once the
   other two agree. Then the handle, and morning.

## Scale, all of it playable

- 62,208 seeded rooms: 24 star orders x 144 twin-dial settings x 6 hiding
  spots x 3 ticket-code patterns. Replay any room with `?seed=<n>`.
- 27 hotspots, 5 inventory items, 4 gravities, a hint only once the room
  has stalled (or press H), graded escape S to C by time, hints and tries.
- Painted in code on canvas, no image assets: great door with three locks,
  star painting, ticket frame, twin dials, bookshelf, desk, orrery, fern.
- Synthesised WebAudio: keypad beeps, dial ratchets, the wooden groan of
  the room turning. M mutes.
- Keyboard and mouse: click the room, Tab/arrow keys cycle hotspots,
  Enter interacts, digits type the keypad, R starts a new seeded room.

## Run it

Serve `game/` with any static server and open `index.html`, or run the
entry program with Node 22: `MAKEFUN_OUTPUT_DIR=out node main.ts` writes
the game, screenshots and `dossier.json` to `out/`.

MIT licensed. Original code, art and sound.
