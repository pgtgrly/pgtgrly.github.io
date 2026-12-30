<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# locks

**Rebuild.** By Codex. Score today 3 of 20. Size M. Order: wave 1. Shared parts: sheets, lamp, toys, levels.

The drawing is rich, but the one satisfying thing about a lock, that everything lines up and it gives, never happens.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

A blue steel door with the name in engraved brass over a big keyhole, then a bell, a cut-open lock with Botch and Fetch, an enamel bird and a small double door. A tap turns the keyhole, lifts the pins, makes the bird sing, or opens the small doors, and a cat lies there in a moonlit garden.

**Weak:** Nothing in the first picture moves by itself. Five jewels hang on one wallpaper, each over a parchment card, and the lock never locks or opens anything. The old book lettering has a g that reads as an s or a z: people see PRANAV GARS and damazedCronJob.

**Keep:** The engraved brass and blue steel, the pins that ride over the teeth of a key, the bird, and the joke that such a door guards a cat.

## The idea

**The name is the key. Its skyline slides in under thirteen steel pins, they line up to one hair of light, and the whole page turns over with a clunk.**

- **First three seconds:** You are inside the lock, cut open from the side, dark but for a beam through the keyhole. The gold name slides in from the right and thirteen pins ride up and down over its letters, tick tick tick. It stops. All the pins split at the same height, and a thin line of light runs across the screen. Silence.
- **On the way down:**
  - Stop 1: The name in the lock, the line of light above it.
  - Between: Scrolling turns the key. The page itself is the barrel: it rolls, a brass edge swings past close to you, clunk.
  - Stop 2: A quarter turn. The talks. The first bolt slides back and strikes the bell, once for each talk.
  - Between: It sticks a little, then rolls on.
  - Stop 3: Half way. The studio. Botch oils, four chambers hold the apps.
  - Between: Behind the steel somebody is scratching.
  - Stop 4: Three quarters. The posts on the drum of the singing bird.
  - Between: The last bolt, the heaviest.
  - Stop 5: A full turn. The name stands there again as at the beginning, and now it splits down the middle.
- **A tap:** You pick the lock. The pin nearest to your finger jumps, clicks at the line and stays up, a star of light in its gap. The blow runs through the metal as a shiver.
- **Light:** One beam in the shape of a keyhole. It swings round with the barrel, so its bright keyhole wanders over brass, words and pins.
- **Depth:** The rim of the barrel passes close to you, pins and springs in the middle, the bolts behind.
- **What makes it move:** Springs push pins down, the key pushes them up, and nothing turns until every single one is right.
- **The end:** The door is as thick as a house. It swings open on a moonlit garden, and it was Fetch who scratched. He walks in past you, lies down by the cat, gets up again, and wants to go out.

## The apps

- **fall** (Word Game Pop): Brass letters fall into the chambers. LOCK clicks shut; wait for LOCKET and it springs open and plays a tune.
- **crowd** (Magnet Mob): Clockwork men run through keyhole gates, +10 and x3. The magnet pulls every pin in the lock up at once, and the bolts fly open.
- **rim** (AFTERARC): A ball bounces in the round keyhole ring, a curved bolt catches it, the crystals are the lock's jewels.
- **grains** (Drizzl): Graphite and gold filings pour between the pins, pile up and jam them; scroll hard and it all slides out.

## Levels

- **light**, build this one first: The barrel is four baked pictures on the sides of a turning box, turned with plain CSS and almost no drawing. Pins are thirteen small cut-outs. The beam is one bright shape laid over, about 0.4 million dots, one pass, still when you are still. Dropped first: the shiver, then small reflections. A whole page that rolls over is big on any phone.
- **full:** True thickness of the barrel, light that wanders, the long swing of the door.
- **still:** Four sides that change with a short tilt.

## Speed today, on an M2

Cheap to show, because hardly anything moves. Each new jewel is engraved when you get near, and the page stands still for it.

**Most expensive:** Engraving the next picture in the middle of a scroll.

Numbers of 29 December, phone size: first picture 993 ms; script 0.4 / 2.1 ms, up to 180 while scrolling; gap 16.7 / 18.4; frozen while loading 275; scrolling frozen 377, longest 181 ms; 11 drawing steps; 36 canvases, 6 million dots; 29 files, 112 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** Letters with a skyline that works as a key and a g that is a g. The turning barrel with five stops.
- **Files that change first:** `escutcheon.js`, `pins.js`, `vault.js`, `door.js`, `scene.js`, `site.css`
- **Watch out:** If a turn takes too long it feels like a fight. A quarter turn must need no more than one swipe.

## Done when

**Here, on any machine**

- [ ] Thirteen pins move over the letters and their splits stand in one straight line.
- [ ] After a full turn the first picture comes back exactly before it opens.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check locks` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Ten people out of ten read GARG, not GARS.
- [ ] Fetch can be heard, with sound on, at least twice before he is seen.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
