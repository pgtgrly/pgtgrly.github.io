<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# unseen

**Rebuild.** By Claude. Score today 7 of 20. Size M. Order: wave 1. Shared parts: swarm, levels, toys.

One of the best subjects of all, because the show happens in the visitor's own head, told as six still posters.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 2 |

## Now

Six bright flat posters, each an optical illusion: the name in gaps between dark discs, a bomb in a spiral, OpenSearch in one grey that looks like two, wheels that seem to turn, a grid with dots that flicker, and a grey beach that you see in full colour after staring at a dot for fifteen seconds. Small buttons prove that it is your eye.

**Weak:** Nothing moves (0 percent at every stop) and a tap on a picture does nothing; only buttons work, and they look like a form. Between the plates there is a straight cut. On a phone the discs are so small that the name simply looks printed, so the trick is lost. The wheels are three coins and the flickering grid is a narrow strip. The best effect, the page that swells after the spiral stops, hides behind 'Light the fuse'.

**Keep:** The idea that nothing is drawn, the six flat colours, the grey beach that turns to colour, Fetch made only of missing stripes, the honest proofs, the switch that stops the tricks.

**What was lost since 26 December, and what to give back:** They took the illusions apart. On Dec 26 the grid filled the whole Writing plate with the posts inside it, and each talk had its own, much bigger wheel beside it. Commit 60adf36c moved the patterns away from the words and shrank both. Give the size back (0c1b145d, site.css and unseen/grid.js). The floating menu also stands in the middle of plates.

## The idea

**You stop scrolling, and the page does not. The printed lines creep on, slowly, though nothing on them moves. On the last plate it says: look at your hand. And your own hand creeps.**

- **First three seconds:** Yellow paper, about a hundred big dark discs turning idly. At two seconds they all stop with their bites facing each other, and a name stands there that is brighter than the paper. Nobody drew it.
- **On the way down:**
  - One plate for the whole page, one set of discs that never leaves
  - Stop 1: the discs hold the name between them
  - Between: they roll into rings; the rings shrink towards the middle with your scroll and turn the page into a drain
  - Stop 2: stop, and the bomb and the words around it swell
  - Stop 3: one grey word on a sliding shade: it changes from black to white while you watch, and never changed
  - Stop 4: discs as wheels, big, one per talk
  - Stop 5: discs as the crossings of a grid as wide as the page, posts inside
  - Stop 6: the discs pour into one sun over the grey beach
- **A tap:** The disc under your finger turns away, its neighbours follow like dominoes, and that part of the name, word or picture is gone. It was never there. That disc stays turned, a small hole in every later plate.
- **Light:** None is drawn. The glow of the name, the grey that changes and the colours at the end are made by the eye, and the page says so.
- **Depth:** Flat paper on purpose; the drain is the one place where it seems to go down a mile.
- **What makes it move:** Watch something move one way long enough and the eye corrects for it. Take the movement away and the correction stays.
- **The end:** Fifteen seconds at the dot, the beach stands in full colour, and it is grey. Then the last line: now look up. It is the only world that goes on after the phone is put away.

**Keep it apart from its neighbours:**

- What happens when the scroll stops: here, the page seems to creep on, in your own eyes. Not to be mixed up with greetings, trip ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters that are only gaps drop in between discs. SEE is one blink; wait for SEESAW and the two ends of the plate seem to tip, though they are level.
- **crowd** (Magnet Mob): Dots run through gates that say +10 and x3 and seem to double each time; the count below shows they did. The magnet turns all bites to one point.
- **rim** (AFTERARC): A ring with one gap running round it: a green ball that is not there appears in the gap and bounces.
- **grains** (Drizzl): Grains of one grey fall across a shaded sheet and seem to land in two heaps, light and dark. Scroll, and they slide together into one.

## Levels

- **light**, build this one first: One canvas, 300 discs in a single draw, each with one bite, plus one sheet of stripes or rings worked out per dot. Flat colour, so 0.5 million dots with one simple step each. 60 pictures a second matter here, because the after-effect needs even movement: this world lifts the cap of 30 that `levels` sets, and drops the size before the speed.
- **full:** Same picture as the light level, only sharper. This world has no poor version.
- **still:** The six plates as pictures. Four of the six illusions need no movement at all.

## Speed today, on an M2

Free once it stands still. The opening is slow because each cut disc is copied and turned on its own.

**Most expensive:** 14 canvases with 7.9 million dots, about 30 MB of memory for flat posters.

Numbers of 29 December, phone size: first picture 1175 ms; script 11.5 / 14.2 ms while the discs turn, 1 ms later; gap 16.7 / 33.3; 297 drawing calls; no graphics-card work; frozen while loading 299, 57 on the way down; 28 files, 78 kB; 14 canvases, 7.9 million dots

## Building it

- **Drawn today with:** Flat drawings on ordinary 2D canvases, six plates, redrawn only while something changes
- **Needs of its own:** One set of discs that finds its place on every plate; a scroll-driven spiral tuned with real people; the ring with the green ball.
- **Files that change first:** `main.js`, `unseen/bench.js`, `unseen/name.js`, `unseen/bomb.js`, `unseen/wheels.js`, `unseen/grid.js`, `unseen/colour.js`, `site.css`
- **Watch out:** Strong patterns can make people sick: no flicker faster than two a second, calm stripes behind words, the stop switch always in reach, and all off for people who ask for less motion.

## Done when

**Here, on any machine**

- [ ] Turn one disc on plate one: it is still turned on plate six.
- [ ] No area lights up and goes dark more than twice a second.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check unseen` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] At 390 by 844 people say the name is brighter than the paper round it.
- [ ] Seven of ten people say the page moved after they stopped, on a phone held normally.
- [ ] The discs turn at an even 60 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
