<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# midway

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 3. Shared parts: sheets, swarm, flight, lamp, toys, levels.

It is a very good sticker sheet, and a fair should take you off your feet.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 0 |

## Now

A carousel at dusk with the name on its canopy and carved horses going round. Scrolling walks you past a steam organ, a float with Botch and Fetch, a ticket press and a big wheel, each with a paper ticket of words under it.

**Weak:** The rides all stand square to you at one distance, like stickers on one sunset. The lamps light nothing and the hour never changes. The carousel turns at a walking pace and a tap barely quickens it. Nobody is at the fair.

**Keep:** The horses, the organ, the big wheel with swinging cabins, the sunset colours, the walk sideways from ride to ride, the ticket paper.

## The idea

**Ten letters hang bunched round the pole of the chair ride like a shut umbrella. It starts to turn, the chains fly out, and the name opens over your head and sweeps round the whole fair. The empty chair is yours.**

- **First three seconds:** The fair is dark. A lever drops, a string of lamps comes on, and under the roof of the chair ride hangs a dark bundle nobody can read. It turns. The bundle loosens, ten letters swing out and up on their chains, and in the third second they fly past the front in order: PRANAV GARG.
- **On the way down:**
  - Stop 1: you stand below, and the letters go over you with the wind of each one.
  - Between: the empty chair comes round and picks you up. The boards fall away, the fair streaks by under your feet.
  - Stop 2: on the carousel, next to the organ. One puff of steam to each note, and the talks are its programme.
  - Between: out over the crowd on your chain, the horses rising and falling below.
  - Stop 3: Botch at the big lever, Fetch running in a drum. They drive the whole fair, and the apps are its stalls.
  - Between: down through ropes of lamps and tent tops.
  - Stop 4: the press runs out one long strip of five tickets, the posts.
  - Between: the strip lifts you into a cabin.
  - Stop 5: the top of the big wheel, the fair small below you, wind, almost quiet.
- **A tap:** You pull the brake. The chains fall in, the letters bump shoulders and swing back out as it winds up again. Each pull leaves one ring of lamps in a new colour.
- **Light:** Dusk goes out as you scroll. From the middle on the lamps are the only light, and they sweep over horses, chairs and tickets.
- **Depth:** Chairs and horse heads pass close in front of you, rides stand in between, the town turns slowly behind.
- **What makes it move:** Every chair hangs at the same angle, whatever sits in it, a letter, a robot or a dog: the angle comes from the speed of the turn and nothing else. A slow ride hangs, a fast one flies.
- **The end:** From the top of the big wheel you look straight down on the chair ride. It is open like a flower, the name running round its rim. Botch throws the lever, it closes, letter by letter, and the last lamp goes out.

**Keep it apart from its neighbours:**

- Something hangs in the air: here, nothing hangs still here: the turn holds the letters up. Not to be mixed up with instant, exploded, kitchen ([IDEAS.md](../IDEAS.md)).
- Speed and spin make the picture: here, the chains fly out, and ten letters open like an umbrella. Not to be mixed up with kinegram, redline, peloton, planisphere ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are coconuts that fall on a shelf. FAIR rings the small bell; wait for FAIRY and every lamp goes out and slowly comes back.
- **crowd** (Magnet Mob): Visitors run in through striped gates marked +10 and x3. The magnet is a carousel horseshoe and pulls lamps off the rides.
- **rim** (AFTERARC): The ball is a hot lamp inside the big wheel, the paddle a cabin on the rim, the crystals glass prizes.
- **grains** (Drizzl): Coloured sugar pours into a paper cone, heaps up and slides when the page moves.

## Levels

- **light**, build this one first: Letters, chairs and chains are 30 flat pieces in one draw, all at one angle worked out once a frame. Behind them one baked picture of the fair that turns slowly, four horse sheets, two crowd strips. About 0.4 million dots, one pass. Reflection goes first, then the crowd. A dark bundle that opens into a flying name is strong at any size.
- **full:** Ten letters and twenty chairs on chains, 12 horses, 80 visitors, steam, lamp light on wood and faces.
- **still:** The open ride over the painted fair, with two lamp sheets that change over as you scroll.

## Speed today, on an M2

Smooth on the M2. Each new ride is painted as it comes in, which will jolt the weak phone at every stop.

**Most expensive:** Painting the organ and the wheel while the finger moves.

Numbers of 29 December, phone size: first picture 401 ms; script 1.3 / 1.7 ms; gap 16.7 ms; frozen while loading 298 ms; scrolling: 95th 8.6, worst 76 ms, frozen 188, one gap of 133 ms; 69 canvases, 6.5 million dots; 37 files, 115 kB

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 70 cut-outs painted once
- **Needs of its own:** The chair ride: one number for the speed, one angle from it for every chain, and letters placed so that they read in order as they pass the front.
- **Files that change first:** `scene.js`, `round.js`, `wheel.js`, `fairground.js`, `rides.js`
- **Watch out:** Letters on a ring are seen from behind for half of the way. Put the name on the front half, let the ride slow a little while it passes, and turn letters at the back to their dark side.

## Done when

**Here, on any machine**

- [ ] With the ride at rest the letters overlap and cannot be read; at three seconds they pass the front in the right order.
- [ ] All chairs hang at the same angle in every picture, whatever they carry.
- [ ] Pulled in by a tap, the name is open again within two seconds.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check midway` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The opening holds 30 frames a second on the Redmi A7.
- [ ] Somebody new says that they are in the chair before the second stop.

**After building:** new score, date, and what was not tested.
