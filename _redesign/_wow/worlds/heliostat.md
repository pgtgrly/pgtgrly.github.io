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

- [x] Just before the dark at the last stop, a close-up of any single spot shows a crescent, not a dot.
- [x] The panel behind the words gets darker as the sun goes.
- [x] A tapped spot is still there at the last stop.
- [x] The counter (SPEED.md, S0) passes at the light level.
- [x] `worlds check heliostat` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] A whole frame costs less than 1 ms on the M2 at the light level.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 30 December 2026

**19 of 20**, by the one who built it, from still pictures and rows of pictures in time. Nobody else has scored it yet.

| Test | Before | Now | Why |
|---|---|---|---|
| Opening | 1 | 2 | One ray, one mirror, one spot on a black cliff. Then ten, then all of them climb and are the name within three seconds |
| Name | 1 | 2 | It is made of light on rock, and it is the thing that changes all the way down |
| Journey | 1 | 2 | One camera path. The mirror as tall as the window, the wiped mirror, the tower and the field of crescents are between the stops, not at them |
| Light | 1 | 2 | One sun. The rock behind the words is lit by it and falls to about a quarter of its light before the dark |
| Depth | 1 | 1 | Mirrors, lamp and glider pass close. The cliff itself is a flat wall with painted relief, and only the full level shifts it a little |
| Alive | 1 | 2 | Fetch hunts a spot by his own rules: speed, weight, a jump that misses. The spots climb to the tower while you only watch, and the toys play by themselves. The weak place is the name: once it stands, its spots only tremble |
| Tap | 2 | 2 | The nearest mirrors turn, spots gather under the finger, one stays, and it is there as a crescent at the last stop |
| Payoff | 1 | 2 | Shadow over the rock, black sun, stars, lamps in the cliff, then one bead of sun and the name leaps back |
| Cast | 1 | 2 | Botch wipes the mirror that lights the middle of the sunflower. Fetch jumps against its post, the light swings away, and Botch has to set it right. At the end Fetch sits before the black sun and leaps at the bead |
| Retell | 1 | 2 | The one where every dot of the name turns into a crescent, because each was a picture of the sun |

**The counter at the light level:** nothing over a limit. Words after 0.3 s, picture after 1.3 s, longest standstill 91 ms while loading and 80 ms while scrolling, 75 ms after a tap, script 5.5 ms with the processor slowed six times, 8 programs, none linked late, 0.45 million dots, nothing sent or copied while running, 0.52 million dots of canvas.

**What it is made of:** `flight.js` and `swarm.js`, now in the shared parts. 260 spots and 220 mirrors at the light level, up to 1,000 of each at the full one, but about 420 spots on a phone, where more would run into each other. Rock and sky are worked out once while loading. After that one pass over the whole window draws rock, floor, sky, sun and moon. The first and the last stop take four draws at the light level, the apps 14.

**Different from the plan, and why**

- The letters that turned over are gone with the steel letters. Mirrors turn instead, and their spots move.
- No panel behind the words any more. They lie on the rock with a soft shade, and the posts are on a banner that the glider pulls.
- The giant mirror stands in the valley from the start. It doesn't rise up on the way.
- The flash of the first bead and its glare are in the same pass as the sky, not in one of their own.
- The moon doesn't wait. At the last stop it goes round in 40 seconds, dark for seven of them, and a tap moves it on.
- Magnet Mob's magnet pulls the spots of the frame round the app. The name is not in sight there, so it can't go dark.
- Still is not one wall with two sheets. It is nine held pictures along the path, and the change from one to the next goes through dark.
- The spots don't run together on the tower at once. They leave the app one after another, run along the foot of the rock, climb, and go once round the head. The tower is as bright as the share of them it has. Both levels do it, the light one with 64 on their way at a time and the full one with 210.
- Fetch chases a spot of sun, which was not in the plan: on the ground before the talks, at the foot of the rock, beside the clean mirror, and on the edge of the cliff at the last stop. A tap there sends him under the finger. Both levels have it. In the still one he sits and looks at the spot.
- At the last stop the letters are looser than at the first, so that each crescent has some dark round it.

**Not tested:** the time on any graphics card, the M2 and the weak phone included, so both boxes above stay open. Safari. A real phone. The sounds by ear. How the opening feels when somebody sees it for the first time.
