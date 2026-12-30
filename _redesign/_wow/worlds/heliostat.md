<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# heliostat

**Lift.** By Codex. Score today 11 of 20. Size M. Order: first two. Shared parts: swarm, flight, toys, levels.

It is the only one of Codex's worlds that is truly lit and alive, and it needs its mirrors to do the writing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 |

## Now

The name in polished steel letters on a frame above a desert field of mirrors that follow the sun. You scroll across it past a signal lamp, Botch and Fetch at a projector and a solar plane to an eclipse. A tap turns the letters over one after another, throws beams and sends a wave of light through the mirrors.

**Weak:** The mirrors do nothing for the name, and the beams go nowhere: no light ever lands on anything. On a phone the picture gets the upper third and a flat cream panel takes the rest, and that panel is as bright at the eclipse as at noon. Small text is in the phone's own typeface.

**Keep:** The mirror field between the stops, the wave through it, the letters that turn over, the eclipse, the glider, the three-dimensional Botch and Fetch, the very quick start.

## The idea

**A thousand mirrors throw a thousand round spots of sun on a dark cliff, and the spots are the name. Then the moon moves over the sun, and every single spot becomes a crescent, because each was a picture of the sun all along.**

- **First three seconds:** A black cliff before sunrise. The first ray hits one mirror, and one trembling round spot of light lands on the rock. Then ten, then hundreds, swimming over the wall, bumping, finding their places. By three seconds they burn as PRANAV GARG.
- **On the way down:**
  - Stop 1: the name of light on the rock, the field below it.
  - Between: low over the field. A mirror as tall as the phone tips and the sun crosses your eye.
  - Stop 2: the signal lamp. The cliff itself blinks the initials in slow Morse behind the talks, softly, under two blinks a second.
  - Between: Botch wipes a dusty mirror and one dark spot on the wall comes on.
  - Stop 3: the workshop; the lamp throws the apps on the rock.
  - Between: all spots run together on one point at the top of the tower, and it glows white-hot.
  - Stop 4: the glider climbs in that heat, five posts on a banner behind it.
  - Between: the light turns cold and sharp. Something has bitten a piece out of every spot.
  - Stop 5: thinner and thinner crescents, then dark, the black sun, stars. The links.
- **A tap:** The nearest mirrors turn, and their spots land under your finger, on rock or on words. One of them stays there. At the eclipse it is a crescent like the others.
- **Light:** One sun. Everything bright on the page is that sun thrown on by a mirror, and the pale rock behind the words takes part softly.
- **Depth:** Mirrors close under you, the tower, the cliff, the far mountains.
- **What makes it move:** Each mirror has two small motors: it turns, shoots a little past, settles. A spot moves twice as far as its mirror turns and has the shape of the sun.
- **The end:** Total darkness. One bead of sun breaks out, and the name leaps back on the rock, round again.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, spots of sun on a cliff, by day; the eclipse turns each into a crescent. Not to be mixed up with sunbeam, firefly, safari, patang, joust, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are stencils in front of the lamp. BEAM lights one window in the valley; wait for BEAMING and every window comes on.
- **crowd** (Magnet Mob): The crowd is spots of light running over the rock through gates marked +10 and x3. The magnet swings all the mirrors to one point, and the name goes dark.
- **rim** (AFTERARC): One sun spot bounces inside the ring of the signal lamp, the paddle is a curved mirror, the crystals are prisms that burst into colour.
- **grains** (Drizzl): Four colours of melted salt, which is what such towers really run on, pour glowing into a tank and heap up as they cool.

## Levels

- **light**, build this one first: Sky and cliff are baked and only tinted. 220 mirrors as flat plates with a small picture of the sky, 260 spots in one draw. Round or crescent is one number in the formula of a spot, so the eclipse is free. About 0.4 million dots. Posts and shadows of the mirrors go first. Bright spots on a black wall are strong on any phone.
- **full:** 1,000 mirrors, 1,000 spots with soft edges, dust in the beams, the shadow of the moon running over the valley.
- **still:** The wall, with a sheet of round spots that fades into a sheet of crescents.

## Speed today, on an M2

4.7 ms for a whole frame on the M2, which is about 190 ms on the weak phone. No freezes at all, first picture in a third of a second, only 56 kB. A model for the others.

**Most expensive:** The sky: noise, rays, stars and four mountain ridges worked out again for every dot of the screen in every frame, also where the panel covers it.

Numbers of 29 December, phone size: first picture 345 ms; script 1.7 / 2 ms; gap 16.7 / 18.2 ms; 16 draws, 39 thousand triangles, 4 shaders; frozen while loading 279, longest 279 ms; scrolling: script 2.8, worst 8 ms, gap 95th 18.2 ms, frozen 0, longest 0 ms, up to 96 thousand triangles and 22 draws; cpu plus gpu 4.7 ms; 1 canvases, 1.0 million dots; 36 files, 56 kB

## Building it

- **Drawn today with:** True 3D (WebGL): steel letters, a field of mirrors, machines and robots in a few batches, over a sky made by one long calculation
- **Needs of its own:** Placing each mirror's spot so that they make letters, and a spot shape that follows the moon.
- **Files that change first:** `scene.js`, `array.js`, `valley.js`, `air.js`, `eclipse.js`, `finish.js`, `site.css`
- **Watch out:** Too many overlapping spots become one white blur. Keep gaps between them so that the crescents can be seen.

## Done when

**Here, on any machine**

- [ ] Just before the dark at the last stop, a close-up of any single spot shows a crescent, not a dot.
- [ ] The panel behind the words gets darker as the sun goes.
- [ ] A tapped spot is still there at the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check heliostat` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] A whole frame costs less than 1 ms on the M2 at the light level.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
