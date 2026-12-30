<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kinegram

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 8. Shared parts: sheets, toys, levels.

The trick is the subject, and the page has stopped showing the trick.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

Bright paper colours, a big round table and six turning discs with plaster figures: the letters of the name hop, twelve horses gallop, Botch and Fetch chase each other, a fish jumps through hoops, a flower opens. Scrolling turns the table to the next disc. A tap makes everything on the disc jump.

**Weak:** Nobody finds out that the plaster does not move. The figures run from the first moment and never fall apart, so it looks like any animation, and the wonder is only told in small print. Scrolling just turns the table. The picture stops in the upper half of a phone, with a coloured field of words below. The opening flower on the disc for the posts needs its own nature.

**Keep:** The colours. The soft white plaster. The words that run round the edge of the table. The duck, the only one that gets anywhere. The look down on the whole table at the end.

**What was lost since 26 December, and what to give back:** The reveal is gone. The disc used to spin as a grey blur for a second, then the light came on in step and the figures began to run. Scrolling no longer spins the disc, and the way from app to app is a half turn in 0.38 seconds instead of three turns in 1.5. Give back all three (0c1b145d, scene.js, HELLO and PUSH, and signs.js). Keep the words as they are now laid out.

**Given back on 30 December, on the branch `claude/give-back`:** All three. The first disc opens as a blur, and after 1.1 seconds the name stands there sharp and hops (`scene.js`, HELLO). Scrolling spins the disc in front: it falls apart, and the next one arrives as a blur and is in step about a second after you stop (PUSH, `disc.js`). From app to app the sign makes three half turns in 1.5 seconds; the words still change at once (`signs.js`, `change.js`). Out of step the light is steady, so nothing flickers. **Left out:** all of it on weak devices, because a blur is drawn in every frame, and throwing the figures off by speed. **Also mended:** without a script, a yellow ring ran behind the words about the apps on a phone. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**Dead white plaster starts to turn, faster, until it is only a grey ring. One soft flash, and out of the blur the name stands there sharp and hops. At the end the view rises, and the whole table does the same with everything you have seen.**

- **First three seconds:** The disc stands still, with twelve copies of the name on it, each at a different height, plainly plaster. It starts to turn. It smears. The light changes once, softly, and the letters stand in one place, land, squash and leap.
- **On the way down:**
  - Stop 1: the name hops
  - Between: scrolling brakes the disc. The hop falls apart into twelve stiff plaster names, they stand, the table turns, and the next disc spins up into a blur
  - Stop 2: it locks: horses. The day job
  - Between: apart again, twelve horses, none of them moves
  - Stop 3: Botch runs from Fetch, Fetch runs after Botch. The studio
  - Between: blur
  - Stop 4: the apps
  - Between: blur, hoops slide past your face
  - Stop 5: the fish and its hoops, the talks
  - Between: blur
  - Stop 6: a written sheet folds itself into a bird, flies off, lands and is a sheet again. The posts
  - Between: the view goes up along the striped post, until you look straight down
  - Stop 7: the table
- **A tap:** A blob of red paint hits one single figure. As long as the disc runs, the red hops round the ring from one to the next while the running stays in its place, and you see that there are twelve of them. The paint never comes off.
- **Light:** A calm studio light while things stand, and one lamp that goes in step with the disc while they live. It never flashes on the screen.
- **Depth:** Figures pass right in front of the lens, the disc behind them, the others out of focus across the table.
- **What makes it move:** The disc has weight and your scroll drives it. In step, the figures live. A little too fast and they creep forwards, a little too slow and they walk backwards.
- **The end:** In the middle of each disc there stood a small plaster Botch, each in a slightly different pose, and nobody noticed. The table starts to turn, faster, a blur, one soft flash. The six discs lie on top of each other, the six Botches are one, and he waves goodbye.

**Keep it apart from its neighbours:**

- Speed and spin make the picture: here, a grey blur, one soft flash, and solid plaster stands sharp. Not to be mixed up with midway, redline, peloton, planisphere ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Tiles stand round the rim. JUMP is one hop. Wait for JUMPER and the bomb goes off, all tiles are thrown to the ceiling and come down as the longer word.
- **crowd** (Magnet Mob): One runner comes through a gate, at the next place there are eleven, then thirty-three: in motion a crowd pours out of nothing. The magnet comes down from the post and every figure leans, tears off its pin and sticks to it.
- **rim** (AFTERARC): Twelve balls in twelve places make one ball that bounces inside the rim. A plaster crescent goes round with your scroll, and glass splinters in twelve steps.
- **grains** (Drizzl): Loose sand does not care about the light. Poured on the turning disc it flies outwards and makes rings of colour, wide when you scroll fast and narrow when you scroll slowly.

## Levels

- **light**, build this one first: A disc in step only ever shows about a dozen different pictures. So each disc is drawn a dozen times as you come near, small, on one sheet, and then shown like a film: one picture for each frame, no 3D at all. The blur is one more picture, all of them mixed. Paint is a second small sheet on top. Between the stops the plaster stands still, which is one picture too. 0.45 million dots, one pass. Dropped first: the other discs in the distance. White figures on flat strong colours need no effects.
- **full:** The discs in 3D with the blur, the paint and the table at the end.
- **still:** The disc with its twelve copies as a picture, and beside the words the twelve poses as a strip.

## Speed today, on an M2

14 ms a frame on the M2, more than half a second on the weak phone, and one stop of 0.23 seconds on the way down when a disc is made ready.

**Most expensive:** The camera look: blur of what is far off, soft shadows and smooth edges, over the full picture in every frame.

Numbers of 29 December, phone size: first picture 2420 ms; script 3 / 5.3 ms, 4.9 to 232 while scrolling; frame gap 16.7 / 33.4, worst while scrolling 233; 46 draws, up to 142; 213,000 triangles, up to 425,000; 34 shaders; frozen while loading 635, longest 184; frozen while scrolling 232; script plus graphics 14.1 ms; 86 files, 293 kB; 7 canvases, 2.0 million dots; moving by itself 100 percent of the picture, changed by a tap 23.8

## Building it

- **Drawn today with:** True 3D (WebGL): white plaster figures on turning discs, shown only at the moments when a flash would show them
- **Needs of its own:** The six Botches in the middle of the discs, the sheet that folds into a bird, and paint on one single figure.
- **Files that change first:** `scene.js`, `disc.js`, `eye.js`, `views.js`, `change.js`, `signs.js`, `discs/writing.js`, `cast/botch.js`
- **Watch out:** Flicker can hurt people. The picture must never go bright and dark in turn; the only flash is one soft change of light, and none for those who asked for less motion.

## Done when

**Here, on any machine**

- [ ] No two pictures in a row differ in overall brightness by more than a tenth, except for the one change of light.
- [ ] Between two stops there is a moment when the disc stands still and all its copies can be counted.
- [ ] A tapped figure still carries its paint when you scroll back.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kinegram` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new can say afterwards that the figures do not move.
- [ ] On the Redmi A7 the figures run at an even pace, with no picture left out.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
