<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# mainframe

**Lift.** By Claude. Score today 13 of 20. Size L. Order: wave 12. Shared parts: flight, swarm, toys, levels.

One of the richest places on the site, still waiting for its one event, and far too heavy for a cheap phone.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 1 | 1 |

## Now

You dive into the screen on Botch's desk and are in a night city where the name stands as ten towers of lit glass, with posts running up inside them. Scrolling drives you along an avenue of light trails to a roof with dishes at dawn, a stack of screens, a street corner with the app signs, and back out to the desk by day.

**Weak:** The picture is splendid, but nothing happens in it: the towers stand, and a tap only colours a street. On the phone the words sit on big dark cards, at the roof and the desk the lower half is plain black, and the corner stop hides the avenue. The apps are neon outlines of their icons. The desk at the end is a quiet page of links.

**Keep:** The glass name, the writing inside the towers, the avenue, the dive into the screen and the way out of it, Fetch as guide, the grain of an old film.

**What was lost since 26 December, and what to give back:** The flight from app to app takes 0.43 seconds instead of 1.25, so you jump rather than fly. The ride between stops is squeezed into the middle half of the way. The cards made the words readable and cost half of the phone's picture. Give back the slow flight (0c1b145d, assets/site/corner.js, FLY) and the full ride (ride.js); keep the cards but make them clear glass.

## The idea

**The city sorts itself. Towers swap places by height, beeping, faster and faster, until the whole skyline is one staircase of light, and you ride up it and out of the screen.**

- **First three seconds:** The dive into the screen, but the name stands in the wrong order. Two towers lift off, swap with a clack and a beep, two more, faster, the tall ones low and the short ones high in tone. The last one lands as you arrive: PRANAV GARG.
- **On the way down:**
  - Stop 1: The name.
  - Between: Down into the avenue. Left and right, houses hop over each other as you pass.
  - Stop 2: The first tower and what is written in it.
  - Between: Fetch runs ahead, a tower's corner in his mouth, and drags it to its place.
  - Stop 3: The roof at dawn, the talks.
  - Between: Traffic below sorts itself by colour.
  - Stop 4: Five screens change places until the newest post is on top.
  - Between: Under the signs, slowly.
  - Stop 5: The corner, the four apps.
  - Between: The great sort. Three hundred towers, driven by your scroll, one long rising tone.
  - Stop 6: Up the staircase, through the glass, out on the desk.
- **A tap:** The tower you tap jumps out, flies to its right place and lands with its own note, and all others move up by one. It keeps your colour. Whoever taps enough has sorted the city by hand.
- **Light:** The name is the lamp, and every tower that lands sends a ring of light down the wet street. At the end daylight falls into the picture from the desk outside.
- **Depth:** Towers fly over your head, the avenue runs under you, the staircase grows behind it all.
- **What makes it move:** One rule: if your neighbour is shorter, change places. From that alone comes the order.
- **The end:** On the desk lie seven pencils in a mess. Fetch looks at them, swaps two, and they are in order. Botch claps.

## The apps

- **fall** (Word Game Pop): Glass blocks with letters fall on the street corner. NET blinks out; wait for NETWORK and the lights of the whole city go off and on again.
- **crowd** (Magnet Mob): Little glowing programs run down the avenue through gates, +10 and x3. The magnet bends every light trail in the streets towards it.
- **rim** (AFTERARC): A spark bounces round a traffic circle, a curved neon tube catches it, the crystals are glass towers that shatter.
- **grains** (Drizzl): Letters pour out of a tower like sand, pile up in the street and slide round the corner.

## Levels

- **light**, build this one first: 160 towers as plain boxes that hide what is behind them, two lit sides, the writing baked into one picture, all in one drawing step, about 0.45 million dots, one pass. Glow and mist are painted in, light trails are a picture that slides. Moving a tower is one number, so the sort is as cheap as standing still. Dropped first: the wet street, then far blocks. A black staircase against a pink sky is as strong as glass.
- **full:** As now, plus the sort.
- **still:** Six pictures from the same code. The name is sorted by moving ten cut-outs.

## Speed today, on an M2

Smooth on the M2 with little to spare. The same frame would take about half a second on the weak phone.

**Most expensive:** Glass towers seen through each other, several layers for every dot, and after that focus blur, glow, streaks and grain over the full picture.

Numbers of 29 December, phone size: never says it is ready; script 5.3 / 6.6 ms, 8.5 while scrolling; gap 16.7 / 18.4; frozen while loading 376, longest 222; 30 draws and 19,000 triangles standing, 125 draws and 386,000 while scrolling; 24 shaders; script plus graphics 11.6 ms; 50 files, 338 kB; 3 canvases, 0.8 million dots

## Building it

- **Drawn today with:** True 3D (WebGL2): glass towers with writing inside, seen through each other, then a chain of film effects
- **Needs of its own:** The order of swaps worked out beforehand, so that scroll can run it forwards and backwards. A second, simple material for the towers.
- **Files that change first:** `mainframe.js`, `ride.js`, `corner.js`, `city.js`, `glass.js`, `film.js`, `name.js`, `room.js`
- **Watch out:** Too many towers moving at once is only noise. At most twelve are in the air at any time. Three hundred towers that only change places with a neighbour need over 20,000 swaps, so in the great sort they move as about 24 blocks, already in order inside.

## Done when

**Here, on any machine**

- [ ] The name is in order at three seconds, on a phone too.
- [ ] Scrolling back takes the staircase apart again without a jump.
- [ ] At the end every tower is taller than the one before it.
- [ ] The world says that it is ready.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check mainframe` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the great sort holds 30 frames a second.

**After building:** new score, date, and what was not tested.
