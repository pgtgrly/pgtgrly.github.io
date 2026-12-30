<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pinball

**Is there, needs polish.** By Claude. Score today 13 of 20. Size L. Order: wave 10. Shared parts: lamp, sheets, flight, levels, toys.

This is one of the few worlds you would call somebody over for; it needs one secret and a living table.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 2 | 1 | 0 | 1 | 1 | 1 |

## Now

A wooden 1970s pinball table shot close with warm lamps. The name is orange plastic letters lit from below, and scrolling sends a steel ball down the table with the camera close behind it, past ramps, targets and a robot dog, until the whole machine stands in a dark room.

**Weak:** The way between the stops is thrilling, but the stops are parked: under 5 percent of the picture moves, and a blue sign covers the top half of the phone. Tapping the table changes 1 to 8 percent. The four apps are four badges on the same spot. A white burnt-out blob covers part of the name on the first screen, on phone and desktop; it was not there on Dec 26. The end is a pretty photograph, not an event.

**Keep:** The table, the lamps that go out slowly, the ball with the room in it, the flights between stops, the robots, the finished machine in the dark.

**What was lost since 26 December, and what to give back:** The game is gone, rightly. The camera follows about three times as fast (ride.js, 14 where 0c1b145d had 5): give the slower follow back, it had weight. Find and remove the white blob near the ball at the start.

## The idea

**The ball drops into the hole and you fall in after it: under the wood is a whole cathedral of wires, bells and brass coils, where the name glows backwards through the ceiling, and Botch and Fetch are running from lever to lever, working every single lamp and bumper by hand.**

- **First three seconds:** Dark. One coin falls, a relay clacks, and the ten letters light one after another as the ball rolls over them, each with its own bell.
- **On the way down:**
  - Stop 1: the lit name; the ball waits against the first post.
  - Between: the ride through the bumpers, as now.
  - Stop 2 day job, stop 3 talks: as now, but the table keeps playing itself behind the sign.
  - Stop 4, writing: the ball knocks down the five targets, circles the hole and drops.
  - Between: a fall past the edge of the wood into warm dust and lamp light; the picture turns upside down once.
  - Stop 5, studio: the underside. Each of the four apps is one of its machines.
  - Between: a brass kicker fires the ball and you back up through the hole.
  - Stop 6, end: the whole machine, now with its front door open and the two of them waving in the lamplight inside.
- **A tap:** The nearest coil fires: a thud, a spark, the lamp above it stays lit for good. By the end the table is as bright as you made it.
- **Light:** Every light is a lamp of the table; below, the name's own glow comes down through the holes, and the rolling ball passes over it as a round shadow.
- **Depth:** Wire bundles brush past the lens in front, the workers are in the middle, the glowing ceiling with the ball's shadow lies behind.
- **What makes it move:** The steel ball that is already there, plus coils that pull, springs that throw back and bells that swing.
- **The end:** All lamps you lit run once round the table in a wave and the letters ring their ten bells again, in the order of the opening.

## The apps

- **fall** (Word Game Pop): The letters are score drums on one shaft; SHOW stops with a small bell, SHOWER rolls over and sets off the whole chime box.
- **crowd** (Magnet Mob): The crowd is dozens of small steel balls rolling through brass gates marked +10 and x3; the magnet is a big table coil that sucks up balls, screws and the bells' clappers.
- **rim** (AFTERARC): The ring is the underside of a bumper, the paddle a copper contact that slides round it, the crystals its glass lamps.
- **grains** (Drizzl): The grains are coins that pour from the coin chute and slide in heaps of copper and silver over the relays.

## Levels

- **light**, build this one first: Each stop is the table's own render saved at load as a picture with depth, in two states, lamps on and lamps off; the lamps fade by mixing the two. The ball, the robots and the levers are the only live 3D, about 8,000 triangles. The rides are three pictures sliding at different speeds with a speed smear. Under 0.45 million dots, one pass. Mirror and blur go first.
- **full:** As now, plus the underside.
- **still:** The lit and the dark table cross-faded by the scroll, with the ball as a small moving picture.

## Speed today, on an M2

Script is light. The graphics card draws the table three times (itself, its mirror image, the ball's view of the room), then blurs it with 44 samples a dot and adds six sizes of glow.

**Most expensive:** The focus blur after the scene, at full floating-point colour.

Numbers of 29 December, phone size: first picture 2023 ms; script 0.1 ms (95th 2.6); 22 draws, 406,872 triangles, 30 shaders; frozen while loading 347 ms; scrolling longest freeze 63 ms; 10.3 ms for a whole frame on the M2; 64 files, 142 kB; 7 canvases, 0.8 million dots

## Building it

- **Drawn today with:** One real 3D table (407,000 triangles in 22 draws) with lamp light baked once, then camera focus blur, bloom and film, in hand-written WebGL.
- **Needs of its own:** The underside of the table as a model, and a way to save a stop as two pictures.
- **Files that change first:** `assets/site/stops.js`, `assets/site/ride.js`, `assets/site/parts.js`, `assets/site/lens.js`, `assets/site/show.js`, `assets/site/toys.js`
- **Watch out:** The underside must be readable at a glance on a phone, so keep it to six big things.

## Done when

**Here, on any machine**

- [ ] No white blob on the first screen in ten loads.
- [ ] From the hole to the underside there is no cut.
- [ ] Every tap leaves a lamp on, and it is still on at the end.
- [ ] The sign never covers more than 45 percent of a phone.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check pinball` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
