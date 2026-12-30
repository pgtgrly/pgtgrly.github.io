<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# petrichor

**Lift.** By Claude. Score today 11 of 20. Size M. Order: wave 6. Shared parts: grid, sheets, flight, toys, levels.

It has a real secret, and it must be told in the right order and then taken one step further.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 1 | 1 | 1 | 1 | 2 | 0 | 1 |

## Now

A sunlit stone court in the rain. Wet stone goes dark and the name stays pale. You walk over one floor, past turning discs, wax drawings and beds of sand, and at the end you rise and see that the joints full of water draw a tortoise.

**Weak:** The name is complete at the first picture, so the wonder is over before it starts. On a phone the shower is thin white scratches and the light hardly moves. Dark smoky boxes behind the words cover a third of the floor. The studio's picture is a brass button with an icon. A tap wets a patch that is already wet.

**Keep:** One floor for the whole page. The silver water that finds the joints. The tortoise, one of the best endings of all.

**What was lost since 26 December, and what to give back:** Hurt badly. On Dec 26 you met a dry, pale floor, and the rain crossed it and brought up the name. Now the storm is running and the stone is 88 percent wet at the first frame. Give back t, rain and wetness at zero from scene.js at 0c1b145d; the page's own words already say the name at once.

**Given back on 30 December, on the branch `claude/give-back`:** The dry stone and the squall (`scene.js`). At the top of the page the floor is pale and dry for 0.3 seconds, with a lizard on it. Then rain crosses it from the left within 1.6 seconds, the lizard runs, and the name comes up pale in the dark stone. It can be read after about 1.8 seconds and stands after 2.4; on Dec 26 that took more than four. Every second drop falls just behind the edge of the squall, so the edge can be seen moving. Whoever scrolls has the rain everywhere at once. **Left out:** the longer wait before the rain. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**The rain stops, you rise, and the wet floor is a tortoise. Then it lifts its head, stands up and walks away with the name on its back.**

- **First three seconds:** Hot, dry, pale stone, nothing on it but the shadow of a leaf. One drop: a dark coin. Another. Then the shower walks over the floor from the left, and where it has been, the name stands pale in the dark stone.
- **On the way down:**
  - Stop 1: the name; steam rises where the sun still falls.
  - Between: water starts to run in the cracks beside you, faster than you walk.
  - Stop 2: the day job, among cut marks that fill like cups.
  - Between: the ground gives a very slow heave, up and down. You are not sure.
  - Stop 3: the talks, three stones that turn when water reaches them.
  - Between: another heave. A lizard leaves.
  - Stop 4: the studio, wax drawings of Botch and Fetch that stay dry.
  - Between: thunder far away; the last heavy drops.
  - Stop 5: five beds of sand, each with its rain picture.
  - Between: sun. You go up and up.
  - Stop 6: the whole animal.
- **A tap:** You pour water. On dry stone it makes a dark hand of wet that runs into the nearest crack, and the crack carries it off, all the way to the edge. What you wet dries last.
- **Light:** Sun through a hole in the cloud. Its patch travels over the floor, makes wet stone flash and dry stone warm.
- **Depth:** Rain close to your eyes, floor, sky upside down in the puddles.
- **What makes it move:** Water darkens stone except where it is waxed, always runs down hill and always finds the cracks. The floor breathes once in eight seconds from the first moment.
- **The end:** An eye opens in the stone. Joints close, dust and puddles slide off, four legs push, and it walks slowly out of the picture, the name rocking on its shell. Where it lay, the ground is dry, pale and empty, and one drop falls.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, at the end: the floor lifts its head and walks off with the name. Not to be mixed up with beetles, pour, torch, abyss, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are paving stones that Fizz lets fall. ROCK thuds; wait, and ROCKET takes off and takes a slab with it.
- **crowd** (Magnet Mob): The crowd is beetles running along the joints through brass gates marked +10 and x3. The magnet drags every puddle on the floor into one.
- **rim** (AFTERARC): The ball is a drop on a turning disc, the paddle a copper gutter round its rim, the crystals hailstones.
- **grains** (Drizzl): The sand beds: three colours of sand pour in, the rain dents them, and the slopes slide when the floor heaves.

## Levels

- **light**, build this one first: The floor is baked at build time as two pictures, dry and wet, with one map of slopes. One shader mixes them by a small wetness grid, 128 wide, and adds one sun and one sliding sky in the joints: half a million dots, one pass. 150 drops as a swarm. The tortoise is six baked cut-outs with joints. Rain crowns and steam go first. Pale stone turning dark is strong without any detail.
- **full:** As now, plus the animal.
- **still:** The dry picture, the wet one uncovered by a CSS mask that walks across, then the tortoise sliding off in three layers.

## Speed today, on an M2

Calm for the processor. Every dot of the floor pays for stone, cut edges, water, sky in the water and wet light in one long shader.

**Most expensive:** That one floor shader over the whole screen.

Numbers of 29 December, phone size: first picture 2705 ms; script 1.2 / 2.3 ms; gap 16.7 / 33.3 ms; 14 draws, 2,816 triangles, 38 shaders; frozen loading 208 ms, longest 121; scroll script 2.2 / 4.6 / 16 ms, never frozen; whole frame 12.8 ms; 41 files, 121 kB; 1.6 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: one stone floor cut as distances, real shallow water on it, rain and light in one large shader
- **Needs of its own:** The animal cut out of its own floor, with legs, neck and an eye, and dry ground under it.
- **Files that change first:** `scene.js`, `plan.js`, `floor.js`, `light.js`, `gauge.js`, `site.css`
- **Watch out:** The beetle world also has ground that turns out to be an animal. Here the floor breathes all along and then leaves. The slow heave must stay very small.

## Done when

**Here, on any machine**

- [ ] The floor is dry when the page opens and the name appears within three seconds.
- [ ] The words no longer need dark boxes wider than the text.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check petrichor` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Two of five people feel the breathing before the end.
- [ ] The walk away is smooth on the Redmi A7.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
