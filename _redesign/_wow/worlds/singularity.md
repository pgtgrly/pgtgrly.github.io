<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# singularity

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 8. Shared parts: sheets, flight, toys, levels.

The physics is real and stunning, but the hole never touches the one thing the page is about.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 2 | 1 | 1 | 0 | 2 | 1 | 2 |

## Now

The name in ice letters hangs over a black hole with a glowing disc, and a small bent copy of it shows below. Scrolling takes you past Botch with a clock, over an icy moon, through rubble that carries the posts, into the dark and out into a white world where everything is a negative.

**Weak:** For the first two and a half seconds it is a plain name on black. The name is lettering above the hole; the hole does nothing to it but a small echo. A tap on the first stop does nothing you can see. Between the writing and the end there are three almost black pictures. On the phone everything is soft, because it draws fewer dots to keep up.

**Keep:** The true bending, the disc that is bright on one side, the two clocks, the ridge of the moon, the sky that closes to a circle, the white way out.

**What was lost since 26 December, and what to give back:** You fall through the light three to four times as fast, and an app bends into the disc in 0.55 instead of 1.9 seconds. Give back the slow way through (0c1b145d, fall.js and show/gasmark.js).

## The idea

**Something black and unlit drifts across the plain printed name. You see it only by what it does: letters swell, split and run round it, until PRANAV GARG is one closed ring. Then it moves on and they stand straight again.**

- **First three seconds:** The page's own white name on black is there at once. After half a second it bulges from the left. At 1.6 seconds the hole is dead centre and the name is a ring, held for a breath. At 2.6 it has sunk to its place, and the gas it dragged along catches fire and lights the letters.
- **On the way down:**
  - Stop 1: the lit name over the hole
  - Between: stars slide outward, Botch's clock passes close enough to read
  - Stop 2: Botch and Fetch on two orbits, their clocks no longer agree
  - Between: the blue ridge of the moon comes up like a morning
  - Stop 3: talks on the moon, the hole filling half its sky
  - Between: the moon is pulled long, cracks, and becomes slabs
  - Stop 4: the posts on the slabs
  - Between: the sky closes behind you to a circle, and the name is wound round its rim
  - Stop 5: out through white, black letters unwinding from a ring
  - End: links, and the way back in
- **A tap:** A pebble leaves your finger, stretches to a thread and goes in. A ripple bends the whole picture, name included, and the disc flares. The hole is a little bigger afterwards, and stays so.
- **Light:** Only the disc. Its near side comes at you and is blue-white, the far side runs away and is red.
- **Depth:** Rubble and a clock pass at arm's length, the hole in the middle, stars that bend but never come nearer.
- **What makes it move:** Light falls too. How far a dot is moved depends only on how near it is to the hole, so one short table does all of it.
- **The end:** The ring from the first two seconds comes back in negative and opens into the name, on white. You fell through your own first picture.

## The apps

- **fall** (Word Game Pop): Ice letters fall past you. MASS goes in with a wink; wait, and MASSIVE goes in together and the whole sky rings.
- **crowd** (Magnet Mob): Tiny astronauts file round the hole. Bent light shows each one twice, then six times: the gates are real. The hole is the magnet.
- **rim** (AFTERARC): The ring of light is the ring, a moon is the paddle, a comet the ball, slabs of ice the crystals.
- **grains** (Drizzl): Gold dust poured from your finger winds itself into the disc. Scroll tips the disc and it pours over the edge.

## Levels

- **light**, build this one first: One pass at half size, five look-ups a dot and no loop: the bend table, the baked star sky, the name, the disc as a baked strip that turns faster inside. Glow is painted into the strip. Botch, Fetch and rubble are a few cut-outs on top. Dropped first: the second image of the disc, then the jets. Bent letters look the same at half size, so the best moment costs nothing extra.
- **full:** As now, with the new opening. Bake the disc and the moon, drop two of the glow steps.
- **still:** Three baked pictures of the name: straight, ring, lit; cross-faded and slowly scaled.

## Speed today, on an M2

A whole frame needs all the time there is, even on the M2 with a million dots. The light paths are worked out anew by script as you move.

**Most expensive:** The one shader that follows every dot's light, and draws letters, robots, disc and sky inside it.

Numbers of 29 December, phone size: first picture 2494 ms; script 0.6 / 4.5 ms, 9.2 to 20 while scrolling; frame gap 16.7 / 283; 13 draws; 18 shaders; frozen while loading 1230, longest 570; script plus graphics 16.2 ms; 66 files, 128 kB; 3 canvases, 0.9 million dots

## Building it

- **Drawn today with:** One big shader follows real bent light round the hole for every dot, then a chain of 13 full-screen steps adds glow and film
- **Needs of its own:** The small lens pass (a table of bends by distance), which other worlds could use for glass and drops.
- **Files that change first:** `fall.js`, `scene.js`, `glsl/scene.js`, `space/light.js`, `space/letters.js`, `show/show.js`
- **Watch out:** The passing hole must be slow enough to understand; under one second it looks like a glitch.

## Done when

**Here, on any machine**

- [ ] At 1.6 seconds the name forms one closed ring at 390 and at 1440 wide.
- [ ] A tap shows an answer in the next picture, and the hole is measurably bigger after five.
- [ ] No stretch of the page is black for more than half a screen of scrolling.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check singularity` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody who has never seen it says 'it bent the name' after three seconds.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
