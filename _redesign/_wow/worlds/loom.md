<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# loom

**Lift.** By Claude. Score today 9 of 20. Size L. Order: wave 10. Shared parts: flight, sheets, toys, levels.

The cloth is right, but weaving is something violent that happens between threads, and here one only looks at the result.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 1 |

## Now

A long cloth is woven at the bottom edge as you scroll and winds away at the top: the name in gold on Kanchipuram red, blue cotton, tartan, cross-stitch, green silk. Close up every thread is there.

**Weak:** It is a web page with a very good background. The cloth lies flat from top to bottom, labels with lists are sewn on, and the weaving happens in a narrow strip at the lower edge where nobody looks. The name is finished at once and on the phone half of it is dark brown. An app is a line of text in the band and an icon that is hidden under the menu; the menu also covers words of the studio label.

**Keep:** The truth of the threads, the choice of cloths, the sheen on the silk, the shuttle, Botch and Fetch as woven figures, the falling end of the cloth.

**What was lost since 26 December, and what to give back:** Visible: the cloth keeps up with the scroll so closely that one hardly sees it being woven (0.42 of the window behind before, now 0.17). Give back the lag (0c1b145d, weaving.js). Pick glass and pulling is gone, rightly.

## The idea

**The cloth comes closer until each thread is as thick as a tree. The upper half lifts like a gate, and you go through on the back of the shuttle with a gold thread screaming out behind you. The wall of the reed comes down, you rise, and that was one row of the name.**

- **First three seconds:** Four hundred bare threads in the dark, lit from the side. The shuttle crosses, once, twice, then faster than you can count, and the name stands in gold. Two and a half seconds.
- **On the way down:**
  - Stop 1: the name in red silk and gold
  - Between: down between the threads, the gate lifts, the shuttle goes through with you on it, the reed beats, and you come up into another cloth
  - Stop 2: blue and white cotton for the job
  - Stop 3: the studio, woven as moving pictures
  - Stop 4: tartan for the talks
  - Stop 5: red cross-stitch for the posts
  - Last: the shears; the whole length comes off the loom
- **A tap:** The thread under your finger is plucked: it hums from top to bottom of the page. A gold thread is woven in at that row, and all of them can be counted in the last cloth.
- **Light:** One window on the left. Silk is dark until its fold faces the window, and then it burns.
- **Depth:** Threads like trunks, the shuttle passing at arm's length, the reed as a wall.
- **What makes it move:** Over or under, one hole in a card for every thread. A strip of punched cards runs along the edge as you scroll, and it is really the pattern of the row you see.
- **The end:** The cloth is thrown up, comes down in slow folds, and the name flashes gold on one fold after another before it settles on Botch, who takes a bow.

## The apps

- **fall** (Word Game Pop): Letters are woven squares that drop from the reed. MAT is a mat. Wait for MATERIAL and bolts of every cloth on the page roll out over the screen.
- **crowd** (Magnet Mob): The crowd is a border of little woven men who walk along the edge. A gate marked x3 is a repeat in the pattern, so three of each walk on. The magnet pulls every pin out of the cloth, and hems fall open.
- **rim** (AFTERARC): A gold bead bounces in a round medallion, the paddle is a crescent in its border, the crystals are sewn-in mirrors that throw light spots.
- **grains** (Drizzl): Dye powders pour, indigo, turmeric, madder, heap up on white cloth, and sink in: the pile really colours the threads.

## Levels

- **light**, build this one first: The cloth is worked out once in strips of 64 rows, kept as pictures, and only moved; fold light is one cheap extra in the same pass. The ride is 48 ribbons with a painted round shade, the shuttle and the reed as cut-outs, no soft focus. The falling cloth is a net of 24 by 40 points with the finished picture on it, bright only where a fold faces the window. 0.45 million dots, 30 a second. Dropped first: fluff in the air, then the finest thread shading. Gold flashing on red stays.
- **full:** As now, plus the ride as real thick threads and the cloth thrown up at the end.
- **still:** Strips of finished cloth sliding down, the shuttle crossing as a CSS layer.

## Speed today, on an M2

One of the best behaved of all: it starts in a second and never stops. The cost is in the picture itself, each dot works out thread, sheen, shadow and folds.

**Most expensive:** Working out the threads again for the whole window whenever a new row is added.

Numbers of 29 December, phone size: first picture 1073 ms; script 0.8 / 3.1 ms, scrolling 6.4 / 11.1, longest 17; frame gap 16.7 / 33.3; 2 draws, 30 triangles; 6 shaders; frozen 82 loading, 0 scrolling; script plus graphics 9 ms; 57 files, 93 kB; 6 canvases, 1.5 million dots

## Building it

- **Drawn today with:** A flat cloth computed thread by thread from a pattern, with sheen, folds and light in one step; loom, shuttle and loose threads are drawn on top
- **Needs of its own:** The view from between the threads, joined without a cut to the flat cloth, and the thrown cloth.
- **Files that change first:** `weaving.js`, `hanging.js`, `spinner.js`, `shaders/thread.js`, `cloths/studio.js`, `site.css`
- **Watch out:** The dive repeats four times; it must be short, under a second of scroll, and different in colour and speed each time.

## Done when

**Here, on any machine**

- [ ] The name is woven before your eyes in under three seconds
- [ ] Every way between stops passes through the threads and never hides the words for more than a screen
- [ ] The menu does not lie on a label or on an app
- [ ] Your taps are gold threads in the last cloth
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check loom` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
