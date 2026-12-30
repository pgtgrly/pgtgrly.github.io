<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# platformer

**Lift.** By Claude. Score today 11 of 20. Size L. Order: wave 11. Shared parts: lamp, sheets, flight, levels, toys.

It is the most charming drawing on the site, but nothing is at stake and nothing ends.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 0 | 2 | 1 |

## Now

A photographed desk in morning sun. The name is a street of pencil letters on squared paper, and a tiny pencil robot runs over its roofs with his dog, then over paper strips, a phone, slides, notes and a coffee cup as you scroll. Now and then an eraser with a sad face rubs out a letter and the dog draws it again.

**Weak:** The scroll is a camera sliding sideways past six desk corners that each hold still. The robot is about 40 points high on a phone, so the best thing in the world is the hardest to see. The eraser only visits the first page. Tapping the paper moves almost nothing (5 to 6 percent of the picture), and the fire that turned the pencil into crayon now happens only at the studio's bomb. The last stop is a cup beside ten sticky notes: no ending at all.

**Keep:** The desk, the window light with its soft shadows, the pencil hand that really hatches, the eraser's face, the pin buttons that bend the pages, the fire line that changes pencil into crayon.

**What was lost since 26 December, and what to give back:** Little was taken: the playing by keys is gone, rightly. What a visitor lost is the crayon fire, because only the old game's bomb started it on the first page. Neither the new opening nor the new end needs it: let it run over the whole desk at the studio, when LEAFLET goes off (assets/site/blast.js, d6ac8cf7).

## The idea

**The eraser chases the pencil robot down the whole page and rubs out everything behind you, wearing itself smaller as it goes. On the last, empty sheet the dog scribbles his pencil flat from side to side, and out of the grey the whole rubbed-out name rises in white, because the pencil had dented the paper.**

- **First three seconds:** A pencil comes in from the right and presses the outline of the name hard into the paper in one second. Botch pulls himself out of the last stroke. The eraser opens one eye.
- **On the way down:**
  - Stop 1: the name on squared paper; the eraser wakes and takes a run-up.
  - Between: the camera is low behind Botch, the eraser fills the bottom of the phone, and the line he runs on is rubbed out right behind his heels.
  - Stop 2, about: the words are paper strips on strings; the eraser skids through the coffee and leaves a brown smear.
  - Stop 3, studio: he hides in the phone; the eraser can only bump on its glass.
  - Stop 4, talks: he runs along the film slides while the eraser bounces over the keys behind him.
  - Stop 5, writing: the eraser is now as small as a die and out of breath, and Botch looks back.
  - Stop 6, end: a crumb of rubber sits on an empty sheet. Fetch shades the sheet and the name comes up. Botch gives the crumb a seat on the G.
- **A tap:** The dog runs to your finger and shades a patch there, and whatever was rubbed out under it appears in white. The patch stays for the whole visit.
- **Light:** The morning sun through the window sinks as you scroll, and at the end it comes in so low that the dents throw tiny shadows even before the pencil finds them.
- **Depth:** Cup, pencils and bent paper corners pass close and out of focus in front, the drawing lies in the middle, wood and window shadow behind.
- **What makes it move:** The rubber loses as much size as it has rubbed out; crumbs roll and pile up; a dent stays white because a flat pencil only touches the high parts of the paper.
- **The end:** The name that was made and destroyed in front of you comes back, with your own patches in it, and the villain turns out to be worn out and harmless.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, the eraser chases you. Not to be mixed up with halflight, windhorse, banknote, cave, erased, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are eraser stamps falling on the phone's glass; LEAF pops as a small smudge, LEAFLET as a splash of crayon that colours the desk round the phone.
- **crowd** (Magnet Mob): The crowd is a stream of tiny pencil Botches, the gates are paper strips with x3 on them, the magnet is a real one that also drags the desk's paper clips and pins across the page.
- **rim** (AFTERARC): The ring is a coffee ring, the paddle a paper clip sliding round it, the ball a bead, the crystals sugar cubes that shatter.
- **grains** (Drizzl): The grains are pencil shavings and eraser crumbs that pile up on the phone and spill over its edge onto the desk.

## Levels

- **light**, build this one first: The desk of each stop is painted once into a picture with its height map; the lamp moves the window shadow over it. The pencil layer is one more picture into which only new strokes are drawn. The eraser, the robot, the dog and 60 crumbs are cut-outs. One pass at 0.45 million dots. First to go: focus blur, steam, crumbs. It still looks striking because the shading that brings up the name is a flat picture trick and costs nothing.
- **full:** As now, with the chase camera and the shading pass.
- **still:** The desk with the empty sheet, and the grey shading with the white name uncovered by a sliding mask as you scroll.

## Speed today, on an M2

Everything on the desk is real 3D with real shadows, drawn again for every frame, then a second full picture of the pencil layer with all its small copies, then focus blur, corner shade and glow.

**Most expensive:** The chain of full-screen effects over 2.2 million dots, on top of 104 shaders that must be built first.

Numbers of 29 December, phone size: first picture 4022 ms; script 3 ms (95th 7.9); 101 draws, 227,089 triangles; 104 shaders; frozen while loading 868 ms, longest 482; running down the page one freeze of 173 ms; 20.5 ms for a whole frame on the M2; 106 files, 361 kB; 4 canvases, 2.2 million dots

## Building it

- **Drawn today with:** A real 3D desk (paper, wood, cup, keys) with real shadows, and one sheet of drawn pencil lines laid over it, in WebGL with three.js.
- **Needs of its own:** A paper height map that keeps dents where strokes were pressed, and a flat-pencil shading that reads it.
- **Files that change first:** `assets/site/eraser.js`, `assets/site/auto.js`, `assets/site/view.js`, `assets/site/pen.js`, `assets/site/end.js`
- **Watch out:** The chase must never cover a line somebody is reading, so the eraser has to wait at the edge while the page stands still.

## Done when

**Here, on any machine**

- [ ] The robot is at least 90 points high on a 390 wide phone during the chase.
- [ ] After the last stop the name reads clearly in white on grey, with every tap patch in it.
- [ ] The eraser is visibly smaller at each stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check platformer` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 frames a second on the Redmi A7, no freeze over 100 ms while scrolling down.

**After building:** new score, date, and what was not tested.
