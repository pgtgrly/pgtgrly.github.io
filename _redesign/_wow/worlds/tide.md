<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# tide

**Lift.** By Claude. Score today 13 of 20. Size L. Order: wave 12. Shared parts: sheets, grid, flight, toys, levels.

It has one of the best rules of all, but a tap leaves nothing and the words live outside the valley.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 2 | 2 | 1 | 0 | 2 |

## Now

From high above, the name stands in a valley as rows of white buildings. Rings run over the land, and inside each ring it is another age: ice, meadow, city, night, glass. A tap throws a stone into time. Scrolling brings one age after another, with a list on a coloured panel below.

**Weak:** From the second stop on it is a picture above a list: more than half the phone is a flat panel with a wavy edge that has nothing to do with the tide. Botch and Fetch are specks on the letter blocks. On the phone the name of the first stop is small in a lot of grass. The rings pass and nothing is different afterwards.

**Keep:** Time that behaves like water, the ages passing through the letters, the ragged foaming edge of the tide, the night city, how much moves with nobody touching it.

**What was lost since 26 December, and what to give back:** Better than before: ferries, lights in the windows, a painted valley for print. The ages are a fifth shorter; that is fine.

## The idea

**The seed you tap into the meadow grows up through every age you scroll: a sapling, a giant in a city park, a white ghost in the ice, a tree of glass. When the sea takes the valley, its crown is the only thing left above the water, and Botch and Fetch sit in it.**

- **First three seconds:** Only grass and a river. Fetch drops an acorn from the sky. Where it lands a ring runs out, and centuries pass at its edge: walls shoot up, lights go on, all fall away again, and what is left standing is PRANAV GARG. Two and a half seconds.
- **On the way down:**
  - Stop 1: the valley, the name, a small tree beside the G
  - Between: the tide of years comes from the left over your finger
  - Stop 2: the city by day; the talks are on banners between the roofs
  - Between: dusk runs over it, window by window
  - Stop 3: the night city and the studio, the tree hung with lamps
  - Between: frost climbs the walls, the river stops
  - Stop 4: ice; the posts lie frozen in clear blocks
  - Between: the ice turns to glass, the glass rings
  - Stop 5: the sea rises over the letters, the crown stays dry
  - End: it runs off again and the grass is back, with one old tree
- **A tap:** A seed or a stone, wherever you tap: the ring runs out as now, and something of that age stays standing there and grows older with the page. Up to seven trees.
- **Light:** One sun that crosses the valley once from top to end of the page, so shadows of the letters swing round like a clock's hand.
- **Depth:** Gulls and kites close to the lens, the letters in the middle, the city's towers behind. Dive once, between day and night, down to a street between two letters.
- **What makes it move:** Age is a height of water. A push spreads, bends round the valley's edge and comes back weaker.
- **The end:** The valley is green again as at the start, but your trees are old, and one of them has a robot in it.

## The apps

- **fall** (Word Game Pop): Letter crates float in on the tide and pile up on the quay. Take SHIP now, or wait for SHIPYARD and a real hull slides out through the houses.
- **crowd** (Magnet Mob): Settlers run through the town gates, +10, x3: a hamlet, a town, a crowd that fills the squares. The magnet is the Moon. Sea, boats and people all lean towards it.
- **rim** (AFTERARC): The harbour wall is the ring, a lock gate slides round it as the paddle, a ferry is the ball, floes are the crystals.
- **grains** (Drizzl): An hourglass stands over the valley. Its sand buries the letters to their necks and slides off the roofs when you scroll.

## Levels

- **light**, build this one first: No 3D. The valley is baked once in five ages, seen from the same place, as five pictures of 512 dots. One pass: for every dot, the age from up to six ring distances and the tide's edge, then two of the pictures mixed, with foam at the border. The letters are a second sheet that leans when the page moves. Trees are cut-outs with five faces. Dropped first: gulls, foam noise. Rings of other centuries over one bold name lose nothing at this size.
- **full:** As now, with trees, the dive, and words on things in the valley.
- **still:** The five pictures and a mask that slides over them.

## Speed today, on an M2

Everything stands in the valley all the time, every tree and house of every age, and each corner of it looks up its own age.

**Most expensive:** Six hundred thousand triangles and 82 shaders; compiling them is most of the wait at the start.

Numbers of 29 December, phone size: first picture 2920 ms; script 0 / 13.1 ms, 2 to 85 while scrolling; frame gap 16.7 / 133; up to 201 draws and 613,229 triangles; 82 shaders; frozen while loading 1152, longest 599; frozen while scrolling 87; script plus graphics 9.3 ms; 38 files, 251 kB; 9 canvases, 0.9 million dots

## Building it

- **Drawn today with:** A 3D valley (thousands of trees, houses, blocks) in which every spot has its own age, held in a small live water grid
- **Needs of its own:** Baking the valley in five ages at one go; the tree in five materials.
- **Files that change first:** `scene.js`, `time.js`, `land.js`, `windows.js`, `site.css`, `index.html`
- **Watch out:** Words on banners and in ice must stay as easy to read as on the panels. Keep a plain strip behind them if not.

## Done when

**Here, on any machine**

- [ ] A tree tapped at the start can be found at every later stop.
- [ ] Nothing on the phone covers more than two fifths of the valley.
- [ ] The first ring crosses the name within one second of the first picture.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check tide` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 rings run at 30 frames a second with six of them at once.

**After building:** new score, date, and what was not tested.
