<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# yarn

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 4. Shared parts: sheets, softname, toys, levels.

The material is already wow; it needs one great gesture and a reason for the long way down.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 0 | 2 | 1 | 1 | 1 |

## Now

The name in fat knitted letters lies on a giant hand-knitted blanket with a crocheted kitten and a ball of wool. The needles knit the next stripe as you scroll: a jumper, a bomb with Botch and Fetch, sock puppets, a darned hole, sheep on a green meadow.

**Weak:** It starts with a sheet of teal dots and waits. With the hand off the screen one to four percent of the picture moves. Every stop is a toy on a blanket with a paper label below it, seen from the same height. Botch and Fetch are thumb-sized finger puppets beside a bomb. An app is a pattern worked into the round mat, plus an empty dashed box in the label.

**Keep:** The wool. People will want to touch it. The name that unravels letter by letter when you tap the tag, the jumper that changes its colours, the sock puppets, the kitten, the window shadow.

**What was lost since 26 December, and what to give back:** Little was lost here. The name now unravels on a tap, which is better than the drag. Nothing to take back.

## The idea

**After the last stitch the camera backs away, and goes on backing away: the blanket you came down was a scarf, with a stripe for every stop, and Botch is wearing it.**

- **First three seconds:** Bare teal wool. The kitten bats the ball across, the strand behind it jumps up and knits itself into ten fat letters, first slowly, then too fast to follow, and the last loop snaps tight. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name
  - Between: low over the knitting, stitches as big as pillows rush under you and the needles cross overhead like beams; behind you the name comes undone and its wool is what the next thing is made of
  - Stop 2: the jumper
  - Stop 3: the bomb, Botch and Fetch
  - Stop 4: three sock puppets who read out the talks
  - Stop 5: the posts, and a moth that eats a hole until you darn it
  - Stop 6: the meadow with sheep
  - Last: cast off, and back away
- **A tap:** A stitch drops. A ladder runs down that column with a ticking sound until it reaches the next stripe, and the kitten jumps after it. The ladder stays, and you find it again in the scarf.
- **Light:** Low window light that rakes across the stitches, with the shadow of the frame moving as you go down.
- **Depth:** Needles and the ball pass close, the floor lies far below the edge.
- **What makes it move:** Real knitting: every loop holds only the one above it. Pull the end and it all comes out in order.
- **The end:** Botch stands in the snow in the finished scarf, Fetch pulls the loose end, and row by row it unravels back up to the name.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, the way down was a scarf, and Botch is wearing it. Not to be mixed up with beetles, petrichor, pour, torch, abyss ([IDEAS.md](../IDEAS.md)).
- The view pulls back: here, slow, once, at the end. Not to be mixed up with zoom, culture, doodles, outbreak ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Knitted squares drop and bounce. WOOL gives a pompom. Wait for WOOLLY and a sheep bursts out of the letters, far too big.
- **crowd** (Magnet Mob): The crowd is a flock that runs through gaps in a fence marked x3 and comes out thicker each time. The magnet is a horseshoe full of pins: needles, buttons and safety pins from the whole blanket fly to it.
- **rim** (AFTERARC): A pompom bounces inside an embroidery hoop, the paddle is a felt crescent sewn to the rim, the crystals are glass buttons.
- **grains** (Drizzl): Beads pour out of a tin, settle in the hollows between the stitches in stripes of colour, and roll when the blanket tips.

## Levels

- **light**, build this one first: The whole scarf is one small picture with one dot per stitch, 48 across and 700 down, shown through one tile of a finely painted stitch that carries its own bumps and shadow. That is one sheet and one pass, however long it gets, and knitting, dropped stitches and unravelling are only changes in the small picture. Letters, jumper, socks and sheep are baked once as cut-outs and lit with the same sun. 0.45 million dots, 30 a second. Dropped first: fluff, then soft focus. Fat stitches, raking light and the ladder that runs stay.
- **full:** As now, with the scarf at the end and stripes prepared one stop ahead.
- **still:** One baked stripe per stop, sliding under the needles as a CSS layer.

## Speed today, on an M2

Almost six seconds to the first picture, one of the slowest, and a full second of standstill when the next stripe is made. Three quarters of a million triangles for loops that are mostly the same loop.

**Most expensive:** Modelling every stitch of the blanket.

Numbers of 29 December, phone size: first picture 5830 ms; script 5.8 / 16.3 ms, scrolling 10.5 / 53.6, longest 1093; frame gap 16.7 / 100; 179 draws, 762,420 triangles, scrolling 297 and 992,426; 66 shaders; frozen 1661 (786) loading, 1567 (1146) scrolling; script plus graphics 12.6 ms; 42 files, 273 kB

## Building it

- **Drawn today with:** 3D knitting: every stitch is a modelled loop, drawn many thousand times, with fluff, soft sun shadow and soft focus
- **Needs of its own:** The stitch picture, and the camera path from one stitch to the whole scarf on Botch.
- **Files that change first:** `knits.js`, `wool.js`, `strand.js`, `stage.js`, `studio.js`
- **Watch out:** At the end the blanket has to look like the same scarf; if the stripes do not match the page you just read, the joke is lost.

## Done when

**Here, on any machine**

- [ ] A dropped stitch made at the first stop is visible in the scarf at the end
- [ ] The scarf shows the six stripes in the order of the page
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check yarn` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture under 1.5 seconds and no standstill over 200 ms on the M2
- [ ] 30 pictures a second on the Redmi A7 while knitting

**After building:** new score, date, and what was not tested.
