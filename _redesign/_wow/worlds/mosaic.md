<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# mosaic

**Lift.** By Codex. Score today 8 of 20. Size L. Order: wave 6. Shared parts: grid, swarm, lamp, flight, toys, levels.

It already feels like one place, which few flat worlds here do, and it lacks a moment.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 |

## Now

A green pool floor seen from above, with light nets of water running over it, petals and olive leaves at the edges, and a round picture of two dolphins around the name. Scrolling moves you along the pool past a sea herald, a glass shield, an ink jar and an arch at the harbour. A tap changes day to dusk there.

**Weak:** The water light moves, the stones do not: every picture is a stiff medal that nods a little. The dolphins swim on the spot. The name is smooth lettering on a plate, the one thing here not made of stones. From the second stop on a big parchment card hides most of the pool.

**Keep:** The laid stones in their curved rows, the dolphins, the water light, the sunset arch, the walk down the length of the pool, the borders.

## The idea

**A stone floor starts to roll like the sea, and a dolphin jumps out of it, taking its stones along and leaving a hole in its own shape.**

- **First three seconds:** A dry, still floor with the name laid in it. A swell runs through. Every little stone rises and tips by itself, gold ones flash one after another, and the name rides over the wave with a clatter.
- **On the way down:**
  - Stop 1: The floor from above, the name breathing up and down on it.
  - Between: You sink until you look across the stones. They come at you as waves.
  - Stop 2: The herald blows his shell and the first dolphin leaps. The stones hang in the air as a body, a few drop off. The talks stand on the calm marble edge.
  - Between: You go through the hole he left, along the bare mortar, and up again.
  - Stop 3: Botch throws stones from a bucket and they land in place. Fetch brings the ones that rolled away. Together they lay the app in the round.
  - Between: A quick shallow stream of blue stones.
  - Stop 4: The jar tips over, black stones pour out, run, slow down and settle as five lines, the posts.
  - Between: The waves get longer and slower.
  - Stop 5: The harbour at sunset, the sea of stone almost flat.
- **A tap:** A stone drops where you tap. Rings run out through the floor, and where they break the stones turn over and show their gold side. They stay gold.
- **Light:** One sun, from noon to evening. Each stone sits at its own small angle, so light runs over the floor as sparks, and low sun draws every edge.
- **Depth:** Loose stones hop past your eyes, waves in between, the columns and the harbour far off.
- **What makes it move:** The floor is a real water surface on a small grid. Each stone stays hard and only rides on it, tips with the slope and knocks against its neighbours.
- **The end:** The sea stops and sets hard with one clack. The dolphin is back in his hole, and he winks. One gold stone is left over. Botch looks at it, looks at the finished floor, and Fetch pushes it under the edge with one paw. Then the evening light runs once through the whole floor.

## The apps

- **fall** (Word Game Pop): Letters are square stones that drop into the round and stack. PORT is one click; wait for PORTICO and the round breaks like a wave.
- **crowd** (Magnet Mob): Small clay men run between two columns marked +10 and x3. The magnet pulls every gold stone out of the floor, the ones in the name too.
- **rim** (AFTERARC): A pearl bounces inside the round shield, the paddle is a dolphin on the rim, the crystals are pieces of glass.
- **grains** (Drizzl): Coloured stone chips pour from the jar, heap up at their own angle and slide as you scroll.

## Levels

- **light**, build this one first: Twenty-four hundred bigger stones in one draw, a grid of 64, about 0.45 million dots, no shadows, one sun. A stone gets brighter with its tilt, that is all. Splashes go first, then the far half of the floor becomes one picture. A floor that rolls is strong even with big stones.
- **full:** Ten thousand stones, each with thickness, its own tilt and a true flash, splashes, a grid of 128.
- **still:** The floor as a picture with two sheets of sparks that slide over it, and the dolphin as one cut-out that jumps.

## Speed today, on an M2

Smooth on the M2. Each inlay is laid stone by stone when it comes near, a clear stop on the weak phone.

**Most expensive:** Laying the next inlay while the finger moves.

Numbers of 29 December, phone size: first picture 321 ms; script 1.2 / 3.9 ms; gap 16.7 ms; frozen while loading 215 ms; scrolling: 95th 8.8, worst 143 ms, frozen 311, longest 146 ms; 49 canvases, 5.6 million dots; 40 files, 105 kB

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 50 inlays made of small stones, with moving water light on top
- **Needs of its own:** Turning the laid inlays into a list of stones with place, colour and tilt, made beforehand.
- **Files that change first:** `scene.js`, `fountain.js`, `stones.js`, `artisan.js`, `ripples.js`, `bath.js`
- **Watch out:** Moving ground under text makes people sick. The words stand on marble that never moves.

## Done when

**Here, on any machine**

- [ ] The name stays readable while the wave runs under it.
- [ ] After a jump the hole has the shape of the dolphin, and he lands in it exactly.
- [ ] Ten taps leave gold rings that are still there at the end of the page.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check mosaic` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the floor holds 30 frames a second.

**After building:** new score, date, and what was not tested.
