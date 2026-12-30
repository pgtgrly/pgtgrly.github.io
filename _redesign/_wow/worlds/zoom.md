<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# zoom

**Lift.** By Claude. Score today 11 of 20. Size M. Order: wave 7. Shared parts: flight, sheets, swarm, toys, levels.

One of the best ideas of all 147, hidden behind a first screen that looks like a still poster.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 0 | 2 |

## Now

The name is pressed into thick paper in orange ink, and the full stop is a tiny bomb. Scrolling falls into the crack of that bomb, over a city, into a theatre, a leaf, a cell and a coloured ladder that carries the posts. On the ladder lies a small card with the name, and that card is the page again, in blue.

**Weak:** Nothing at all moves on the first screen (0 percent) and nothing says what is hidden in the full stop. Each stop is seen flat from straight above. A black box of links covers the cell and the ladder. Botch and Fetch stand small beside the bomb and are cut off on a phone.

**Keep:** The true nesting, the counter (7.6 times closer, 61 million times closer), the drops that hold the links, the theatre, the new ink colour of every round.

**What was lost since 26 December, and what to give back:** The fall no longer goes on past the last picture, and it no longer starts by itself after five seconds. The levels are a fifth shorter and stand still longer, which reads better. Give back the round trip (0c1b145d, fall.js and scene.js), but only behind one more scroll after the end.

## The idea

**The page opens 61 million times too close. In three seconds it races backwards out of a cell, a leaf, a theatre, a city and a bomb, and all of it was only the full stop after the name.**

- **First three seconds:** A white card on a coloured ladder, already moving away. Cell, leaf, stage, city, glass, a quarter of a second each, while the counter runs down from 61 million. At 2.6 seconds the last picture shrinks to a black dot behind PRANAV GARG, lands with a thud, and the counter says 'Life size'.
- **On the way down:**
  - Stop 1: the name, and a fuse that spits a spark every few seconds
  - Between: into the crack of the glass, the letter G as tall as the window
  - Stop 2: the bomb between paper fibres, the studio
  - Between: the city lights come up through the glass
  - Stop 3: the day job in lights
  - Between: down on a round roof that turns out to be red seats
  - Stop 4: the talks on the stage, all heads turn to you
  - Between: into the potted plant
  - Stop 5: links in dew drops
  - Between: through the cell, green grains streaming past close by
  - Stop 6: the posts on the ladder
  - End: the card, in the next colour of ink
- **A tap:** A pin goes in where you tap and stays. The picture springs out one level and back, so for half a second you see what you are inside of. Your pins are still there as specks from further out.
- **Light:** The daylight of the first page. At every level it comes in through the hole above you, as a spot that gets smaller, until it is the lamp of the theatre and then a bright point in a drop.
- **Depth:** A blurred near rim passes at every threshold: broken glass, a balcony, leaf edges, the wall of the cell.
- **What makes it move:** Everything grows by the same share each second, so big and small feel the same. Loose things drift outward as you fall.
- **The end:** The page you land on is the one you left, printed in blue, then green, then red. Go on, and the counter does not start again.

**Keep it apart from its neighbours:**

- The view pulls back: here, out of one full stop, faster and faster, in three seconds, at the start. Not to be mixed up with culture, doodles, yarn, outbreak ([IDEAS.md](../IDEAS.md)).
- You end inside a smaller copy: here, the last full stop is the first cell again. Not to be mixed up with town, globes ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Lettered beads drop between the fibres. BEE pops now; wait for BEETLE and a ladybird as big as the bomb walks in.
- **crowd** (Magnet Mob): The theatre empties: the audience runs down the aisles through doors marked +10 and x3. The magnet is under the stage and has every hairpin, chair and robot.
- **rim** (AFTERARC): A steel bead runs round inside the rim of the glass bomb, a splinter is the paddle, the city's lamps are the crystals.
- **grains** (Drizzl): Ink powder pours into the pressed letters of the name, piles up and slides, until the name is full to the brim in the new colour.

## Levels

- **light**, build this one first: Each scene is baked at build time to a square picture of 768 dots, in one ink that the shader changes, and then only scaled: two pictures nested in each other, one near rim, one pass. A few live things on top: spark, ladybird, spot of light. This is the one trick a weak phone does as well as a strong one, and could run at 60. The opening needs all seven, so they load first, the outer ones before the inner ones; on a slow line it starts from the innermost that is there.
- **full:** As now, with the near rims. The opening runs on the baked pictures here too, so that it does not wait for the shaders.
- **still:** The seven baked pictures growing through each other with plain page effects.

## Speed today, on an M2

Every dot of every scene is worked out again in every frame, though the scenes hardly change.

**Most expensive:** The shaders of the seven scenes themselves; two or three run at once during a fall.

Numbers of 29 December, phone size: first picture 1993 ms; script 1 / 3.6 ms, 2.4 to 48 while scrolling; frame gap 16.7 / 50; 16 draws; 26 shaders; frozen while loading 367, longest 253; frozen while scrolling 53; script plus graphics 13.3 ms; 31 files, 121 kB; 2 canvases, 1.1 million dots

## Building it

- **Drawn today with:** Seven small scenes, each worked out dot by dot in its own shader and really nested in the one before; the page's words are scaled along with them
- **Needs of its own:** Baking each scene, and the race backwards.
- **Files that change first:** `fall.js`, `draw.js`, `scene.js`, `captions.js`, `board.js`, `site.css`
- **Watch out:** The opening is fast and bright; it must be one smooth pull, never flashes, and be left out for people who asked for less movement.

## Done when

**Here, on any machine**

- [ ] The name stands still and readable three seconds after the first picture.
- [ ] At any level you can see the next one with your eye before you fall into it.
- [ ] Words are never cut off at the edge while you fall, at 390 wide.
- [ ] The third round is in a third ink.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check zoom` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
