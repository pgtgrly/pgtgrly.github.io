<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# overworld

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 11. Shared parts: sheets, swarm, grid, levels, toys.

The best pixel painting on the site is spent on a slide show; the sea in it does nothing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 0 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

The name as big orange letters of land with grass on top, in a blue 16-bit sea. Scrolling closes a black circle on the dog, shows him walking over a map, and opens another circle on the next level: a frozen library, a workshop, a flying ship, a reef, a night beach.

**Weak:** Six separate postcards joined by a black circle. The library and the workshop stand still (0.5 percent of the picture moves). On a phone the blue text box covers the lower half of every stop, so each one is a picture above a list. At the studio the app is a framed icon on a brick wall. A tap makes the dog bark and nothing in the picture answers.

**Keep:** The letters of land with their roots, doors, waterfall and reflection; the palette; the dog's run; the sails with the years on them; the big map with its clouds; the fact that the whole picture is under 100 kB.

**What was lost since 26 December, and what to give back:** The game is gone, rightly. New are lanterns that light on a tap. Tiles for an app turn over 2.3 times as fast (board.js, FALLS in 0c1b145d): give the slower fall back.

## The idea

**The dog finds a chain on the beach and pulls the plug out of the sea. The water goes down with your scroll, and the ten letters turn out to be only the wet tips of one enormous mountain.**

- **First three seconds:** The dog digs, a chain comes up, he pulls with his whole weight. A plop, a whirlpool turns in the blue, the first hand's breadth of rock shows under the letters, still dripping.
- **On the way down:**
  - Stop 1: the name on its islands, water at its feet.
  - Between: the camera sinks with the water line; above it day colours, below it blue ones, and every ledge it uncovers streams with waterfalls.
  - Stop 2, day job: the frozen library is a cave in the rock whose window was under water; it drains and its lamps light one by one.
  - Stop 3, studio: the workshop, one storey down, its wheel turned by the falling water.
  - Stop 4, talks: the ship lies tilted on a ledge, sails drying, and the last water rights it for a moment.
  - Stop 5, writing: the reef in ankle-deep pools, bottles with the posts lying on the sand.
  - Stop 6, end: the sea floor at night, one puddle with the whale in it and Botch beside the plug.
- **A tap:** A splash where you touch: the drops run down the rock over every ledge, light a lamp where they land, and leave a small plant that is still there when you come back up.
- **Light:** The sun goes down behind the mountain as the water falls; the water line is the border between two sets of colours, as in the old consoles, and it moves over the words too.
- **Depth:** Far islands, the sea's edge, the mountain, and close leaves, chains and falling water in front, each at its own speed.
- **What makes it move:** The sea is a water level with a surface that swings; water runs from every ledge until that ledge is empty; the ship and the whale float only while there is water under them.
- **The end:** Tap Botch, and he puts the plug back in. One long wave comes, lifts the whale, the ship and you all the way up past everything you saw, and the letters are islands again, now with your plants on them.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, the sea goes down and the letters are the tips of one mountain. Not to be mixed up with daemons, gantry, badlands, atlas, outbreak, groove ([IDEAS.md](../IDEAS.md)).
- Fetch takes hold of something: here, he pulls the plug, at the start, and the sea sinks all the way down the page. Not to be mixed up with ascii, bricks, fossil, origami, wok, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are crates dropped by Fizz from a crane onto a raft; FIN sinks a little with a splash, FINISH tips the raft and floods the workshop.
- **crowd** (Magnet Mob): The crowd is a stream of crabs running through two harbour gates with +10 and x3 on them; the magnet is the ship's anchor and pulls every nail, bucket and lantern in the scene.
- **rim** (AFTERARC): The ring is a rock pool, the paddle a crescent boat on its rim, the ball a pearl, the crystals salt.
- **grains** (Drizzl): The grains are beach sand pouring from a drained ledge; it slides in coloured layers and buries the ship's hull.

## Levels

- **light**, build this one first: The same picture: about 200 by 430 dots is almost free for any phone once script stops painting it. Far islands and clouds first go still, then the drops are halved. It looks the same, which is the point of this medium.
- **full:** The same pixels, drawn by the graphics card from one sheet of small pictures and a colour table; 200 dots wide, water with reflections and foam.
- **still:** The mountain as one tall picture that slides, with a blue see-through layer whose top edge follows the scroll.

## Speed today, on an M2

Every dot is worked out and copied in script for every frame, and six levels and the map are painted while the page loads.

**Most expensive:** Script: about 5 ms on the M2 becomes about 30 ms on the weak phone, for a picture of only 80,000 dots.

Numbers of 29 December, phone size: first picture 1954 ms; script 4.8 ms (95th 9.5); no 3D; frozen while loading 1843 ms, longest 458; scrolling 5.4 ms (95th 11), longest freeze 54; 45 files, 100 kB; 2 canvases, 0.1 million dots

## Building it

- **Drawn today with:** A pixel picture about 200 dots wide, worked out dot by dot in script and pushed to one flat canvas 60 times a second.
- **Needs of its own:** A small pixel painter for the graphics card: small pictures, colour tables that change at the water line, and one row of heights for the water surface.
- **Files that change first:** `assets/site/scene.js`, `assets/site/walk.js`, `assets/site/px/px.js`, `assets/site/levels/*.js`, `assets/site/site.css`
- **Watch out:** The levels are drawn as separate rooms, so they need new edges to sit in one mountain.

## Done when

**Here, on any machine**

- [ ] From top to bottom there is no black circle and no cut.
- [ ] The water line crosses the text box and the words stay readable on both sides of it.
- [ ] At the end the water carries the visitor back to the name with one tap, on Botch.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check overworld` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Script under 1 ms a frame on the M2 at phone size.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
