<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# globes

**Lift.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 10. Shared parts: lamp, sheets, grid, flight, toys, levels.

Everything for the big surprise is already built, it only happens at the wrong place and to too few people.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

A dark workshop with one warm lamp. On the wall the name is bent out of copper pipe and hung with well over a hundred snow globes, a different tiny world in each. Scrolling goes along the bench, into a store room full of globes, to the window and to a last big globe that holds this very room. A tap takes a globe down, a second tap makes it snow in it.

**Weak:** It takes nearly five seconds to appear even on a fast Mac. On a phone a globe in the name is as big as a fingernail, so nobody sees that there are worlds in them. Between the studio and the store room there is a cut and a black door frame. The best thing, going into the last globe, hides behind a small button at the very end. The apps are three carvings that turn.

**Keep:** The one warm lamp. The name on copper pipe. The glass that turns the room upside down. The store room whose lamps run away into the distance. The second Botch, as big as a house, who stands outside the window and does exactly what the small one does.

**What was lost since 26 December, and what to give back:** The room no longer sways with you, and the stops are shorter (135 percent of the window instead of 210). The far globes are now one picture made beforehand, which loads much better: keep that. Give the movement back through the lamp that swings, not through swaying.

## The idea

**You tap, and it is not a globe that shakes. The whole room does. Glass rings along the wall, the lamp swings, Botch and Fetch fall over, and it starts to snow indoors. You are in a snow globe too, and the snow you make stays.**

- **First three seconds:** Dark. The lamp comes on, and its light wakes the globes one after another until the name stands there. Last comes the big one on the bench, and in it a lamp the size of a pinhead goes on a moment later. Then one single snowflake falls through the room. Fetch watches it land.
- **On the way down:**
  - Stop 1: the name on the wall
  - Between: you go through between the globes, each one as big as your face for a moment, with the room upside down in it
  - Stop 2: the bench and the studio
  - Between: no door frame. You go through a globe: the water closes, and you come out among the shelves
  - Stop 3: the day job: the store room, lights running away down the passage
  - Between: a flake drifts along beside you
  - Stop 4: the talks on the window sill. Outside, very close, a huge friendly eye
  - Between: along the bench, through the snow you have made
  - Stop 5: a row of globes, one for each post
  - Between: the room gets narrower, the edges begin to bend
  - Stop 6: you go backwards out through the glass
- **A tap:** The room gets a jolt from the side you tapped. It snows for a quarter of a minute and stays lying: on the bench, on top of every globe, on Fetch. Each tap adds more. In the last globe on the bench the same thing happens at the same moment.
- **Light:** The one lamp. After a jolt it swings, and every shadow on the wall swings with it.
- **Depth:** Flakes and globes close to your face, the bench in the middle, the giant outside in the evening.
- **What makes it move:** It is water, not air: flakes whirl up with the jolt, turn with the swirl, sink slowly, and slide off round glass. They pile up where they land.
- **The end:** Outside the glass stands the same bench under the same lamp, only bigger. The globe you were in is on it, with your snow still falling round the name. Big Botch looks at it with his head on one side. Then the first flake falls out here, too.

**Keep it apart from its neighbours:**

- You end inside a smaller copy: here, the room itself is shaken, it never gets smaller. Not to be mixed up with town, zoom ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters sink through the water with the snow. SNOW just settles. Wait for SNOWMAN and they roll into three balls that get up and put on Botch’s magnifying glass.
- **crowd** (Magnet Mob): Tiny skaters run through gates of two fir trees, +10 and x3, until the ice is full. The magnet is held against the glass from outside: brushes, pins, tins and the bench tools all fly to that side and stick.
- **rim** (AFTERARC): A glass bead bounces inside a brass ring, a curved splinter of globe is the paddle, frost flowers on the glass are the crystals.
- **grains** (Drizzl): Four bags of glitter pour into one globe, white, gold, red and blue. They lie in layers, and scrolling tips the globe so that they slide.

## Levels

- **light**, build this one first: The room is made beforehand by the same code, three times for each stop: lamp in the middle, left and right. Mixing the three makes the light swing for the price of one picture; only this stop's and the next one's are kept. The globes on the wall are 146 round cut-outs from one sheet, in one draw. 800 flakes in one draw, and a row of 128 heights for the snow that lies. 0.45 million dots. Only the globe in your hand is real 3D, at 128 dots. Dropped first: the room upside down in the glass, then half the flakes. A dark room, one lamp and falling snow lose nothing by being simple.
- **full:** As now, with the lamp that swings and snow that piles up.
- **still:** One picture for each stop, with snow as a light sheet that slides down over it.

## Speed today, on an M2

Slow to arrive: 4.7 seconds to the first picture and 3.6 of them frozen, one stretch of two seconds. On the weak phone that is more than twenty seconds. After that it needs 10 ms a frame, at half size already.

**Most expensive:** Building dozens of tiny worlds piece by piece, with their soft shade, before anything shows, and 112 shaders.

Numbers of 29 December, phone size: first picture 4748 ms; script 0 / 158.8 ms, 4.7 to 49 while scrolling; frame gap 16.8 / 316.7, worst while scrolling 367; 202 draws, up to 281; 664,000 triangles, up to 949,000; 112 shaders; frozen while loading 3643, longest 2044; frozen while scrolling 50; script plus graphics 10.1 ms; 75 files, 515 kB; 1 canvases, 0.5 million dots; moving by itself 99.8 percent of the picture, changed by a tap 99.9

## Building it

- **Drawn today with:** True 3D (WebGL): a workshop at night, with real little rooms inside glass that bends what you see
- **Needs of its own:** Snow that remembers where it lies, shared by the room and by the small room in the last globe.
- **Files that change first:** `room/snow.js`, `room/touch.js`, `room/lamp.js`, `room/way.js`, `stops/last.js`, `glass/mini.js`, `scene.js`, `tiny/*.js`
- **Watch out:** A shaken picture can make people feel sick. One jolt, half a second, at most a fiftieth of the width, and none for people who asked for less motion.

## Done when

**Here, on any machine**

- [ ] A tap at any stop shows snow in the air within half a second, and more snow lies at the last stop than at the first.
- [ ] The last globe shows the same amount of snow as the room.
- [ ] There is no black picture anywhere on the way down the page.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check globes` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The first picture stands within three seconds on the Redmi A7.
- [ ] After one tap somebody new can say where they are: in a snow globe.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
