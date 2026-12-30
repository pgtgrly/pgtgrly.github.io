<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# The shared speed work, S0 to S9

Speed that belongs to one world stands on that world's page. Here is what is done once for all.

## The weak phone

**Test phone: Redmi A7,** 3 GB, still on sale in India in December 2026 for about Rs 12,000. Unisoc T7250, one-core Mali-G57, 720 by 1640 dots, a 120 Hz screen. Against an Apple M2 its script runs about 6 times slower and its graphics about 40 times slower (worked out from benchmarks, not measured). Older floor: a used Redmi A3 with a Helio G36, 14 and 60 times slower.

What follows from that for the **light** level:

| | Budget for one picture | Why |
|---|---|---|
| Pictures a second | 30, by the clock | The screen asks for 120. An uncapped loop would be asked for four times the work |
| Script | 1.5 ms on an M2, 9 ms on the phone | A third of the 33 ms, the rest is for the browser |
| Dots | 0.4 to 0.5 million, once | About 30 steps of arithmetic for each dot, no more |
| Whole-screen passes | 1. Small helpers beside it, 0.2 million dots together | Each pass copies the picture out of the chip's fast memory and back |
| Shader programs | about 8, short, all linked before the first scroll | Android browsers cannot tell when a program is ready. Each new one is a standstill |
| Pictures sent to the card | none of full size while running | Sending a full canvas costs as much as drawing it |
| Layers on top of each other | 2 to 3 on average | See-through layers are paid for dot by dot |
| Canvas memory | 8 million dots in all | 4 bytes each, in a phone with 3 GB for everything. Keep the pictures of this stop and the next one, and give the rest back |
| Nothing moves | nothing is drawn | Battery and heat. A hot phone halves its own speed |

Use `mediump` in fragment shaders wherever the numbers stay small, and `highp` for positions. Put grading, dark corners and grain into the main shader. Avoid `discard`.

What does not work for finding a weak phone: the number of cores (the Redmi has 8, like an M2), `KHR_parallel_shader_compile` and GPU timers (under 1 percent of Android browsers have either), and `deviceMemory` alone (3 GB reports 2, 4 and 6 GB both report 4, iPhones report nothing).

## S0. A counter that works without a graphics card

**Why:** the machine that builds this has no graphics card, so time cannot be measured there. Work can be counted.

**Do:** write `_tools/browser/counts.mjs` around [counters.js](counters.js), which is ready and hooks a page before its first script. Canvases inside a worker are not seen by it, so count those by hand. Open a built world in Playwright at 360 by 820, touch, two dots for each point, `?quality=low`, processor slowed 6 times (`Emulation.setCPUThrottlingRate`). Then: wait for the first picture, rest 3 seconds, scroll straight down in 1.5 seconds, rest 3 seconds, tap each stop. Print one line for each world, and fail on these:

| Count | Limit at the light level |
|---|---|
| Name, first line and menu in the page | within 1 s |
| Longest standstill while loading, slowed 6 times | 300 ms |
| Longest standstill while scrolling, slowed 6 times | 150 ms |
| Programs linked after the first picture | 0 |
| Dots in screen-filling passes, helpers included, for each picture | 0.7 million |
| Full-size canvases sent to the card while running | 0 |
| Canvas memory | 8 million dots |
| Pictures drawn in 3 s of rest, with nothing meant to move | 0 |

Software drawing makes everything slower but does not change the counts. Wire it into `worlds check` for worlds that say `light: true` in `look.yml` (S3). In `_tools/budgets.json` the phone's `fps` of 40 would mark every light level as slow: give the light level its own line with 28.

**Done when:** it prints for all 147 without a crash, and the numbers for koi show pictures sent or copied in every frame before S1 and none after.

## S1. Paper tiles that are copied in every frame

**Cause:** `paper()` in `_base/assets/site/paintbox.js`, line 18, makes its tiles with `getContext('2d', { willReadFrequently: true })`. That keeps a tile in ordinary memory. Used as a pattern or drawn in every frame, it is sent to the graphics card again each time.

**Measured on the M2 at phone size,** milliseconds between pictures (middle, slowest 5 percent), as it is and without that option:

| World | 30 December, as is | Without | 29 December, as is | Without |
|---|---|---|---|---|
| koi | 167 / 167 | 33 / 67 | 150 | 16.7 |
| gantry | 200 / 200 | 33 / 35 | 133 | 16.7 |
| cyanotype | 100 / 133 | 33 / 167 | | |
| bonbon | 167 / 200 | 33 / 67 | | |
| typesetter | 100 / 167 | 33 / 101 | | |

On 30 December the Mac ran on its battery and could not go under 33. So these five run at 6 to 10 pictures a second today, on an M2, and at 60 without one word.

**Fix:** remove the option in `paper()`. Then the same in tiles that worlds make for drawing: `typesetter/shop.js` 25, `cyanotype/stock.js` 129 and `cover.js` 183, `beetles/cabinet.js` 103 and `inlay.js` 15, `orangery/palette.js` 65, `orrery/forge.js` 86, `dirigible/freight.js` 157 and 199 and `foundry.js` 176, `transit/press.js` 74, `reef/lagoon.js` 172 and `nursery.js` 149, `regatta/ink.js` 32, `mosaic/refraction.js` 35 (all in `assets/site/`). Where a tile is really read back with `getImageData`, read it once and draw it into a plain canvas afterwards. The option stays right in the many places that only read, like `_base/assets/site/marks.js` 174.

**Here:** `grep -rn willReadFrequently _redesign --include=*.js` lists only canvases that are read back. Pictures at rest are the same as before, dot for dot.
**Mac or phone:** koi, gantry, cyanotype, bonbon and typesetter reach 60 pictures a second on the M2 while scrolling.

## S2. The test that decides who gets the weak version is wrong

**Cause:** `_base/_includes/site-head.html` calls a device weak when it has 2 GB or less, or 2 cores, or 4 cores and no word of more than 4 GB. Safari on an iPhone says 4 cores and never says how much memory. So every iPhone, the newest included, gets the weak version: about 0.5 million dots, soft edges, small textures, Ruins as a flat engraving. A cheap Android with 8 slow cores and 4 GB counts as strong and gets everything.

**Fix,** in two parts.

1. The first guess, in `_base/_includes/level.html`: `light` with Save-Data or when `deviceMemory` is 2 or less, `still` with reduced motion, otherwise `full`. `?quality=low` and `?quality=full` come before everything. It is written as `data-level` on the root, and `data-low-power` is set for `light` and `still`, so that worlds that are not converted yet go on working.
2. The correction, in `levels.js` (see SHARED.md): it looks at real frame times and steps down when they do not hold. What it found is remembered for a month, in two parts: a level for the worlds that were made for all three (`light: true`), and "poor" for the others, when three of the last five were below 20 pictures a second.

**First answer from a real phone, 30 December:** the first rule said `light` up to 4, and an Android phone that runs the full Ruins smoothly got the old flat drawing. 4 and 6 GB both report 4, and in a world that is not converted the light level is a much poorer picture. So 4 starts full now, and a note made by the first rule is not believed any more.

**Here:** `_tools/browser/level.mjs` and `budget.mjs` try twelve devices: iPhone (4 cores, no memory) is full, 8 cores with 2 GB is light, with 4 and 8 GB full, Save-Data is light. **Mac or phone:** open three rebuilt worlds on a phone. If it stutters for a second, it must step down by itself within two.

## S3. Weak phones get a world they can run

**Cause:** `_live/pick.html` draws any of the 147, and nearly all of them are far too heavy for the test phone today.

**Fix:** a line `light: true` in a world's `look.yml` says that it has passed S0 at the light level. When `data-level` is `light` or `still`, or the phone reports 4 GB or less, `drawWorld` takes an unseen world with that line first, and any other only when those are used up. Until the first ones are converted, run S0 on the twelve that cost least today, by estimate, and list those that come nearest to its limits: doodles, erased, everygame, workshop, redline, cutthrough, heliostat, kintsugi, ebru, carryon, pointers, firefly. Each converted world joins the list, and the stopgaps leave it as better ones arrive. `/remix/worlds/` keeps showing all.

**Here:** with 4 GB reported, a hundred loads of `/remix/` give only listed worlds until they are used up. With 8 GB nothing changes.

## S4. Nothing is built or compiled when you arrive

**Cause:** scenes are made, and their shader programs linked, at the moment a stop comes into view. Scroll straight down and the page stands still. On the M2, in milliseconds, all standstills together and the longest one:

| World | Together | Longest | Cause |
|---|---|---|---|
| torch | 18,220 | 17,569 | every kind of wall links its own program on arrival |
| nighttrain | 13,977 | 5,350 | the yard with its ten thousand wagons is built when you get there |
| garden | 10,385 | 4,696 | pond, lantern and snow are first prepared when you reach them (likely, not traced) |
| backstage | 10,342 | 3,554 | something is prepared at the first drawing of each stop although the page tries to do it before; trace it first |
| cave | 8,081 | 6,871 | each kind of animal is painted in script and read back when you come near |
| wok | 5,093 | 2,951 | each new shot is built when you reach it |
| slime | 4,370 | 221 | the mould thinks in script while the walk is being built |
| quill | 3,796 | 3,708 | the next pictures are wound as real geometry, up to 1.7 million triangles |
| pour | 3,684 | 504 | each stop measures its shape and starts a new coat in script |
| banknote | 3,199 | 2,687 | each side of the note is cut when you first reach it |
| stepwell | 2,321 | 1,527 | programs for water and night are linked on arrival, 132 in all |
| kabuto | 2,015 | 522 | plates and cords are prepared when you reach them |
| morphogen | 1,662 | 371 | each animal is built and its fur compiled on arrival |
| yarn | 1,567 | 1,146 | every loop of the next stripe is modelled |
| naturalia | 1,355 | 146 | every plate is cut when you reach it |
| clay | 1,293 | 1,243 | over a million triangles go up at once |
| varnish | 1,243 | 428 | each still life is set up in full 3D to be painted once |

On the Redmi each second there is six to ten.

**Fix,** shared: `ahead.js` in `_base/assets/site/`, a queue of small jobs.

- A world gives it its scenes as generators that yield every few milliseconds, in the order of the stops. It runs them 4 ms at a time between pictures, and longer while nothing moves. The next stop below always goes first.
- After the opening every program the world will ever use is linked, one for each picture, and drawn once into a surface of one dot. Many browsers do the real work only at the first draw.
- Whoever scrolls faster than the queue sees the still picture of that stop (its plate at the `still` level) and the live scene fades in over it. Never an empty stage, never a standstill.
- Fewer programs are the better cure. Numbers go in as uniforms and not into the text of the shader. Torch makes 60 programs on the way down only because each wall writes its own numbers into the source.

**Here:** S0 reports no program linked and no standstill over 150 ms in the scroll, for each world in the table. **Mac or phone:** `worlds time` shows no standstill over 100 ms.

## S5. The first picture

**Cause:** 34 of Claude's worlds stand still for more than a second at one stretch while loading, on the M2. What costs most there:

| World | Longest, ms | What it does then |
|---|---|---|
| truck | 3,758 | 176 small pictures painted and 114 programs linked |
| crontab | 3,696 | 132 programs, 410 separate things |
| backstage | 2,981 | 84 programs, 1.2 million triangles |
| greetings | 2,855 | the whole town painted ten times, once for each letter |
| halflight | 2,812 | half a million triangles of walls, strokes and dabs |
| fossil | 2,560 | every bone is sculpted in the visitor's browser |
| ruins | 2,362 | 180 programs, 575 separate draws |
| popup | 2,325 | 62 programs |
| instant | 2,215 | long object formulas to compile |
| trip | 2,163 | 76 programs |
| longcount | 2,139 | 122 programs |
| globes | 2,044 | dozens of tiny worlds built piece by piece |
| marble | 1,965 | 144 programs |
| anamorph | 1,770 | thousands of triangles in every small thing |
| quill | 1,764 | the name wound as real paper |
| glass | 1,722 | 54 programs and the window drawn at full size |
| cola | 1,533 | every bubble looks for its seat on the letters |
| soap | 1,533 | house, foam and all shaders before anything shows |
| foxtrot | 1,445 | the town is built |
| fireworks | 1,444 | the city |
| channels | 1,441 | the light of the room, once for every seat |
| nighttrain | 1,412 | 136 programs |
| blink | 1,387 | 76 programs |
| town | 1,386 | the whole town |
| kitchen | 1,376 | 98 programs |
| wok | 1,373 | 44 programs and the kitchen |
| cave | 1,373 | the first animals |
| dominoes | 1,336 | 820,000 triangles and the fall worked out |
| newyork | 1,322 | 66 programs and the city |
| rivals | 1,267 | all stages painted at full sharpness; ten seconds together |
| pour | 1,256 | the hidden shapes |
| varnish | 1,193 | 148 programs |
| mountain | 1,129 | one very long shader |
| timessquare | 1,040 | 88 programs and the square |

The first picture comes after 2.6 seconds for Claude's worlds and 1.1 for Codex's (middle of each, on a fast line and a fast Mac). Slowest: cumulus 16 seconds, exhibit about 21 at full sharpness, morphogen's leopard 13, ruins 9, crontab 7.5, trip and woods 7. Eight worlds never say that they are ready (truck, backstage, rivals, autoroute, fude, mainframe, anamorph, comic).

**Fix:**
- What is the same for every visitor is worked out beforehand by the world's own code and kept as data, with its source in `_src/`: sculpted bones, plates, the light of a room, height maps, places of bubbles on letters.
- The opening needs only the name. Load and build that first, and everything else through `ahead.js` while it plays. That is why every new opening in this plan starts dark, blank or close up: it hides the loading and is meant to.
- One font file before the first picture. Scripts of later stops come with `import()` when the opening runs.
- Every world sets its ready class (`lit`) when its first own picture is on the screen.

**Here:** no standstill over 300 ms at six times slower. `lit` is set in all 147. **Mac or phone:** first own picture within 1.5 seconds on the M2 and 4 on the phone.

## S6. The lens in `_kit/look.js`

**Cause:** eleven worlds draw through it (casino, culture, globes, marble, newyork, ruins, spores, stepwell, tide, timessquare, varnish). It fills twelve buffers for each picture: the scene with smoothing and depth, corner shade with 14 looks for each dot and two soft passes, air, sun rays with 40 looks, focus blur, glow in five passes, and the final one. At the weak setting the passes are smaller and still there.

**Fix:** a `light` path that is one pass. The scene goes straight to the screen, and air, dark corners, colour and grain are four lines at the end of each material's shader. Corner shade and soft shadows are baked into vertex colours or a texture when the scene is made. No rays, no focus blur; glow is painted as see-through cards at the few things that glow. A `full` path may keep everything. Other worlds with chains of their own get the same treatment on their pages.

**Here:** at the light level one framebuffer for each picture, 0.5 million dots. **Mac or phone:** stepwell at the light level under 1 ms of graphics on the M2.

## S7. Drawing the scene twice, or for nothing

**Cause:** many worlds draw everything again for a mirror or for shadows that never change, and go on drawing when nothing moves: town 600,000 triangles for shadows in every picture, newyork and timessquare a million with the wet ground, dominoes the hall again as a mirror, popup the whole book for each lamp.

**Fix:** shadows of things that stand still are drawn once and kept. A mirror at the light level is the picture turned over with a ripple, or a painted one. `whileVisible` in `visible.js` gets a `needs()` question: when nothing has changed (no scroll, no tap, no animation running), it skips the draw. At the light level it also skips by the clock: `if (t - last < 30) return`.

**Here:** pictures drawn in 3 seconds of rest: 0 where the page says that nothing moves, else at most 90.

## S8. Flat worlds that repaint everything

**Cause:** `journey.js` lets 2D worlds paint every stroke again in every picture, on canvases of up to 3.4 million dots, and paint the next page in the middle of the scroll (up to 450 ms). Codex's worlds hold 5 to 10 million dots in up to 82 canvases, cave 24 million in 130.

**Fix:** `sheets` (SHARED.md) replaces it as worlds are rebuilt: each thing is painted once, then moved, bent and lit by the graphics card. Until then, for worlds still on `journey`: cap at 0.7 million dots at the light level, paint the next stop at rest and never while the finger moves, and give canvases back with `releasePaper`.

**Here:** canvas memory under 8 million dots at the light level, no paint job over 25 ms while scrolling.

## S9. One evening with a real phone

Nobody has ever seen a world on a real weak phone. As soon as S0 to S3 and the first two worlds stand, ask PG for one run of `worlds time --phone` with an Android phone on the same wifi, and for the name of the phone. It gives the one number everything here rests on: how much slower a real phone is than the M2. Correct the budgets above with it before the waves start.

Let one world run for 15 minutes on that phone as well. A phone that gets hot slows down.
