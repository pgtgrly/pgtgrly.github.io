<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# caldera

**Rebuild.** By Codex. Score today 4 of 20. Size L. Order: wave 4. Shared parts: sheets, lamp, grid, swarm, toys, levels.

A caldera is what is left when a mountain falls into itself, and that is the one thing the page never shows.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 1 |

## Now

A volcano at night, and across it the name in cracked black stone with fire between the cracks. Then four pictures on a black page: a storm over a radio dish, a glass workshop with Botch and Fetch, a green geode, a bay at sunrise. A tap makes the fountain jump, the lightning strike or the geode split into two halves with orange crystals inside.

**Weak:** The loudest subject there is, and 0.4 percent of the first picture moves: a small flame and some sparks. The volcano is gone after the first screen; the rest are vignettes on black with nothing between them, and the last, a small sunset, is the weakest.

**Keep:** The stone letters with fire in the joints, the splitting geode (the best tap here), the lightning, the cloud lit from below, Botch and Fetch at the furnace.

## The idea

**All night the mountain empties itself. Then, for one second, silence, and the whole mountain sinks into its own hole, name and all. The sea comes over the rim from every side. White steam. In the morning there is a round blue bay, and the name still glows on its floor.**

- **First three seconds:** Black. A six-sided crack opens with fire in it and runs from column to column with a sound like breaking plates. In two seconds the name stands there in black stone, and then the top of the mountain goes up behind it.
- **On the way down:**
  - Stop 1: the name on the slope, sparks rain down and bounce off the letters.
  - Between: down along a river of lava, a black wall close beside you, everything shimmering.
  - Stop 2: ash cloud and dish. Three strikes light three talks. The peak behind already stands a little lower.
  - Between: grey flakes fall past you, each burst is weaker than the last.
  - Stop 3: the glass workshop in a hollow of the mountain. The studio.
  - Between: a jolt. Cracks run round you in a ring.
  - Stop 4: the jolt has split a geode in the wall; five crystals, five posts. Behind it the empty chamber, as big as a town, its red light going out.
  - Between: silence. The mountain drops. Water, steam, white.
  - Stop 5: morning. Cliffs in a ring, clear water, the links, and deep down the name, its cracks going dark one by one.
- **A tap:** The black skin breaks under your finger, spits, runs a hand's breadth and freezes again in six-sided plates. It stays. In the bay every vent you opened is a small island with a thread of steam.
- **Light:** The fire is the only light: from below, on the cloud, in the water, on the edges of the words. It sinks with the mountain until the sun takes over.
- **Depth:** Falling flakes and sparks near you, the slope in the middle, cloud and sea behind.
- **What makes it move:** One number: how much is left in the chamber. Every spark takes some, the fountain gets lower, the peak settles, and at zero the roof falls. Stone cracks where it cools.
- **The end:** Fire behind black stone at the start, fire under blue water at the end. Now you know what the word means.

## The apps

- **fall** (Word Game Pop): Letters are blocks of hot glass out of the crucible. ASH coughs; wait for ASHEN and grey snow covers the whole page until Fetch shakes himself.
- **crowd** (Magnet Mob): Little men of slag run down a lava channel through gates of stone columns, +10 and x3. The magnet bends the fountain itself: all the glowing stones in the sky fly to it.
- **rim** (AFTERARC): A lava bomb bounces inside the crater, seen from above. The paddle is a sickle of cooled crust, the crystals are the green ones from the geode.
- **grains** (Drizzl): Black sand, ash, sulphur and glass run out and make a cone. That is how a volcano gets its shape, and yours smokes.

## Levels

- **light**, build this one first: The mountain is one baked picture in four sheets that slide into each other when it falls. The fire is a second sheet, shown through a mask of cracks, one pass at about 0.45 million dots. 300 sparks in one draw. Steam is four large soft sheets for one second. Sparks go first. A black shape with one glowing line is enough.
- **full:** A heat grid that cools and cracks, thousands of sparks, real water closing over the glow.
- **still:** Three pictures by the same code: night, white, bay, faded into each other.

## Speed today, on an M2

The cost is in arriving: the next pictures are painted in one go when you get there, 450 ms at worst on the M2, three seconds on the weak phone. The mountain is thrown away after the second stop and painted again when you come back.

**Most expensive:** Painting the volcano, or the geode, in one piece in the middle of a scroll.

Numbers of 29 December, phone size: first picture 1236 ms; script 0.4 / 0.9 ms; gap 16.7 / 18 ms; 103 paint calls a frame; frozen while loading 325, longest 325 ms; scrolling: script 1.5, worst 450 ms, gap 95th 50 ms, frozen 705, longest 452 ms; 18 canvases, 7.0 million dots; 27 files, 49 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): one wide picture and four vignettes, printed once, with sparks and flames drawn live
- **Needs of its own:** The collapse as a short sequence that scroll can run both ways, and the name on the sea floor seen through moving water.
- **Files that change first:** `scene.js`, `island.js`, `basalt.js`, `storm.js`, `foundry.js`, `geode.js`, `rollers.js`
- **Watch out:** The steam whitens slowly, never like a flash. If the fall is tied only to scroll, a fast thumb skips it. It must take at least one second of its own once it has started.

## Done when

**Here, on any machine**

- [ ] The fall is on the screen for at least one second at any scroll speed.
- [ ] Every vent made by a tap is an island at the end.
- [ ] The peak at stop 4 is visibly lower than at stop 1.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check caldera` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Scrolling straight down never holds the page for more than 50 ms on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** A first sketch. The sky, the column of ash and the light work. The model of Botch and Fetch, the sea and the mountain are partly written.

**What is left**

- The picture has no name, mountain, sea or crew in it yet.
- The words at the last stop can't be read on a computer, and the name is too faint without a script.
- The loader and the icon.

**What `worlds check` said:** 14 faults, which is what a sketch has.
