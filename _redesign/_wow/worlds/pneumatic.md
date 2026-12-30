<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pneumatic

**Rebuild.** By Codex. Score today 4 of 20. Size M. Order: next four. Shared parts: sheets, flight, softname, toys, levels.

The best drawn building of the Codex worlds, and nothing travels through it that you would want to follow.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |

## Now

A teal and brass post office with the name as raised gold letters, between two glass tubes that run up the whole page past a hazy city. Each floor carries one machine over one card: horns, a sorting office with Botch and Fetch, a pen that draws, a heron on a weather vane. Little capsules climb the tubes.

**Weak:** Less than two percent of the first picture moves. The capsules are thumbnail size, so the one thing the world is about can hardly be seen. The name is a shop sign with nothing to do. The dark strip behind the first sentence cuts through the drawing when you scroll.

**Keep:** The colours, the brass, the heron, the pen that really draws a card, the two tubes that join all floors into one building, the city behind.

## The idea

**A brass pipe sucks the name off the wall, and each letter runs through the building as a fat bulge, with Fetch galloping after it.**

- **First three seconds:** The board over the door is empty, ten pale marks. Something knocks far off. The pipe swells, ten bulges come running one behind the other, and at the mouth each one pops out as a gold letter, plop, plop, plop, and jumps to its place. Name complete at two and a half seconds.
- **On the way down:**
  - Stop 1: The board.
  - Between: The first bit of scroll opens the flap. The P stretches, gets thin and is gone, then the rest. They run beside your scroll.
  - Stop 2: The bulges go through the horn machine. Three horns, three talks, and each letter leaves as a deep toot.
  - Between: The brass turns to glass. You are inside, rings rush past, an A as wide as the phone squeezes by.
  - Stop 3: The sorting office. Botch pumps the pedal, his pressure is your scroll. Four pigeon holes, four apps.
  - Between: Fetch runs along the outside of the pipe, nose on the bulge.
  - Stop 4: The pen writes five cards, the pipe spits them out.
  - Between: The letters jam in the last bend. The gauge climbs into the red.
  - Stop 5: The roof, the heron, one big horn pointing up.
- **A tap:** The pipe is pinched shut under your finger. Everything behind piles up, the brass blows up like a balloon, and after half a second it bursts through with a pop. The dent stays in the pipe.
- **Light:** The low sun on the brass: one long highlight that slides over every bulge as it passes.
- **Depth:** The pipe in front, close enough to fill half the phone at the bends, the floors behind it, the city far off.
- **What makes it move:** Air pressure pushes the letters. They are soft: thin in the straights, fat and slow in the bends, and they queue.
- **The end:** The jam lets go. The horn throws the whole name over the city, and each letter lands on another roof and lights up there. What was one shop sign is now the skyline.

## The apps

- **fall** (Word Game Pop): Capsules with letters drop into a rack. POST gets a stamp and goes; wait for POSTCARD and the tube chokes and coughs a whole pile of cards over the page.
- **crowd** (Magnet Mob): Small postmen run through number gates, +10 and x3. The magnet is a copper coil round the pipe: it stops the gold letters inside and pulls the brass buttons off everybody.
- **rim** (AFTERARC): A steel ball bounces in a round porthole of the pipe, a flap on its rim catches it, the crystals are wax seals.
- **grains** (Drizzl): Blotting sand in three colours, which clerks used to dry ink, pours from a shaker over the cards and slides off.

## Levels

- **light**, build this one first: Every floor is one baked picture that only slides. The pipe is one long ribbon of about 120 slices; a bulge makes slices wider, which costs nothing. One highlight, about 0.4 million dots, one pass, nothing drawn when nothing runs. Inside the glass it is six rings growing past you. City haze goes first. A lump racing through shining brass is funny at any size.
- **full:** Pipe with a real bulge, reflections, a ride inside the glass, letters that squash.
- **still:** The building as a picture, ten bulges painted in, one that slides.

## Speed today, on an M2

Light on the M2 and even in scrolling. On the weak phone the full repaint of sky, city and floors in every frame is too much.

**Most expensive:** Repainting the whole picture although two percent of it moved.

Numbers of 29 December, phone size: first picture 1249 ms; script 0.8 / 1.5 ms, up to 62 while scrolling; gap 16.7 / 18.6; frozen while loading 350; scrolling frozen 64 ms; 78 drawing steps; 50 canvases, 7.2 million dots; 38 files, 105 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** The pipe that bulges, drawn as one ribbon along the path that duct.js already works out.
- **Files that change first:** `duct.js`, `rise.js`, `exchange.js`, `dispatch.js`, `city.js`, `vane.js`, `scene.js`
- **Watch out:** The bulge must be recognised as a letter. Let its outline press through the brass, and show it naked in the glass parts.

## Done when

**Here, on any machine**

- [ ] The name can be read at two and a half seconds and again on the roofs at the end.
- [ ] Fetch reaches every floor at the same time as the first bulge.
- [ ] At the light level the page draws nothing while no letter moves.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check pneumatic` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says without help that the letters are in the pipe.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
