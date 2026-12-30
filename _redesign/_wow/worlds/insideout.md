<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# insideout

**Lift.** By Claude. Score today 10 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 4. Shared parts: flight, toys, levels.

It shows something most people believe impossible, and then hurries past it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 2 |

## Now

A big ball of red satin with the name sewn on it in fat ivory letters. Scroll, and it folds up through itself, becomes a strange knot, and is a ball again, of another cloth, with other words: silver sequins on blue, black patent leather, green velvet, linen, a net of pearls. A button lets you go inside. A tap dents it.

**Weak:** At rest nothing moves between the first and the last stop, and the turn is over so quickly that people see a lump, not a wonder: nobody can tell inside from outside. The best view, from inside, is behind a button. The words are bent, grey and small, and the lamp's glare burns away the first line about the job. The last ball is a dim net. Botch and Fetch hardly appear.

**Keep:** The turn itself, which is true and rare, the cloths, the sewn letters with their loose threads, the one thread sewn right round, the plain studio light, the strong colours.

**What was lost since 26 December, and what to give back:** At rest the ball no longer opens a little every 14 seconds to show its lining. Give it back (0c1b145d, assets/site/step.js, tease). The turn takes 180 percent of the window instead of 270, and the ball now stands still for most of it. Give back the long, even turn (site.css, step.js).

## The idea

**You go into the ball, the cloth turns inside out through itself and through you, and you are outside without having left.**

- **First three seconds:** Red all round you, light through cloth. You are inside: the name is there the wrong way round, all stitches and loose ends, and Botch, small, holds the cloth up like a tent pole. He pushes. The wall folds, comes at you, goes through you, and at three seconds the finished ball stands before you and the name reads right.
- **On the way down:**
  - Stop 1: the ball, red outside. A corner opens for a moment and shows that the lining is white.
  - Between: a slow turn. One white seam runs round the ball, so that your eye can follow a single line all the way through. Red outside becomes white outside.
  - Stop 2: the job, on plain matt cloth, no glare.
  - Between: this time from the side, cut open, so that you see both skins pass through each other.
  - Stop 3: the studio, black patent leather.
  - Stop 4: talks on velvet.
  - Stop 5: posts on linen, wide and flat enough to read.
  - Between: Fetch gets hold of the loose thread and runs. The ball spins, the folds tighten.
  - Stop 6: it opens towards you and you go in.
- **A tap:** Your finger pushes a dimple in. It slips through to the other side and comes out there as a bump. A cross stitch stays where you touched.
- **Light:** One soft lamp outside. From inside it is the cloth that glows, red, with the threads as dark lines.
- **Depth:** Folds as big as the phone slide past your eye while the ball's far wall is still a hand wide.
- **What makes it move:** Cloth may go through itself but may never tear and never make a sharp crease. That is the whole rule, and with it a ball can be turned.
- **The end:** Inside, in the dark, your cross stitches are little holes with light in them, and the links are sewn between them. Then all of it comes through you once more, and you stand before the red ball from the beginning. You never went out.

## The apps

- **fall** (Word Game Pop): Padded letters are sewn on and drop into the folds. BALL squeaks. Wait for BALLOON and the whole thing blows up until the seams stand out, and pops inside out.
- **crowd** (Magnet Mob): Pins with coloured heads run in a crowd over the cloth through two buttonholes, +10 and x3. The magnet pulls every pin out at once, and the name on the ball flaps loose at its corners.
- **rim** (AFTERARC): A bead bounces in an embroidery hoop, a half thimble goes round the rim, sequins burst off.
- **grains** (Drizzl): Beads in layers of colour pour into a fold, fill it, and roll away in an avalanche when the cloth moves.

## Levels

- **light**, build this one first: A cloth of 24,000 triangles; the turn repeats six times round the ball, so one sixth is worked out and used six times. Red one side, white the other, light from one small painted picture of a lit ball, a soft blot as shadow: one pass, 0.4 million dots. Two strong colours passing through each other are easier to read than satin. At rest nothing is drawn. Dropped first: threads, then the shadow.
- **full:** As now, slower, with the ride through the wall.
- **still:** Twelve pictures of the turn from the same code, stepped through by the scroll like a flick book.

## Speed today, on an M2

Steady on the M2 once it runs, but the first picture takes almost four seconds, and a frame would take over 0.4 seconds on the weak phone.

**Most expensive:** 413,000 triangles, drawn again for the shadow, and cloth light worked out several times for every dot.

Numbers of 29 December, phone size: first picture 3888 ms; script 1.4 / 5 ms, worst while scrolling 18; gap 16.7 / 150, worst while scrolling 133; 15 draws, up to 18; 413,000 triangles; 22 shaders; frozen while loading 291; script plus graphics 10.7 ms; 34 files, 92 kB; 15 canvases, 1.6 million dots

## Building it

- **Drawn today with:** One ball of cloth in true 3D, moved by a formula that turns a sphere inside out through itself, with sewn letters, folds and soft light
- **Needs of its own:** A camera that goes through the cloth without a hole in the picture; a cut-open view; one seam to follow.
- **Files that change first:** `step.js`, `turn.js`, `stage.js`, `cloth.js`, `prints.js`, `draw.js`, `ball.js`, `site.css`
- **Watch out:** Going through the wall can make people dizzy: slow, straight, no spin, and a plain cross-fade for those who asked for less motion.

## Done when

**Here, on any machine**

- [ ] At every point of the turn each side shows only its own cloth: at the first turn one is only red, the other only white.
- [ ] The highlight never lies on a line of text; words on cloth have the contrast of words on paper.
- [ ] The turn fills at least 200 percent of the window height.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check insideout` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says 'it went through itself'.
- [ ] The first picture stands within two seconds on the Redmi A7, and the turn holds 30 frames a second.

**After building:** new score, date, and what was not tested.
