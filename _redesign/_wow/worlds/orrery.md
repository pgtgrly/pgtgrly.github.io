<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# orrery

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 5. Shared parts: flight, sheets, lamp, toys, levels.

One of the best looking of Codex's worlds, and it has the right subject for a real shiver: a moment that comes once in thousands of years.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |

## Now

A brass planet clock with PRANAV above and GARG below on two ivory arcs. Planets go round a glowing sun, cogs turn at the edge, and a tap pushes a moon across the sun until only a ring of light is left. Below: a globe, Botch and Fetch at a workbench, a dial that draws star pictures, and shutters that open on the night.

**Weak:** The sun shines on nothing: brass, letters and planets are painted with a fixed light. The name is engraved on the frame, and the planets do not know about it. Five round jewels in a row, one above each list, on the same blue. Botch and Fetch sit and hold tools. The eclipse is over after two seconds and changes nothing.

**Keep:** The eclipse with its ring, the metal and enamel, the globe, the star pictures, the shutters, the midnight blue.

## The idea

**Every letter rides its own planet, each at its own speed. Once in thousands of years they stand in one line, and for one breath they read PRANAV GARG.**

- **First three seconds:** Ten small worlds race round a sun on brass arms, a mess of letters, a year counter whirring. The slow ones wait, the fast ones catch up, the wheels groan. Clack: one straight line through the sun, the name, a bell. Everything holds its breath.
- **On the way down:**
  - Stop 1: The line stands. The counter shows this year.
  - Between: Scrolling is the crank. The name drifts apart at once, the fast letters first. You ride along on one arm while cogs as wide as the phone turn past.
  - Stop 2: The ball with the N comes close and is a globe. Three cities light up, three talks.
  - Between: You jump to the next arm, its shadow runs over you.
  - Stop 3: The great wheel. Fetch runs inside it like a hamster and drives the whole sky, Botch oils. The apps hang here as four moons.
  - Between: Further out it gets colder and slower.
  - Stop 4: Five comets, five posts, tails away from the sun.
  - Between: The counter races through thousands of years.
  - Stop 5: The edge. You look in towards the sun.
- **A tap:** A thread of light springs from the planet you tapped to its neighbour. As they go round, it draws a flower, as Venus and Earth really do, five petals in eight years. The flower stays in the sky.
- **Light:** Only the sun. Every ball has a day side and a night side and throws a long shadow outward, over the brass and over the words.
- **Depth:** Cogs and arms close in front of you, planets in the middle, stars that hardly move.
- **What makes it move:** The nearer to the sun, the faster. That one rule breaks the name and brings it back.
- **The end:** Fetch stops to look up, so the great wheel stops. The planets stand in line again, but this time you are standing at the end of it. One ball slides behind the next, ten discs, and the last one covers the sun. The page goes dark, a ring of fire, your flowers around it. Next time: in 3,322 years.

## The apps

- **fall** (Word Game Pop): Small moons with letters drop into a brass cup and stack. MOON is one bell; wait for MOONBEAM and a ray shoots through all of them across the page.
- **crowd** (Magnet Mob): Brass astronomers march along an arm through number gates, +10 and x3. The magnet is a dark planet of lodestone: all moons leave their arms and stick to it.
- **rim** (AFTERARC): It is at home here: a ball inside the outer ring, a crescent moon on the rim as the paddle, the jewels of the ring as crystals.
- **grains** (Drizzl): Sand runs from an hourglass and buries the sun; while it runs, the years run.

## Levels

- **light**, build this one first: A ball is one round cut-out with its letter and a dark half laid over it, turned away from the sun. Ten of them, four wheels, one baked sky, 0.4 million dots, one pass. A shadow is a dark stripe. Dropped first: stars, then small cogs. The end is a black disc with a ring of light, almost free, and the strongest picture of the page.
- **full:** Real balls, long shadows, cogs with thickness, the view from the end of the line.
- **still:** Two pictures, the line and the ring, faded into each other.

## Speed today, on an M2

Runs well when it stands. Each new jewel is painted as you arrive, a third of a second on the M2, about two seconds on the weak phone.

**Most expensive:** Painting planets and enamel dot by dot in the middle of a scroll, and keeping 73 pictures of them.

Numbers of 29 December, phone size: first picture 1311 ms; script 1.1 / 6.1 ms, up to 331 while scrolling; gap 16.7 / 18.6; frozen while loading 189; scrolling frozen 692, longest 332 ms; 113 drawing steps; 73 canvases, 9.7 million dots; 35 files, 104 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** A timetable for ten orbits that brings them into line exactly at the first and last stop, whatever the visitor's speed.
- **Files that change first:** `eclipse.js`, `planets.js`, `wheels.js`, `drive.js`, `movement.js`, `scene.js`
- **Watch out:** Ten letters and a sun in a row are small on a phone. There the line stands upright, PRANAV above the sun and GARG below, and somebody new must read it in two seconds.

## Done when

**Here, on any machine**

- [ ] The name is in line at three seconds and stays until the first scroll.
- [ ] Every ball is bright on the side of the sun at every stop.
- [ ] The flowers drawn by taps are still there around the ring at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check orrery` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No freeze longer than 50 ms when scrolling straight down on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
