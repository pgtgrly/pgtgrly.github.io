<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# morphogen

**Lift.** By Claude. Score today 9 of 20. Size M. Order: wave 4. Shared parts: grid, sheets, toys, levels.

Its best picture, the leopard, hides behind a 13 second wait, and the walls between the animals are empty.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 0 | 1 | 1 | 1 | 2 | 0 | 1 | 1 |

## Now

A pink wall, the name in plain type, a small cartoon leopard. For 13 seconds nothing moves, on a fast Mac. Then a big furry leopard is suddenly there with PRANAV GARG in its coat; a tap washes it bald and the spots grow back. Below: chameleon, pufferfish, zebra, snake, each on its own wall.

**Weak:** The cartoon stands in for the real leopard for 13.3 s. The walls between the animals are plain, and at four of five stops the animal was not there on arrival. The page is five posters in a pile. The apps are a cartoon fish with an icon on its side.

**Keep:** The leopard, its fur and bored face, the name grown as a coat, wash and regrow on a tap, the loud flat walls, the letter fish.

**What was lost since 26 December, and what to give back:** A big loss. Commit bdde96e1 holds the leopard back until its whole coat is finished (assets/site/cast.js: still: held || c === acts[0]). On Dec 26 it came in bald and the name grew while you watched, which was the wow. Give that back; drop the cartoons of f0be04c5 and 0e95291d.

**Given back on 30 December, on the branch `claude/give-back`:** The leopard steps in bald as soon as it is carved and the card is ready, and 2.8 seconds later PRANAV GARG stands in its fur (`cast.js`, `layout.js`, `forms/leopard.js`). The other animals stand at their walls bald too, and grow their coats when you reach them. Most of the 13 seconds was probably the 12 second limit of `linking.js`; this world now waits 1.5 seconds at most, 4 on weak devices. While the first coat grows, nobody else is carved on the same thread. The printed stand-ins only show where there is no 3D (`main.js`). **Left out:** the dial and the stroking. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**One black spot lands on the pink wall, splits into two, four, eight, runs over the wall as a living pattern, climbs the bald leopard and settles on its side as the name.**

- **First three seconds:** A bald leopard looks at you. Fetch's tail knocks Botch's ink pot and one drop hits the wall: thirty spots after a second, a coat after two, PRANAV GARG after three. The leopard looks down at itself.
- **On the way down:**
  - Stop 1: the finished leopard; the last spots leave by its tail and wait at the lower edge.
  - Between: the pattern runs down the wall just ahead of your scroll, and spots stretch into stripes as pink turns green.
  - Stop 2, talks: stripes climb the chameleon; the pattern grows around the words and leaves them clear.
  - Stop 3, studio: stripes tangle into a maze and wrap the puffer, who swells with it.
  - Stop 4, posts: the maze straightens into zebra stripes.
  - Stop 5, links: stripes break into rings on the snake.
- **A tap:** A drop of ink: a spot is born there and starts to divide, on wall or fur. It stays in the pattern for the whole visit.
- **Light:** One lamp from the upper left; the big shadow on the wall sweeps as you scroll.
- **Depth:** Wall, shadow, animal, and a tail or a coil that passes in front at each change of wall.
- **What makes it move:** Two chemicals spread at different speeds; two numbers, turned by the scroll, give spots, stripes, maze or rings.
- **The end:** Botch has followed all the way, plain and jealous, with the ink pot. The last ring runs off the snake and jumps on him: leopard spots with the name. The spilled drop has come home.

## The apps

- **fall** (Word Game Pop): Box fish are the letters, dropping into the pool. Tap takes SPOT; wait, and SPOTLESS makes the puffer blow every spot off the wall.
- **crowd** (Magnet Mob): Spots are the crowd; they run through rings marked +10 and x3, and there they really divide. The puffer breathes in and pulls the spots off every animal, then blows them back.
- **rim** (AFTERARC): The white hoop is the arena, the rolled-up puffer the ball, the chameleon's curled tail the paddle, sea urchins the crystals.
- **grains** (Drizzl): Dry pigment pours down the wall into a sliding heap of leopard yellow, zebra black and snake pink; whoever stands under it changes colour.

## Levels

- **light**, build this one first: Each animal is baked by the world's own code into one sheet: light, hair, and which point of the pattern belongs at each dot. The pattern runs at 96 by 208, four steps a frame, then one pass looks the coat up. If one drop does not cover the wall in three seconds that way, the opening is worked out beforehand and kept as data. No hairs, no 3D. The dividing pattern, the striking part, is the cheap part. Breathing goes first.
- **full:** The furry models wear a pattern that lives in one flat picture of 256 by 512 on the graphics card; the same picture is the wall.
- **still:** Five baked dressed animals; the pattern front slides behind them with the scroll.

## Speed today, on an M2

Coats are computed in script on tens of thousands of skin points; each animal is built and its fur compiled when you reach it.

**Most expensive:** Growing the whole leopard coat before showing it.

Numbers of 29 December, phone size: first picture 1606 ms; script 0.3/5.1 ms; scroll: script 2.5/102.5/215 ms, frozen 1662 ms (longest 371), 227,368 triangles, 147 draws; one frame 7.9 ms; 119 files, 371 kB. Real leopard after 13,259 ms.

## Building it

- **Drawn today with:** Furry 3D animals (three.js) before flat coloured walls; spots grown by a chemistry simulation in script
- **Needs of its own:** Baking a fur model into a sheet with pattern coordinates.
- **Files that change first:** `morphogen/assets/site/cast.js`, `morphogen/assets/site/grow.js`, `morphogen/assets/site/layout.js`, `morphogen/_includes/rosettes.html`
- **Watch out:** The name must stay readable while spots move: pin the letters. Giving back the live growth alone is an hour's work and most of the wow.

## Done when

**Here, on any machine**

- [ ] The name grows while you watch.
- [ ] Every animal is there when its stop arrives.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check morphogen` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The real leopard shows within 2 s on the Mac and 5 s on the Redmi A7.
- [ ] No standstill over 100 ms on a fast scroll.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
