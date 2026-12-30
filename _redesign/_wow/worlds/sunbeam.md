<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# sunbeam

**Built.** By Claude. Score before 18 of 20, now 19. Size M. Order: first two. Shared parts: lamp, sheets, swarm, toys, levels.

It is the bar for the other 146: the light has a cause, a victim and an ending.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 2 |

## Now

It is dark. A spark opens its eyes, hits a letter, and the whole name catches fire in under two seconds and throws shadows from hundreds of atoms. Scrolling flies that one piece of light out of the Sun, to Earth, into a leaf, under the ground, through a head and out to where galaxies spell the name again.

**Weak:** On a phone the leaf and the head are a strip of picture over a big dark plate, and only 7 to 14 percent of it moves. The app is its icon pressed in sugar; the arrow swaps the icon. A tap flashes and is forgotten. The boxed menu sits on the last sky. With five copies open the lamp switched itself off, and then it is a bright, ordinary cartoon.

**Keep:** The dark start, the doubling chain, shadows, the live scale bar, the dry lines at the bottom, the rays, both names, Fetch leaping from ball to ball.

**What was lost since 26 December, and what to give back:** Taken: the last throw ran the whole journey backwards in 4.6 seconds and ended in the name lighting again; now the page just scrolls up. Two flights are shorter, app pictures form in 0.53 instead of 1.9 seconds. Give back the rewind (0c1b145d scene.js, REWIND) and the slower building (leaf.js, BUILD).

## The idea

**The name is lit the way a Sun is: one atom lights two, two light four. At the edge of everything galaxies do the same, and one of them is there for every tap you made on the way.**

- **First three seconds:** Keep it as it is. Only bring it forward: the spark may move while the rest of the page is still loading.
- **On the way down:**
  - Stop 1: the Sun, the name, Botch with a drink
  - Between: the burning name shrinks to a dot in the core, then past the Sun at speed
  - Stop 2: planets clap; the light's shadow sweeps over each talk as it passes
  - Between: clouds, field, leaf, cell, without a cut
  - Stop 3: the sugar works, now lit by your light alone, the plate half as high
  - Between: potato, chips, a kitchen window
  - Stop 4: the head; the light runs from nerve to nerve in front of the post you read
  - Between: out of the window and out of everything
  - Stop 5: galaxies, the name, the last throw
- **A tap:** The light jumps there and what it hits lights its neighbours. A small lit dot stays, and is counted: each one becomes an extra bright galaxy in the last sky.
- **Light:** One lamp you steer, plus the name. Unlit things keep a tenth of their colour at the start, half later.
- **Depth:** Add one near layer: atoms, asteroids, leaf veins and clouds that pass big and out of focus in front of the words' edge.
- **What makes it move:** Balls push each other apart; the light is knocked off course five times a second; every round of the chain comes a little sooner than the last.
- **The end:** The last throw plays all of it backwards in under five seconds, from the sky into the head, the leaf, the Sun, and the name goes off again.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, each point lights the next two, a chain that runs away with itself. Not to be mixed up with firefly, safari, patang, heliostat, joust, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz drops sugar crates with letters. Take POT now for a puff, or let POTATO fill the belt and the whole works jumps.
- **crowd** (Magnet Mob): Green workers run through pores in the wall marked +10 and x3. The magnet is your light: all of them, and the loose crates, fly to it.
- **rim** (AFTERARC): The piece of light bounces inside the round window, a green dish slides round its rim, the crystals are sugar.
- **grains** (Drizzl): Sugar pours from the pipe in the colours of the four stacks, slides, and buries Fetch to the ears.

## Levels

- **light**, build this one first: Each place is painted once into a far and a near sheet and only moved and scaled. Atoms are 150 stamped balls in one draw. One lamp instead of three, its shadows from a roll of 256 by 64, one pass at 0.45 million dots, glow baked into the letters. Dropped first: rims, then speed blur. The dark start, the chain and the long shadows stay, and they are what people remember.
- **full:** As now, with the near layer and the rewind.
- **still:** The lit Sun as one picture; the flights as five pictures that grow through each other.

## Speed today, on an M2

Everything is painted again by the processor in every frame, then three full pictures are sent to the graphics card. The light itself is cheap for what it does: about 20 small passes.

**Most expensive:** Repainting hundreds of atoms and whole landscapes by script 60 times a second. On the Redmi that is 30 ms, and 200 in the flights.

Numbers of 29 December, phone size: first picture 1965 ms; script 4.9 / 6.9 ms a frame, 29.8 to 39 while scrolling; frame gap 16.7 / 17.6; 22 draws; 10 shaders; frozen while loading 273, longest 215; script plus graphics 5.8 ms; 50 files, 131 kB; 48 canvases, 5.2 million dots

## Building it

- **Drawn today with:** A flat 2D painting on three hidden sheets (far, near, what burns), lit by one real light in a small WebGL pass; without WebGL the same painting, unlit
- **Needs of its own:** The rewind, and the count of taps carried to the last sky.
- **Files that change first:** `stage.js`, `lamp.js`, `sun.js`, `leaf.js`, `scene.js`, `edge.js`, `site.css`
- **Watch out:** It must not be rebuilt into something else. Measure every change against the picture of today.

## Done when

**Here, on any machine**

- [x] Three taps on the way give three extra galaxies at the end.
- [x] The counter (SPEED.md, S0) passes at the light level.
- [x] `worlds check sunbeam` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The name is fully lit within two seconds of the first picture, on the Redmi too.
- [ ] The last throw ends in the lit name in under five seconds and stops at once when somebody touches the page.
- [ ] The lamp stays on for a whole visit on a five-year-old laptop.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 30 December 2026

**Score now 19 of 20.** By eye, on pictures and slowed-down runs from a computer without a graphics card.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 |

Depth stays at 1: the leaf and the head have nothing near the eye that passes out of focus, and on a phone their picture is still a strip above the words.

**Beyond the plan.** Everything is painted anew, with the finish of a very good explainer film: round shading, a rim of light, soft mist between the layers, and clear shapes. The characters, planets, plants, rooms and machines are our own. No sheets are baked for the light level: the phone paints the pictures of the four ways itself, in small pieces while nothing else goes on, so there is nothing to download.

**Counted here at the light level** (360 by 820, processor slowed 6 times): words after 0.2 s, first picture 0.7 s, longest standstill 207 ms while loading, 109 while scrolling, 58 on the way back; 5 programs, none late; 0.59 million dots, nothing sent; 1.6 million dots of canvas.

**At the full level** a picture costs 2 to 3 ms of script at the places and 3 to 7 on the ways, on this machine. What the graphics card needs for it could not be measured here.

**Not tested, for PG on a Mac and a phone:**

- [ ] How it runs on any real graphics card, at either level, and whether a phone that is too slow for `full` steps down in time.
- [ ] Safari and Firefox.
- [ ] The way back: does it end in the lit name in under five seconds, and stop at the first touch? Here it took 4.5 seconds at the light level.
- [ ] The sounds and the music by ear, also the lever, which is a pop now and no fuse.
