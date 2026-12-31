<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# foundry

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 3. Shared parts: lamp, sheets, swarm, flight, toys, levels.

White-hot metal is the strongest light there is on a dark screen, and here it is a yellow stripe.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |

## Now

A ladle swings over a mould and tips a thin glowing stream onto the name, which is already full and bright. Below are a drop hammer, a water bath where Botch and Fetch cool an app plate, a wheel of moulds and a steam engine at night. A tap drops the hammer, cools the plate in steam, turns the wheel.

**Weak:** The iron never arrives: the name glows the same before, during and after the pouring, and a tap on it changes nothing you can point at. The heat lights nothing around it. Every stop is a new machine in the same hall, painted in a new colour, above a list. The engine at the end has nothing to do with the name.

**Keep:** The ladle, the glowing letters, the hammer, the cooled plate that loses its colour, the engine, the hazard stripes, the black and orange.

## Three ideas that have nothing in common

1. **One pour.** Black screen. One thin white line of iron falls from the top, fills the name, runs down beside your scroll through everything on the page, and in the end the whole page hangs there as one glowing casting.
2. **The magnet.** A crane magnet over a scrapyard. Every scroll lifts more scrap, gears and rails and spoons fly up and jam together, and from the right side the heap reads PRANAV GARG.
3. **The bell.** One bell as big as a house is cast in the first picture. The rest of the page stands inside it, and each tap makes it ring until the words shake.

The first one. "A white line of iron falls and fills his name, and then it runs down the page and fills everything else" is a sentence that somebody says to a friend. Its light is its story, and the end explains the whole way. In the second one the name is a trick of the eye, and the third is one picture.

## The idea

**One stream of white iron runs down beside your scroll and fills everything on the page. Then the sand breaks away, and the whole page hangs there glowing as one single casting.**

- **First three seconds:** Black. A thin white line falls from the top edge and hits the ground: sparks, and an orange light opens over dark sand. The iron finds the first channel, runs through P, R, A, N, A, V, drops a step and fills GARG from the left. Three seconds, and the name lights the hall.
- **On the way down:**
  - Stop 1: The name, white, slowly turning orange.
  - Between: From the foot of the last G a channel leads down the page. The iron runs beside you. Be faster than it, and you wait in the dark until it comes.
  - Stop 2: Three moulds fill, three talks. The hammer strikes and the page jumps.
  - Between: The stream falls down a shaft right past your face.
  - Stop 3: Four plates fill for the apps. Botch steers the crane, Fetch holds the hose.
  - Between: Steam covers the glass and clears.
  - Stop 4: The wheel turns five moulds under the stream, one for each post.
  - Between: The last of the iron runs into the shape of the engine.
  - Stop 5: Dark sand, only a red line glowing through the cracks.
- **A tap:** A hammer blow. The dark skin on the hot metal cracks round your finger and jumps off in flakes, and white shines out from under it. It darkens again, but the dent stays.
- **Light:** The iron is the only lamp. It moves down the page, and all else has only as much light as the iron gives it.
- **Depth:** The falling stream and flying sparks in front, the mould in the middle, chains and cranes behind.
- **What makes it move:** Iron runs downhill, fills from the bottom up, and shows its age by its colour: white, yellow, orange, red, black.
- **The end:** Fetch climbs up and shakes himself, and all the sand falls off the page. The view backs away: name, hammer, plates, wheel and engine hang on one trunk like the parts of a model kit, glowing. It cools from below. The name goes out last.

## The apps

- **fall** (Word Game Pop): Glowing letters drop into the water and stack. CAST is one hiss; wait for CASTING and the tank boils over, white steam across the whole page.
- **crowd** (Magnet Mob): Little iron men come out of a mould in pairs and run through chain gates, +10 and x3. The magnet is the big round one on the crane, and it lifts every loose thing in the hall.
- **rim** (AFTERARC): A bead of iron bounces inside a spinning ring mould, curved tongs catch it, the crystals are lumps of slag.
- **grains** (Drizzl): Black sand and bronze dust pour into the box and slide, and they bury a letter that glows through.

## Levels

How it was built is below, under "After building". This was the plan:

- **light**, build this one first: One picture of the mould that knows for every dot when the iron gets there. Each frame compares it with the clock and picks a colour: one pass, about 0.45 million dots, no blur, the glow baked in. 60 sparks. At the end the same picture shrinks until all of it is on the screen. Nothing is drawn once the iron is dark. Dropped first: sparks, then haze. White on black is the strongest picture a cheap screen can show.
- **full:** Sparks that bounce, light on every machine, skin that breaks into flakes, the long way back at the end.
- **still:** The finished casting, with a dark sheet that slides down over it as you scroll.

## Speed today, on an M2

Fine when still. While scrolling it falls to 20 pictures a second at moments, on the M2, because machines are thrown away and painted again.

**Most expensive:** Rebuilding a whole station of painted metal in the middle of a scroll (scene.js, station and retire).

Numbers of 29 December, phone size: first picture 3331 ms cold, about 700 warm; script 0.7 / 1.8 ms, up to 134 while scrolling; gap 16.7 / 18.6, 50 while scrolling; frozen while loading 382; scrolling frozen 253, longest 136 ms; 76 drawing steps; 65 canvases, 6.6 million dots; 31 files, 106 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** The picture of arrival times for the whole page, once for wide and once for tall screens.
- **Files that change first:** `cast.js`, `moulds.js`, `billows.js`, `yard.js`, `works.js`, `scene.js`
- **Watch out:** Words must not wait for the iron. They stand in cream on dark plates from the start, and the light only adds to them.

## Done when

**Here, on any machine**

- [ ] The name fills letter by letter and is whole at three seconds.
- [ ] Scrolling fast never shows a list without readable words.
- [ ] The last picture shows all parts of the page joined, and dents made by taps are in it.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check foundry` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the running iron holds 30 frames a second.

**After building:** new score, date, and what was not tested.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** Complete from the first stop to the last, with a loader, an icon and a share picture.

**What is left**

- In a very big window the first line lies on the lower half of the name, at the first stop.
- `og_alt` in `look.yml` still says TODO: describe the share picture there.
- At the studio stop on a phone the big plate stays dark and empty until the letters come. See whether that is meant.
- The name of the studio breaks inside the word on a computer (damagedCronJo / b).
- Its score. Its builder hadn't written one.

**What `worlds check` said:** two faults, the first two above, and two warnings about stretches on a phone without a whole line of text. Loader test: `ok` fourteen times.
