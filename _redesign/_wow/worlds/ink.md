<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ink

**Rebuild.** By Claude. Score today 3 of 20. Size M. Order: wave 1. Shared parts: swarm, grid, softname, toys, levels.

The water that made it a world has been switched off, and what is left could be a calendar.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 1 | 0 |

## Now

The name in thick brush strokes under a red sun, with a crane passing. Then a mountain lake, a blue night with the studio's bomb, a great wave, a pond with fish, and a black ring round the links. A tap drops a little ink that curls away.

**Weak:** At rest one or two percent of the picture moves: this is a slide show of prints. Half way between two stops you already see the next sheet, finished. Red sun, misty hills, great wave, koi and bamboo are the pictures everybody would guess. The end is a list in a ring.

**Keep:** The brush itself, which is superb. Drops that curl like smoke. Botch with his brush. The fish that turn from your finger.

**What was lost since 26 December, and what to give back:** This one was hurt most. Pages used to dissolve into each other for two seconds, and an app's words floated off the paper and were brushed on. Now it is a cut of a third of a second. Give back the flight times in ink.js and LEAVE and WRITE in studio.js from 0c1b145d.

## The idea

**There is only one brushful of ink. The name lets go of the paper, drifts as smoke in water, and the very same ink settles as the mountains, then the wave, then the fish.**

- **First three seconds:** White paper. A brush as big as a tree comes down, and in one breath, without lifting, writes the whole name: wet and black at the start, dry and streaked at the end. Two drops fall off it.
- **On the way down:**
  - Stop 1: the name, still wet, shining.
  - Between: water rises over the sheet with your scroll. The strokes loosen, hang in the water as black smoke, and drift down. Scroll back and they return to the letters.
  - Stop 2: the bio: the smoke has sunk into ridges: a mountain lake. No sun, only black.
  - Between: the hills lift, and one drop of blue falls into the water and colours everything.
  - Stop 3: the studio, white stars left out of the blue.
  - Between: all the blue leans to one side and curls.
  - Stop 4: the job and the talks under a wave that is still moving.
  - Between: the wave breaks into pieces with tails.
  - Stop 5: the posts, and fish that were the wave.
  - Between: they swim in a circle, faster.
  - Stop 6: the ring.
- **A tap:** A drop of clear water falls: the ink there opens like a flower, and the mark dries and stays on every later sheet, moved along with the rest.
- **Light:** Wet ink shines, dry ink does not; one window light slides over the wet parts as you scroll.
- **Depth:** Smoke in the water near you, the sheet below, its shadow on the paper.
- **What makes it move:** Ink sinks and curls in water because it is heavier. Nothing is added and nothing goes: the amount of black is the same on every sheet.
- **The end:** The ring keeps turning, winds itself onto the brush as wet black, and leaves the paper white, except for the two drops from the beginning and your own marks. The brush lifts. It is ready to write.

## The apps

- **fall** (Word Game Pop): Letters are printed blocks that Fizz stamps. INK splashes; wait, and INKLING grows legs and an umbrella and walks off the paper.
- **crowd** (Magnet Mob): The crowd is tiny brush men running through red seals marked +10 and x3. The magnet pulls the ink itself: hills and men stream to it.
- **rim** (AFTERARC): The black ring is the ring, the ball a red drop, the paddle a dry brush stroke, the crystals drops of water that burst.
- **grains** (Drizzl): Dry pigment in blue, red and gold is poured in heaps; where it meets a wet place it runs.

## Levels

- **light**, build this one first: 3,500 soft specks of ink, 18 dots across at most, each knowing its place in every picture, carried by one slow swirl worked out on a 64 wide grid; painted sheets fade in under them when they land. Half a million dots, one pass, nothing drawn once the ink has settled and no wave or fish is in view. Shine goes first. Black smoke on white paper is one of the few things that look expensive and cost nothing.
- **full:** Fluid water, wet shine, 20,000 bits of ink.
- **still:** The name written by a CSS mask that follows the stroke, sheets that dissolve through a baked smoke picture.

## Speed today, on an M2

Loads well. The cost is size: nine drawing surfaces with 5.3 million dots, paper and water drawn full size even when nothing moves.

**Most expensive:** The water and paper pass over the whole screen, always running.

Numbers of 29 December, phone size: first picture 1495 ms; script 1.7 / 3.9 ms; gap 16.7 / 33.2 ms; 35 draws, 1,267 triangles, 30 shaders; frozen loading 177 ms; scroll script 5.1 / 25.3 / 83 ms, frozen 217 ms, 182 draws; whole frame 14 ms; 39 files, 120 kB; 9 canvases, 5.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: brush strokes drawn hair by hair on paper sheets, and a water simulation that carries drops of ink
- **Needs of its own:** Matching each speck from one picture to the next so that it looks like water and not like a cross-fade.
- **Files that change first:** `ink.js`, `water.js`, `landscapes.js`, `writing.js`, `studio.js`, `paint.js`
- **Watch out:** The koi and marbled paper worlds are near. This one must stay about one amount of ink that is never topped up. The words have to stay readable while the picture flows.

## Done when

**Here, on any machine**

- [ ] Half way between any two stops you see smoke, never a finished sheet.
- [ ] Scrolling back puts the name together again.
- [ ] Reading text is never carried by the water.
- [ ] Once the ink has settled at stops 1 to 3 the page draws nothing.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ink` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
