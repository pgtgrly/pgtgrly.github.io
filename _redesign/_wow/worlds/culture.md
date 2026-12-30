<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# culture

**Lift.** By Claude. Score today 9 of 20. Size M. Order: wave 3. Shared parts: grid, swarm, sheets, toys, levels.

Growth is the whole subject and nobody sees anything grow.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 |

## Now

A glass dish on a light box with the name grown in fat, shiny colonies, each letter another colour and way of growing. Then a red dish with a bomb, a dive among giant bacteria, five small dishes for the posts, and a dark dish that glows.

**Weak:** The name is already grown at the first picture. The bench is a slide show of dishes. On a phone, white cards cover half of every picture, and at the studio the card cuts the app in half. The apps are icon outlines grown in jelly. A tap hardly shows. Botch and Fetch are two tiny figures at the edge. The studio picture stands still.

**Keep:** The colonies, some of the best looking letters of all. The dive into the crowd of cells. The dish that glows in the dark.

**What was lost since 26 December, and what to give back:** The opening is gone: for five seconds the view backed off from the living edge of the first letters to the whole dish. Give it back from w.born in scene.js at 0c1b145d and build on it. The five dyes went too, which is right.

**Given back on 30 December, on the branch `claude/give-back`:** The opening (`scene.js`, `opening`). You look low across the first letters while the gold dots swell and the blue G puts out its first branches, and in 2.7 seconds the view backs off to the whole dish. The colonies start younger than before and grow twice as fast until then; a phone with low power keeps today's growth. The printed first line lies still from the first picture, on wide screens too (`w.rest`, `lab/boards.js`). Scrolling finishes the opening at four times the speed. **Left out:** the five dyes and the fresh dish and the wider sway. **Tested on 30 December:** the short check in a browser without a graphics card (the full one took too long there); every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound. **For the new idea:** `opening()` gives the one number that says how close the view is.

## The idea

**One cell splits. The view backs away exactly as fast as they double, so the screen is always full, until the crowd turns out to be the name.**

- **First three seconds:** One pink rod fills the screen, trembles and is two. A small counter in the corner says 1, 2, 4, 8. Each doubling is quicker and smaller. In the third second there are millions: you are looking at a P, then at the whole name.
- **On the way down:**
  - Stop 1: the whole dish, letters still creeping outwards at their edges.
  - Between: the view falls into the wet red skin of a letter.
  - Stop 2: the studio, Botch with a wire loop as long as he is, drawing the next thing on the jelly.
  - Between: deeper, until a rod rolls past like a bus.
  - Stop 3: the talks, in the valley between two colours that will not mix.
  - Between: up again through the glass lid with drops on it.
  - Stop 4: five dishes, one a post; each has gone on growing since you came.
  - Between: Fetch pulls the cord of the lamp.
  - Stop 5: dark.
- **A tap:** You touch the jelly: a germ from your finger lands there and grows its own colony, in its own colour, for as long as you stay. It grows round the letters, never over them.
- **Light:** The light box from below, so colour comes through the colonies like through sweets. Then nothing but what they make themselves.
- **Depth:** Drops on the lid in front, colonies in the middle, bench and glowing tubes far behind.
- **What makes it move:** A cell can only split if there is an empty place beside it. All the shapes come out of that rule. Real light bacteria only shine when enough of them stand together.
- **The end:** In the dark one cell glows, too weak to matter. The view backs off again, more join, and at a certain number the whole dish lights at once: the name, in cold blue, with your own colonies in it.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, glowing colonies grow into it from one cell. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, workshop, planisphere, caustic, kintsugi, redline ([IDEAS.md](../IDEAS.md)).
- The view pulls back: here, exactly as fast as the cells double, so the screen stays full. Not to be mixed up with zoom, doodles, yarn, outbreak ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are stamped into the jelly by Fizz. CELL bursts into spots; wait, and CELLO grows a cello that hums.
- **crowd** (Magnet Mob): The crowd is rods swimming up a channel through gates marked +10 and x3. The magnet is a drop of sugar: everything loose in the dish swims to it.
- **rim** (AFTERARC): The dish is the ring, the ball a bead of water, the paddle a curved wire, the crystals salt that breaks.
- **grains** (Drizzl): The grains are dry colour from the tubes: it piles up, slides, and where it lies the jelly starts to grow in stripes.

## Levels

- **light**, build this one first: One dish at a time on a grid of 128, stepped ten times a second and shown through one shader that does colour, height and highlight in one go, half a million dots. The bench is a baked sheet. The bacteria are one swarm of 300 painted rods. Blur and glow go first. Bright wet colour on white light carries it.
- **full:** Growth at 512, glossy skin, drops, blur.
- **still:** Six baked moments of growth, cross-faded, then the glowing one over black.

## Speed today, on an M2

Five dishes are grown and coated ahead of time, each a grid of up to 512 cells a side, and the lens in _kit/look.js (SPEED.md, S6) adds shading, blur and glow passes on top.

**Most expensive:** The skin of the colonies, a fine mesh and many texture reads for every dot.

Numbers of 29 December, phone size: first picture 2579 ms; script 0.2 / 10.8 ms; gap 16.7 / 34 ms; 70 shaders; frozen loading 946 ms, longest 729; scroll script 2.9 / 8.2 / 16 ms, one gap of 300 ms, 250,918 triangles, 76 draws; whole frame 11.8 ms; 41 files, 306 kB; 0.5 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js); each dish is a small growth simulation on the graphics card, shown as a thick glossy skin
- **Needs of its own:** The pull back tied to the doubling, and one shader for the skin.
- **Files that change first:** `scene.js`, `lab/grow.js`, `lab/skin.js`, `lab/events.js`, `lab/cells.js`, `site.css`
- **Watch out:** The zoom world also starts too close, on a full stop. Here the doubling must be seen and counted, otherwise the two feel alike. Keep it sweet, not a sick room.

## Done when

**Here, on any machine**

- [ ] The first split is seen within half a second and the name is whole within three.
- [ ] On a phone no card covers the dish at the studio.
- [ ] Lights off to the blue name takes under two seconds and works on every level.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check culture` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
