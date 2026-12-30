<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# atlas

**Rebuild.** By Claude. Score today 5 of 20. Size L. Order: wave 7. Shared parts: flight, grid, toys, levels.

A lovely print that is empty for the first half minute and flat for ever.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 1 |

## Now

A folded paper map on a table. The name rises out of the blue sea as flat green shapes and slowly gets contour lines. Below it you scroll over mostly empty sea with labels, a volcano that is the studio's bomb, and the links as stations of a railway without rails.

**Weak:** The mountains don't come. After 25 s on the M2 the name was still low yellow hills without rock or snow, and the land under talks, posts and links was still open water at every stop. Nothing has depth: it is a sheet that slides by. A tap draws a hair-thin blue line. The apps are the icon as an island.

**Keep:** The printing: folds, frame, hill shading, snow, hand-drawn labels, ship and whale. The eroded name as it looks when it is finished.

**What was lost since 26 December, and what to give back:** Visible: on Dec 26 the picture shows snowy ranges and green country; now neither comes. Commit 75146716 works out the lowland between the steps of the name in the same worker (atlas/assets/site/atlas/worker.js: const peaks = raise(...)), which looks like the cause. Give the name the worker alone first. The ruler with rain and typing is gone, rightly.

## The idea

**The flat map tips over. The printed shadow on the paper turns out to be a real mountain, and you fly down between the letters of the name.**

- **First three seconds:** The folded map opens twice on the table and lies there, quiet print. A second later the sun moves and the shadows move too: the ink is land. PRANAV GARG stands out in long shadows.
- **On the way down:**
  - Stop 1: straight from above, a perfect paper map.
  - Between: the view tips from above to the horizon; ink lines become ridges, you fly through the gap of the A along a river.
  - Stop 2, bio: the valley, snow peaks left and right, Botch rows below.
  - Stop 3, studio: over open sea to the volcano.
  - Stop 4, talks: from high up, with the whole name below for a moment; then three towns, one on each hill.
  - Stop 5, posts: a pass, five villages down the road.
  - Stop 6, links: the night train, its lit stations are the links.
  - Between: up again.
- **A tap:** Rain falls where you touch: a river is born, runs downhill, joins others, cuts its valley and gets a printed name. It stays, and you meet it again from the ground.
- **Light:** The sun goes from afternoon to evening to night in one visit; at night only windows, train and moonlit snow.
- **Depth:** Ridges pass at your shoulder, the next range, the pale last one.
- **What makes it move:** Water runs down the steepest way and digs.
- **The end:** You climb straight up in the dark, the lights shrink to dots of ink, the land goes flat and is paper again, now with your rivers and their names on it. Botch folds it and puts it in his chest.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, mountains rise out of a printed map and you fly between them. Not to be mixed up with daemons, gantry, badlands, overworld, outbreak, groove ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter islands surface one by one. Take MAP; or wait, and MAPLE comes up so hard that the volcano goes.
- **crowd** (Magnet Mob): A fleet of little boats sails through pairs of lighthouses marked +10 and x3. Tap: the compass rose turns and every boat, whale and needle swings to it.
- **rim** (AFTERARC): A round atoll is the ring, a sand bar the paddle that goes round it, a beach ball bounces, icebergs shatter.
- **grains** (Drizzl): The river carries sand: a delta grows in stripes at its true slope, and slides when you scroll fast. The coastline of the page changes with it.

## Levels

- **light**, build this one first: The world's own code works the land out at build time and ships it as one small height picture (about 60 kB). The phone draws one mesh of 96 by 192 squares with the finished print on it, lit by one line of arithmetic. One pass, no second layer. Rivers are painted into the print only when you tap. Far haze is a colour. Mountains against an evening sky need nothing more.
- **full:** A mesh of 256 by 512 with live rivers, sun shadows looked up in one baked table, thin haze.
- **still:** The flat map, the tipped view and the night as three baked pictures.

## Speed today, on an M2

Drawing is fair, though the whole sheet is printed again for every dot of scroll. The wait is erosion worked out live on a large grid.

**Most expensive:** Working out the land while the visitor waits.

Numbers of 29 December, phone size: first picture 1838 ms; script 0.8/4.8 ms; load frozen 535 ms in one piece; scroll script 1.7/3.7/14 ms; 6 draws; one frame 6.9 ms; 45 files, 457 kB; 2.9 million dots; name without peaks after 25 s (watched)

## Building it

- **Drawn today with:** Own WebGL: a height map is worked out in a worker (rain, rivers, erosion) and printed as a shaded paper map, one full picture per scroll step
- **Needs of its own:** A map that is print and mesh at once; a build step for the land.
- **Files that change first:** `atlas/assets/site/atlas/worker.js`, `atlas/assets/site/printing.js`, `atlas/assets/site/scene.js`, `atlas/index.html`
- **Watch out:** Letters as mountain ranges can't be read from the ground; make sure the name is whole at the start, at the end and once in the middle from high up.

## Done when

**Here, on any machine**

- [ ] Snow on the name within 2 s of opening.
- [ ] The change from paper to land happens under your thumb without a cut.
- [ ] A river made at stop 1 is there on the folded map at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check atlas` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second in the valley on the Redmi A7.

**After building:** new score, date, and what was not tested.
