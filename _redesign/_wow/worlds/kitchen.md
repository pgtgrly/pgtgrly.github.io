<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kitchen

**Lift.** By Claude. Score today 11 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 6. Shared parts: sheets, lamp, grid, toys, levels.

The cooking is real and rare; it only has to leave the pan.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 2 |

## Now

You look straight down on a gas ring with a black iron pan. A jug pours the name as batter, it bubbles, browns and is flipped. Scrolling takes you along the table: letter soup and Botch as a kitchen timer, order slips and a plate, a board where a knife cuts vegetables, and at night a plate of pancakes. Taps ring the bell, salt the plate, cut or wipe.

**Weak:** After the pan come four table tops, one per list, all seen from the same height. What you cooked is left behind on the stove, and the pancakes at the end are three others without a name on them. The flip, the one thing everybody waits for in a kitchen, turns each letter on the spot. Fetch does not appear at all, although every world should have him.

**Keep:** The batter that really runs, sets and browns, the ring of blue flames, the lace of fat, the soup with letters, the light that goes from breakfast to night, the lens that keeps one height sharp.

**What was lost since 26 December, and what to give back:** The name is poured at twice the speed, and that is right for a visitor who gives it three seconds. The controls for flame, butter and starting again went. Nothing to take back.

## The idea

**The pan throws the pancake with the name straight at you, and it stays in the air over the whole kitchen, turning, until it lands on the plate.**

- **First three seconds:** A thin stream of batter writes something in the pan, brown and backwards, nobody can read it. A wave of pale batter covers it. A jerk, a slap: the pancake turns over, and the name is there, dark on gold, the right way round. That is how it is really done.
- **On the way down:**
  - Stop 1: the name in the pan.
  - Between: the pan jerks. The pancake comes up at your face until it fills the screen, blurred, dripping, and hangs above the table from now on.
  - Stop 2: soup and studio. The pancake's round shadow slides over bowl and words and moves on.
  - Between: it turns, golden side, pale side, golden side, one turn for each stop.
  - Stop 3: the job and the talks on order slips. Botch rings the bell and looks up.
  - Stop 4: the posts, the board. The knife waits until the shadow is gone.
  - Between: it gets smaller and sharper, the shadow darker and closer: it is falling.
  - Stop 5: the plate at night. Slap.
- **A tap:** You spill a blob of batter where you tap. It sizzles, turns brown and flies along behind the big one, and at the end all your blobs land on top as a stack.
- **Light:** One tall window on the left. The sun wanders from breakfast to evening, and the pancake throws its shadow through it on everything.
- **Depth:** The pancake is near you, the table far below. How big and soft the shadow is tells you how high it flies.
- **What makes it move:** Batter runs and sets by heat. In the air: thrown once, turning evenly, floppy at the edge.
- **The end:** It lands name up, flour jumps off the black stone in a ring round the plate, and one bite is missing from the edge. Fetch, who has run after the shadow through the whole kitchen, sits beside it and looks away.

**Keep it apart from its neighbours:**

- Something hangs in the air: here, one single thing in the air from the first screen to the last. Not to be mixed up with instant, exploded, midway ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are noodles that drop into the soup. PAN is a plop; wait for PANCAKE and the lid blows off the pot.
- **crowd** (Magnet Mob): Peas roll through two onion rings, +10 and x3, until the board is green. The magnet is the pan: cutlery slides to it from every side.
- **rim** (AFTERARC): A pea bounces inside a jar lid, a slice of melon is the paddle, sugar lumps burst.
- **grains** (Drizzl): Sugar, paprika and flour pour from a paper bag, heap up on the table and slide in stripes when you scroll fast.

## Levels

- **light**, build this one first: The table is five pictures made by the same code and moved by the browser's own scrolling. Only the pancake is drawn live: a disc of 300 triangles with two sheets, gold and pale, and a soft dark spot as its shadow. The batter in the pan runs on a grid of 96 by 96. About 0.3 million dots. Dropped first: steam, then the ring of flames becomes four pictures in turn. A golden disc as wide as the phone turning over a dark table carries it.
- **full:** As now, plus the flying pancake with thickness, wobble and true shadow.
- **still:** The five table pictures, the pancake as a cut-out that turns by getting narrow, and its shadow.

## Speed today, on an M2

Scrolling is smooth and never stops. Loading stands still for 1.4 seconds in one go. One picture costs 9 ms on the M2.

**Most expensive:** Light and lens for the whole table in every frame, with several passes, although most of the table does not move. It needs 98 shaders.

Numbers of 29 December, phone size: first picture 2483 ms; script 1.1 / 16.3 ms; frame gap 16.7 / 200 ms; 22 draws, 0 thousand triangles, up to 40 and 1 while scrolling; 98 shaders; frozen while loading 1376, longest 1376 ms; frozen while scrolling 0, longest 0 ms; script plus graphics 9.2 ms; 3 canvases, 1.1 million dots; 35 files, 124 kB

## Building it

- **Drawn today with:** Several flat WebGL2 pictures of a kitchen seen from right above, with real rules for batter, heat, soup and cutting
- **Needs of its own:** The name fried first and turned over, batter that covers it without wiping it away, and Fetch from right above, who does not exist yet.
- **Files that change first:** `kitchen/assets/site/kitchen/pan.js`, `kitchen/assets/site/scene.js`, `kitchen/assets/site/kitchen/sink.js`, `kitchen/assets/site/kitchen/light.js`, `kitchen/assets/site/kitchen/props.js`
- **Watch out:** The pancake must never hang over words somebody is reading. At a stop it waits at the edge.

## Done when

**Here, on any machine**

- [ ] At every stop the pancake covers no line of text, at 390 by 844 and at 1280 by 800.
- [ ] The name faces the visitor at the first and the last stop, and the bite touches no letter.
- [ ] The number of small pancakes at the end is the number of taps.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kitchen` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new moves the head back when the pancake comes up.
- [ ] 30 pictures a second on the Redmi A7 during the throw.
- [ ] No standstill over 100 ms while loading on the M2.

**After building:** new score, date, and what was not tested.
