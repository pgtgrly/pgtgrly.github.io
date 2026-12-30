<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# What changed since 26 December

For whoever built the first worlds and has not seen the repo since. The history was rewritten on 26 December, so an older clone must not be merged or pushed: start from a fresh, full one. A shallow clone lacks the commits named here.

## 1. Mended on 30 December: four worlds, four rules

Commit `e3a0d83b` of 29 December, "Remove the old menu label display switches in 28 stylesheets", cut rules out of the middle of selector lists. In four worlds the first half of the list then belonged to the next rule, and soap and kabuto showed no picture at all on the live site. **Commit `a2c97493` on `master` put the four rules back. Don't do it again.** It changed these and nothing else:

| World | What it did to visitors | The rule that is back, in `_redesign/<world>/assets/site/site.css` |
|---|---|---|
| soap | the scene was hidden, `display: none !important` | `.world, .js-only { display: none; }` |
| kabuto | the same | `.world, .js-only { display: none; }` |
| dominoes | the drawing that stands in while loading never left and lay over the hall | `.lit .chain { display: none; }` |
| mountain | things meant only for the finished scene showed without a script | `.world, .lit-only { display: none; }` |

The other 24 files of that commit are fine.

**Still to do: the test.** Add to `worlds check`: once a page is `lit`, the scene's canvas (`.world`) has a size and is not `display: none`, and without `lit` it is hidden. It would have caught this.

**Seen:** soap with its scene running, on a computer, with the same rules put into the live page just before the commit; all four in their still version after it, wide and narrow. **Not seen yet:** kabuto, dominoes and mountain with their scenes running, and any of the four on a real phone.

## 2. Who did what

- **112 worlds are Claude's,** up to 26 December. **35 are Codex's,** from 28 and 29 December: aurora, badlands, ballpark, beetles, bonbon, caldera, cinema, cyanotype, dirigible, ebru, firefly, foundry, funicular, gantry, heliostat, joust, kintsugi, koi, lanterns, locks, luthier, midway, mosaic, nesting, orangery, orrery, patang, peloton, pneumatic, reef, regatta, safari, slalom, transit, typesetter.
- **All 112 were edited** in the 941 commits between `0c1b145d` (26 December) and `42a04c11` (29 December), partly by Claude, mostly by Codex, along a fix list that asked for scroll and tap only, a readable name at once and shorter ways between stops.
- The worlds moved from the front page to `/remix/`. The front page is a Game of Life.
- An unfinished set of edits to garden, fude, longcount, yarn, ruins, rainpane and planisphere exists from before. It no longer fits. The pages in this plan are what counts for those seven.

## 3. What the edits did to Claude's worlds

Read from the code: 24 are duller, 52 a little, 32 the same, 4 better (stepwell, goldleaf, tide, workshop). Seen with eyes it is a few more, among them library, windhorse, unseen, autoroute, walkers and morphogen. The scenes themselves are there: light, material, characters. **What went is time and drama:** the openings, the slow changes, the travelling between stops.

- **Openings were cut or start finished** so that the name can be read at once. The page's own heading already does that, so the scene is free to take its three seconds. That is the most important thing to give back.
- **In about 50 worlds the way between stops is a fifth to four fifths shorter.** Give back 1 to 1.4 screens.
- **In about 45 worlds changes run 2 to 5 times as fast,** mostly in 0.3 to 0.6 seconds. An app that used to be cast, woven or cooked is now swapped.
- **Reactions to a mouse passing over are gone** (105 worlds) and leaning a phone (6). Leave them out. Depth has to come from the scroll instead.
- **The shared camera** no longer drifts at rest. Give the drift back at the full level.
- **Every iPhone gets the weak version** (SPEED.md, S2).
- **Better:** scenes stop when hidden, programs are prepared before the first picture, taps are answered while drawing, the name and links show from the start, and nearly every world has a picture of each app made of its own stuff.

### Give back first

These lost most, and what they had is one `git show` away. Each world's page has the details under "What was lost", always with the file. The state to look at is `0c1b145d`.

| World | What to give back |
|---|---|
| foxtrot | the opening in which the letters wake up and jump off their board (`acts/title.js`), in three seconds |
| truck | overtaking, as the way between stops (`driving.js`) |
| ruins | the 3D city for iPhones |
| quill | the strip that winds itself into the name (`scene.js`, OPENING), shorter |
| petrichor | dry stone at the first picture, then the rain that brings up the name (`scene.js`) |
| morphogen | the bald leopard on whose side the name grows while you watch (undo `bdde96e1`) |
| windhorse | the bare cloth that is painted in front of you (`world.js`), for the scenes below the first |
| kabuto | the cords that weave the letters (`scene.js`, ARRIVE) |
| loading | its jokes: "Loading 97%", "Somebody lives in here", "They have seen the number" (undo `c6cb2294`) |
| doodles | the pull back from one doodle to four million (`scene.js`, opening), in one and a half seconds |
| groove | the long fall into the groove (`site.css`, `.front .fall`), at least 200 percent |
| marble | the ride, as the way scrolling works (`play.js`) |
| kinegram | the blur, the flash and the running figures (`scene.js`, HELLO), slower than three flashes a second |
| culture, mountain | their openings (`scene.js`) |
| kingdom | the dragon, as the main character (`dragon.js` is unchanged) |
| piano | the paper that plays by itself, at the opening and at the end (`front.js`, `hands.js`) |
| ink, shadow, taper, popup | the slow change from one app or page to the next |
| sunbeam | the rewind at the end (`scene.js`, REWIND) |
| scope | the two posts that are missing (`c7201054` dropped them) |
| autoroute, library, unseen | the pictures that were moved away from the words or covered with a dark box |

Do these where the world's page says it stays as it is or is lifted. Do not spend time on a world that is rebuilt anyway.

## 4. New in the shared folders

| New | What it is for |
|---|---|
| `_base/assets/site/apps.js`, `changes.js`, `marks.js` | the studio's apps, one at a time, and their outline |
| `journey.js`, `paintbox.js`, `folio.css` | the flat illustrated worlds: Codex's, all of them. See SPEED.md S1 and S8 before you use them |
| `surface.js` | a graphics context made after the first text is painted, picture size, smoothing, and `paced()`, which never lets more than one picture wait |
| `visible.js` | `whileVisible`, `whenIdle`: scenes that rest when hidden |
| `linking.js` | programs that link without holding the page up, where the browser can |
| `reader.js`, `dwell.js`, `exits.js`, `site-menu.js`, `page-turns.js` | the reader's place, the links that stay within reach, turning pages |
| `_kit/.../press.js`, `warm.js` | taps on 3D scenes, preparing programs |
| `_live/draw.html`, `direct.html` | which world a visitor gets |
| `_tools/browser/*.mjs` | tests for the menu, swipes, app order, sound, lettering, idle work, graphics start, canvas budgets. README.md lists them |
| `worlds time --phone`, `_tools/mac/start.sh --time` | speed on a real Mac and phone. Only PG can start these |

MAKING.md has grown new rules on scroll and tap, lists, the studio and speed. Read it again even if you wrote the first version.

## 5. Faults that belong to more than one world

- **The menu line** (Blog, Résumé, Studio) lies on pictures or titles in many worlds. Each page names it where it was seen. Give it a clear strip in the scene, or `data-menu-clear`.
- **Small text in the phone's own typeface** instead of the world's: kintsugi, ebru, funicular, heliostat, lanterns.
- **Accents the wrong way round:** firefly's typeface has é and è swapped ("Rèsumè"). Take a fresh cut of the font.
- **A name that reads wrong:** joust reads "Pranau", locks reads "GARS".
- **Fetch as a real dog** in patang, and as other dogs in scope: he is a robot, ivory and teal.
- **Worlds that never say that they are ready:** SPEED.md, S5.
