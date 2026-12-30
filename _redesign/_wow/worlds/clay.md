<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# clay

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 4. Shared parts: sheets, levels, toys.

It is one of the best looking of all, but nothing is ever kneaded, and that is the one thing clay can do.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 0 | 1 | 0 | 2 | 1 |

## Now

The name in fat clay letters stands on a ruler at dusk, held up by a clay Botch and Fetch. Scrolling covers the glass with lumps of coloured clay and opens it on the next small film set: a cellar, a garage, a shop, a puppet stage, a typewriter, a party.

**Weak:** The name is simply there; nobody makes it. Every curtain between stops is the same picture of flattened lumps in other colours. At a stop only the film grain moves, Botch and Fetch hold still. The end is a poster with links. The apps are one shop with another sign and another toy on the counter.

**Keep:** The look: it passes for a photograph of real clay. The faces, the ruler, the cellar, the puppet stage, twelve poses a second, the thumb print.

**What was lost since 26 December, and what to give back:** Visible: rougher edges on the phone (24 exposures instead of 60) and shorter ways, so the curtain takes a bigger share. Give back 60 exposures on strong machines and the 17 poses of the shop stand (0c1b145d, scene.js ENOUGH, acts/shop.js ROUND).

## The idea

**The whole film is one lump of clay. A thumb as wide as the screen squashes each set flat, and out of the same smeared colours the next one rises. At the end letters, shop and stage are rolled into one marbled ball with your thumb prints in it.**

- **First three seconds:** An empty board at dusk. A lump as big as a head drops, sags, splits into ten, and each piece is pushed up into a letter. The last G stays crooked until Botch slaps it straight. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name on the ruler
  - Between: the thumb comes down; letters, lawn and moon become one marbled slab, and the slab buckles up into the next set, each time in the colours of the lost one
  - Stop 2: the cellar, with Fetch's lamp the only light
  - Stop 3: the garage, then the shop on its cake stand
  - Stop 4: the puppet stage rises out of the shop's red
  - Stop 5: the typewriter; the paper is rolled out of white clay in front of you
  - Stop 6: the party, and Botch rolls everything up
- **A tap:** Your thumb print, with a bulge round it, and the neighbours lean away. It survives every squash and turns up in the next set, on a jar, on a curtain, and in the ball.
- **Light:** One low lamp per set, a shade brighter or darker in every pose, as in a real film. Under the thumb it goes dark.
- **Depth:** The thumb passes the lens. Jars and grass stand big and soft at the edge.
- **What makes it move:** Volume is kept: what is pushed down here swells up there, in twelfths of a second.
- **The end:** Botch drops the striped ball on an empty board at dusk. It is the lump from the beginning. Tap it, and it splits into the name.

## The apps

- **fall** (Word Game Pop): Fizz drops letter cakes on the counter and each squashes the ones below. FORK is a small splat; for FORKLIFT one drives in and lifts the whole shop, Botch included.
- **crowd** (Magnet Mob): The gates are pastry cutters: behind +10, ten more little men are stamped out of the slab. The magnet is a red clay horseshoe; every washer and jar lid flies to it.
- **rim** (AFTERARC): A marble bounces inside a tin lid, the paddle is a crescent dented by a thumb nail, the crystals are boiled sweets.
- **grains** (Drizzl): Clay in four colours comes through a garlic press as worms, heaps up, slides, and buries Fetch to the nose.

## Levels

- **light**, build this one first: This film only wants twelve pictures a second, so there are 80 ms for each. Every puppet pose is drawn once behind the curtain, with one hard shadow, into cut-outs of 512 dots. A stop is then a backdrop, two cut-outs and a front layer, 0.45 million dots in one pass. The squash bends the backdrop through a thumb-shaped bump. Dropped first: soft focus, then grass. Thick colour, jerky timing and the thumb stay.
- **full:** As now, 60 exposures, and the kneading as one bending slab coloured by the last picture of the set.
- **still:** The finished stills of the six sets, with three pictures of squash between them.

## Speed today, on an M2

At rest it is cheap. When a new set comes in, over a million triangles go up at once and the page stands still for 1.2 seconds. One exposure costs 23 ms on the M2, about a second on the Redmi.

**Most expensive:** Drawing 761 pieces again for each lamp and each exposure.

Numbers of 29 December, phone size: first picture 1788 ms; script 0.2 / 2.5 ms, scrolling 1.4 / 6.8, longest 1243; frame gap 16.7 / 33.4; 16 shaders; frozen 697 (377) loading, 1293 (1243) scrolling; up to 1,359,390 triangles, 761 draws; script plus graphics 22.9 ms; 59 files, 679 kB; 10 canvases, 4.9 million dots

## Building it

- **Drawn today with:** 3D models under soft lamps, photographed twelve times a second; while nothing moves, up to 48 exposures are laid over each other until it looks like a film still
- **Needs of its own:** The kneading, and pose cut-outs baked behind the curtain.
- **Files that change first:** `film/wipe.js`, `scene.js`, `acts/shop.js`, `acts/end.js`, `make/worker.js`
- **Watch out:** The kneading must read as clay and not as a smeared picture. Build that one transition first and judge it alone.

## Done when

**Here, on any machine**

- [ ] The lump becomes the name in under three seconds
- [ ] A print made on the name can be found again in the ball at the end
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check clay` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No standstill over 100 ms when somebody scrolls straight down on the M2
- [ ] The Redmi A7 holds twelve pictures a second

**After building:** new score, date, and what was not tested.
