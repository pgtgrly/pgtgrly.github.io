<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cumulus

**Rebuild.** By Claude. Score today 6 of 20. Size L. Order: wave 8. Shared parts: swarm, sheets, flight, lamp, toys, levels.

The clouds take sixteen seconds on an M2, so nearly every visitor sees the stand-in painting and leaves.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 1 |

## Now

For fifteen seconds you look at a flat painting: the name in round white puffs over a floor that looks like popcorn. Then soft real clouds take its place. Scrolling flies through an evening, past a storm cloud with the talks and two cloud giants, to the shadow of the name in a rainbow ring.

**Weak:** Not one dot moves by itself, not even in the real clouds, and a tap on the first stop does nothing. On a phone a flat pink slab lies under the name, as if a piece of cloud had been cut off. Each stop is a cloud above a list. The apps are icons in cotton wool.

**Keep:** The real clouds of Dec 26 with gold on one side and violet on the other, the evening that goes on with the flight, the shadow of the name in a rainbow ring, Botch and Fetch as cloud giants.

**What was lost since 26 December, and what to give back:** Hardly touched: the wind comes from the flight instead of the mouse and there are fewer dots. Nothing to give back.

## The idea

**The name boils up out of a flat sea of cloud like ten thunderheads in time-lapse. When night comes the only light is yours: a tap sets off lightning inside the clouds, and it jumps from letter to letter.**

- **First three seconds:** A flat white floor of cloud, low sun. After a quarter of a second it bulges in ten places. The towers climb, roll outward, overtake each other, catch gold on the left, and at three seconds they stand as PRANAV GARG with their shadows lying across the floor.
- **On the way down:**
  - Stop 1: the name in gold
  - Between: you fly straight at the A and through the hole in it, everything white, out into the blue on the other side
  - Stop 2: a ceiling of small clouds, the day job
  - Between: they run together and go dark
  - Stop 3: the storm with its anvil; each talk has its own flicker
  - Between: rain, seen from above, and the light goes
  - Stop 4: night, posts between flat black banks
  - Stop 5: the studio; you only see the two giants when you light them, and if nobody taps, far lightning does it every few seconds
  - Between: the moon comes up behind you
  - End: far below on the white floor lies the shadow of the name, in a ring of colours
- **A tap:** Lightning, inside the cloud you touch. It glows from within for a tenth of a second, the next cloud answers, thunder rolls after it. By night you see for that moment what was there all along. The struck cloud starts to rain and goes on raining.
- **Light:** A sun that only sinks. Then nothing, then you.
- **Depth:** Shreds of cloud whip past the lens on every flight; the towers move past each other; the floor does not end.
- **What makes it move:** Warm air rises, cools, rolls over and falls down the sides. A cloud that is struck empties itself.
- **The end:** You flew through the name, so it stands behind you now, and its shadow ahead is the last thing you see of it. That ring is real: pilots see it round their own shadow.

## The apps

- **fall** (Word Game Pop): Hailstones with letters rattle on to the cloud and stack. KEY is a crack; wait for KEYPAD and the storm empties itself.
- **crowd** (Magnet Mob): Little sheep clouds run through gaps between towers, +10 and x3, until they fill the sky from edge to edge. The magnet is the storm: it breathes them all in.
- **rim** (AFTERARC): The ring round the Moon is the ring, a small plane the ball, a crescent of ice the paddle, ice crystals burst into colours.
- **grains** (Drizzl): Snow pours out of one cloud and piles up on another, slides off its shoulder, and starts again on the next.

## Levels

- **light**, build this one first: Each letter and each big cloud is put together once from the puffs described under full and kept as two pictures: lit by the sun, lit from inside. Lightning is a change from one to the other. Growing is done by raising 150 puffs in one draw during the opening only. Floor and sky are one picture each. One pass, half size. Dropped first: shreds, then the rolling. Black sky, one flash, giant letters: that needs no fast phone.
- **full:** Clouds from puffs: 64 kinds of puff, each with its shape and its light from four sides, baked in under a second, thousands of them in one draw. They can grow, roll and be lit from inside, which today's photographs cannot.
- **still:** The name in gold, and the same in a flash, changed over by a tap.

## Speed today, on an M2

Once the clouds are there it is cheap. But each one is worked out and photographed on the visitor's own machine, dozens of them, before anything is shown.

**Most expensive:** The sixteen seconds of making clouds. On the Redmi they would take minutes.

Numbers of 29 December, phone size: first picture 16112 ms; script 2.3 / 6.9 ms, 4.5 to 21 while scrolling; frame gap 16.7 / 33.4; 65 draws, up to 90; 15 shaders; frozen while loading 544, longest 398; 73 files, 182 kB; 3 canvases, 1.7 million dots; script plus graphics not measured

## Building it

- **Drawn today with:** Clouds marched through a block of noise and photographed from several sides into large sheets; until those are ready, a flat painting of round puffs
- **Needs of its own:** The puff sheet and a lettering made of puffs that can grow.
- **Files that change first:** `world.js`, `cloud/name.js`, `cloud/heaps.js`, `draw.js`, `deck.js`, `flight.js`, `paint.js`, `scene.js`
- **Watch out:** Flashes: never more than two a second, soft at the edges, none at all for people who asked for less movement.

## Done when

**Here, on any machine**

- [ ] The first picture is up in two seconds and it is the real one; there is no second version that replaces it.
- [ ] The towers can be read as the name after three seconds.
- [ ] At night nothing of Botch and Fetch is seen before the first lightning but two pairs of eyes.
- [ ] No two flashes within half a second, whatever is tapped.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cumulus` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
