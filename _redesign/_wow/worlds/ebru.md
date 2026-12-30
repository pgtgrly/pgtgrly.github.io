<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ebru

**Lift.** By Codex. Score today 5 of 20. Size M. Order: wave 2. Shared parts: grid, sheets, swarm, toys, levels.

It owns real floating ink and never lets the name touch it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 0 | 1 | 2 | 0 | 0 | 1 |

## Now

A gold frame with swirling red, teal and midnight blue ink that drifts slowly, and the name in thick ivory letters over it. A tap opens a ringed drop that pushes the ink away. Below, smaller frames hold tulips, Botch and Fetch at a comb, a peacock feather and a butterfly that folds its wings.

**Weak:** The ink is alive and everything that matters is pasted on top of it: name, tulips, robots, feather and butterfly are stickers. The last four stops are framed cards over a list. The ink of one stop has nothing to do with the next. Small text falls back to the plain typeface of the phone, which looks broken beside the fine letters.

**Keep:** The marbled ground and its colours, the drops that push the rest aside without mixing, the gold flecks, the cream paper, the speed.

## The idea

**The name floats in the ink. One stroke of the comb pulls it into feathers until nobody can read it. Later the comb goes back, and it comes back exactly, drop by drop.**

- **First three seconds:** A tray of still, clear water. Plip, plip: drops of red, blue and gold open like eyes and push each other aside. Ivory ones among them are squeezed into the letters PRANAV GARG.
- **On the way down:**
  - Stop 1: The name afloat, breathing a little, its shadow on the bottom of the tray.
  - Between: The comb comes in with your scroll. The letters stretch, hook, and turn into feathers.
  - Stop 2: Three drops, three pulls with a needle: three tulips for three talks, all in the same ink.
  - Between: A second comb, crossways. Waves, then scales.
  - Stop 3: Fetch dips his tail and shakes it: that is the brush, and it rains drops. Botch pulls the rake. The apps swim in the ink.
  - Between: The stick draws spirals close under your eyes.
  - Stop 4: Five spirals for five posts, the pattern finer than ever.
  - Between: Everything stops. Then the rake goes back the way it came.
  - Stop 5: Spirals unwind, tulips close, feathers pull together, and the name is there again.
- **A tap:** A drop falls where you tap and pushes everything aside, letters too. It stays in the ink, is combed with the rest, and you find it again at the end.
- **Light:** Light from a skylight. It glides over the water, flashes in the gold, and throws the shadow of the floating ink on the bottom of the tray.
- **Depth:** Comb and tail pass close over you, the ink floats in the middle, its shadow lies below.
- **What makes it move:** The colours never mix. A drop pushes the rest out by exactly its own size, the comb drags its neighbours less the further away they are, and slow strokes can be undone to the last hair.
- **The end:** Botch lays a sheet of paper on the water, waits, and lifts it by two corners. The name comes up dripping and printed, with every drop you added, and the water under it is clear.

**Keep it apart from its neighbours:**

- It all runs backwards or back up: here, the comb goes back, and the name comes back exactly. Not to be mixed up with powder, woods, cola ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are drops that fall in line. MAR is one ring; wait for MARBLE and the ring throws the whole tray into flower.
- **crowd** (Magnet Mob): Small dots swim between two sticks marked +10 and x3 and multiply. The magnet pulls the gold flecks out of the ink, and the lines bend after them.
- **rim** (AFTERARC): A bead rolls inside a wooden ring, the paddle is a curved comb, the crystals are drops that burst into stars.
- **grains** (Drizzl): Dry colour pours from a paper cone, piles up beside the tray, slides, and blooms where it touches the water.

## Levels

- **light**, build this one first: Where each bit of ink came from is kept in a small map of 256 by 384, worked out again only while a drop opens or the comb moves. The screen then costs two lookups a dot over 0.45 million dots. The shadow is one more lookup and goes first. Bold colours in sharp lines are at home on a cheap screen.
- **full:** The whole list of drops and strokes at 1024 dots wide, shadow under the ink, skylight, gold that flashes.
- **still:** Two finished sheets, combed and uncombed, wiped from one to the other as the comb picture passes.

## Speed today, on an M2

A very fast start. The one step runs over every dot at full sharpness, 3 ms on the M2 and about 120 ms on the weak phone.

**Most expensive:** The waves and drops, worked out again for every dot in every frame, also when nothing changes.

Numbers of 29 December, phone size: first picture 256 ms; script 0.2 / 0.4 ms; gap 16.7 ms; 1 draw, 2 triangles; frozen while loading 175 ms; scrolling: 95th 5.9, worst 82 ms, gap up to 67 ms, frozen 185; cpu plus gpu 3.1 ms; 16 canvases, 1.3 million dots; 29 files, 68 kB

## Building it

- **Drawn today with:** WebGL: one drawing step looks up a ready-mixed sheet of marbled colour, pushes it aside for up to five new drops, and lays a painted picture on top
- **Needs of its own:** A list of drops and strokes that can be played forwards and backwards by the scroll, and the name as ink in it.
- **Files that change first:** `pigment.js`, `water.js`, `scene.js`, `illuminate.js`, `garden.js`, `quill.js`
- **Watch out:** While the name is feathers, the real heading must still be there as text. Many strokes on a small map can blur the lines, so each frame starts from the clean list.

## Done when

**Here, on any machine**

- [ ] With no taps, once all strokes are undone, the name matches the first picture dot for dot.
- [ ] Scrolling up and down three times leaves no blur.
- [ ] A tap opens its drop within a tenth of a second.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ebru` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 frames a second on the Redmi A7 while the comb moves.

**After building:** new score, date, and what was not tested.
