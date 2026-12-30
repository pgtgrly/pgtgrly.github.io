<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# everygame

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 7. Shared parts: sheets, swarm, flight, levels, toys.

The idea is brilliant and exact, but its best picture, all ages side by side, passes almost unnoticed.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 | 1 | 2 | 0 | 1 | 1 | 2 |

## Now

Two bats and a white square on black, with the name in white dots. The rally never stops, and at every hit a ring of thick squares opens round the ball with a newer machine inside it: beam lines, eight colours, tiles, sliding layers, triangles, sunlight on grass. At the end everything goes out except the two bats and the ball.

**Weak:** The first screen is a bat-and-ball game people have seen for fifty years, and it holds still for a long scroll. The name stays a label on the back wall in every age. On a phone the text boxes hide the wall and half the court. A tap does nothing you can tell from the rally. The ten strips side by side, the best picture here, pass almost unnoticed. The apps are cartridges on a shelf.

**Keep:** The ring that opens at a hit, the ball that never notices, all ten ways of drawing, the captions, the ending in the dark.

**What was lost since 26 December, and what to give back:** The bat the visitor could move is gone, rightly; nothing else was lost.

## The idea

**One hit, and the same white square from the early 1970s flies through fifty years in one go. It breaks through the wall of each machine into the next newer one, ten in a row, and every one draws it, lights it and sounds it differently. The ball itself never changes.**

- **First three seconds:** Black. One white square crosses the screen. Where it hits the edge a letter is knocked in, hit by hit, ten hits in three seconds.
- **On the way down:**
  - Stop 1, early 1970s: the square lights nothing but itself.
  - Between: each hit opens the ring of the next machine, as now, and with every machine the square gives more light: a glow, a round spot, a hard shadow, a soft one.
  - Stop 2 day job, drawn by the beam; stop 3 talks, in tiles; stop 4 studio, in sliding layers; stop 5 writing, in triangles.
  - Between: the big hit. The ten machines stand one behind the other like ten rooms in a row, and you fly behind the square through all of them, wall after wall, each crash in the sound of its time.
  - Stop 6, today: a sunlit court with grass, real shadows, and a small white square that casts the hardest one.
  - End: the way back. The square turns round at the last wall, and the machines go out behind it, newest first.
- **A tap:** The square flies to your finger and is hit back from there. Where you touched, a patch of that decade stays burnt into the glass and can be seen in all the later ones.
- **Light:** The ball is the light, and each machine teaches it one thing more. On the way back it forgets them one by one.
- **Depth:** Flat in the first ages, then layers that slide, then a room with walls. In the big hit the ten machines are truly one behind the other, and their broken edges pass you on both sides.
- **What makes it move:** One ball, one speed, real bounces. Every wall breaks into pieces of its own kind: beams, squares, tiles, layers, triangles.
- **The end:** Two bats and a square on black again: the first screen, and now you know how far it has flown.

## The apps

- **fall** (Word Game Pop): Falling letter blocks drawn by the machine of this stop; LEG clears with a beep of the 1970s, LEGEND with the light of the last age.
- **crowd** (Magnet Mob): The crowd is small figures that change age as they run through the gates, blocks before x3 and round after it; the magnet pulls the letters of the name off the wall.
- **rim** (AFTERARC): The rally itself bends into a circle: the bat runs round the rim, and the white square breaks the crystals.
- **grains** (Drizzl): The grains are the picture dots themselves, which let go and pile up at the bottom of the screen.

## Levels

- **light**, build this one first: The first six machines run as they are: 160 to 320 dots wide costs nothing. The last four are painted once and slide. In the big hit each machine is one picture on a flat wall with a hole that opens, never more than three walls at once, and the pieces are 60 copies in one draw. Dropped first: soft shadows, then the pieces. A white square crashing through walls is clear on any phone.
- **full:** All ten machines, and the big hit with all of them one behind the other.
- **still:** Ten still pictures that open in rings as you scroll, with the square moved on top.

## Speed today, on an M2

The early machines are cheap. The late ones (scratched stone, grass, today's room) work out light per dot for the whole window, and each is built just before it is needed, which gives the freezes.

**Most expensive:** The two machines after 2005, and building them in the middle of a scroll.

Numbers of 29 December, phone size: first picture 1559 ms; script 0.7 ms (95th 6.7); one draw at the top; frozen while loading 234 ms; scrolling 1.6 ms (95th 12.6, worst 148), frozen 517 ms, longest 230; 4.3 ms for a whole frame on the M2; 59 files, 200 kB; 7 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Ten small game machines from 1972 to now, each with its own way of drawing, on one WebGL canvas, joined by a ring that opens round the ball.
- **Needs of its own:** A wall that breaks into the pieces of its own machine; a layer that remembers the burnt patches.
- **Files that change first:** `assets/site/show.js`, `assets/site/rally.js`, `assets/site/ages/gloss.js`, `assets/site/ages/light.js`, `assets/site/stage.js`
- **Watch out:** The first screen must be this world's own, so the letters are knocked in from the first second.

## Done when

**Here, on any machine**

- [ ] The name is complete three seconds after the first dot.
- [ ] The ball is the same white square, of the same size on the screen, in all ten ages.
- [ ] In the big hit ten walls break in the right order, and scrolling back mends them.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check everygame` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No freeze over 80 ms anywhere in a fast scroll on the M2.
- [ ] Somebody new says that the ball is the same one all the time.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
