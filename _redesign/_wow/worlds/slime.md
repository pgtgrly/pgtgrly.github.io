<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# slime

**Lift.** By Claude. Score today 17 of 20. Size M. Order: wave 7. Shared parts: grid, swarm, sheets, flight, toys, levels.

Nothing else on the web looks like this; it only turns away from its own biggest moment.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 2 | 2 | 1 | 2 | 2 |

## Now

The name is a yellow living slime. A thick sheet of it thins into veins round the letters, and Fetch grows out of a vein and runs for your oat. Then the plate tips up and you walk at its height past walls of red jelly to a forest of spore stalks.

**Weak:** On a phone the walk is a strip under a list, and the best thing, the wall of jelly, is half hidden behind oats. Between Writing and the end there is an empty black stretch. The end is a still group picture. An app is its icon grown small behind Fetch's legs, so it cannot be read.

**Keep:** Everything on the plate: one of the best taps of all. An oat goes down, the dog runs, the veins move over. The change from map to landscape.

**What was lost since 26 December, and what to give back:** The dive and the walk are about half as long, so the tide goes by in one flick. Give back the length for the talks and the end from site.css at 0c1b145d. The dates of the posts now stand in a column, which is better.

## The idea

**The wall of jelly does not stop. It rolls over you, and you ride inside a vein whose river slows, stops and turns round with every beat.**

- **First three seconds:** One yellow speck on black glass. It feels its way out in a fan, finds twelve crumbs, and in three seconds the fan has pulled itself together into fat veins that say the name.
- **On the way down:**
  - Stop 1: the name, pulsing, with an oat beside it.
  - Between: the plate slides on; the veins you made come along.
  - Stop 2: the studio, Botch and Fetch grown out of the same yellow.
  - Between: the plate tips, the horizon appears, and something orange fills it.
  - Stop 3: the talks, the wall coming nearer with every line you read.
  - Between: it is over you. Everything goes amber and there is a slow thud.
  - Stop 4: inside. Grains stream past; each post is an oat that has been swallowed. On every beat all of it stops and runs back a little.
  - Between: the vein gets thin, light ahead.
  - Stop 5: out of the tip, into the open.
- **A tap:** An oat falls where you touch. Fetch grows out of the nearest vein and runs for it, the river changes its bed to get there, and the new vein stays. Inside, a tap makes the vein flinch.
- **Light:** One lamp behind the jelly. Outside it makes edges burn; inside it comes through the wall, brighter when the wall is thin.
- **Depth:** Grains and a wet lip of jelly right on the glass, Fetch in the middle, the lamp at the end of the world.
- **What makes it move:** Real slime mould does this: tubes that carry much grow thick, the others die away, so it finds the shortest road. Its juice really streams back and forth.
- **The end:** Out of food, it climbs up into stalks. The heads burst all at once, gold dust fills the air, and one grain lands on black glass: the first picture.

## The apps

- **fall** (Word Game Pop): The letters are oats that Fizz drops. GOO is eaten with a gulp; wait, and GOOSE stands up yellow and wet and chases Fetch.
- **crowd** (Magnet Mob): The crowd is drops running along the veins through rings marked +10 and x3, and the vein swells with each. The magnet is a big oat: all the yellow on the plate rushes to it.
- **rim** (AFTERARC): The rim of the dish is the ring, the ball a drop of water, the paddle a curved vein, the crystals grains of salt.
- **grains** (Drizzl): Spores in three yellows pour from a stalk, pile up on the glass and slide.

## Levels

- **light**, build this one first: The mould thinks in a worker on a 96 by 200 grid, eight times a second; the card only smooths and shines it, half a million dots, one pass. Letters start from a trail made at build time. The wall and the forest are baked sheets, the vein is one tube of 200 painted grains and two moving skins. Reflections go first. Yellow on black, always moving, is strong at any size.
- **full:** Plate, wall, the ride, the forest.
- **still:** The name with a CSS pulse and a dash that runs along the main veins, then baked wall and forest.

## Speed today, on an M2

One of the heaviest of all. The mould thinks in script on the main thread, and while you scroll down it thinks, tips and builds the second scene at the same time.

**Most expensive:** Building the walk while scrolling: 35 ms of script in a normal frame.

Numbers of 29 December, phone size: first picture 802 ms; script 0.1 / 809.7 ms; gap 16.7 / 816.7 ms; 13 draws, 7,455 triangles, 18 shaders; frozen loading 2615 ms, longest 821; scroll script 35.1 / 164.5 / 218 ms, gap 33.4 / 166.7 / 433 ms, frozen 4370 ms, longest 221, 375,562 triangles; whole frame 19.6 ms; 85 files, 180 kB; 0.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: a mould that decides in script where to grow, its trail laid down on the graphics card; then a second scene at eye level, followed ray by ray
- **Needs of its own:** The inside of the vein, and the mould moved into a worker.
- **Files that change first:** `slime/loop.js`, `slime/plate/table.js`, `slime/mould/mould.js`, `slime/walk/walk.js`, `site.css`
- **Watch out:** Being swallowed can disgust people. Keep it warm, amber and slow, like honey, with Fetch swimming ahead.

## Done when

**Here, on any machine**

- [ ] The river turns on its own, with your hand off.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check slime` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Scrolling straight down never stands still longer than 50 ms on the M2.
- [ ] Somebody can say in one sentence what happened to them.
- [ ] Each app can be told apart on a phone without its title.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
