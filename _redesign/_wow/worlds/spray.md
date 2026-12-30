<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# spray

**Lift.** By Claude. Score today 8 of 20. Size M. Order: wave 2. Shared parts: sheets, lamp, toys, levels.

The painting is among the best here, and it leaves out what really happens to a wall like this: the coats grow into a skin, and one day it comes off.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 1 |

## Now

A real looking brick wall with the name in huge blue and yellow letters. Scrolling paints it over, from an afternoon through a wet night under a lamp to dawn. A tap leaves a pink dab that runs down the letters and stays there.

**Weak:** Between the stops nothing special happens: one flat picture gives way to the next, always at the same distance. At rest only moths, blinks and a few drops move. The last wall draws the outline of YOU for the visitor to colour in, but the cans have moved to a page of their own, so the ending asks for something nobody can do here. On a phone two links sit on top of the letters of PRANAV.

**Keep:** The lettering, the brick and its relief, the chrome letters that take the colour of the sky, the lamp and the rain, the drips, and the wall that remembers every coat.

**What was lost since 26 December, and what to give back:** The cans and the peel button went to a separate page, rightly, but the last stop still depends on them. The flaking code of 0c1b145d (spray/assets/site/run/controls.js, peel and flakeOff) is the seed of the new ending.

## The idea

**At dawn the whole night of paint lets go of the bricks in one thick skin and peels down over you. In its torn edge every coat you scrolled past is a stripe.**

- **First three seconds:** A bare wall in low sun. One long hiss, and the name goes on from left to right, wet and shining. A drip runs out of the last G, slows down and dries while you watch.
- **On the way down:**
  - Stop 1: the name. In the left corner a chip as big as a thumbnail is missing from the paint, and you see one stripe of colour in it.
  - Between: a roller as wide as the phone passes close to your eye, with paint fog behind it.
  - Stop 2: the studio, stencilled. The chip has three stripes now.
  - Stops 3 to 5: work, talks, posts, each a new coat, and the chip grows deeper every time.
  - Between 5 and 6: the rain stops, the sun comes in sideways. Fetch gets hold of the chipped corner with his teeth and walks backwards.
  - Stop 6: the skin comes down with your scroll, in jerks, curls over the top of the screen and folds up on the pavement.
- **A tap:** A fat dab that runs and dries. It goes into the skin: at the end your dabs shine through it, because the sun is behind it.
- **Light:** The sun of the afternoon, one lamp at night, then the low sun of dawn, which throws the shadow of the curling skin down the wall ahead of it.
- **Depth:** Roller, fog and Botch's arm pass in front, the skin comes out of the wall towards you, the bricks stay behind.
- **What makes it move:** A rubbery sheet that sticks and gives, always curls at the same radius, and hangs by its own weight.
- **The end:** On the back of the skin is the very first coat, seen from behind: the name in mirror writing. On the clean brick it has left a pale stain, the right way round, and that is where the links stand.

## The apps

- **fall** (Word Game Pop): Letters are stencils that Fizz slaps on the wall. WALL is a puff of paint; wait for WALLET and all six leave the wall as stickers.
- **crowd** (Magnet Mob): A crowd of little stick figures runs along the bricks through sprayed gates, +10 and x3. The magnet pulls every drip on the wall sideways.
- **rim** (AFTERARC): A paint ball bounces inside a sprayed ring, a brush stroke is the paddle, dried blobs burst into colour.
- **grains** (Drizzl): Wet paint pours down the bricks, fills the joints first and runs off slanting when you scroll fast.

## Levels

- **light**, build this one first: Every wall is painted once by the same code into a sheet of 480 by 1040 while the page is quiet, then only a wipe between two sheets: one pass, about 0.45 million dots, nothing drawn when nothing moves. The skin is a strip of 40 bent bands with two sheets on it. Dropped first: moths, rain, brick relief. It stays striking because a huge striped curl that falls towards you is a simple shape.
- **full:** As now, plus the skin with real thickness, its shadow, and light shining through it.
- **still:** Six painted walls that slide over each other, and the last one rolls down as a cut-out.

## Speed today, on an M2

Fine on the M2 at rest. Each piece is prepared at the moment you reach it, and that stops the page for a third of a second.

**Most expensive:** Preparing one piece: letters painted in 2D, sent over in full size, then thousands of strokes laid on 38 sheets, 6.4 million dots.

Numbers of 29 December, phone size: first picture 3971 ms; script 3.2 / 14.2 ms; frame gap 16.7 / 66.7 ms; 5 draws, up to 38 while scrolling, hardly any triangles; 20 shaders; frozen while loading 713, longest 713 ms; frozen while scrolling 540, longest 335 ms; script plus graphics 4.6 ms; 38 canvases, 6.4 million dots; 73 files, 148 kB

## Building it

- **Drawn today with:** One flat WebGL picture of a brick wall. Every piece of paint is prepared as a sheet and laid over the last one
- **Needs of its own:** The bending skin, and a cut edge that is built from the real order of the coats and the visitor's own dabs.
- **Files that change first:** `spray/assets/site/run/layers.js`, `spray/assets/site/run/draw.js`, `spray/assets/site/pieces/last.js`, `spray/assets/site/run/time.js`, `spray/assets/site/run/stuck.js`, `spray/index.html`
- **Watch out:** If the skin moves like cloth it is only a curtain. It has to be thick, stiff and sticky.

## Done when

**Here, on any machine**

- [ ] No piece of paint is prepared while the page is scrolling. Whoever is faster than the painting sees the still picture of that stop (SPEED.md, S4).
- [ ] The torn edge shows as many stripes as coats were laid, plus one for every tap.
- [ ] The last stop asks for nothing that needs the paint page, and no link covers a letter of the name.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check spray` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the peel holds 30 pictures a second.
- [ ] Somebody new says 'it is coming off' before the skin is half way down.

**After building:** new score, date, and what was not tested.
