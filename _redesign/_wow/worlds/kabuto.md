<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kabuto

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 12. Shared parts: softname, flight, toys, levels.

The material is as good as anything here, but the cords never do what cords are for.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

A dark wooden room and one flame. Indigo and gold silk is laced through rows of black plates, and from a step back the lacing reads as the name. The candle then goes along a row of masks, a table of helmets and the bench where Botch has carved a mask of himself. At the end a whole suit of armour sits before a paper screen and lifts its head.

**Weak:** The name arrives almost finished, so nobody sees the one thing that is amazing here, that the letters are the cords which hold the armour together. On a phone you begin so close that it is only blue and gold string. In between it is a walk past exhibits in black, with lists under them, and the suit at the end has nothing to do with the name. The apps are crests on a helmet.

**Keep:** The silk, the lacquer, the candle and its shadows, the three masks, Botch and his mask, Fetch in his small armour, the suit that raises its head, morning behind the paper.

**What was lost since 26 December, and what to give back:** The missing picture of 29 December is mended (SINCE.md, part 1). Still open: the lacing now takes 2.2 seconds instead of 6.2 and starts 96 percent done. You no longer see the cords weave the letters. The crests hoist three times as fast. Give back the weaving: 0c1b145d, kabuto/scene.js (ARRIVE and laced).

**Given back on 30 December, on the branch `claude/give-back`:** The weaving, in 3 seconds (`scene.js`). You begin near the first two letters, still bare plates, and see each cord run down to its hole and pull tight. The camera draws back while row after row goes in, and stops as the last stitch of GARG is in. It keeps to real time on a slow phone, and a scroll finishes it in half a second. The crests lift off their pegs and settle on the helmet in about 0.7 seconds again, and the fan opens behind them (`studio.js`, `workshop.js`). A single black picture on slow computers is mended. **Left out:** the first two seconds of plain silk, too near to read on a phone. **Also mended:** the page was eight dots too wide on a tablet held sideways. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**On the floor lies a heap of loose plates and silk. One cord is pulled tight, it runs through the whole name, and the heap stands up as a warrior.**

- **First three seconds:** One candle, a heap of black plates and slack silk, no sound. Fetch takes the loose end in his teeth and walks backwards. Slack runs out of the heap, row lifts row with a clatter from the bottom up, the gold cord draws PRANAV, then GARG, across the chest, and a man-high suit is standing over you with nobody in it.
- **On the way down:**
  - Stop 1: the name on the chest, the whole width of the phone, then the bio on the wall beside him
  - Between: he bows and you go in through the sleeve, light falls through the lacing in stripes
  - Stop 2: the job and the talks: inside the mask, looking out through its eyes at three other masks, one for each talk
  - Between: the candle passes the eye holes
  - Stop 3: the helmets, five for five posts, each lit in turn
  - Between: footsteps of empty shoes beside you
  - Stop 4: the bench, the studio, Botch filing at a plate that is missing on the chest
  - Between: Fetch carries it back
  - Stop 5: the paper screen, still night, the links
- **A tap:** A plate rings and the ring runs through every plate it is tied to, row after row. The stitch under your finger turns gold and stays gold.
- **Light:** One flame. It walks with you, lights the words from the side it is on, and at the end it is blown out and morning takes over.
- **Depth:** The sleeve and the edge of the mask pass close to the eye, the figure stands in the middle, its shadow is as tall as the wall.
- **What makes it move:** Each row hangs on the one above by its cords. A cord can pull and never push, so the slack has to run out before a row lifts, and it lifts late and with a jerk.
- **The end:** Morning on the paper. He kneels, and Fetch lets go of the end. The name runs out of the plates, row by row he folds down into a neat heap, and the last thing to stand is the helmet, with Fetch asleep in it.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he pulls the slack cord tight at the start, and lets it go at the end. Not to be mixed up with ascii, bricks, fossil, origami, overworld, wok, autoroute ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Lacquer tags fall onto a cord and are threaded. FAN is one snap; wait for FANCY and the war fan opens across the whole wall.
- **crowd** (Magnet Mob): Small soldiers of one plate each march through curtain gates of +10 and x3 until they are an army. The magnet is a black stone on a string: every plate of the big suit flies to it, tap again and he puts himself back together.
- **rim** (AFTERARC): A pearl bounces inside the rim of a helmet, its crescent crest slides round to catch it, crystal beads burst.
- **grains** (Drizzl): Gold powder trickles from a bamboo tube onto wet lacquer, sticks, heaps up and slides, and what stays is a picture.

## Levels

- **light**, build this one first: The suit is about 40 rows. Each row is one strip with its plates, silk and shadow painted on beforehand, bent along the body, and only the 40 rows move by rule. The name is a second painted layer that is uncovered along the cord. The flame is one light worked out per row, the big shadow on the wall is a flat dark shape. Under 15,000 triangles, 0.4 million dots, one pass. Dropped first: loose silk ends, then the shine of the lacquer. A black figure with gold letters needs little more.
- **full:** Real cords and plates, the heap that stands up, soft shadows.
- **still:** Heap and standing suit as two pictures, a gold line running between them with the scroll.

## Speed today, on an M2

15 ms a frame on the M2, about 0.6 seconds on the Redmi. Scrolling straight down freezes the page for two seconds in all, half a second at a stretch, because things are prepared only when you reach them.

**Most expensive:** Half a million triangles of plates and cords, with soft shadows of a moving flame.

Numbers of 29 December, phone size: first picture 2788 ms; script 2.6 / 8.5 ms, while scrolling 5.8, worst 250; script plus graphics 15.2 ms a frame; 285 draws, up to 284; 526,000 triangles, up to 575,000; 38 shaders; frozen while loading 1532, longest 992 ms; frozen while scrolling 2015, longest 522 ms; 2 drawing surfaces, 0.8 million dots; 83 files, 366 kB

## Building it

- **Drawn today with:** True 3D (WebGL, three.js): lacquered plates and thousands of silk cords by the light of one candle with soft shadows
- **Needs of its own:** Rows of plates that hang from each other by cords with slack; painting a row once, with its silk, from the good model.
- **Files that change first:** `scene.js`, `kabuto/name.js`, `kabuto/silk.js`, `kabuto/lace.js`, `kabuto/suit.js`, `kabuto/last.js`, `kabuto/studio.js`
- **Watch out:** The heap must look like a heap and not like a broken page: it needs the candle on it from the first picture.

## Done when

**Here, on any machine**

- [ ] Before anything else: the scene is visible again.
- [ ] At 390 by 844 the whole name can be read in the first three seconds.
- [ ] No shader is prepared and no model is built while scrolling.
- [ ] A stitch that was tapped is still gold at the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kabuto` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says that one cord pulled him up.
- [ ] The light level holds 30 pictures a second on the Redmi A7 while he stands up.

**After building:** new score, date, and what was not tested.
