<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# banknote

**Lift.** By Claude. Score today 9 of 20. Size L. Order: wave 3. Shared parts: sheets, lamp, levels, toys.

The drawing is astonishing already, but its star never leaves the first picture and the turns show nothing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 | 1 |

## Now

An engraved banknote fills the screen and an octopus of fine lines slowly moves its arms through PRANAV GARG. Each scroll turns the note to another side: a numbering machine, a moth in the watermark, glowing jellyfish, small print under a glass, a press.

**Weak:** The octopus stays on the first side. Between stops the note stands on its edge and the screen is an empty green desk. On a phone 1 to 4 percent of the picture moves. The end is a still press with links under it. Three apps are one medal with another shape on it.

**Keep:** The line engraving, the octopus, the jellyfish, the moth in the paper, ink that shows on both sides.

**What was lost since 26 December, and what to give back:** On a phone the slow sway is gone, so the sheet lies dead flat, and the app coin turns once in 0.5 s instead of twice in 1.25 s. Give back the coin (0c1b145d, banknote/coin.js) and a sway by itself (lean in scene.js).

## The idea

**An arm made only of printed lines lifts off the paper, throws a shadow on the desk, takes the note by its edge, and the octopus turns its own banknote over.**

- **First three seconds:** The name is readable at once, the octopus flat below it like any engraving. It opens an eye. One arm peels off the sheet and slides through the letters; by second three it holds the whole name.
- **On the way down:**
  - Stop 1: the arms breathe through the name
  - Between, every time: two arms reach over the edge, the paper bends under the grip and rolls over
  - Stop 2: only arm tips hold the sheet while Botch turns the wheels
  - Stop 3: held up to the lamp, the whole animal is one great shadow behind the paper
  - Stop 4: lights out, it glows among the jellyfish
  - Stop 5: an arm carries the reading glass down the posts
  - Stop 6: Botch cranks the press
- **A tap:** The octopus squirts ink there. The stain creeps along the fibres, stays, shows mirrored on the back and glows in the dark.
- **Light:** One desk lamp: raking over raised ink, then behind the sheet, then violet.
- **Depth:** Desk, paper, and arms that cross the edge of the screen.
- **What makes it move:** Arms are chains of springs that follow their tips late; the paper is stiff and bends where it is gripped.
- **The end:** A fresh note comes out with an empty oval. The octopus climbs over from the old one, stains and all, lies flat and closes its eye: the first picture again.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, printed lines lift off the paper and turn the note over. Not to be mixed up with halflight, windhorse, cave, erased, platformer, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Steel punches that Fizz drops into the numbering machine. Tap stamps MINT; wait, and the great press slams MINTY so hard the sheet jumps.
- **crowd** (Magnet Mob): The tiny print marches through lace rings marked +10 and x3. The magnet pulls the metal thread out of the paper.
- **rim** (AFTERARC): A bead of ink bounces in the rosette, a crescent of lace is the paddle, colour-changing diamonds shatter.
- **grains** (Drizzl): Dry pigments pour from Fetch's hopper in layers and print the note where they settle.

## Levels

- **light**, build this one first: Sides baked once at 720 wide, in slices while the first is read. Then one bent sheet of 1,500 triangles with one light, and two near arms as strips that carry their hatching. One pass, 0.45 million dots, 30 a second. Lace weaving goes first. The black arm curling over the edge costs almost nothing and is the striking thing.
- **full:** Live lace, eight free arms, soft shadows.
- **still:** The baked note, one arm as a cut-out rocking over the edge, the lamp as a moving gradient.

## Speed today, on an M2

Arms are worked out in script for each picture, and each side is cut when you first reach it.

**Most expensive:** Running down the page stands still for 2.7 seconds on the M2.

Numbers of 29 December, phone size: script_ms [22.1,22.1], frame_gap_ms [65,65], load_frozen_ms [54,54], scroll script_ms [4.1,41.3,233], frozen_total_longest_ms [3199,2687], max_triangles 229004, max_draws 105, cpu_plus_gpu_ms 7.7, 67 files 548 kB, 9 canvases 7.2 million dots

## Building it

- **Drawn today with:** own WebGL press: lace and engraving drawn as lines, laid on one bending sheet
- **Needs of its own:** Arms that grip an edge and bend it.
- **Files that change first:** `banknote/assets/site/banknote/octopus.js`, `banknote/assets/site/banknote/printing.js`, `banknote/assets/site/scene.js`, `banknote/assets/site/banknote/last.js`
- **Watch out:** Arms must not cover the words once a stop is reached.

## Done when

**Here, on any machine**

- [ ] No scroll position on a phone shows only the green desk.
- [ ] A stain from stop 1 is there at stop 2, mirrored.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check banknote` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Running down the page in 1.5 s has no pause over 100 ms on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
