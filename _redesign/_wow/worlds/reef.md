<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# reef

**Lift.** By Codex. Score today 6 of 20. Size M. Order: wave 5. Shared parts: grid, lamp, swarm, sheets, toys, levels.

The place is alive and well drawn; it lacks the one thing every reef faces, that it can be lost.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 0 |

## Now

Turquoise water with rays from above and the name as pink coral over a bright reef. You sink past a giant clam with Botch and Fetch as divers, garden eels, fish in an anemone, a manta. A tap grows a new branch of coral, sends the eels down their holes, hides the fish.

**Weak:** The first picture is rich, and below it there is mostly empty blue with one object above a list. A new branch is the only thing a tap leaves, and it stays behind at the top. Nothing gets better or worse on the way down. The manta at the end glides in place.

**Keep:** The name in coral with its pores, the reef floor, the growing branches, the eels that vanish, the clam, the manta's slow wings.

## The idea

**Half way down the water gets too warm, and the whole page bleaches bone white in front of you. Then comes the one night of the year when the reef spawns, pink snow rising from everything, and colour returns.**

- **First three seconds:** A dead grey rock. A single grain drifts down and sticks. It opens as one pink flower, then two, then the colour runs along the rock and the name stands there in living coral, fish coming home into its letters. Three seconds.
- **On the way down:**
  - Stop 1: the name, all colours.
  - Between: sinking along the wall, a shoal opens round you.
  - Stop 2: the clam, Botch with a pot of glue, Fetch with a broken branch in his mouth. Studio.
  - Between: the water shimmers with heat; the fish leave upwards past you.
  - Stop 3: the coral glows in wild neon, its last defence. Talks.
  - Between: it goes out. White runs through the page from the edges in.
  - Stop 4: a white reef, silence, one small fish. Writing.
  - Between: dusk, cool water, a large moon through the surface.
  - Stop 5: the night of the spawning.
- **A tap:** You plant. Botch glues a branch where you tap. It is the only coral that keeps a spark of colour through the white, and the new colour starts from it.
- **Light:** The sun grows until it hurts, then goes. After it only the moon, straight from above, and what glows by itself.
- **Depth:** Far wall, reef, fish between, and eggs that float up past your eyes as large as peas.
- **What makes it move:** Colour is a living thing on a grid: heat drives it out, cool water and neighbours bring it back. Eggs rise, drift and stick.
- **The end:** Under the moon every branch lets go of one pink bead in the same minute. They rise past the words, and where they touch, colour spreads: first round what you planted, then to the name, young, small and pink. The first grain of the opening was one of these.

## The apps

- **fall** (Word Game Pop): Letters are pearls that drop into the clam. BLUE is a bubble; wait for BLUEFIN and a tuna as wide as the phone tears through the picture.
- **crowd** (Magnet Mob): Fry swim in a stream through two rings of coral, +10 and x3, and become a wall of silver. The magnet is a lamp: the whole wall turns to it.
- **rim** (AFTERARC): A pearl bounces round the mouth of a tube sponge, the paddle is a cleaning shrimp, salt crystals shatter.
- **grains** (Drizzl): Parrotfish crumble coral into sand; it pours, heaps and slides, and the eels move into the heap.

## Levels

- **light**, build this one first: Every reef piece is baked twice, living and white, in one sheet, and a map of 48 by 80 cells mixes the two: one pass, 0.45 million dots. Rays are three slanted wedges. 200 eggs in one draw, larger and slower. Goes first: shimmer, then the shoal. White against dark blue is the strongest picture of the page and costs nothing.
- **full:** Colour map of 128 cells, heat shimmer, light folds on the floor, 3,000 eggs.
- **still:** Living, white and moonlit reef as three pictures that fade into one another; eggs as one rising sheet.

## Speed today, on an M2

Even on the M2 every twentieth frame takes 33 ms, while scrolling 83. Script is modest; the pictures are too large and lie in slow memory.

**Most expensive:** The water itself: a picture kept in slow memory is pasted over the whole screen in every frame, and the painted light folds are laid over it once more.

Numbers of 29 December, phone size: first picture 1287 ms; script 2.2 / 3.2 ms; gap 16.7 / 33.3 ms; 389 drawing calls a frame, no 3D; frozen while loading 757, longest 447 ms; scrolling: script 3.9, worst 88 ms, 95th gap 83.4 ms, frozen 173 ms; 47 canvases, 8.9 million dots; 34 files, 81 kB; moving by itself 6/11/5/10/5 percent by stop, changed by a tap 9/18/6/12/7

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame from baked pictures
- **Needs of its own:** A white twin of every coral drawing, made by the same drawing code with bone colours.
- **Files that change first:** `scene.js`, `lagoon.js`, `reef-title.js`, `nursery.js`, `staghorn.js`, `anemone.js`, `divers.js`
- **Watch out:** It must not preach: no word explains the white. And white must not look like something that failed to load, so the fish and the light keep moving.

## Done when

**Here, on any machine**

- [ ] At the fourth stop no colour is left except where the visitor tapped.
- [ ] Text keeps enough contrast in the white part.
- [ ] At the last stop the colour has come back as far as the name.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check reef` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Scrolling on the M2 has no gap over 20 ms.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
