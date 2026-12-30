<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# stepwell

**Is there, needs polish.** By Claude. Score today 16 of 20. Size L. Order: wave 3. Shared parts: sheets, swarm, flight, toys, levels.

This is what wow means here; it needs speed, a free view of the name and one crossing nobody forgets.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 1 | 2 |

## Now

A desert, and in it a well as large as a building, all stairs, with the name built into it in stone, many floors high. Scrolling walks you down through a year: monkeys, dust, rain running down every step, clay letters and bombs of colour, green water, and one night with a lamp on every stair.

**Weak:** The first four seconds are a still picture. On a desktop the plate with the bio lies right across GARG, and on a phone the lower third is blurred sand. Rain, water and night are separate scenes with a cut between them, so the water never rises. The app is a kite with an icon. It takes four seconds to appear on a strong Mac.

**Keep:** Almost all of it. One of the best end pictures of all, monkeys that rush to your tap, bombs that burst in festival colour, the sun that moves with the scroll.

**What was lost since 26 December, and what to give back:** Better on the whole: the kite, the floating flowers and two more stops to read. Bad: the bio plate moved up over the name on wide screens. On Dec 26 only a small hint stood there, at the lower edge. Put it back below the letters.

## The idea

**The rains come. Water runs down floor after floor of stairs, collects, climbs, and rises past your eyes until you are under it with the name.**

- **First three seconds:** Dark. The sun comes over the rim, and its edge runs down the stairs floor by floor, so the stone name is lit line by line from above, and forty pigeons go up.
- **On the way down:**
  - Stop 1: the name, dry, far above a green eye of water.
  - Between: down the first stairs, women with pots go the other way.
  - Stop 2: day job and talks on the hot side.
  - Stop 3: the studio; Botch and Fetch fly the kite from a landing.
  - Stop 4 and 5: monkeys, then dust in May.
  - Stop 6: posts, from the shade of the gallery, dripping.
  - Between: the first drop, then a curtain on every step. You stand still, and it is the water that moves: over the last landing, over your feet, a bright line across the picture, and up.
  - Stop 7 and 8: clay letters and flowers on the surface above you; below it fish and green light.
  - Between: it sinks again; the line comes down past you.
  - Stop 9: the night.
- **A tap:** What lives there comes: monkeys jump to your step, water rings run out, a bomb of colour bursts and its powder stays on the stone until the rain.
- **Light:** One sun for one year, from white to orange to grey to green, then two thousand small flames.
- **Depth:** A wet stair at your feet, the well, the rim with trees and sky.
- **What makes it move:** Stepwells are built because water rises and falls by many floors. However low it is, a stair leads to it.
- **The end:** Every step the water has touched keeps a lamp when it sinks. In the dark they light from the bottom up, the name is written in flames, and the black water shows it once more upside down. Your tap shakes only the second one.

**Keep it apart from its neighbours:**

- Light runs through a city: here, from the bottom up, one lamp to a stair. Not to be mixed up with ruins, kingdom, fireworks ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Clay letters fall down the stairs and stack. WELL splashes; wait, and WELLY, one big yellow rubber boot, lands and empties half the well.
- **crowd** (Magnet Mob): The crowd is women with bright pots coming down stairs that double, past arches marked +10 and x3. The magnet is lowered on a rope: every brass pot and coin jumps to it.
- **rim** (AFTERARC): The ball is a marble rolling round the rim of the brass bowl, the paddle Fetch running along it, the crystals glass bangles.
- **grains** (Drizzl): May sand in three colours pours down floor after floor, piles up on each landing and slides to the next.

## Levels

- **light**, build this one first: The camera path is fixed, so each stretch is baked at build time into three deep cut-outs with a map of slopes, and the sun edge and water line are drawn over them by one shader at half a million dots. Lamps are one swarm of 900 points and their mirror. Animals are 12 painted cut-outs. Falling water is one sliding strip per floor. Mirror and shadows go first. A sun edge on stairs and a thousand flames are enough.
- **full:** As now, with one water line that really moves.
- **still:** Nine baked views; a CSS shade slides down the first, a green veil climbs up the seventh, flames flicker in the last.

## Speed today, on an M2

Too many different materials: 132 small programs, and those for the water and the night are only made when you arrive, which stops the page for a second and a half. Shadows and the mirror draw the stone three times.

**Most expensive:** The first arrival under water and at night.

Numbers of 29 December, phone size: first picture 4196 ms; script 0 / 92.3 ms; gap 16.7 / 266.6 ms; 132 shaders; frozen loading 1800 ms, longest 429; scroll script 0.5 / 14.9 / 1527 ms, frozen 2321 ms, longest 1527, 671,778 triangles, 250 draws; whole frame 12.6 ms; 59 files, 307 kB; 0.9 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): stone courses, letters, animals and trees as real models, a water surface that mirrors, about ten kinds of light for a year
- **Needs of its own:** A water level that passes the camera, and a build step that bakes the walk.
- **Files that change first:** `year.js`, `under.js`, `night.js`, `monsoon.js`, `lamps.js`, `site.css`
- **Watch out:** The baked walk must not look like a slide show. If the crossing is built first and the bake second, the good world is never broken. People should not feel that they drown: keep it bright and slow.

## Done when

**Here, on any machine**

- [ ] The name is fully visible at the first stop on every screen.
- [ ] The water line crosses the whole picture without a cut, down and up.
- [ ] The lamps light from the bottom up.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check stepwell` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture under two seconds, no stop over 100 ms on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
