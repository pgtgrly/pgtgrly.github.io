<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pointers

**Is there, needs polish.** By Claude. Score today 16 of 20. Size M. Order: wave 9. Shared parts: swarm, grid, toys, levels.

A new idea, one place, one day, real light, and things that react as animals do; it only needs an end as good as its start.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 2 | 2 | 1 | 1 | 2 |

## Now

A tidal flat where mouse pointers live wild: 2,000 white arrows stand on wet sand like birds and spell the name under a storm sky with a rainbow. Scrolling walks along the beach through one day: a bomb in a green pool, hand pointers that live in the sand like crabs, magnifying glasses that roost on posts like owls, text cursors in the fog like cranes, and at sunrise the arrows fly off as one big arrow.

**Weak:** At the end the big arrow hangs in the sky and nothing follows from it. Botch and Fetch are two stamps beside the bomb that do nothing. The apps are icons washed up by the pool, the weakest pictures here. On a phone the lower half of every stop is a plain coloured panel, so the beach is cut in two. The sand between the first two stops is long and empty.

**Keep:** Everything that lives here, above all the hands that all duck at once when you tap, the glasses that truly magnify, the sky, the rippled sand, the fog. And the short, dry captions.

**What was lost since 26 December, and what to give back:** The walk between stops is a third shorter (185 to 130 percent of the window), so the tides rush by; give it back (0c1b145d, .stop heights in site.css). The arrows no longer follow a slow mouse, rightly. The engraved shells for the apps are new and flat.

## The idea

**The whole flock closes up into one pointer as big as the sky. It comes down, and it clicks. The beach goes in like a button and springs back, a ring of water runs out to the horizon, and the sun switches on.**

- **First three seconds:** Empty wet sand in the storm. One arrow lands and looks at you. Then all of them, from the upper left, in two seconds, and where they stand is the name.
- **On the way down:**
  - Stop 1: the name, asleep on one leg
  - Between: thunder, they go up over your head, wing tips close
  - Stop 2: the pool
  - Stop 3: the hands, evening
  - Stop 4: the glasses, night; in each one you see something the plain eye does not: a tiny Botch asleep under the post
  - Stop 5: the cursors in the fog, blinking in step
  - Between: the flock comes back from behind you
  - Stop 6: one arrow, then the click
- **A tap:** You are the click. A dent goes into the sand under your finger and a ring runs out; hands duck, arrows go up. One arrow comes back and stands at that spot, and for the rest of the visit it points at it.
- **Light:** Storm light, noon, evening, night, fog, sunrise, on one beach. The sand is wet, so each of them is there twice.
- **Depth:** Far flock, near waders, and now and then a wing across the whole screen.
- **What makes it move:** Each arrow keeps its place among its neighbours; a fright runs through them faster than any of them flies. The sand is a real button: it goes down, stops, and swings up past level.
- **The end:** The storm the page began in is gone because somebody clicked. The links light up in the ring as it passes them, and the arrows settle on the sand again, far off, small, as the name.

**Keep it apart from its neighbours:**

- A flock, and what it leaves: here, arrows make one pointer that clicks the beach. Not to be mixed up with murmur, library, kolam ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Eggs roll out of the sea and crack open. HAND is one small wave; wait for HANDLE and every hand on the beach jumps out of the sand.
- **crowd** (Magnet Mob): A line of arrows walks through two reed gates, +10 and x3, and darkens the beach. The magnet pulls them all to it, and the arrows of the name too.
- **rim** (AFTERARC): A bubble bounces in the ring of the pool, a crescent of arrows swims round to catch it, busy crosshairs are the crystals.
- **grains** (Drizzl): Dry sand trickles from above, heaps up at its own angle and slides; every slide uncovers another hand.

## Levels

- **light**, build this one first: Sky and sand are worked out once per stop at 360 by 780 dots and kept; between two stops one fades into the other while it slides. Only the wet shine and one ring are new each frame. 700 bigger arrows, each steered every third frame. One pass and two draws. Black and white arrows on wet sand are clear at any size. Dropped first: rain, reflections of the far flock, clouds that move.
- **full:** As now, 2,500 animals.
- **still:** Six painted skies with the animals as sheets in front; the click is the lower half going down four dots and up again.

## Speed today, on an M2

One of the lightest of Claude's. Half the frame is script moving 2,500 animals, half is working out sky and sand for every dot.

**Most expensive:** The clouds, ripples and reflection, several layers of noise for each dot, every frame.

Numbers of 29 December, phone size: first picture 1586 ms; script 3 / 5.2 ms; gap 16.7 / 33.4; 5 draws, 16k triangles; 10 shaders; frozen while loading 313; script plus graphics 6 ms; 31 files, 63 kB; 2 canvases, 1.4 million dots

## Building it

- **Drawn today with:** One painted sheet of sky, sand and water worked out per dot, and 2,500 small flat animals drawn in five goes
- **Needs of its own:** The landing at the start, the beach that goes in as a whole, one arrow that remembers a place.
- **Files that change first:** `scene.js`, `wild/flock.js`, `wild/shore.js`, `wild/day.js`, `wild/beasts.js`, `site.css`
- **Watch out:** The big click must not look like a tap the visitor made by mistake: it hits the empty sand, never a link.

## Done when

**Here, on any machine**

- [ ] The click is on the screen for a full second at one screen a second and can be played again.
- [ ] One arrow still points at your first tap when you scroll back up.
- [ ] The hands duck within a tenth of a second.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check pointers` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second on the Redmi A7 with the whole flock in the air.

**After building:** new score, date, and what was not tested.
