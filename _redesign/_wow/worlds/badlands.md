<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# badlands

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 6. Shared parts: swarm, flight, sheets, lamp, toys, levels.

A strong first drawing, then five stickers, and the desert itself never does anything.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 | 1 |

## Now

A six-wheeled rover with the name on its solar wing rolls over red ground under a black sun. Below it come a drill at a geode, a console with Botch and Fetch, a relief map and a radio dish at night, each above its own list. A tap sends up a small helicopter, turns the drill or drives the map rover on.

**Weak:** Only the rover moves with any weight; under the geode, the map and the dish 1 to 5 percent of the picture stirs. The stops are cut off from each other by striped bars, so there is no road from one to the next, although the subject is a drive. The black sun lights nothing. Botch and Fetch only sit behind the console. The geode is there again, nearly the same, in the caldera world.

**Keep:** The rover with its rocking wheels, the name on the blue wing, the little helicopter, the red rock drawing, the crystals, the dish.

## The idea

**A rover lies dead under red dust. A whirlwind wanders in, walks over it, and the name flashes out clean and wakes it. At the end, seen from orbit, the dark track the wind left down the whole desert is his signature.**

- **First three seconds:** Red haze, one hump of dust, no name. A thin whirlwind as tall as the screen comes in from the right, drawing a dark line behind it. It climbs over the hump, the dust goes up in its spiral, a blue wing flashes with the name in gold. The needle jumps, the lamps open, six wheels turn. (On Mars such winds really do this.)
- **On the way down:**
  - Stop 1: the rover rolls, the whirlwind dances ahead of it.
  - Between: scroll is the throttle. It climbs a boulder as wide as the phone, wheel after wheel, and you pass under its belly.
  - Stop 2: a split in the cliff. The headlamp goes in and the hill is hollow, all crystal, as high as a church. Three of them light up for three talks.
  - Between: you drive through it, specks of broken light run over the words, and out into evening.
  - Stop 3: camp. Botch at the tailgate, Fetch digging. The studio and the apps.
  - Between: the sun goes down blue, as it does on Mars.
  - Stop 4: the rim. Five posts are five flags along the road down there, the rover a crumb between them.
  - Between: the dish swings up and you ride its signal, the ground drops away.
  - Stop 5: orbit. The dark scribble down the desert is handwriting, the rover a blue glint as its full stop. The links.
- **A tap:** A small whirlwind stands up under your finger at once, takes the dust with it, wanders off and leaves its dark track. All your tracks are still there from orbit, as curls round the name.
- **Light:** One white sun in red haze. The lower it sinks the bluer the light near it, over the panels behind the words too.
- **Depth:** Pebbles and boulders pass your eye, the rover in the middle, the table mountains hardly move, dust drifts between.
- **What makes it move:** Grains are pulled in at the foot, carried round and up, thrown out at the top, and fall. Each wheel follows the ground and the body hangs between them.
- **The end:** The wind uncovers the name in the first three seconds, and you learn at the end that it was writing it all along.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, a track the wind has drawn, seen from orbit, dark on red. Not to be mixed up with daemons, gantry, atlas, overworld, outbreak, groove ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz drops cargo cubes from the helicopter. DUST is a puff; wait for DUSTY and a storm buries the whole page, wing and all, until a whirlwind clears it.
- **crowd** (Magnet Mob): A column of toy rovers drives between flags marked +10 and x3. The magnet is the arm of the rover: all red dust is iron, so it flies there and stands up in spikes, and the rocks are left bare and grey.
- **rim** (AFTERARC): A chip of crystal bounces round inside the hollow stone, the paddle is a curved piece of dish, the crystals are the stone's own points.
- **grains** (Drizzl): Red, ochre, white and black sand run out of the scoop, heap up as a striped dune and slide. The dune stays beside the road.

## Levels

- **light**, build this one first: One whirlwind of 600 soft grains in one draw, three dune strips and the table mountains baked, the crystal hall and the dish one painted sheet each, the rover as one baked body and six turning wheels, about 0.45 million dots, 30 frames a second. The blue evening is only a change of two colours. Pebbles go first. A tall twisting column and a black track on plain red carry the picture alone.
- **full:** 3,000 grains, true shadows from the rover, the ride through the crystal, tracks pressed into the ground.
- **still:** The clean rover on the red plain, sheets sliding at three speeds, the last picture the track from orbit.

## Speed today, on an M2

Light on the M2. Each next picture is painted only when you get to it, up to 174 ms, about a second on the weak phone.

**Most expensive:** Laying sky, rocks and large prints over the whole screen again in every frame.

Numbers of 29 December, phone size: first picture 1049 ms; script 1.1 / 2.1 ms; gap 16.7 / 18.3 ms; 139 paint calls a frame; frozen while loading 321, longest 321 ms; scrolling: script 2, worst 173 ms, gap 95th 33.4 ms, frozen 334, longest 174 ms; 38 canvases, 5.8 million dots; 30 files, 100 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): five pictures printed once and then moved as a few loose parts
- **Needs of its own:** One track kept for the whole page: every place the whirlwinds passed is written down and drawn again small from orbit, bent so that it reads as handwriting.
- **Files that change first:** `scene.js`, `rover.js`, `mesa.js`, `quarry.js`, `survey.js`, `relay.js`, `explorers.js`
- **Watch out:** If the track looks like writing on the way down, the end is spoiled. Keep each piece shorter than half a letter on the screen.

## Done when

**Here, on any machine**

- [ ] The name cannot be read before the whirlwind has passed, and it can within three seconds of loading.
- [ ] Every whirlwind made by a tap is in the picture from orbit.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check badlands` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Nobody new says 'letters' about the track before the last stop; there they read it in two seconds.
- [ ] On the Redmi A7 the opening holds 30 frames a second.

**After building:** new score, date, and what was not tested.
