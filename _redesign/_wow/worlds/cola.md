<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cola

**Lift.** By Claude. Score today 9 of 20. Size M. Order: wave 3. Shared parts: swarm, grid, sheets, toys, levels.

The material is delicious, and nothing in it ever goes off.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 1 |

## Now

The name in thousands of gold bubbles inside dark cola, with ice glowing amber behind. You sink past an ice cube with OpenSearch in it, reach the surface with the studio, a hole in the foam with the talks, and at last an empty glass.

**Weak:** The name is finished at the first picture. A tap at the top pops a few bubbles you can hardly see. Botch and Fetch are flat stickers on the ice. The app is an enamel sign on a rope that changes its picture. In the end the name in the empty glass is so pale that nobody reads it. The posts lie on a cream card over the glass.

**Keep:** The bubble letters, the amber light, the ice cube that turns when tapped, the talks in a hole in the foam.

**What was lost since 26 December, and what to give back:** The pour is gone. On Dec 26 you saw a clear glass with the name pressed into it, cola poured in and the bubbles caught on the letters. Now the glass starts full. Give back the start of the pour in step.js at 0c1b145d. The cream card on the posts is new and dull.

## The idea

**Fetch drops a mint in. Every bubble in the name lets go at once, and the foam lifts you up through the glass and over the rim.**

- **First three seconds:** A clean, empty glass with sun in it. A brown rope of cola falls in front of your nose, the level climbs, and as it passes each letter, bubbles catch on it and draw it: PRANAV, then GARG, in the time the glass takes to fill.
- **On the way down:**
  - Stop 1: the name fizzing, each letter losing its largest bubbles and growing new ones.
  - Between: you sink beside one string of beads into the dark, cold part.
  - Stop 2: the big ice cube with the day job, light inside it.
  - Between: the surface comes down on you like a ceiling, and you break through.
  - Stop 3: the studio on the ice, Fetch with a white mint in his mouth.
  - Between: the mint falls. One second of nothing. Then the white column.
  - Stop 4: foam everywhere; it tears open and the talks are in the hole.
  - Between: it hisses down the walls and leaves lace on the glass.
  - Stop 5: posts, seen through wet, clear glass.
  - Between: a straw pulls the last of it out, with the noise.
  - Stop 6: empty.
- **A tap:** A knock on the glass: a ring of bubbles leaves the wall where you touched, climbs, grows as it climbs, and bursts at the top. A bare patch stays and slowly fills again.
- **Light:** One low sun behind the glass. Amber through the cola, white through the foam, and at the end sharp.
- **Depth:** Drops on the outside of the glass near you, bubbles, ice, then lime and window far behind.
- **What makes it move:** Bubbles only grow where the glass is scratched, let go when they are too big, get bigger and faster on the way up. That is why the letters fizz.
- **The end:** The glass is empty and dry, and the low sun throws the name across the table in light: it was scratched into the glass all along. Pour another.

**Keep it apart from its neighbours:**

- It all runs backwards or back up: here, one mint, and all of it goes up at once. Not to be mixed up with powder, woods, ebru ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The letters are ice cubes that plop in. CUP is a clink; wait, and CUPID shoots an arrow of fizz straight through the glass.
- **crowd** (Magnet Mob): The crowd is bubbles rising through straws marked +10 and x3. The magnet is a spoon: every bubble in the name slides over to it.
- **rim** (AFTERARC): The ball is a cherry going round on the surface, the paddle a slice of lime on the rim, the crystals ice that cracks.
- **grains** (Drizzl): Sugar in brown, white and pink pours in, piles up on the ice and slides off in slopes.

## Levels

- **light**, build this one first: Bubble seats computed when the site is built and sent as a small list, so nothing freezes. 2,500 bubbles as one swarm, each a little painted ball with one highlight. Background, ice and lime are two baked sheets. The foam is one tile that slides and is cut by the grid. Bending of light and blur go first. A black glass with gold beads that draw a name needs no more.
- **full:** Today's glass, the pour, the column of foam, the light on the table.
- **still:** The full glass as a picture, a CSS level that climbs and strings of beads that move.

## Speed today, on an M2

The page stands still for one and a half seconds while the letters are measured and every bubble finds its seat. Then the bubbles and the flow are moved in script each frame, and the glass is bent and blurred in seven passes.

**Most expensive:** Seating the bubbles on the letters at the start.

Numbers of 29 December, phone size: first picture 3609 ms; script 4.3 / 7.3 ms; gap 16.7 / 18.3 ms; 12 draws, 7,790 triangles, 24 shaders; frozen loading 2191 ms, longest 1533; scroll script 6.5 / 17.6 / 50 ms, frozen 51 ms; whole frame 11.1 ms; 44 files, 135 kB; 5 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2 glass: bubbles as thousands of round points, liquid and foam on a small grid in script, bending of light in several screen passes
- **Needs of its own:** Bubble seats made at build time, and Botch and Fetch redrawn as solid little figures.
- **Files that change first:** `step.js`, `beads.js`, `letters.js`, `places.js`, `bomb.js`, `optics.js`, `site.css`
- **Watch out:** No real brand of drink or mint, in words or look. The white column must not hide the studio's words before they are read.

## Done when

**Here, on any machine**

- [ ] The name is drawn by rising cola within three seconds and readable at once in the page's own text.
- [ ] The mint works by scrolling alone, both ways.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cola` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No stop longer than 200 ms while loading on the M2.
- [ ] The name in the empty glass can be read by somebody who was not told.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
