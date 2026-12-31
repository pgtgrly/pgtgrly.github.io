<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# beetles

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 4. Shared parts: sheets, lamp, swarm, flight, toys, levels.

A superb drawing is shown at the size of a stamp, when it should be the size of a room.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 1 |

## Now

A jewel beetle with open wings on plum velvet, over the name in shell letters that shift between green, gold and violet. A tap folds the wings. Further down two beetles push each other, a lens passes over a drawer, and seven beetles sit in a wreath.

**Weak:** The beetle is superb and the stage is empty. Every stop is an ornament on the same dark cloth, above a list. The last flight on the phone is seven thumbnails that lift a little. The colour slides by itself; no lamp causes it. Botch and Fetch stand left and right like bookends.

**Keep:** The painted beetles with their legs, membranes and folding wings, the shell colours, the typeface, the drawer with its lens.

## The idea

**You look at shining green hills with the name on them. Then the ground splits down the middle. It was the back of a beetle, and it takes off.**

- **First three seconds:** Close, metal green, rows of small pits like a landscape at dawn. A light passes over, and behind it the ground turns gold, copper, violet. The pits read PRANAV GARG. Nobody knows yet what this is.
- **On the way down:**
  - Stop 1: The shining ground. The seam runs between PRA and NAV, between GA and RG.
  - Between: The seam opens. Two hard shells swing up like doors, thin wings fold out three times as long, the wind blows dust off the glass, and it rises.
  - Stop 2: The whole beetle in the air, held up by a blur of wings, over a dark garden. The talks are below.
  - Between: It follows a small moving light through leaves that brush past you.
  - Stop 3: The light is Botch with a lamp on a stick. Where he walks the beetle must follow, and Fetch jumps for it.
  - Between: Up the side of the cabinet, glass edges sliding by.
  - Stop 4: The open drawer. As the lamp passes, dead dull beetles take colour, pull out their pins and leave. Five stay and guard the five posts.
  - Between: They pour out into the dark and circle the lamp.
  - Stop 5: A whole swarm round one light, each a spark in its own colour.
- **A tap:** You knock on the shell. The cases under your finger snap open and shut in a widening ring, and that patch keeps a new colour.
- **Light:** Botch carries the only lamp. The shell has no colour of its own; it all depends on where the lamp is, so the lamp paints the whole page, the edges of the words included.
- **Depth:** Leaves, dust and one leg close to you, the beetle in the middle, the town lights behind.
- **What makes it move:** Colour follows the angle between shell, lamp and eye. Wings unfold in two clicks and must beat faster to climb. Beetles steer to the light and always overshoot.
- **The end:** Botch lowers the lamp. The big one lands on top of you, tucks in the wings, and the two doors close. Click. The green ground lies there again with the name on it, in the colours you knocked into it.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, at the start: hills split and fly away. Not to be mixed up with petrichor, pour, torch, abyss, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are wing cases that drop into the tray. ARM is one click; wait for ARMOUR and all of them flip open and fly.
- **crowd** (Magnet Mob): Ants run between two pins under labels marked +10 and x3. The magnet pulls every pin out of the drawer.
- **rim** (AFTERARC): A dung ball rolls round the lens, the paddle is a pair of horns on its brass rim, the crystals are drops of amber.
- **grains** (Drizzl): Gold and green wing dust pours from the drawer, heaps up and slides, changing colour as it moves.

## Levels

- **light**, build this one first: The ground is one half-size picture of pits and slopes; colour is one lookup in a strip of rainbow, 0.4 million dots, one pass, no shadows. The beetle is nine cut-outs. Forty small ones are one drawing in five colours. Leaves go first. Metal colours that move over a dark screen are strong on any phone.
- **full:** True shell colour from the lamp angle over every pit, soft clear wings, three hundred beetles.
- **still:** The shell in three colours laid over each other and faded in turn, then two halves that swing open by CSS.

## Speed today, on an M2

Smooth when standing still on the M2. Five shells are painted scale by scale when their drawer comes near.

**Most expensive:** Painting a new shell colour, which takes long enough to show as a jolt.

Numbers of 29 December, phone size: first picture 1029 ms; script 0.7 / 1.2 ms; gap 16.7 ms; frozen while loading 283 ms; scrolling not measured; 30 canvases, size not reported

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 30 finely painted cut-outs
- **Needs of its own:** The shell colour step, and one big beetle with hinged cases and folding wings.
- **Files that change first:** `scene.js`, `cover.js`, `chitin.js`, `wing.js`, `flight.js`
- **Watch out:** Some people cannot stand insects, so it stays a jewel: no hair, no crawling near the words. The asleep world also hides a body; here the answer is the split.

## Done when

**Here, on any machine**

- [ ] Moving the lamp changes the colour of the shell with no delay.
- [ ] The name is whole again at the end, with the changed patches.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check beetles` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Shown the first two seconds, people say landscape or metal, not beetle.
- [ ] On the Redmi A7 the opening of the shells holds 30 frames a second.

**After building:** new score, date, and what was not tested.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** Complete from the first stop to the last, with a loader, an icon and a share picture. Its builder had just redone the loader when it stopped.

**What is left**

- **The menu at the first stop is too faint on a computer:** 3.5 to 4.0, and it has to be 4.5. The sky behind it is too light.
- Three small ones on a phone, 4.4 each: "All worlds" at stop 1, "Tap the tray" at stop 3, "April 2018" at stop 4.
- On a phone the name isn't there yet after one second (warning).
- Its score. Its builder hadn't written one.

**What `worlds check` said:** those nine faults, that warning, and one more about a stretch on a phone without a whole line of text. Loader test: `ok` fourteen times. The counter says 3.5 s of standstill while loading, on a machine without a graphics card.
