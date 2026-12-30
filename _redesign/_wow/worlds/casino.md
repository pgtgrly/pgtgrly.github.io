<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# casino

**Lift.** By Claude. Score today 8 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 1. Shared parts: swarm, softname, flight, toys, levels.

The best looking table one could wish for, and nobody at it has anything to lose.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 0 | 1 | 0 | 0 | 1 |

## Now

The name built from stacks of clay chips on green felt under one warm lamp, with blurred red lights behind. Scrolling flies along one long table: a wheel and a letter machine, dealt cards for the talks, a fan of cards for the posts, dice and a house of cards at the end. A tap sends chips flying and swings the lamp.

**Weak:** At rest nothing moves at all: measured at zero. Half way between two stops the pictures show empty felt or a blurred curtain, so the long flight is mostly a green screen. The five stops have nothing to do with each other, and the name is left behind at the first one. The end is two dice and a house of cards beside five buttons, small and quiet. Botch and Fetch are two figures on top of the machine and cause nothing.

**Keep:** The chips and how they fall, the felt that remembers the hand, the one low lamp, the glass dice, the engraved cards, the sound of clay.

**What was lost since 26 December, and what to give back:** The camera no longer breathes at rest and the stops are much shorter. Give back a little sway (0c1b145d, casino/assets/site/scene.js, 0.55) at the full level only. The cheaper dice are fine.

## The idea

**Botch puts both arms round the name and shoves it all in. You ride the pile down the felt until one last spin pays it back double.**

- **First three seconds:** Dark. The lamp clicks on over empty felt, and the chips rain down and stack themselves into the name in two seconds. The last chip rolls on its edge, falls over, lies still. Two orange arms come in from the edge of the picture.
- **On the way down:**
  - Stop 1: the name, between the arms.
  - Between: your scroll is the push. The letters slide together into a hill of clay and you ride right behind it, chips rolling down past you.
  - Stop 2: the studio. The hill bumps the wheel, and the ball starts to run. It will not stop until the end.
  - Between: the felt goes by, fast and close, the ball rattling somewhere in the dark.
  - Stop 3: three talks are dealt out of the pack across the way of the hill.
  - Stop 4: five posts, turned over as the hill brushes them.
  - Between: the lamp goes low, only the wheel is lit, the ball gets slower: click, click.
  - Stop 5: it drops.
- **A tap:** A tap throws one gold chip on to the hill from your side of the table. It lies there and rides along.
- **Light:** One hanging lamp that follows the hill and swings when it is pushed.
- **Depth:** Chips roll past your eye, the hill in the middle, the curtain and the lights far behind.
- **What makes it move:** Clay with weight and friction: it slides as one mass, then runs down its own front.
- **The end:** A breath of nothing. Then the chips pour back out of the dark and stack up again: the same name in the same place, twice as high, with your gold chips on top. Fetch has one in his mouth.

## The apps

- **fall** (Word Game Pop): Letters are the reels of the machine. CARD pays one chip; wait for CARDIGAN and it empties itself over the felt.
- **crowd** (Magnet Mob): Chips run on edge like little wheels through two card gates, +10 and x3. The magnet is the croupier's rake, and the whole hill leans to it.
- **rim** (AFTERARC): The ball in the wheel is the ball, a bent card on the rim is the paddle, the brass diamonds are the crystals that burst.
- **grains** (Drizzl): Thousands of tiny chips pour from a paper roll, heap up and slide in stripes of colour.

## Levels

- **light**, build this one first: 250 chips in the name and 500 at the end, each one a flat picture taken beforehand from 12 sides, in one draw. The hill is a curve that chips ride on, no collisions. Felt is one colour with one round pool of light. No blur, no shadow map: a dark spot under each chip. One pass, 0.45 million dots, still when you are still. Dropped first: rolling chips, then the curtain lights. Cream chips in one pool of light on black need nothing more.
- **full:** As now, plus the hill with 600 chips, the sway and the lens.
- **still:** The name in chips as a picture, two arms as cut-outs that slide it down the page, and the double name at the end.

## Speed today, on an M2

Good on the M2, much too heavy for a weak phone. Up to 631 thousand triangles go by in one scroll, and the picture is blurred for depth afterwards.

**Most expensive:** The whole table drawn at full detail with a real shadow and a lens blur over the full picture: 7 ms on the M2, some 280 on the weak phone.

Numbers of 29 December, phone size: first picture 2354 ms; script 0.1 / 10.1 ms; frame gap 16.7 / 33.6 ms; 0 draws, 0 thousand triangles, up to 85 and 631 while scrolling; 48 shaders; frozen while loading 1060, longest 470 ms; frozen while scrolling 909, longest 67 ms; script plus graphics 7.2 ms; 5 canvases, 5.7 million dots; 48 files, 335 kB

## Building it

- **Drawn today with:** True 3D (WebGL): several hundred clay chips with weight, cards, a wheel and dice on felt, photographed with a shallow lens
- **Needs of its own:** Botch's arms and hands at the size of the screen, and a hill of chips that is pushed instead of thrown.
- **Files that change first:** `casino/assets/site/scene.js`, `casino/assets/site/chips.js`, `casino/assets/site/body.js`, `casino/assets/site/play.js`, `casino/assets/site/wheel.js`, `casino/assets/site/end.js`
- **Watch out:** A gambling table is not for everybody. No money signs, no prices, no promise of winning.

## Done when

**Here, on any machine**

- [ ] Half way between any two stops something other than felt and curtain covers at least a quarter of the picture.
- [ ] The word at the end has exactly twice as many chips as at the start, plus one for every tap.
- [ ] No currency sign and no word about winning money anywhere on the page.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check casino` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The push feels tied to the finger: the hill moves in the same picture as the scroll.
- [ ] 30 pictures a second on the Redmi A7 while the hill is moving.
- [ ] Two people out of three say afterwards that he bet the name.

**After building:** new score, date, and what was not tested.
