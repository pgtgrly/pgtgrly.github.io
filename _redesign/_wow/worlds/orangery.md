<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# orangery

**Rebuild.** By Codex. Score today 3 of 20. Size L. Order: wave 6. Shared parts: lamp, sheets, flight, toys, levels.

Good botany, no event; the fruit is the star and never gets opened.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

A pale glasshouse with orange branches and a few bees round the name in dark green type. Scrolling brings a tree on a frame, Botch and Fetch in straw hats with a clipped bush, a crate of fruit, a wet window. A tap trims a leaf, tips the can, rolls an orange, or wipes the glass clear.

**Weak:** One of the most static of all: at three of five stops one percent of the picture moves. Each stop is a neat illustration over a card. There is no sun in a house built for sun. Blossom covers the V of the name. Bees circle, nothing grows.

**Keep:** The fruit with its pores and leaves, the glasshouse, the straw hats, and the one good surprise: the wiped window with the evening palace behind it.

## The idea

**One orange as large as the screen is peeled in a single ribbon by your scroll, and a slice of it, held against the low sun, turns out to be the round window of the glasshouse you were in all along.**

- **First three seconds:** A winter morning, frost on the glass, everything grey green. The sun comes over the sill and hits one giant orange: the skin lights up, pore by pore, with the name pressed into it. Botch swings in on a string, sets a small peeler on top, and the first curl drops.
- **On the way down:**
  - Stop 1: the whole orange, the name on it.
  - Between: you scroll, the orange turns, Botch walks round it on his string, the ribbon comes off and hangs down past you, orange outside, white inside.
  - Stop 2: the white side of the ribbon fills the screen: that is the paper. Talks.
  - Between: the ribbon swings, the edge passes close, thick and spongy.
  - Stop 3: Fetch sits in the coils at the bottom and catches them. Studio.
  - Between: the last turn; the letters of the name go by one by one, backwards, embossed.
  - Stop 4: the naked fruit opens like a flower into ten pieces. Writing.
  - Between: one round slice is cut and lifted.
  - Stop 5: the slice against the sun.
- **A tap:** Press the skin: the pores squirt a fan of fine oil that hangs in the sun with a rainbow in it. A dark shiny thumb mark stays on the ribbon and goes round with it.
- **Light:** One low winter sun that crosses from left to right. It grazes the pores, then shines through the flesh.
- **Depth:** Leaves near the glass, the ribbon in front of the words and behind them, the fruit, the far iron arches with snow outside.
- **What makes it move:** The ribbon is one strip with its own curl: it swings, winds up again when it hangs free, and lies down in an S.
- **The end:** The slice glows, its spokes fall exactly over the iron spokes of the round window, and you are back in the hall at sunset, five panes for five links. Botch hangs the empty peel on the branch. It closes, with the name whole again. A bee knocks. It is hollow.

## The apps

- **fall** (Word Game Pop): Pips with letters drop into a crate. BUD is one small blossom; wait for BUDDING and the whole branch bursts into flower.
- **crowd** (Magnet Mob): Ants march up the ribbon through two leaves marked +10 and x3 and come out as a black river. The magnet is a drop of juice: all of them run to it.
- **rim** (AFTERARC): A pip bounces inside a ring of peel, a curl of rind is the paddle, sugar crystals shatter.
- **grains** (Drizzl): Tiny juice sacs pour like grains, heap up, slide and burst into a puddle.

## Levels

- **light**, build this one first: The fruit is one disc of 0.25 million dots with a baked skin picture bent round it and one highlight. The ribbon is 90 flat pieces, the hall one baked picture. The slice is a baked picture whose brightness follows the sun. Mist is 60 dots. Goes first: mist, then the hall's leaves. A glowing orange on grey green needs no detail.
- **full:** Fruit with real pores, light through the flesh, 400 pieces of ribbon, oil mist.
- **still:** Five baked states of the peeling, cross-faded, the slice fading up at the end.

## Speed today, on an M2

Light per frame, because almost nothing moves. It stands still for 0.7 seconds while loading and again up to 0.2 seconds when a new tree comes.

**Most expensive:** Memory: 52 pictures, 9.4 million dots, one of the highest counts of all, drawn from slow memory again and again.

Numbers of 29 December, phone size: first picture 832 ms; script 1.7 / 2.9 ms; gap 16.7 / 18.6 ms; 223 drawing calls a frame, no 3D; frozen while loading 738, longest 738 ms; scrolling: script 2.5, worst 184 ms, 95th gap 33.5 ms, frozen 486 ms; 52 canvases, 9.4 million dots; 35 files, 115 kB; moving by itself 12/1/7/1/1 percent by stop, changed by a tap 23/4/12/3/11

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame from baked pictures
- **Needs of its own:** The peel: a strip that is a ball while it is on and a loose curl when it is off, with the name on it the whole time.
- **Files that change first:** `scene.js`, `canopy.js`, `lettering.js`, `greenhouse.js`, `harvest.js`, `rain.js`, `gardeners.js`
- **Watch out:** Peel and words fight for the phone's width. The white side must lie flat and still behind words while somebody reads.

## Done when

**Here, on any machine**

- [ ] The ribbon never breaks: it is one piece from the first scroll to the last.
- [ ] A thumb mark made at the first stop is on the peel at the end.
- [ ] The name is free of blossom and readable at 360 points width.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check orangery` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Seen for the first time, the change from slice to window makes people scroll back.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
