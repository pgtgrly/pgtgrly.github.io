<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# comic

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 10. Shared parts: sheets, levels, toys.

The best printing of any world, on a page that is still a stack of boxes.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 1 | 2 | 1 | 1 | 1 | 1 |

## Now

A printed comic page that keeps being drawn. A tinkerer in goggles, Botch, Fetch and a bomb live in panels: the cover with the name, a haystack, a sunbeam lighting a fuse, a stage, a desk of letters, a sunset.

**Weak:** You scroll past boxes and nothing crosses from one to the next, although a fuse is lit in the second. On a phone the posts are a plain list under a small picture. Three apps are six windows with the same outline in six colours. The bomb never goes off.

**Keep:** The ink, dots and trembling line, the tinkerer's face, the eye in the haystack, the balloons that hold the talks.

**What was lost since 26 December, and what to give back:** Panels appear in 0.75 s instead of 1.25 s. A new app is overprinted in one go; before, it was rubbed out and redrawn in pencil, pen and three colours in front of you. Give both back (0c1b145d, comic/panels/strip.js, book.js).

## The idea

**The black lines round the panels are the fuse. The spark runs along them as you scroll, and at the bottom the whole page blows apart.**

- **First three seconds:** The cover draws itself in a second and a half: blue pencil, black pen, three colours dropping in, the name first. The tinkerer strikes a match on the A and the corner of the frame catches fire.
- **On the way down:**
  - Stop 1: the spark hisses in the corner of the cover
  - Between: it runs round the frames with your scroll; each panel flares from pencil to colour and the line behind it is scorched
  - Stop 2: the haystack lens looks at the spark and makes it hotter
  - Stop 3: Botch steps out over his border with a bucket, and misses
  - Stop 4: it runs round the balloons, talk by talk
  - Stop 5: Fetch chases it and drops the posts as letters
  - Stop 6: it reaches the bomb; silence, one frame of bare paper, and the panels fly
- **A tap:** Somebody in the panel jumps over the border into the next one and stays there.
- **Light:** The spark: blacks and dots on the side facing it open up as it passes.
- **Depth:** Figures lean out over the frames; in the bang cards fly past your face.
- **What makes it move:** The spark follows the scroll a little late. Cards tumble, collide and settle by weight.
- **The end:** The cards land in a heap, and the heap is the cover: the name, singed, with the three on top, black with soot. The links are on the last card.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, the frame lines are the fuse. Not to be mixed up with halflight, windhorse, banknote, cave, erased, platformer ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Blocks fall from window to window. Tap pops HERO; wait, and HEROIC goes off as one giant sound word across the page.
- **crowd** (Magnet Mob): Ink figures run along the strip. Every gutter they jump is a gate, so each window is fuller. The magnet pulls the colour dots off the paper.
- **rim** (AFTERARC): The ball bounces in a round panel, the paddle is a piece of its border, the crystals burst into sound words.
- **grains** (Drizzl): The printed dots come loose and heap up in blue, red and yellow at the foot of the strip.

## Levels

- **light**, build this one first: Each figure is inked once in three poses and flipped twelve times a second, as printed cartoons do anyway. Dots come from one small tile. Only the panel with the spark is alive; the final cards are 14 rectangles. Trembling of far panels goes first. Black, red, yellow and one hot moving point still read across a room.
- **full:** As now, plus the spark as lamp and the flying cards.
- **still:** The page as one picture, a spark moved round the frames by CSS, then the bare paper, once.

## Speed today, on an M2

58 shaders at the start, up to 399 draws, and an ink shader that looks at about 40 neighbours for every dot.

**Most expensive:** The ink shader, for every panel on the screen, twelve times a second.

Numbers of 29 December, phone size: first picture never says ready, script_ms [0.1,3.3], frame_gap_ms [16.7,33.3], shaders 58, load_frozen_ms [2495,607], scroll script_ms [0.7,38.8,75], frozen_total_longest_ms [246,75], max_triangles 447942, max_draws 399, cpu_plus_gpu_ms 0.6, 73 files 341 kB, 2 canvases 2.1 million dots

## Building it

- **Drawn today with:** three.js figures inked by a full-page shader, twelve drawings a second
- **Needs of its own:** The fuse's path, measured from the finished page, and panels that can be thrown.
- **Files that change first:** `comic/assets/site/book.js`, `comic/assets/site/press.js`, `comic/assets/site/panels/finale.js`, `comic/assets/site/panels/strip.js`
- **Watch out:** Longer texts move the frames, so the fuse can't be drawn by hand.

## Done when

**Here, on any machine**

- [ ] The spark is on the screen at every scroll position.
- [ ] Scrolling up runs it backwards.
- [ ] The links can be pressed two seconds after the bang.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check comic` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
