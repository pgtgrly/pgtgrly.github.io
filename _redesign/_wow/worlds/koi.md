<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# koi

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 3. Shared parts: sheets, swarm, flight, toys, levels.

The fish are lovely, and nothing is asked of them.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 0 |

## Now

A pond from above. The name is made of pink petals, four koi drift between lily pads, a tap brings the two nearest to your finger. Below: a bamboo fountain, Botch and Fetch in a boat, paper boats, then night with floating lamps.

**Weak:** From the second stop on, a paper scroll covers two thirds of the phone and the pond is a strip above it. Fish and water do not know that you scroll. The fish pass under the pictures, not through a place. Botch and Fetch sit in a boat and nothing depends on them. The petals of the name never move.

**Keep:** The coats of the koi and their late, soft fins, the view straight down, the petals, the bamboo pipe, the change to night.

## The idea

**Your scroll is the river. One small koi swims against it, held in the middle of the screen, all the way down the page, and at the last fall it leaps up at you and turns into a dragon.**

- **First three seconds:** Still black water from above. Petals drift in and gather as the name. A small white koi with one red spot noses up through the V. Then a gate opens below the screen and lets the river in: water comes up the screen, and the petals begin to stream. The koi turns its head down into the current.
- **On the way down:**
  - Stop 1: the still pool, the name in petals.
  - Between: you scroll, water runs up the screen, stones and petals fly past; the koi beats hard and slips back; the faster you go the harder it fights. Scroll back and it lets itself drift.
  - Stop 2: a calm place behind the bamboo pipe, where it rests and breathes. Three talks on three flat stones.
  - Between: a narrow gorge, the sides come close, white water.
  - Stop 3: the studio: the boat with Botch and Fetch is tied across the river and breaks the current for it.
  - Between: shallow gravel, its back is out of the water.
  - Stop 4: paper boats race down past it. Five posts, five boats.
  - Between: roar, white spray on both sides; the last fall.
  - Stop 5: night, a still pool above.
- **A tap:** A drop of food and a ring in the water. The koi darts to it and gains a little ground. The petal that fell where you tapped stays stuck on its side to the end.
- **Light:** A low sun that sinks as you go upstream; it glitters only on the broken water, so still water is black.
- **Depth:** River bed, fish and its shadow, floating things, and leaves that brush the glass. At the leap the fish leaves the water plane and comes up past you.
- **What makes it move:** Water runs as fast as your thumb. The koi has a strength that empties in the current and fills in still water.
- **The end:** It leaps out of the spray straight up at you, its shadow falling away below. The head passes, and the body does not end: two seconds of scales go by. Above the pool the dragon turns once, and its one long body lies in the strokes of the name, your petals still on it.

## The apps

- **fall** (Word Game Pop): Letters fall as seeds on lily pads that sink under the weight. PAD plops; wait for PADDLE and the pads fling everything out of the water.
- **crowd** (Magnet Mob): Tiny fry stream through gates of reed, +10 and x3, until the river is orange with them. The magnet is a drop of food: all of them boil up at one point.
- **rim** (AFTERARC): A pearl bounces in a ring of ripples, the paddle is the curved back of the koi, crystals are drops of ice.
- **grains** (Drizzl): River gravel in four colours pours, heaps and slides, and turns the current aside round the fish.

## Levels

- **light**, build this one first: The bed is one long baked picture. Water is two baked streak tiles sliding over each other in one pass, 0.4 million dots. The koi is a strip of 14 pieces with a painted coat, its shadow the same strip in black, the dragon the same strip with 60 pieces. Foam is 150 flakes in one draw. Goes first: glitter, then half the foam. One white fish fighting on black water needs nothing more.
- **full:** Flowing water with glitter and foam, a koi with a soft body, a dragon of 90 joints.
- **still:** Bed and name as pictures, the koi as a strip of poses, the last leap as three painted pictures.

## Speed today, on an M2

About 5 to 7 pictures a second, even on the M2 (SPEED.md, S1). The page stood still for 15 of the seconds spent scrolling.

**Most expensive:** The shimmer on the water: a pattern tile kept in slow memory (made with willReadFrequently in the shared paint box) is spread over the whole screen twice in every frame. Without that word it ran at 60.

Numbers of 29 December, phone size: first picture 1146 ms; script 5.1 / 189.3 ms; gap 183.4 / 466.7 ms; 622 drawing calls a frame, no 3D; frozen while loading 2801, longest 423 ms; scrolling: script 3.9, worst 201 ms, 95th gap 249.9 ms, frozen 15359 ms; 54 canvases, 6.7 million dots; 28 files, 105 kB; moving by itself 17/14/19/19/15 percent by stop, changed by a tap 15/11/15/18/13

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame; four fish steered by script
- **Needs of its own:** A body along a curved line that can be both the fish and, much longer, the dragon.
- **Files that change first:** `scene.js`, `fish.js`, `water.js`, `blossom.js`, `evening.js`
- **Watch out:** People who only flick down fast see a blur. The river must be slower than the page and catch up. The dragon must be its own drawing.

## Done when

**Here, on any machine**

- [ ] The koi stays inside the middle half of the screen at any scroll speed.
- [ ] When scrolling stops, the water calms within a second and the koi rests.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check koi` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No frame is slower than 17 ms on the M2, and 33 ms on the Redmi A7.
- [ ] Somebody new says fish first and dragon at the end.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
