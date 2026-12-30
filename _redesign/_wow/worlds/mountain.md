<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# mountain

**Lift.** By Claude. Score today 11 of 20. Size L. Order: wave 11. Shared parts: sheets, lamp, toys, levels.

It is one of the most beautiful still pictures of all, and cloth that never falls is a waste of cloth.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 2 | 1 | 0 | 1 | 1 | 1 | 1 |

## Now

Hills made of thin dyed cloth hang one behind another with the light behind them. The name is cut out along a ridge and sewn round with gold thread. Scrolling climbs from sunrise over a blue town, talks on a washing line and stones of cloth to a bright yellow evening.

**Weak:** It hangs still: half a percent to six percent moves. Every stop is composed like a page of a picture book, with a dark hill as a text box. On the phone the climb between stops is hardly there, a stop cuts to the next. Botch and Fetch are embroidery that nobody misses.

**Keep:** The light through real weave, the colours, the gold hems, letters as mountains, the talks as bright washing, the coloured powder when the kettle blows.

**What was lost since 26 December, and what to give back:** The dawn that opened the world took 5.4 seconds from dark to first light; now it starts almost finished and is over in half a second. The words on the cloths no longer stir. Give both back (0c1b145d, scene.js: opened from 0, breeze), the dawn cut to three seconds.

**Given back on 30 December, on the branch `claude/give-back`:** The dawn, in 3 seconds (`scene.js`). A thread of light runs across the dark, the letters rise out of it one by one, the hills come up and the sky catches fire. The name is whole after 1.6 seconds, and the dark cloth behind the first words comes up first. A scroll finishes it. "Go round again" at the end goes on from the same thread. Every 9 seconds a little air passes along the talks, one after another, by about a degree, and then they hang still. **Left out:** the constant stir of the words, and any air on low power; the longer way between stops. **Also mended:** on a phone the first words of the blog, the posts and the lost page were a little faint. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**Every hill is a curtain, and as you climb they fall, one after another, and lie in a heap. Behind the last one there is no sky. The sun was Botch on a ladder with a lamp.**

- **First three seconds:** Dark. Somewhere behind forty cloths one warm dot is lit. It climbs, and each hem it passes takes fire with colour, purple, red, orange, until it stands behind the name and ten letters are cut out against it. Three seconds.
- **On the way down:**
  - Stop 1: the name on its ridge
  - Between: Fetch pulls a cord; the red hill lets go from left to right, billows and drops out of the picture
  - Stop 2: the blue town was behind it; the day job
  - Between: roofs crumple, a whole street goes down
  - Stop 3: the talks on the washing line
  - Between: the line is cut at one end and swings away
  - Stop 4: the posts, printed on the last thick quilt
  - Between: the quilt slides off
  - Stop 5: the studio behind thin gauze, shadows of the two of them, huge
  - Between: the gauze goes
  - End: a bare wall, a ladder, a lamp, and in front of it the heap
- **A tap:** One ring comes off where you tap: that corner drops, and you look past it at what comes next. It stays down.
- **Light:** A single lamp, always behind the cloth. It is the reason for every colour, and at the end you see it.
- **Depth:** Falling cloth passes right in front of your face, blurred and lit through; behind it the next one is already moving in the draught.
- **What makes it move:** Cloth is held at the top by rings. Without one it folds round the next, and air under it makes it fall late.
- **The end:** The heap of forty cloths has the outline of the mountain from the start. Botch hangs the lamp behind it, and the name stands on it again.

## The apps

- **fall** (Word Game Pop): Letters are patches on a line. FOLD is unpegged with a snap; wait for FOLDER and the whole line comes down on Fetch.
- **crowd** (Magnet Mob): Little printed people run along the border pattern of a cloth, through hems marked +10 and x3, until the border is full. The magnet pulls every pin out of every hem.
- **rim** (AFTERARC): An embroidery hoop is the ring, a bead the ball, a bent needle the paddle, sequins the crystals.
- **grains** (Drizzl): Dry dye is poured on white cloth, heaps up, slides, and soaks in as a stain where it stops.

## Levels

- **light**, build this one first: Seven cloths at a time instead of forty, the far ones baked into one picture. Each is a baked sheet with a lit and a dark version, mixed by how near the lamp is. Falling is four waves along a strip, worked out for its corners only. Half size, no blur. Dropped first: thread detail, then the second layer of light. Glowing colour with a black edge, moving once in a while and then all at once, is enough.
- **full:** Cloths as real sheets: each one a grid of 24 by 12 points that can fall, its weave and dye baked, light through it added in the drawing. Cheaper than today.
- **still:** Baked sheets that slide down one after another.

## Speed today, on an M2

One pass, but for every dot it asks up to forty cloths whether they are in the way, and lets their light add up.

**Most expensive:** That loop over the cloths, over the whole screen, sixty times a second, for a picture that stands still.

Numbers of 29 December, phone size: first picture 2177 ms; script 0.4 / 5.7 ms, 1.4 to 17 while scrolling; frame gap 16.7 / 33.4; 1 draw; 2 shaders; frozen while loading 1386, longest 1129; script plus graphics 14.7 ms; 39 files, 98 kB; 3 canvases, 1.9 million dots

## Building it

- **Drawn today with:** One shader that looks through about forty hanging cloths for every dot of the screen, with weave, dye and light from behind
- **Needs of its own:** Cloth that hangs from rings, lets go, falls and stays in a heap.
- **Files that change first:** `cloth.js`, `valley.js`, `scene.js`, `climb.js`, `camp.js`, `figures.js`
- **Watch out:** Falling cloth must not wipe over words that somebody is reading: it only falls on the way between stops.

## Done when

**Here, on any machine**

- [ ] Each way between stops drops at least one cloth larger than half the screen.
- [ ] Scrolling back hangs them up again without a jump.
- [ ] The first letters are readable three seconds after the first picture.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check mountain` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] After the last one falls, everybody understands that the lamp was the sun.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
