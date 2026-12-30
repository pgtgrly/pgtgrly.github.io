<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# spores

**Rebuild.** By Claude. Score today 9 of 20. Size L. Order: wave 10. Shared parts: sheets, swarm, flight, toys, levels.

A pretty voyage in which nothing happens, and the world needs its own nature.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

A wooden ship on a sea of green dust under a huge moon, with the name grown from flowering vines on a swell. Scrolling sails it over a gold, a pink, a midnight blue and a white sea, with lanterns, a sail and a chart holding the words.

**Weak:** The first four seconds are a still picture. The vine letters are thin and full of black flecks, worst on a phone, and GARG sinks into a dark hole. The five seas are one sea in five colours. A tap grows a small plant and stops. An app is a flag with its icon. A pale box covers the moon at the end.

**Keep:** The ship, one of the best single models of all. The chart on deck with the brass lantern. The sail as a page. The edge where one colour of dust meets the next.

**What was lost since 26 December, and what to give back:** The name used to grow out of the sea in three and a half seconds and now stands there. The words got pale boxes behind them. Both are losses, but this world needs more than giving them back.

## The idea

**Air comes on under a flat, silent desert. The ground turns to liquid at once, and ten buried letters bob up out of it like corks.**

- **First three seconds:** Flat sand, low sun, a ship lying on its side, half buried, Fetch asleep in its shade. A deep breath from below. The whole desert shivers, sags and becomes a sea; the ship rolls upright, and the letters of the name pop up one after another, sand running off their shoulders.
- **On the way down:**
  - Stop 1: the name rocking on the swell, the ship sailing between the letters.
  - Between: the air fails for a moment and the ship stops dead on a wave, tilted; then it goes on.
  - Stop 2: the talks, on three buoys.
  - Between: heavy things sink: an anvil goes by and is gone; light things rise.
  - Stop 3: the studio on the sail.
  - Between: dusk; the sand is blue on one side and copper on the other.
  - Stop 4: the chart on deck with the posts.
  - Between: the wind drops, the sail hangs.
  - Stop 5: silence. Solid ground.
- **A tap:** Your finger shuts the air off there for a second: a round patch of sea turns to land, ships and letters on it stand still, then it melts again and leaves a ring.
- **Light:** One low sun that sets as you scroll. Long shadows run over the waves and freeze with them.
- **Depth:** Sand blowing over the glass, ship and letters in the middle, dunes and a far town behind.
- **What makes it move:** Sand with air blown through it really behaves like water: light things float, heavy things sink, waves run. Without air it is a floor at once.
- **The end:** The air stops for good in the middle of a wave. Fetch jumps over the rail, lands on hard ground and runs down the frozen wave and up over every letter of the name, leaving footprints.

## The apps

- **fall** (Word Game Pop): The letters are crates that Fizz throws overboard. SEED is a puff; wait, and SEEDLING pushes a tree up through the deck.
- **crowd** (Magnet Mob): The crowd is sand crabs running between posts marked +10 and x3. The magnet hangs from the mast: anchors, nails and crabs fly up to it.
- **rim** (AFTERARC): The ball is a cork in a whirl of sand, the paddle a little boat on its edge, the crystals glass that lightning made.
- **grains** (Drizzl): This is the world of sand itself: the hold is tipped, three colours pour over the side and pile up on the hard sea.

## Levels

- **light**, build this one first: The sea is six long painted strips that ride up and down behind one another, each with one shadow line. Ship and letters are baked cut-outs that tilt with the strip they sit on. 400 blown grains. Half a million dots, one pass. Blown sand goes first. A black ship on copper waves under a red sun needs little.
- **full:** Ship model, one sea with grains and shadows, blown sand, one sky.
- **still:** Four strips moved by CSS, ship and letters rocking, then all of it stopping.

## Speed today, on an M2

128 shaders and a sky for every sea are made before the first picture. The sea mesh is large and drawn again for shadows.

**Most expensive:** Making five skies and their clouds at the start.

Numbers of 29 December, phone size: first picture 3900 ms; script 0 / 63.2 ms; gap 16.7 / 200 ms; 128 shaders; frozen loading 2121 ms, longest 482; scroll script 3.6 / 20.4 / 167 ms, 679,112 triangles, 145 draws; whole frame 10.3 ms; 48 files, 316 kB; 2.1 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): a rolling sea surface, clouds worked out in the browser, a modelled ship, vines as one mesh
- **Needs of its own:** A switch that freezes waves, ship and shadows together, and letters that bob and stay.
- **Files that change first:** `scene.js`, `sea.js`, `sky.js`, `vines.js`, `grow.js`, `ship.js`, `_data/look.yml`
- **Watch out:** Remove the five coloured seas, the moons and the vines that answer water, all of them. The garden world also freezes sand; here a ship must be stuck in it.

## Done when

**Here, on any machine**

- [ ] No coloured sea, no moon and no vine is left anywhere.
- [ ] The letters come up within three seconds and can be read while they rock.
- [ ] Tap to hard ground takes under a tenth of a second.
- [ ] The end works without sound.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check spores` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
