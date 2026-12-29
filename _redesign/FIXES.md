<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# What to fix on pranavgarg.in

**Review history.** The first survey on 27 December 2026 covered all 112 worlds at `0c1b145d`, with a phone and desktop picture of every stop. Batch D adds 20 worlds and records the second look after the fixes. The boxes below track individual results. Tick a box in the same commit as its fix.

**Original scope.** The first survey listed 8 shared fixes, 5 recipes, 1 round of measurements, 14 items for other pages and 541 items in the worlds (24 serious, 307 clear, 210 minor). It also listed the scroll and tap rule for 105 worlds. Part 8 keeps PG's decisions separate.

## 1. How to use this file

It is written for an agent that has only this repo. Read parts 1 to 4 first, about 250 lines. After that, read only what you work on.

- **Shared work** (part 5) comes first, because it settles or halves many of the smaller items. S1 to S8 are done once for all worlds. R1 to R5 are recipes that each world applies in its own folder.
- **Pages that are not worlds** (part 6, P1 to P14) touch other files, so they can go on beside it.
- **Worlds** (part 7) have a section each. One world is one folder, so many agents can work side by side, one world each. To read one section:

      sed -n '/^### casino /,/^### /p' _redesign/FIXES.md

- **Choices** (part 8, C1 to C10) are PG's. Do not start them, or an item marked "waits for C…", until PG has answered.

How an item reads:

- **Weight:** *serious* means a visitor can't read or use something. *Clear* means a visitor notices it. *Minor* is polish.
- **Size:** *small* is a few lines in one file. *Medium* is one part of a page or world. *Large* is a rework.
- **How sure:** *seen* in a picture, *code* means read in the code and not seen, *likely* means not proven. Line numbers are those of 0c1b145d. Look at the place before you change it, and if an item turns out to be wrong, say so beside its box and move on.

## 2. The site in short

- pranavgarg.in is a Jekyll site on GitHub Pages. **What reaches `master` is live.**
- `/` is the front page with the Game of Life: `index.html`, `assets/site/site.css`, `_includes/site-head.html`, and `_src/life.js`, which becomes `assets/site/life.js`. `/blog/` belongs to it.
- `/remix/` picks a world on each visit. A world is the whole site in one look. `/remix/worlds/` lists them, `/remix/worlds/<name>/` is one of them, `/remix/plain/` has the words alone, `/remix/about/` answers questions about Pranav.
- **The sources of the worlds are in `_redesign/`**: one folder for each, laid over `_base/` (what all share) and `_kit/` (3D tools). `_live/` holds the pages around them, `_tools/` the command.
- **Generated, never edit by hand:** `remix/`, `_includes/remix/`, `_layouts/remix-post.html`, `robots.txt`, `llms.txt`, `llms-full.txt`. `worlds put` writes them from `_redesign/`.
- **The words** are in `content/` and nowhere else. Only the front page has its own, in `index.html`.

[README.md](README.md) explains the rest and [MAKING.md](MAKING.md) has the rules every world keeps. Read both once.

### Commands

From the top of the repo. It needs Python 3, Ruby with Bundler, and Node; the browser parts also need `cd _redesign/_tools && npm install && npx playwright install chromium` once.

    _redesign/_tools/worlds see casino        # build and open one world
    _redesign/_tools/worlds check casino      # find faults in it
    _redesign/_tools/worlds check --changed   # in everything you touched
    _redesign/_tools/worlds check --read      # all worlds, without a browser, a minute or two
    _redesign/_tools/worlds notice            # put the licence line on new files
    _redesign/_tools/worlds put               # write the finished pages; commit nothing else before

Add `?still` to a world's address to see it at rest, and `?look=casino` to `/remix/` to ask for one world.

### What needs a real graphics card

Building, `check` and pictures work on any machine. These need a real screen and graphics card, best a Mac, and a real phone: load times and smoothness (`worlds time`, `worlds time --phone`), how scrolling feels, and everything in Safari. If you have neither, finish the change, run `check`, and write "speed not measured" beside the box.

To run the two M1 checks on a Mac, use the command at the top of `_tools/mac/start.sh`. It checks out `codex/remix-151`. Keep Chromium in front, then follow the instructions on a phone on the same Wi-Fi. With `--time` the numbers stay in `~/worlds-151/repo/_redesign/_tools/times.json` for review. Only the separate worker without `--time` uses `mac-results`.

## 3. PG's rules

1. **In a world, scrolling and tapping are the only ways to use it.** Things to play with, like games, are done separately (see C3). Nothing may need or offer dragging, holding, drawing, typing or hovering, and a finger must be able to scroll from any place on the screen.
2. **All rights reserved.** Every file starts with the notice line. `worlds notice` puts it there.
3. Words come from `content/`. Never type a name, a job, a post or an app into a world.
4. No long dashes. Text is 13.5 px or more, 4.5 to 1 against what is behind it, never cut off or covered.
5. Nobody waits at an empty page: name, first line and links are there from the start.
6. Without a script, without 3D and with reduced motion, all words must still be there. The Tab key reaches everything.
7. Changes go live through `master`. Work on a branch of your own, and let PG or whoever PG names put it live.

## 4. The order

| Step | What | Who can work at the same time |
|---|---|---|
| 1 | S1, then S2 to S8 | One agent. They touch `_base/`, `_kit/`, `_live/` and `_tools/`, which every world uses. |
| 1 | P1 to P14 | Another agent, beside it. P6 and P7 touch `_live/`, so do them after S4. |
| 2 | Worlds, batch A: piano, scope, planisphere, spores, spray, insideout, kinegram, overworld, rainpane, ruins, yarn, anamorph, backstage, casino, ferro, kabuto, kaleido, truck, channels, popup, redline, pinball, pointers | One agent for each world, as many as you like. |
| 3 | Worlds, batch B: greetings, kolam, outbreak, woods, cola, everygame, glass, morphogen, wok, library, air, crontab, daemons, flaps, timessquare, varnish | The same. |
| 4 | Worlds, batch C: the other 73 | The same. |
| 5 | M1: measure the speed, then lighten what is still slow | One agent, on a machine with a graphics card. |

To keep agents out of each other's way:

- An agent on a world commits only `_redesign/<world>/` and its ticks in this file. It never runs `worlds put`.
- `_base/` and `_kit/` are closed in steps 2 to 4. If a world needs a change there, write it at the end of part 5.
- One agent at the end of each step merges the branches, runs `worlds check`, then `worlds put`, and commits the result.

In a world, work in this order: scroll and tap only (R2), words that hold still (R1), the start (R3), then the rest from serious to minor. When the section is done, run `worlds check <name>` and look at every stop yourself on a phone size and a desktop size. A check can say that text is readable. It can't say that a picture is good.

## 5. Shared work

### Done once, in the shared folders

- [x] **S1. Teach `worlds check` to see these faults.** Medium. Do this first: most items below are "fixed when" one of these tests passes. Checked against the original Casino, Graffiti wall and Quilling in Chromium. These four checks warn while the world fixes are underway.
  - Wrong today: `check` looks at each stop, exactly at the stop. So it says a world is clean while the words are gone or cut off everywhere else.
  - Where: `_tools/browser/look.mjs` and `hands.mjs`, `_tools/lib/check.py`.
  - Fix: add four tests at 390 by 844 with touch on. (a) **Words:** at 12 evenly spaced places from top to end, is at least one line from `content/` whole on the screen, at full strength and 13.5 px or more? Two places in a row without one is a fault. (b) **Taps:** links and buttons are 44 px high or more, and no two of their boxes overlap. (c) **Swipe:** a swipe that starts at any of nine points on the screen, at every stop, moves the page. (d) **Start:** the name, the first line and the menu are on the screen one second after the first paint, with the scripts held back for four seconds.
  - Fixed when: `worlds check casino spray quill` reports the faults listed for them in part 7.
  - [ ] Make words, taps, swipe and first paint fail the command once all 132 worlds pass. Test each failure on its own and check that a clean run succeeds.

- [x] **S2. Ask for every script at once.** Medium. PG named the load time. Chromium requested all 90, 69, 58 and 56 startup modules with hints in the four examples, just five each without WebGL. Real-device speed not measured.
  - Wrong today: the download is small (138 kB for the middle world, 385 kB at most), but it comes in many files (42 for the middle world, 97 at most), and the browser finds many of them only after reading the ones before, in chains up to eight deep. 52 worlds have ten or more start scripts that no `modulepreload` names. Ten have a list of their scripts in `look.yml` that their page never uses: anamorph, caustic, channels, fireworks, garden, loom, piano, platformer, popup, scope.
  - Most unnamed scripts: platformer 87, garden 66, popup 55, fireworks 53, nighttrain 51, scope 51, foxtrot 50, flaps 47, pinball 47, piano 46, tether 46, wok 46, groove 42, torch 41, anamorph 40, kabuto 40, channels 38, powder 38, caustic 37, loom 37, cumulus 36, daemons 36, singularity 35, fude 34, and 28 more, named in their sections.
  - Where: `_tools/assemble.py` (a list of modules is already handled near line 120), `_tools/lib/imports.mjs` (it already follows every import), the `modulepreload` lines at the top of each world's `index.html`.
  - Fix: let `worlds put` follow the imports from each world's start script and write one `modulepreload` line for each file, instead of lists kept by hand. A world whose start script chooses between a 3D and a flat version (`start.js`, `start-kit.js`) must add the lines in the branch it takes, so that a phone without 3D doesn't fetch the 3D files.
  - Not without PG: packing each world into one file would go further, but errors in Analytics would no longer point at the right line of a source file, which README.md promises.
  - Fixed when: in the browser's network panel all scripts of platformer, garden, popup and nighttrain start together, right after the page, and no script starts because another one arrived.

- [x] **S3. The name, the first line and the links from the first moment, and a sign that the picture is coming.** Medium. Checked the first second on all 112 phone layouts in Chromium. The shared renderer keeps the stand-in until it has drawn.
  - Wrong today: in 29 worlds a phone shows no name until the scene is up: atlas, banknote, below, blink, carryon, casino, everygame, garden, groove, halflight, ink, insideout, kabuto, kolam, latecolour, mountain, naturalia, nighttrain, piano, planisphere, platformer, quill, rainpane, redline, scope, spray, sunbeam, tide, yarn. Everywhere but in loading, nothing says that a picture is on its way. And in the worlds that use `_kit/assets/site/kit/world.js` the stand-in name goes away a moment before the picture is there.
  - Where: `_base/_includes/name-first.html`; `_base/assets/site/base.css` from line 422; `_kit/assets/site/kit/world.js`, `show()` near line 526 and `make` near line 597; `name_first` in each `_data/look.yml`.
  - Fix: (a) `name_first: true` in the worlds named above, with the bio and the menu shown too. Remove what hides them while loading. (b) `show()` sets the class `lit` while the canvas is still at opacity 0, and `lit` hides the name (base.css:452). Set a second class, such as `drawn`, where the opacity is given back (near line 507), and let that one hide the name. (c) After 1.5 seconds without a picture, one short line under the name, such as "Setting the scene", in the scene's own small type.
  - Fixed when: S1's test (d) passes in every world.
  - Depends on: nothing. S1 makes it easy to prove.

- [x] **S4. A way back to the front page.** Small. Verified the root link in the rendered HTML of all 112 worlds and 14 surrounding pages.
  - Wrong today: no page under `/remix/` links to pranavgarg.in. `_tools/assemble.py:43`, `inside()`, turns every `href="/"` into `/remix/`. Whoever comes in through a shared world never finds the front page or its blog.
  - Fix: a link named "Front page" to `/`, exempt from `inside()`, among the last links of every world (`ends`, set in `_base/_includes/site-head.html:32`), in `_base/_includes/inner-end.html`, and at the top of `_live/worlds.html`, `_live/plain.html` and `_live/about.html`. Not in the two links at the top of a world, which are crowded already.
  - Fixed when: in `worlds see`, the last stop of every world and the three pages from `_live/` have a link that opens `/`.

- [x] **S5. The two links at the top, and room for a thumb.** Small, then a look at every world. The shared exits clear adjacent menu rows, the labels stay with their letters and app buttons have 44 px boxes. The remaining local overrides and uneven rows are tracked in the individual worlds.
  - Wrong today: "Plain page" and "All worlds" have an invisible 12 px of padding above the words (`base.css`, `.exits` near line 497). Worlds place the words by eye with `--exits-top`, so that padding lies over the menu above, and a tap on Résumé opens All worlds. Worst in backstage. Also in: ascii, autoroute, banknote, blink, bricks, carryon, casino, caustic, channels, colony, exhibit, flaps, globes, halflight, insideout, kabuto, kaleido, kingdom, kitchen, kolam, overworld, pour, quill, workshop, yarn. Menus and lists in many worlds are bare lines 20 to 34 px high, and the dots between the studio's apps are 30 px wide.
  - Fix: (a) in `.exits`, padding of 0.15rem above and 1.5rem below in place of 0.75rem each, and `top: calc(var(--exits-top, 0.35rem) + 0.6rem)`. The words stay where they are and the tap areas move down, off the menu. Look again at worlds that set `--exits-chip`, because their label moves too. (b) in base.css, for `(pointer: coarse)`, a rule inside `:where()` that gives links in menus and lists 0.6em of padding above and below. `:where()` lets a world's own rule win. (c) `.apps-nav > .dot` near line 347: at least 2.75rem wide on touch.
  - Fixed when: S1's test (b) passes. Look at each world's first and last screen on a phone, because lists grow a little.

- [x] **S6. Blog and Résumé among the last links everywhere.** Small. Verified each of the eight destinations exactly once in all 112 link groups, including the 11 with separate signs or labels.
  - Wrong today: 28 worlds end without a link to the blog: air, allsides, asleep, caustic, cave, cola, cumulus, cutthrough, doodles, erased, ferro, fireworks, ink, kaleido, latecolour, onelitre, overworld, platformer, pointers, popup, rivals, scope, slime, spores, tether, unseen, walkers, zoom.
  - Where: `_base/_includes/site-head.html:32` makes the list `ends` from the links and the ways out. Each world adds Résumé and Blog by hand, or forgets to.
  - Fix: put both into `ends`, then remove the ones typed by hand, or each will stand there twice. In pointers, glass and other worlds that place each link by hand, add the missing one.
  - Fixed when: every world's last stop has GitHub, LinkedIn, X, Résumé, Blog, All worlds, Plain page and Front page, once each.
  - Depends on: S4, same line of code.

- [x] **S7. Keep the reader's place when the layout changes.** Medium. With scripts delayed three seconds, Talks stayed in view on all 15 phone layouts, including the pages with pinned labels.
  - Wrong today: allsides, asleep, blink, cutthrough, daemons, doodles, foxtrot, kabuto, murmur, quill, tether, truck, walkers and yarn show a plain column of words first and swap it for the scene's layout a moment later. Whoever has begun to read is thrown elsewhere. goldleaf likely does it too.
  - Fix: a small shared module in `_base/assets/site/`. Before the class that changes the layout is set, note the section at the top third of the screen and how far down it stands. After the change, scroll so that it stands there again. Better still, set the class before the first paint wherever the world will surely start.
  - Fixed when: load the world with the scripts held back for three seconds, scroll to Talks, and let them go. Talks is still on the screen.

- [x] **S8. Bring the rules up to date.** Small. The scroll and tap rules and four phone tests are in MAKING.md. README.md now describes the shared line for C1.
  - Wrong today: MAKING.md asks for "something to touch at every stop" and doesn't say that scrolling and tapping are all there is. README.md says that nothing is fixed on the screen (see C1).
  - Fix: write PG's rule 1 (part 3) into MAKING.md under "For everybody", with the tests from S1. Change README.md after C1 is answered.

### Recipes, applied world by world

**R1. Words that hold still.** Medium for each world. This is the change visitors will feel most.

- Wrong today: in many worlds the words are tied to a flying camera. They are whole only near the exact middle of a stop, and a thumb stops anywhere. In seven evenly spaced phone pictures, the talks could never be read in: bricks, cave, doodles, everygame, ferro, flaps, glass, insideout, instant, kaleido, latecolour, library, loading, mainframe, newyork, nighttrain, piano, pinball, rainpane, ruins, spray, timessquare, truck, varnish, wok, zoom. The apps never in: casino, everygame, exploded, ferro, glass, groove, insideout, kaleido, library, loom, marble, mountain, overworld, planisphere, popup, rainpane, ruins, slime, stepwell, taper, timessquare, town, truck, varnish, wok, yarn.
- Fix: let the camera stand still for the middle part of each stop, and do its flying between them. Then shorten the way between two stops, so that the page doesn't get longer. The 11 worlds on `_kit/assets/site/kit/world.js` (casino, culture, globes, marble, newyork, ruins, spores, stepwell, tide, timessquare, varnish) have a place for it: `plan.at`, called at line 228. `tide/assets/site/scene.js:62` uses it. This holds each stop for the middle half and joins smoothly:

      // p is where the page is, counted in stops. Within a quarter of a stop of the middle, nothing moves
      const HOLD = 0.25;
      const at = (p) => {
        const k = Math.round(p), d = p - k, m = Math.max(0, (Math.abs(d) - HOLD) / (0.5 - HOLD));
        return k + Math.sign(d) * 0.5 * m * m;
      };

  Other worlds have a camera of their own: put the same function between the scroll position and the camera, and use the same value to fade the words.
- Fixed when: S1's test (a) passes, and on a phone every talk, post and app can be read with the thumb off the glass.

**R2. Scrolling and tapping only.** Small in 96 worlds, medium in 8, large in glass, nothing to do in 7. PG asked for this.

- Wrong today: worlds also use hovering (80), dragging (72), keys (39), holding (37), drawing (16), typing (12), sliders (9) and swiping (8). No world hides Pranav's words behind one, so they can go. The harm is done to scrolling. A finger that starts on the wrong spot does not scroll the page in: casino, crontab, daemons, everygame, glass, greetings, morphogen, outbreak, scope, spray, truck, yarn. Likely in: autoroute, bricks, kaleido, kitchen, loading, loom, onelitre, origami, walkers.
- Fix: each world's section starts with a line "Scroll and tap" that says what to take out and what stays. In general: remove `touch-action: none`, touch and pointer listeners that call `preventDefault`, and pointer capture. Turn what a drag did into a tap or let the scroll do it. Then rewrite every hint that speaks of pulling, holding, drawing, pointing or keys.
- Keep: the Tab key, Enter and Space on links and buttons, and the keys that scroll. A hover may still colour a link.
- Games: 22 worlds play as a game (atlas, autoroute, bricks, daemons, everygame, greetings, ink, kaleido, kingdom, kitchen, kolam, marble, morphogen, onelitre, origami, overworld, pinball, platformer, powder, scope, tether, truck). Take the game out of the page and keep its code in the folder, unused by the page, until C3 is answered.
- Fixed when: S1's test (c) passes, and `grep -rnE "touch-action: *none|setPointerCapture|wheel" _redesign/<world>` finds nothing that a visitor can meet.

**R3. Prepare the 3D without freezing the page.** Medium for each world. Part of the load time.

- Wrong today: the graphics card's programs are built inside the first picture, and the page stands still until all are done. In the speed test on a Mac, anamorph’s longest standstill was 383 ms. A phone takes longer.
- With three.js, never prepared ahead: anamorph, ascii, autoroute, backstage, blink, bricks, cave, comic, crontab, exploded, fossil, foxtrot, glass, greetings, kabuto, kingdom, kolam, morphogen, outbreak, platformer, scope, soap, taper, torch, town, trip, truck, wok, yarn. library prepares them, but in the way that blocks (`scene.js:273`).
- With WebGL of their own, built and asked about one by one: air, allsides, asleep, atlas, banknote, below, cutthrough, dominoes, doodles, erased, fireworks, fude, goldleaf, ink, latecolour, loading, mainframe, mountain, naturalia, pinball, planisphere, pointers, quill, rainpane, redline, shadow, slime, spray, sunbeam, tether, walkers, windhorse, workshop.
- Fix, three.js: call `look.warm(scene, cam)` (`_kit/assets/site/kit/look.js:338`) or `renderer.compileAsync(scene, camera)` after the scene is made, and draw the first picture when its promise is kept. Until then the name stands there (S3).
- Fix, own WebGL: start all `compileShader` and `linkProgram` calls first, without asking for any status. Then use `KHR_parallel_shader_compile` and ask each frame for `COMPLETION_STATUS_KHR` until all are true. `abyss/assets/site/` does it already.
- Fixed when: in a performance recording of the load, no single task is longer than 200 ms on a machine with a graphics card.

**R4. Letters that read right.** Small in most. PG named the fonts.

- Items, worst first: everygame-4, exhibit-1, instant-1, kaleido-2, longcount-3, spray-3, town-2, wok-2, ascii-5, banknote-5, below-5, bricks-5, cola-6, colony-4, comic-2, erased-4, greetings-7, latecolour-4, loom-5, mainframe-5, morphogen-5, naturalia-4, overworld-5, soap-3, yarn-6.
- The font files themselves load, and in 109 worlds the page waits for them before it draws letters. anamorph, kolam and wok don't: add `await document.fonts.load(…)` before the first drawing.
- A bold that no file has, so the browser thickens the letters itself: autoroute, erased, popup, yarn. Ask for weight 400 there or add the bold.
- An é that the display face lacks, so it falls back to another face: below, foxtrot, redline.
- Fixed when: the words named in the item read right in a phone picture at full size, both before and after the scene is up.

**R5. Soft shadows in Safari.** Small for each. Likely, not seen.

- `ctx.filter` on a 2D canvas is switched off in Safari, so blurs drawn with it come out with hard edges. Used in banknote, bricks, cave, cola, cumulus, kabuto, kitchen, spray and woods.
- Fix: draw the shape small and scale it up with smoothing on, or use `shadowBlur`, when `'filter' in CanvasRenderingContext2D.prototype` is false.
- Fixed when: the shadow looks soft in Safari. That needs a Mac or an iPhone.

### Last

- [ ] **M1. Measure, then lighten the slow worlds.** Large. Needs a graphics card, and C7.
  - [x] Mac handoff. `_tools/mac/start.sh --time` runs both passes on `codex/remix-151` and keeps the data local. The command is in the script header.
  - [ ] Record both runs on a Mac and a phone, commit `_tools/times.json`, then retest the slowest worlds against every budget.
  - Known today: a proper speed test exists for six worlds only. First picture on a Mac: abyss 3.7 s, ascii 3.3, asleep 3.3 (and 43 pictures a second, with 4.6 million triangles), air 2.9, allsides 1.8, anamorph 0.5. The budget is 2.5 s on a computer and 4 on a phone, and the others are in `_tools/budgets.json`.
  - A rougher ranking, from a run with several worlds open at once. The seconds only say which is slower than which: exploded 26.9, ruins 15.5, truck 14.9, scope 13.1, blink 13.0, colony 12.4, spores 12.4, globes 12.1, exhibit 11.5, timessquare 11.0, comic 10.4, platformer 9.0, casino 7.5, tide 7.4, torch 7.4, bricks 7.3, soap 7.1, marble 7.0, glass 6.8, outbreak 6.6, wok 6.2, popup 6.0, kolam 5.7, culture 5.4, newyork 5.4, clay 5.3, kabuto 5.3, nighttrain 5.2, cave 5.1, stepwell 5.1.
  - Fix: do S2 and R3 first and measure again with `worlds time`. Then, from the top of that list: draw the first stop alone and make the rest while the visitor reads, fewer and simpler pieces on a phone, smaller shadow maps, and no scene kept alive that is out of sight.
  - greetings never sets one of the classes that mark a world as ready (`main.js:16`), so its time can't be measured. Set it first.
  - Fixed when: `worlds time` and `worlds time --phone` mark no world, and `_tools/times.json` is committed.

**Left for the shared folders by agents who worked on a world**

- In Ruins, the 450 ms phone samples sometimes catch two turns in succession on a software renderer. In `_kit/assets/site/kit/world.js`, use elapsed time to approach the reading position even if the frame takes longer than 50 ms. Keep the cap for the physical simulation. Recheck the other journeys built on this camera after batch C.

## 6. Pages that are not worlds

- [x] **P1. The front page on a phone without 3D.** Serious, small, seen. The top 40% of the screen is empty and an outlined pill stands there with nothing in it. On a 390 by 844 phone the name begins at y=84 with scripts off or no WebGL, and the note and canvas are hidden.
  - Where: `assets/site/site.css:108`, `:109` and `:114`, `index.html` (the last `p`), `_src/life.js`.
  - Fix: `has-life` is on the body from the start. Give the empty space and the note only to a class that `life.js` sets once it runs, or that a one-line WebGL2 test in the head sets before the first paint, so that nothing jumps. Hide the note while its button is hidden.
  - Fixed when: with WebGL off, the name stands in the upper third and there is no empty pill.
- [x] **P2. A picture for shared links.** Clear, small, code. `_includes/site-head.html` has no `og:image`, asks for the small Twitter card, and has no `theme-color`. The front page also says nothing about the person for search engines, while the worlds do (`_redesign/_base/_includes/person.html`). Checked the generated metadata, profile graph and local 1200 by 630 JPEG. Public card caches need a live deployment.
  - Fix: a 1200 by 630 picture of the front page with the name, `summary_large_image`, `theme-color`, and the same person data on `/`.
  - Fixed when: the page source has all four, and a link preview tool shows the picture.
- [x] **P3. The button that pauses the picture says it twice.** Minor, small, code. `_src/life.js:173` changes the label and `aria-pressed` together, so a screen reader hears "Play life, pressed". Keep the changing label and drop `aria-pressed`.
- [x] **P4. The phone never learns that a tap plants cells.** Minor, small, seen. `site.css:114` hides the sentence under 34rem. Show a short one: "Conway’s Game of Life. Tap to plant cells." A stationary tap now plants cells even with the animation paused.
- [x] **P5. The picture may stretch on an iPhone.** Minor, small, likely. `canvas.life` is 100vh high, while `life.js:129` sizes it with `innerHeight`. Use the canvas’s own `clientWidth` and `clientHeight`. Resized a paused canvas and verified that its drawing buffer matches its layout at 390 and 428 px. iPhone not tested.
- [x] **P6. The list of worlds is hard to use.** Clear, medium, seen. Files: `_live/worlds.html`, `_live/plain.css`. Tested the sorted directory at 320, 390, 768 and 1440 px. Search includes descriptions, combines with visit filtering and leaves a way to clear no results.
  - The order follows the folder names, so the titles look unsorted. Sort by title.
  - No search and no filter for 112 cards. Add a box that filters by title and line while typing.
  - After one visit, the grid of 112 little squares pushes the first picture below a phone’s first screen. Fold it away, or put it at the end.
  - The line about each world is hidden on phones. Show it.
  - "Pranav Garg" at the top opens a random world. Let it open the front page (S4).
- [x] **P7. The plain page hides four of the five apps.** Clear, small, seen. The page meant for plain words shows one app and dots. `_live/plain.html`, `_live/plain.css:7`: list them all, one under another, without buttons. The data has four enabled apps. Lexora has show: false and stays hidden as requested in its file. Verified every enabled app is visible without controls or scripts.
- [x] **P8. `/remix/` is loaded, then thrown away.** Minor, small, code. `_live/pick.html` chooses a world and calls `location.replace`, so every visit loads a page with all the words before the world. Let the Remix link on `/` choose with the same few lines and open the world at once. Keep `/remix/` as it is for people who type it. The direct link and the picker share the same draw. Verified one document request, the choice of the plain page, and the ordinary link without scripts.
- [x] **P9. The 2020 post.** Clear, medium, seen. `content/_posts/2020-02-06-*.md`: 11 code samples come from another site as white boxes on a dark page, and need a script from there. Put the code into the post as fenced blocks. One link is broken by `[here][https://…]` near line 167. All eleven fenced samples match, including the two Travis configurations. Verified on both blogs without scripts.
- [x] **P10. Heavy moving pictures in the 2018 posts.** Clear, small, code. `blog/images/wp/2018/04/dalek.gif` 2.5 MB, `05/myself.gif` 1.8 MB, `04/hobbit1.gif` 0.9 MB. Make them short silent videos with a still picture, and show no motion when reduced motion is asked for. 3 silent H.264 clips and posters total 1,010,992 bytes, down 80.4%. Tested reduced motion at load and during playback.
- [x] **P11. Left over from the old theme.** Minor, small, code. `img/` (4.1 MB), `css/`, `js/`, `style.css` at the top, `_layouts/default.html` and `_layouts/style.css`, and the old includes (all in `_includes/` but `remix/`, `analytics.html`, `magnetmob-analytics.html` and `site-head.html`). `_layouts/redirect.html` is still needed. Nothing links to them. Check each with `grep -rn` first, then delete. The rest of the root README.md came with that theme too. Checked all 57 candidates against the rest of the repository. Studio images and the planisphere build use their own directories. Kept the redirect layout and the original licence.
- [x] **P12. Search data.** Minor, small, code. `magnetmob/index.html` has `offers` twice in one block (lines 55 and 68), so one of them is lost. `_redesign/_live/about-data.html` changes `dateModified` with every build, which says nothing true. Checked the public structured data for repeated keys and build timestamps, including the shared profile.
- [x] **P13. Sound stays on from one world to the next.** Minor, small, code. The choice is kept in `localStorage` under `sound`, so a world can start playing on a later visit after one tap. Keep it for the visit only (`sessionStorage`). Tested with an old stored preference, a reload, and a new tab.
- [x] **P14. Checks for the checks.** Minor, medium, code. Nothing runs by itself when somebody pushes. `npm run check` in `_redesign/` had complaints on 26 December. `worlds check` opens Chromium only, with no tablet and no phone on its side. Clear the complaints, add 1024 by 768 and 844 by 390, and add a GitHub Action that runs `worlds check --read` on every push. Added the two landscape sizes and portrait tablet, a push workflow and optional saved phone and desktop pictures. Both npm run check and the read checks passed locally.

## 7. The worlds

Every path in a world’s section starts at `_redesign/<world>/` unless it says otherwise. Items without a "Fixed when" of their own are fixed when this is true, on a phone (390 by 844) and a desktop (1440 by 900):

| Kind | Fixed when |
|---|---|
| words | At 12 evenly spaced places down the page, no two in a row are without Pranav’s words, and the first screen has name, first line and links one second after the first paint |
| reading | In a picture at full size the text reads at first glance: 16 px or more (notes 13.5), 4.5 to 1 against what is behind it |
| finding the way | Somebody who has never seen the page finds what the item names without a hint |
| tapping | Links and buttons are 44 px high, and no two boxes overlap |
| overlap | Nothing lies over it, at 390, 430, 768, 1024 and 1440 px |
| layout | Nothing is cut off, off the screen or pushed aside at those five widths |
| motion | With the scroll at rest the words are still and sharp, and nothing moves the page but the reader |
| letters | The words named read right, before and after the scene is up |
| other | What the item describes doesn’t happen any more |

## Batch A: 23 worlds, each has something serious

### piano (reads 3 of 5)

Repair the jump back to the top on slow machines first; then keep the talks and posts in view far longer.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (46 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops).
- [x] **piano-0. Scroll and tap only** (R2, small). Today also: drag, keys, hold. A tap on a key, on Fetch and on the buttons is enough: drop the letter keys, the sliding and the stroking. Where: The keyboard plays under a finger or a mouse, also when sliding along it, and with the letters A to P (hands.js); drawing the hand across the dog strokes it; Play the roll scrolls the page by itself.
- [x] **piano-1** (serious, small, seen, finding the way). On a machine that is slow for about a second and a half the page jumps back to the very top, in the middle of reading, up to four times; both sheets show the first screen again at more than half way down. *At:* phone and desktop, whole page. *File:* `assets/site/front.js:51`. *Fix:* In start.js line 83 call the same "again" as after a change of size, which puts the scroll position back, or do not set the height of the body to auto. *Fixed when:* With the processor slowed six times, read half way down for ten seconds: the page stays where it is. At six times CPU slowdown the page held its halfway position for eleven seconds at both sizes. Speed not measured.
- [x] **piano-2** (serious, medium, seen, words). Talks and posts can be read for about one screen of scrolling each, between seven screens of blurred hammers, dark and zooming; in none of the pictures taken down the page could a talk or a post be read. *At:* phone and desktop, Talks and Writing. *File:* `assets/site/way.js:56`. *Fix:* Shorten the flights and keep the words on the screen much longer. *Fixed when:* On a phone every talk and post can be read with the thumb off the glass, and they fill at least half of the way through the hammers.
- [x] **piano-3** (clear, small, code, finding the way). Until the picture is there the menu is hidden, so on a slow phone nobody can go to the blog or the résumé meanwhile. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:447`. *Fix:* Show the menu from the start. S3 may have settled it: look again after that.
- [x] **piano-4** (clear, small, seen, finding the way). The studio link is missing from the menu on a phone. *At:* phone, menu. *File:* `assets/site/site.css:748`. *Fix:* Drop Play the roll from the bar on a phone and show the link.
- [x] **piano-5** (clear, small, code, finding the way). While the camera flies in or out, the menu is invisible. *At:* phone and desktop, between Studio and Talks, and before the end. *File:* `assets/site/site.css:556`. *Fix:* Leave the menu on the screen all the time, in one place.
- [x] **piano-6** (minor, small, seen, tapping). The last links fill two lines from edge to edge on a phone with no sign that they are links. *At:* phone, End. *File:* `assets/site/site.css:755`. *Fix:* Underline them and give each line more height.

### scope (reads 3 of 5)

Draw the small words larger and with less glow, because the talks, the posts and the menu are what people came for.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S6 (no Blog at the end), S2 (51 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 13.1 s in the rough run (M1).
- [x] **scope-0. Scroll and tap only** (R2, medium). Today also: slider, draw or paint, drag, hover, keys. A finger can’t scroll here in places today. Reading, the channel knob as a tap to the next channel, tapping a letter and the sound switch stay; take out channel five and six as games of their own and make the other knobs part of the picture. Where: The knobs are sliders you drag (touch.js:187); on channel five you draw on the glass or press A to K (touch.js:131, 249); on channel six you hit a ball with a tap or space; pointing at a post title draws its wave (touch.js:39).
- [x] **scope-1** (serious, medium, seen, reading). Talk titles, post titles and the menu are drawn by the beam at 11 to 13 px with a wide glow, so letters run together; 'damagedCronJob Studios' in the menu is a smear in the full-size picture. *At:* phone, menu, The day job, Writing, Tennis. *File:* `assets/site/site.css:290`. *Fix:* Set lists and menu at 48 to 50 px on the glass (about 17 px in life) and give small text a thinner beam; show three posts if they don't fit. *Fixed when:* Titles and menu are 16 px or more on a phone, with a glow of 2 px at most. Turned the fine centre of each line into live type on the glass. Checked every channel on phone and desktop. Programs warm before the first picture, speed not measured.
- [x] **scope-2** (clear, small, seen, reading). On a desktop the post titles are about 15 px, bold and glowing on a glowing underline; 'Ruby API for GR Framework!!' can hardly be told apart. *At:* desktop, Writing. *File:* `assets/site/site.css:173`. *Fix:* Raise .list from 30 px to 38 px and draw underlines at a third of the brightness.
- [x] **scope-3** (clear, small, code, tapping). The knobs Turn and Sweep and the sound switch stand in a row where the thumb rests, and a swipe that starts on one of them turns it and doesn't scroll the page. *At:* phone, every screen. *File:* `assets/site/site.css:231`. *Fix:* touch-action: pan-y for all knobs, or no knobs but Channel on a phone.
- [x] **scope-4** (clear, small, seen, finding the way). The links to GitHub, LinkedIn and the résumé stand under the heading 'Tennis', below a game. *At:* phone and desktop, last screen. *File:* `index.html:39`. *Fix:* Give the last channel the heading 'Find me' and put the game elsewhere.
- [x] **scope-5** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 13.1 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that.
- [x] **scope-6** (minor, small, seen, reading). Words of the channel before glow through behind the new ones for a while, which makes small text harder still. *At:* phone and desktop, The day job, Tennis. *File:* ``. *Fix:* Wipe the afterglow behind the text block when the channel changes.
- [x] **scope-7** (minor, small, seen, reading). The knob names Channel, Turn, Sweep and Sound are dark blue on black and can hardly be seen. *At:* phone and desktop, knob panel. *File:* ``. *Fix:* Lighten the engraving to at least 4.5:1.
- [x] **scope-8** (minor, small, code, other). Hints ask a phone visitor to 'point at another one' and to 'press space'. *At:* phone, Writing, Tennis. *File:* `index.html:33`. *Fix:* Say 'tap' in both, or give a second wording for touch.

### planisphere (reads 4 of 5)

Make the talk titles look like links and say that they are talks; then halve the length of the page.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **planisphere-0. Scroll and tap only** (R2, small). Today also: drag, slider, hover. The sky already turns with the scroll, so drop the drag and the slider and keep the taps on stars, Fetch and the bomb. Where: Dragging sideways turns the sky, the slider at the bottom turns the hours, a tap on two stars joins them, and pointing at a post turns the sky back to its date (hands.js). Programs link together before inspection, speed not measured.
- [x] **planisphere-1** (serious, small, seen, finding the way). The titles of the talks, the studio and the apps are links, but they look like plain headings: no underline, no other colour, and a phone has no pointer to find out. *At:* phone and desktop, Talks and Studio. *File:* `assets/site/site.css:121`. *Fix:* Underline them like the posts. *Fixed when:* Shown the phone page without a pointer, you can say which words are links.
- [x] **planisphere-2** (clear, small, seen, finding the way). No heading says that these are talks: a title such as "OpenSearch plugin architecture, and hot reload" stands alone in the sky, one screen per talk. *At:* phone and desktop, Talks. *File:* `index.html:32`. *Fix:* Put "Talk" or the sentence about giving talks above each title, or show all three in one stop.
- [x] **planisphere-3** (clear, small, seen, words). The page is 20 screens long, 4 of them about the wobble of the Earth, in which nothing of Pranav’s is said. *At:* phone and desktop, whole page, "26,000 years". *File:* `assets/site/site.css:72`. *Fix:* Cut 420svh to about 180svh and the other stops from 230svh to about 150svh.
- [x] **planisphere-4** (clear, small, seen, layout). On a phone only three posts are listed, without dates. *At:* phone, Writing. *File:* `assets/site/site.css:366`. *Fix:* Show all five with their dates; the sky above has the room.
- [x] **planisphere-5** (clear, small, seen, reading). A fixed strip of 86 px says where the Moon is, in thin letters of 14 px, and sometimes runs to a third line that pushes against the slider. *At:* phone, whole page. *File:* `assets/site/site.css:380`. *Fix:* One short line, or none on a phone.
- [x] **planisphere-6** (clear, small, seen, reading). On a desktop "All posts" stands on the light of the camp fire and can hardly be read, and the hint below it is cut off by the strip. *At:* desktop, Writing. *File:* `assets/site/site.css:167`. *Fix:* Raise the list, or put a dark ground behind it.
- [x] **planisphere-7** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.

### spores (reads 4 of 5)

Repair the oversized app arrows on the sail, because on a phone the other apps can't be reached.

- After the shared work, look again: S6 (no Blog at the end), S2 (24 scripts found late).
- Slow start: 12.4 s in the rough run (M1).
- [x] **spores-0. Scroll and tap only** (R2, small). Today also: keys. Everything stays as it is; the keys can go without anybody noticing. Where: A tap on the sea lets a drop fall; the arrow keys steer the ship a little and R makes rain (scene.js:1007). Nothing is dragged.
- [x] **spores-1** (serious, small, seen, layout). The arrows and dots that lead to the other apps are about three times too large until the ship has come almost exactly to its stop: on a phone the next arrow and most of the dots lie outside the screen, on a desktop they lie over the robot. *At:* phone and desktop, studio and apps. *File:* `assets/site/scene.js:183`. *Fix:* Measure the sail again whenever its width differs by more than 4%, not only within 0.04 of the stop, or size the buttons in em (--app-size: 2.4em). *Fixed when:* Through the whole stop the arrows and dots are their final size and inside the screen.
- [x] **spores-2** (clear, small, seen, reading). On a small phone (360 x 640) the talk titles on the lanterns are about 11 px. *At:* phone, talks. *File:* `assets/site/site.css:186`. *Fix:* Set a smallest size of 14 px, or make the lanterns larger on low screens.
- [x] **spores-3** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 12.4 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that. The first view now carries the shared progress mark. Speed not measured.
- [x] **spores-4** (clear, medium, seen, reading). The lanterns with the talks slide in from the left: at rest before the stop, two of three talk titles are cut off by the edge of the screen. *At:* phone, talks. *File:* `assets/site/scene.js:512`. *Fix:* Show a lantern's words only when the whole lantern is on the screen, and hold the camera there longer.
- [x] **spores-5** (clear, small, seen, finding the way). The menu goes with the first screen of almost nine, and the last screen has no link to the blog. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:71`. *Fix:* Keep Blog and Résumé fixed, and add a flag for the blog. *C1 checked:* The row sits below the signal flags on a phone. All five stops clear it in both views and Blog is present beside the final exits.
- [x] **spores-6** (minor, small, seen, other). Small black lozenges float round the green letters of the name and look like drawing errors. *At:* phone and desktop, first screen. *File:* ``. *Fix:* Find the leaves that get no light (likely petals that have not opened yet) and keep them at size 0.
- [x] **spores-7** (minor, small, code, motion). The name in plain letters disappears a moment before the picture with the name is there, so the first screen is bare just when it should impress. *At:* phone and desktop, first screen. *File:* `_redesign/_kit/assets/site/kit/world.js:598`. *Fix:* Set the class `lit` only after the first drawn frame, or keep the plain name until the canvas has faded in. S3 may have settled it: look again after that.
- [x] **spores-8** (minor, small, seen, reading). Blog, Résumé and Studio use 13.44 px before the scene arrives. The painted version uses a separate size for the same row. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Set a 14 px floor and keep the links on one line. *Checked:* All three opening links read at 14 px or more at 14 sizes, including 320 × 568, 448 × 320, 390 × 844 and 1440 × 900.

### spray (reads 4 of 5)

Take the paint cans out of the way on phones: one tap on them stops scrolling and switches off every link.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still), R5 (blur that Safari leaves out).
- [x] **spray-0. Scroll and tap only** (R2, medium). Today also: draw or paint, drag, type, keys. A finger can’t scroll here in places today. The wall that gets painted over while you scroll, the stencil bomb and a single dab per tap stay; the cans and the six tools leave the page and become a painting page of their own. Where: A can in hand paints on the wall, Peel tears paint off by dragging, shaking the mouse shakes the can, letters typed on the keyboard are sprayed (all in run/controls.js:112 to 200). Paint at /remix/worlds/spray/paint/. Shader setup runs together, speed not measured.
- [x] **spray-1** (serious, small, code, tapping). A tap on a can, and they stand where the thumb rests, takes it in hand: from then on a swipe on the wall paints instead of scrolling, and no link in the text works until one finds the small button Done. *At:* phone, every screen. *File:* `assets/site/site.css:424`. *Fix:* Leave painting out of this page, or put the can back by itself after one stroke and keep links alive. *Fixed when:* After taps on every can a swipe scrolls the page and every link still opens.
- [x] **spray-2** (clear, small, seen, motion). The links to GitHub, LinkedIn, the résumé and the blog appear only when 93% of the last wall is painted, more than two seconds after arriving; until then there are blank stickers or a blank wall. *At:* phone and desktop, Find me. *File:* `assets/site/run/time.js:18`. *Fix:* Show the last words at 0.4 as on the other walls, or lay the stickers with their names on.
- [x] **spray-3** (clear, small, seen, letters). Talk and post titles, the menu and all buttons are in brush capitals at 15 to 20 px, where E looks like a sigma and Résumé, Peel or 'See the game' have to be guessed. *At:* phone and desktop, menu, buttons, talks, posts. *File:* `assets/site/site.css:15`. *Fix:* Keep the brush for headings and set links, buttons and the menu in Archivo Narrow 700.
- [x] **spray-4** (clear, small, seen, layout). The cans and tools take the lowest 140 px of a phone screen on every wall, whether one paints or not. *At:* phone, every screen. *File:* `assets/site/site.css:438`. *Fix:* Show them on the last wall only.
- [x] **spray-5** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 4.9 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that.
- [x] **spray-6** (minor, small, seen, reading). The words of the wall before stay on while the roller goes over them, black on dark blue, so for a moment one looks at half-covered text. *At:* phone and desktop, between the walls. *File:* `assets/site/run/time.js:42`. *Fix:* Take the old words off as soon as the roller starts.

### insideout (reads 3 of 5)

Give the ball a much longer rest at every stop, so that the words are flat and pressable for half of the way and not for a sixth.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **insideout-0. Scroll and tap only** (R2, small). Today also: drag, hold, hover. The scroll already turns the ball inside out; drop the spin, the hint "Drag it round and look" and "Press and hold to stop it halfway". Where: Dragging spins the ball, a press dents it, holding stops the "Turn it" show halfway (hands.js:18-77, scene.js:78). Buttons: Go inside, Check it, Set it off, Turn it.
- [x] **insideout-1** (serious, small, seen, reading). The words are flat, sharp and can be pressed only while the ball stands quite still: about a sixth of each 2.7 screen stop (roughly 390 of 2280 px on a phone). For the rest of the way they are printed on turning cloth, bent, cut off or gone; in five of the seven pictures down the page they cannot be read properly, the talks in none. *At:* phone and desktop, job, studio, talks, writing. *File:* `assets/site/step.js:169 and draw.js:83`. *Fix:* Let the turn happen between 0.45 and 0.93 of a stop instead of 0.1 and 0.93. *Fixed when:* On a phone the words are flat and can be tapped for at least half of each stop.
- [x] **insideout-2** (clear, small, seen, reading). The post list is faint grey-brown on cream cloth just after the stop, the dates and first titles nearly vanish (contrast about 2 to 1). *At:* phone and desktop, writing, as the ball begins to turn. *File:* `assets/site/step.js:169`. *Fix:* Keep the print at full strength until the ball has turned further. Also widened the shoulder of the studio sheet. All three plain-page checks pass, including the phone without scripts.
- [x] **insideout-3** (clear, small, code, layout). The talks are about eight phone screens down, and nothing on the first screen says what is where. *At:* phone, talks. *File:* `assets/site/site.css:116`. *Fix:* Shorten .act from 270svh to about 180svh.
- [x] **insideout-4** (clear, small, seen, words). The first screen is an empty pink page with a menu; the name is held back for 1.4 s and then printed by the style sheet. *At:* phone and desktop, start. *File:* `index.html (class late after 1400 ms)`. *Fix:* Show the printed name at once, or set name_first. S3 may have settled it: look again after that.
- [x] **insideout-5** (minor, small, code, tapping). "Plain page" and "All worlds" start 9 px above the lower edge of the studio link and lie on top of it, so a press on the lower part of the word can open the wrong page. *At:* phone, top. *File:* `assets/site/site.css:524`. *Fix:* --exits-top: 52px. S5 may have settled it: look again after that.
- [x] **insideout-6** (minor, small, seen, reading). A white window reflection lies over the first words of the job line on the silver ball. *At:* phone and desktop, job, while turning. *File:* `assets/site/step.js:169`. *Fix:* Goes away when the ball rests for longer.

### kinegram (reads 3 of 5)

Stop the words of all stops from piling up on the first screen; it is one line in edge.js and spoils a fine world.

- [x] **kinegram-0. Scroll and tap only** (R2, small). Today also: drag, swipe, hold, slider. The discs find their right speed by themselves; take the slider and the strobe button out of the fixed bar and the drag with them, and the discs still run. Where: Dragging or flicking spins the disc and holding stops it (hand.js:17-75); a slider sets the speed and Strobe on switches the light (deck.js).
- [x] **kinegram-1** (serious, small, seen, overlap). While the first disc is being made, the words of all seven stops lie on top of each other over the lower half of the screen: the first thing a phone visitor sees looks broken. *At:* phone, start. *File:* `assets/site/edge.js:51`. *Fix:* lay() sets every panel to transform none to measure it and leaves it there until the first draw; put el.style.transform back to an empty string after measuring. *Fixed when:* With the scripts held back for four seconds, only the first stop’s words are on the screen.
- [x] **kinegram-2** (clear, small, code, layout). The talks are more than eight phone screens down (four stops of 210svh before them). *At:* phone, talks. *File:* `assets/site/site.css (.act height 210svh)`. *Fix:* Shorten .act to about 150svh.
- [x] **kinegram-3** (clear, small, seen, layout). The fixed bar carries a speed slider that said "Too fast" or "Double speed" in six of the seven phone pictures, as if something were wrong, and it takes a second row on a phone. *At:* phone and desktop, whole page. *File:* `assets/site/deck.js:13 and site.css:360`. *Fix:* Show the controls only when a disc is touched, or leave them out.
- [x] **kinegram-4** (clear, medium, seen, tapping). On the last screen the seven links are small, tilted and close together on a narrow wedge of the table. *At:* phone, end. *File:* `assets/site/site.css:402`. *Fix:* Come closer with the camera or lay the last links flat, in one column.
- [x] **kinegram-5** (minor, small, seen, layout). On a desktop the post titles fan out in tilted columns, "All posts" hangs under the third one, and single words ("library", "Preface") stand alone on a line. *At:* desktop, writing. *File:* `assets/site/site.css (.five li)`. *Fix:* Wider columns with text-wrap: balance.
- [x] **kinegram-6** (minor, medium, seen, motion). For more than a second after a stop is reached the figures and the lettering on the rim ("Talks", "Twelve horses") are a double, blurred image. *At:* phone and desktop, horses, studio, talks. *File:* `assets/site/scene.js (#smear)`. *Fix:* Let the disc come to its right speed before the stop is reached. Checked all seven stops on phone and desktop. Speed not measured.
- [x] **kinegram-7** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The later portrait rule already sets the links at 14.88 px on a 320 × 568 phone. Checked the computed size and the layout. No change needed.

### overworld (reads 4 of 5)

Halve the empty walk between the parts, and do not hide the words when somebody taps the picture.

- After the shared work, look again: S6 (no Blog at the end), S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone apps were never readable between stops).
- [x] **overworld-0. Scroll and tap only** (R2, small). Today also: keys, hold. Scrolling already walks Fetch from level to level and a tap on a thing answers, so take out the keys, the four buttons and the state "playing". Where: Arrow keys, space and B move Fetch (play.js); on a phone a tap on the picture brings four buttons that are held down to run, bark and jump (.pad); pointing at a talk or post makes its sail or bottle move (scene.js).
- [x] **overworld-1** (serious, small, seen, words). Between two boxes of words there are one and a half screens of map and black, and the page is 12.5 screens long; at three of seven even stops on a phone, and four of seven on a desktop, not one word was in sight. *At:* phone and desktop, between all parts. *File:* `assets/site/site.css:59`. *Fix:* Cut the margin between stops from 150vh to about 60vh and shorten the walk on the map. *Fixed when:* At 12 even places down the phone page, no two in a row are without words.
- [x] **overworld-2** (clear, small, code, finding the way). A tap on the picture sends all words off the screen, links included, for seven seconds or until the next scroll, and shows game buttons instead; nothing says how to get the words back. *At:* phone, every level. *File:* `assets/site/scene.js:238`. *Fix:* Do not hide the words after a tap; keep the picture’s answer only.
- [x] **overworld-3** (clear, small, seen, words). Halfway into and out of every level the screen is black except for a small circle, which looks like something still loading or broken. *At:* phone and desktop, between all parts. *File:* `assets/site/scene.js:160`. *Fix:* Close the circle less far, or make this part of the scroll much shorter.
- [x] **overworld-4** (clear, small, seen, overlap). Plain page and All worlds lie directly under the studio link and on top of the letters of the name. *At:* phone, first screen. *File:* `assets/site/site.css:728`. *Fix:* Put them in the first line of the menu or under the bio.
- [x] **overworld-5** (minor, small, code, letters). Plain page and All worlds are set at 14.4 px in DotGothic16, a pixel face made for 16 px, so their letters come out uneven next to the crisp menu. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:715`. *Fix:* Set --exits-size to 1rem on every width, or use the menu’s own face at 20 px.
- [x] **overworld-6** (minor, small, seen, layout). Dates run on behind the titles and break in the middle ("June" on one line, "2018" on the next). *At:* phone, Writing and Talks. *File:* `index.html:40`. *Fix:* Give the date a line of its own.

### rainpane (reads 3 of 5)

Show the words of every stop at once instead of making the visitor wait two and a half seconds each time.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **rainpane-0. Scroll and tap only** (R2, small). Today also: draw or paint, hold, drag. The scene draws on the glass by itself, so drop the writing and the holding, let a tap leave a drop or a breath, and keep the buttons. Where: A finger writes in the mist, resting it breathes on the glass (fingers.js), and the window at the end can be pushed up (hello.js); there are buttons for the breath, the sign and the window.
- [x] **rainpane-1** (serious, small, seen, words). At every stop the words come only while the heading is being written: they start about one second after you arrive and are complete after about two and a half, and they go again as soon as you scroll on. At four of seven even stops on a phone there were no words at all, and at two half of them. *At:* phone and desktop, every stop after the first. *File:* `assets/site/written.js:315`. *Fix:* Show the words and links at once and let only the heading be written. *Fixed when:* At every stop all its words are there no later than the stop itself.
- [x] **rainpane-2** (clear, small, seen, words). The last stop, with all links to GitHub, LinkedIn and the résumé, was an empty pale window when the pictures were taken, on a phone and on a desktop. *At:* phone and desktop, End. *File:* `assets/site/written.js:100`. *Fix:* As above: the links must not wait for the word HELLO.
- [x] **rainpane-3** (clear, small, code, words). The first screen hides even the plain words for 1.4 s and then writes the name for another 2.3 s. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:395`. *Fix:* Show the plain name, menu and bio without the wait. S3 may have settled it: look again after that.
- [x] **rainpane-4** (clear, small, seen, finding the way). The studio link is missing from the menu on a phone. *At:* phone, first screen. *File:* `assets/site/site.css:313`. *Fix:* Show it, and move the exits to a second line.
- [x] **rainpane-5** (clear, medium, seen, reading). Thin pale letters stand on blurred lights in orange, green and pink, and the contrast changes from word to word. *At:* phone and desktop, Writing, Talks, Studio. *File:* `assets/site/site.css:145`. *Fix:* Quieter, darker mist behind the words. Reviewed all six stops on phone and desktop in Chromium. On this software renderer, speed not measured.

### ruins (reads 4 of 5)

Hold the camera still at every sign on a phone: the talks, the posts and the apps are whole on the screen for only about 100 px of scrolling each.

- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- Slow start: 15.5 s in the rough run (M1).
- [x] **ruins-0. Scroll and tap only** (R2, small). Today also: hold, drag. The walk, all signs and 'Wake the star' stay; drop the sideways look and let a tap on the star feed it to the end. Where: Holding the star feeds it (alive.js:50, scene.js:732); dragging sideways turns the view (scene.js:737). The button 'Wake the star' does the first with a tap, but on a phone its sign is hardly ever in view.
- [x] **ruins-1** (serious, small, seen, motion). The signs with the talks, the posts and the apps fly past: worked out from the page's own camera, each is whole on a phone screen for only about 90 to 115 px of scrolling out of 2,000 px for its stop. In the four phone pictures taken inside stops, two signs are cut off at the right edge (talks, Writing) and two are not there at all (studio with the apps, the star). *At:* phone, The day job, Writing, studio, the star. *File:* `assets/site/scene.js:60`. *Fix:* Hold the camera still at every sign: two equal keys for stops 2 to 5 (for example 1.85 and 2.3) and the turn between them. *Fixed when:* Each sign is whole on a phone screen for at least half a screen of scrolling.
- [x] **ruins-2** (clear, small, code, motion). The star sign with 'Wake the star' is whole on the screen for about 70 px of scrolling, so the tap that replaces holding the star is hardly ever found. *At:* phone, the star. *File:* `assets/site/scene.js:64`. *Fix:* The same two equal keys for stop 5, or the button in a corner while the star is in view.
- [x] **ruins-3** (clear, small, seen, words). Between the signs there is only scenery: the page is 16 phone screens long and five signs carry all its words. *At:* phone, whole page. *File:* `assets/site/site.css:55`. *Fix:* Shorten the stops from 240vh to about 150vh on phones.
- [x] **ruins-4** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 15.5 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that. Reviewed seven stops on phone and desktop. One 44 px post target projected at 43.9 px. On this software renderer, speed not measured.
- [x] **ruins-5** (minor, small, code, motion). The name in plain letters disappears a moment before the picture with the name is there, so the first screen is bare just when it should impress. *At:* phone and desktop, first screen. *File:* `_redesign/_kit/assets/site/kit/world.js:598`. *Fix:* Set the class `lit` only after the first drawn frame, or keep the plain name until the canvas has faded in. S3 may have settled it: look again after that.
- [x] **ruins-6** (minor, small, seen, finding the way). The last sign with GitHub, LinkedIn and Résumé is called 'Look back', which doesn't say that these are the ways to reach Pranav. *At:* phone and desktop, last screen. *File:* `index.html:31`. *Fix:* Call it 'Find me', as other worlds do.

### yarn (reads 4 of 5)

Show the name from the first moment and keep the app’s words in their pocket.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S7 (layout swaps under the reader), S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **yarn-0. Scroll and tap only** (R2, small). Today also: drag, hover. A finger can’t scroll here in places today. Keep the tap on the label; remove setPointerCapture and 'touch-action: none' (site.css:196) and the touchstart that stops the scroll on the strand (scene.js:509-521), since a finger that starts there cannot scroll the page now. Where: The label 'Pull the loose end' and the strand can be dragged to unravel the name (yarn/assets/site/scene.js:499-532); a tap on the label does it by itself (scene.js:533). A mouse makes dents in the wool. Jumper, bomb, sheep, socks are taps. All six stops checked at both sizes. Speed not measured.
- [x] **yarn-1** (serious, small, seen, reading). The words about the app run twice as fast as the label they belong to: as soon as the studio is not exactly in the middle, its pocket is an empty dashed box ('Word Game Pop' is gone while the rest of the label can still be read). *At:* phone and desktop, studio. *File:* `assets/site/scene.js:236`. *Fix:* The app is a [data-on] inside the label, which is one as well, so it gets the label’s shift and its own. Set the app’s transform relative to its label (undo the parent’s matrix), or do not move nested ones: knits.js:226 collects them. *Fixed when:* At every place in the stop the app’s words lie on its label.
- [x] **yarn-2** (clear, small, seen, words). The first screen has no name and no word for the first second, and then the words jump from a plain layout into the scene. *At:* phone and desktop, while loading. *File:* `assets/site/site.css:696`. *Fix:* Turn on name_first in look.yml, so the name stands on the pattern from the first paint, and leave it out of the 0.9 s of hiding. S3 may have settled it: look again after that.
- [x] **yarn-3** (clear, small, seen, tapping). 'All worlds' touches the label Résumé, and 'Plain page' stands close to Blog: four links in one line with no room between them. *At:* phone, first screen. *File:* `assets/site/site.css:731`. *Fix:* Put the two ways out on their own line under the labels. S5 may have settled it: look again after that.
- [x] **yarn-4** (clear, medium, seen, overlap). The kitten and its ball walk under the words: on the way the words 'and hot reload', 'North America' and '2018: Chapter 1' lay dark on a grey cat. *At:* phone and desktop, Talks, Writing. *File:* `assets/site/kitten.js:212`. *Fix:* Let the cat walk round the labels, or stop at their edge.
- [x] **yarn-5** (minor, small, seen, finding the way). The studio is not in the menu on a phone. *At:* phone, first screen. *File:* `assets/site/site.css:413`. *Fix:* Show it as 'Studio' in the room that the two ways out leave free.
- [x] **yarn-6** (minor, small, seen, letters). Headings run off the left edge as they come in, and 'DAMAGED CRONJOB STUDIOS' is knitted so tight that its three lines touch. *At:* phone and desktop, studio. *File:* `assets/site/site.css:444`. *Fix:* Two lines, or a taller box, for this heading; a little more room at the left.

### anamorph (reads 5 of 5)

Stop the automatic sway while somebody reads: it blurs the words and switches off their links.

- After the shared work, look again: S2 (40 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **anamorph-0. Scroll and tap only** (R2, small). Today also: drag, hover, keys. Scroll alone lines every picture up and all words stay; drop the drag and its hint, keep the tap that cuts a thread. Where: Dragging sideways or the arrow keys walk round the hanging things (hands.js:67, 120), a tap cuts one down (hands.js:104), the pointer tilts the view (hands.js:75). Take me there brings the picture back.
- [x] **anamorph-1** (serious, small, code, motion). After five seconds without moving, the view sways by itself for four seconds of every eleven. The words turn into blurred paint on the wall and none of their links can be pressed meanwhile, which is just when somebody is reading. *At:* phone and desktop, every section but the last (seen on the studio and the last links). *File:* `assets/site/main.js:119`. *Fix:* Sway only on the first screen, or keep the words live (class lock) while it sways. *Fixed when:* Leave the page alone for 30 seconds at Talks: the words stay sharp and the links work.
- [x] **anamorph-2** (clear, small, seen, words). A screen with no words between the job and the studio, where three screens of scrolling lie. *At:* phone and desktop, between job and studio. *File:* `assets/site/main.js:33`. *Fix:* Shorten LEG[1] from 3 to about 1.8.
- [x] **anamorph-3** (clear, small, seen, reading). Brown shadow bars and light patches cross the last links; Blog and the end of All worlds nearly vanish in the light on a desktop while they are painted. *At:* desktop, Find me. *File:* `assets/site/site.css:273`. *Fix:* Move the block out of the window's light, or paint it in full ink.
- [x] **anamorph-4** (clear, medium, seen, finding the way). Words are sharp and their links work only within about a quarter of a screen of the exact spot; the sections are two to three screens apart, so a thumb often stops where they are slanted, faded or gone. *At:* phone and desktop, whole page. *File:* `assets/site/main.js:147`. *Fix:* Hold the camera at each stop for part of the scroll (a flat piece in wantU), or let the page come to rest on stops.
- [x] **anamorph-5** (minor, small, code, tapping). Menu chips are 33 px high with 5 px between them. *At:* phone, top. *File:* `assets/site/site.css:489`. *Fix:* Raise the padding to 0.7rem. S5 may have settled it: look again after that. Reviewed all six stops on a phone and desktop in Chromium, including the studio and the final wall. On this software renderer, speed not measured.
- [x] **anamorph-6** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.

### backstage (reads 4 of 5)

Move the two exits off the menu: on a common phone they now take the taps meant for Blog and Résumé.

- After the shared work, look again: S5 (top links lie on the menu), S2 (27 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **backstage-0. Scroll and tap only** (R2, small). Today also: drag, hover. Scroll already turns the page and every act has its button; just drop the drag. Where: Dragging sideways turns the page round (main.js:585); a tap pokes people, ropes and letters (main.js:616). Turn the page round, Tug a rope, Light the fuse, Let one go, Give it a nudge and Again are buttons. Checked the six acts at both sizes. Speed not measured.
- [x] **backstage-1** (serious, small, code, tapping). The two exits lie over the menu links, with 19 px from line to line: on a 390 px phone a tap on the middle of Blog opens the plain page, and one on Résumé opens All worlds or the plain page (on a 430 px phone Résumé alone is hit). *At:* phone, top of the first screen, 375 to 430 px wide. *File:* `assets/site/site.css:881`. *Fix:* Give the exits a line of their own above (top 0, menu 40 px lower) or put them at the right end of the menu. S5 may have settled it: look again after that. *Fixed when:* On a 390 px phone a tap in the middle of Blog opens the blog, and one on Résumé opens the résumé.
- [x] **backstage-2** (clear, small, seen, finding the way). Talk and post titles have no underline or colour, so they read as plain labels, not links. *At:* phone and desktop, talks, writing. *File:* `assets/site/site.css:219`. *Fix:* Underline them, or add an arrow.
- [x] **backstage-3** (clear, medium, seen, finding the way). Between two acts the boards with the words are pushed off the side, so a stop there shows an empty stage or half a card (Word Game Pop is cut in two in two screens running). *At:* phone and desktop, studio, before talks. *File:* `assets/site/main.js:502`. *Fix:* Let the page come to rest on each act (scroll snap, as banknote does) or lengthen the still part.
- [x] **backstage-4** (clear, small, seen, finding the way). The page that carries the menu is turned away on the first scroll; Blog and Résumé come back only at the very end. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:61`. *Fix:* Pin the three links on a strip of tape at the top. *C1 checked:* All three links remain when the white sheet turns over. They miss the writing, the rigging controls and the five signs at the end.
- [x] **backstage-5** (minor, small, seen, finding the way). The first screen gives no sign that there is more below; the first button comes after 4.5 s. *At:* phone and desktop, first screen. *File:* `assets/site/main.js:328`. *Fix:* Show "Turn the page round" from the start.

### casino (reads 3 of 5)

Let the camera stand still at each stop, because now the talks are whole on a phone for about 120 px of scrolling.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone apps were never readable between stops).
- Slow start: 7.5 s in the rough run (M1).
- [x] **casino-0. Scroll and tap only** (R2, small). Today also: drag, hover, slider. A finger can’t scroll here in places today. Tap already flips cards, starts the wheel, lights the fuse and pokes the chips, so drop the shuffle slider, the dice and ribbon drags (touchstart/touchmove preventDefault in scene.js stops scrolling when a finger lands on the dice) and reword the hint. Where: Dragging pushes the chips, throws the dice and spreads the ribbon of cards (scene.js pointerdown/act.tick, play.js); a mouse over a card lifts it; a slider shuffles the pack (index.html data-shuffle).
- [x] **casino-1** (serious, small, seen, reading). The words lie on a table the camera flies along, and they are whole on the screen for only a sliver of the scroll: on a phone about 14 to 26 vh out of each 240 vh stop (talks 14, day job 19, writing 26). A thumb's flick goes past them, and stopping a little early or late leaves the lines cut off at the side ('he day job', 'rking on OpenSearch'). *At:* phone and desktop, studio, day job, talks, writing. *File:* `assets/site/scene.js:208`. *Fix:* Hold the camera still for the middle half of every stop: give the plan an `at` function (kit/world.js place() already calls plan.at) that flattens u round each whole number. *Fixed when:* On a phone each stop’s words are whole on the screen for at least half of its scroll.
- [x] **casino-2** (clear, small, seen, words). Between the stops there is only felt and blurred lamps, no word and no sign of which way to go on; 3 of the 8 frames on the phone have no words of the page and a fourth has only a cut-off corner. *At:* phone and desktop, between all stops. *File:* `assets/site/site.css:53`. *Fix:* Shorten .stop from 240vh to about 150vh once the camera holds at each stop.
- [x] **casino-3** (clear, small, seen, tapping). The row 'All worlds, Plain page' touches the GitHub and LinkedIn plaques under it, and the row 'Throw the dice, Deal again' is only 30 px above; the links are about 20 px high. *At:* phone, last stop. *File:* `assets/site/scene.js:149`. *Fix:* Move the `end` print further from the plaques (z) or give it a larger line height, and make each link 44 px high.
- [x] **casino-4** (clear, small, code, words). The name is hidden (visibility: hidden) for the first 1.5 s, so a visitor sees a sentence without a name on green felt. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:384`. *Fix:* Show the printed name at once, as the other worlds do with name_first. S3 may have settled it: look again after that.
- [x] **casino-5** (minor, small, seen, tapping). 'All posts' and 'Shuffle' under the heading Writing are about 16 px high text links 25 px apart. *At:* phone, writing. *File:* `assets/site/scene.js:148`. *Fix:* Leave out Shuffle and give All posts a 44 px box. Checked all five deals on phone and desktop. On this software renderer, speed not measured.

### ferro (reads 3 of 5)

Stop the words from running over the black liquid letters: on a phone the talks are black on black.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **ferro-0. Scroll and tap only** (R2, small). Today also: hover, hold, type. The spikes, the words and the bomb run by themselves; let a tap be the pull, and drop the hold and the typing. Where: The liquid follows the pointer, holding it down pulls the letters up (ferro/assets/site/hands.js:52-75), and typed letters are written in liquid (hands.js:117-150).
- [x] **ferro-1** (serious, medium, seen, reading). The words cannot be read when they pass the liquid letters: on a phone the talks scroll up over the black word TALKS, black on black, and on a desktop the app's words do the same over the next word. *At:* phone and desktop, talks on a phone, apps on a desktop, and every stop's words on their way out. *File:* `assets/site/site.css:203`. *Fix:* Keep the words sticky at the foot of the window on phones too and fade them out before they reach the letters. *Fixed when:* At 12 even places down the phone page no line of words lies over a liquid letter of its own colour.
- [x] **ferro-2** (clear, small, seen, reading). The name cannot be read for the first seconds: 2.5 seconds after the picture came PRANAV is a heap of drops on a phone, and on a desktop its P and R are still puddles. *At:* phone and desktop, first screen. *File:* `assets/site/step.js:61`. *Fix:* Begin the first word filled (as typed words already do) and let only later words build up. Reviewed all stops on phone and desktop in Chromium with two renderers. On hardware, speed not measured.
- [x] **ferro-3** (clear, small, code, other). On a phone the conference of every talk and the date of every post are left out. *At:* phone, talks and writing. *File:* `assets/site/site.css:226`. *Fix:* Remove display: none from .list span.
- [x] **ferro-4** (clear, small, seen, words). Two of the seven phone frames below the first have an object and no word on them. *At:* phone, between studio and day job. *File:* `assets/site/site.css:182`. *Fix:* Acts of 140svh in place of 190svh on phones.
- [x] **ferro-5** (minor, small, seen, reading). 'Plain page', 'All worlds' and 'Sound on' have a white glow on the orange, which makes the letters look out of focus. *At:* phone, first screen. *File:* `assets/site/site.css:399`. *Fix:* Remove --exits-halo; dark ink on orange needs none.

### kabuto (reads 4 of 5)

Show the name at once and cut the six second opening; eleven seconds without a name is too long for a visitor with a purpose.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S7 (layout swaps under the reader), S5 (top links lie on the menu), S2 (40 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still), R5 (blur that Safari leaves out).
- Slow start: 5.3 s in the rough run (M1).
- [x] **kabuto-0. Scroll and tap only** (R2, small). Today also: hover, drag, keys. Tap to pull a cord and tap the things on the wall both work already; let the flame wander by itself and drop the mouse drag and typing. Where: The candle follows the pointer or finger, and with a mouse you can pull a cord loose (kabuto/controls.js:59-103); typing a name wakes the robot or the dog (controls.js:144-155).
- [x] **kabuto-1** (serious, small, seen, words). The name appears only about eleven seconds after opening: 5.3 s of loading with no name, then a camera move of 6.2 s that starts so close to the cords that no letter can be seen; two and a half seconds into it there is still nothing but cloth. *At:* phone and desktop, start. *File:* `assets/site/scene.js:40`. *Fix:* Set ARRIVE to about 2.5 and start further away. *Fixed when:* The name can be read one second after the page has loaded, and stays. Checked all six stops on phone and desktop. On this software renderer, speed not measured.
- [x] **kabuto-2** (clear, small, seen, words). While loading the page is dark and has only a menu, because h1 and main are hidden on purpose. *At:* phone and desktop, start. *File:* `assets/site/site.css:415`. *Fix:* Show the h1 in the Laced face until the picture is there, or set name_first: true. S3 may have settled it: look again after that.
- [x] **kabuto-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about eleven (on a desktop it stays) screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:531`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* The opening line stays on a wide stage. The compact line on the phone clears the masks and all three hanging letters in Studio.
- [x] **kabuto-4** (minor, small, seen, layout). When the picture comes the menu jumps to another place and its last link changes from "damagedCronJob Studios" on two lines to "Studio". *At:* phone, top. *File:* `assets/site/site.css:531`. *Fix:* Use the same places and the short word before .narrow is set, with a media query. S7 may have settled it: look again after that.
- [x] **kabuto-5** (minor, small, seen, overlap). As the studio words leave they slide up behind the fixed menu, and heading and links are written over each other. *At:* desktop, studio. *File:* `assets/site/site.css:224`. *Fix:* Fade .copy out before it reaches the menu, or give the menu a solid dark ground.
- [x] **kabuto-6** (minor, small, code, tapping). "Plain page" and "All worlds" begin 6 px above the lower edge of the menu links and lie on top of them. *At:* phone, top. *File:* `assets/site/site.css:524-526`. *Fix:* --exits-top: 3.4rem. S5 may have settled it: look again after that.

### kaleido (reads 3 of 5)

Set the links in the readable second typeface and keep the robot and the dog off the words.

- After the shared work, look again: S6 (no Blog at the end), S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **kaleido-0. Scroll and tap only** (R2, small). Today also: drag, hold, hover, keys. A finger probably can’t scroll here in places today. Scrolling already turns the tube and a tap makes a piece jump; drop the drag, the hold and the tray. A stone lies under almost every finger, and once one is caught the page no longer scrolls until you let go (hands.js:115). Where: Dragging or the arrow keys turn the tube; a finger that rests 260 ms on a stone picks it up (hands.js:45-125). "Take the cap off" opens a tray to choose stones, mirrors and what the tube looks at.
- [x] **kaleido-1** (serious, small, seen, overlap). The robot and the dog swim right across the words when a stop begins: on a phone they cover parts of two post titles, on a desktop the dog hides the link "Visit the studio" completely. *At:* phone and desktop, writing and studio. *File:* `assets/site/studio/crew.js:218`. *Fix:* Bring the words in only when both are in their place, or let them fade out and in instead of swimming at 90 to 150 px a second. *Fixed when:* In pictures at the start, middle and end of every stop, no figure covers a word.
- [x] **kaleido-2** (clear, small, seen, letters). Post and talk links, the menu, the bio and the end links are set in Poiret One, a hairline display face, at 16 to 17 px on a busy picture; they are the hardest words on the page to read and the most important ones. *At:* phone and desktop, menu, bio, talks, writing, end. *File:* `assets/site/site.css:218, 277, 124`. *Fix:* Use Josefin Sans 600 for links and running words and keep Poiret One for the headings.
- [x] **kaleido-3** (clear, small, seen, words). Words are there for only about half of each stop, and a stop is little more than one screen, so one flick can jump over the talks or the studio; no talk and no app could be read in any of the seven phone pictures. *At:* phone and desktop, studio, talks. *File:* `assets/site/time.js:78 and site.css:49`. *Fix:* Hold the tube still for longer (smooth 0.42 to 0.36) or make a stop 160vh.
- [x] **kaleido-4** (clear, small, code, tapping). The post links are about 21 px high with the date close under them. *At:* phone, writing. *File:* `assets/site/site.css:468`. *Fix:* Pad the links, there is room on the dark ground. S5 may have settled it: look again after that.
- [x] **kaleido-5** (minor, small, code, tapping). "Plain page" and "All worlds" begin 5 px above the lower edge of Blog and Résumé and lie on top of them. *At:* phone, top. *File:* `assets/site/site.css:821`. *Fix:* --exits-top: 42px. S5 may have settled it: look again after that. Reviewed all six stops on phone and desktop. In software rendering, speed not measured.

### truck (reads 4 of 5)

Make it a page that scrolls from truck to truck, with Blog and Résumé in the row of buttons.

- After the shared work, look again: S7 (layout swaps under the reader).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops), R3 (3D prepared while the page stands still).
- Slow start: 14.9 s in the rough run (M1).
- [x] **truck-0. Scroll and tap only** (R2, medium). Today also: drag, swipe, keys, hold. A finger can’t scroll here in places today. Buttons already reach every truck: keep them, make the page as long as five screens and let scrollY choose the truck (drive.go), and drop steering, Overtake and the wheel as a control. Where: Dragging or the left and right arrows steer the lorry (truck/assets/site/hands.js:13-31, 69-79); a swipe up or down, the wheel or the up and down arrows bring the next or the last truck (hands.js:33-66); a tap or Horn sounds the horn and sets the bomb off.
- [x] **truck-1** (serious, medium, code, finding the way). The page does not scroll. A visitor who swipes gets another truck with the first real swipe, but there is no sign that more is coming, no scroll bar, and on a phone the only hint is hidden. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:48`. *Fix:* A page of normal length whose scroll position picks the truck, as in the other worlds. *Fixed when:* The page has a scroll bar, one swipe goes on by one truck, and the last stop has the links.
- [x] **truck-2** (clear, small, seen, finding the way). 'Overtake' is the biggest button and means 'next'; 'Horn' does nothing for a reader. Neither the blog nor the résumé can be seen before the fifth truck. *At:* phone and desktop, the dashboard. *File:* `index.html:44`. *Fix:* Put Blog and Résumé among the yellow buttons, and call the big one 'Next truck'.
- [x] **truck-3** (clear, small, code, motion). After up to 15 seconds the plain boards a visitor has begun to read are replaced by the drive, back at the first truck. *At:* phone and desktop, while loading. *File:* `assets/site/world.js:115`. *Fix:* Start at the truck whose board is on the screen, or do not swap once the page has been scrolled. S7 may have settled it: look again after that.
- [x] **truck-4** (clear, small, seen, tapping). The post titles stand line under line, about 24 px from one link to the next, in small centred type with the date in the same line. *At:* phone, Writing. *File:* `assets/site/site.css:133`. *Fix:* More room between the items (0.7em), dates on their own line; four posts instead of five if the board gets too small.
- [x] **truck-5** (minor, small, seen, overlap). Rain drops on the windscreen lie over the words of the posts and blur single letters. *At:* phone and desktop, Writing. *File:* `assets/site/view/windscreen.js`. *Fix:* Keep the drops off the board, or let them run only round it. All five stops inspected at phone and desktop sizes, including the rain. On this software renderer, speed not measured.
- [x] **truck-6** (minor, small, code, finding the way). Blog and Résumé appear in the cab controls as well as in the shared line. *At:* dashboard, while driving. *File:* `index.html`. *Fix:* Leave site links in the shared menu. Keep Next truck on the dashboard. *Checked:* The dashboard and site row have separate jobs. Games goes to the truck carrying the studio and Studio opens the studio site. Checked the controls at 16 sizes from 320 × 568 to 1440 × 900.

### channels (reads 4 of 5)

On a phone show the talks and the posts on paper as the studio is, and give the numbered keys names.

- After the shared work, look again: S5 (top links lie on the menu), S2 (38 scripts found late).
- [x] **channels-0. Scroll and tap only** (R2, small). Today also: hover, keys. Everything already works by scrolling and tapping; nothing has to change except the hint 'Put a hand on the glass'. Where: A mouse or finger near the glass bends the picture (hands.js pointermove); the keys 1 to 9 and t do the same as the remote.
- [x] **channels-1** (serious, medium, seen, tapping). On a phone the talks and posts are 14.8 px pixel type under scan lines, and the lines of the posts follow each other every 17.6 px with no space between two links, so a thumb covers three posts. *At:* phone, talks (5), writing (6). *File:* `assets/site/site.css:414`. *Fix:* Put these two lists on the paper card that the studio's channel already uses on a phone, at 1rem with 44 px rows. *Fixed when:* On a phone the talks and posts are 16 px or more, with 44 px from one title to the next.
- [x] **channels-2** (clear, small, seen, finding the way). The remote's keys say only 1 to 8; what is on a channel is written for screen readers alone (aria-label), so nobody can know that 5 is the talks and 6 the blog. *At:* phone and desktop, all stops. *File:* `index.html:60`. *Fix:* Write the name under the number: Job, Studio, Talks, Writing, Links.
- [x] **channels-3** (clear, medium, seen, layout). Half of a phone's screen is a remote with toys (Bang, Thump, Degauss, Lamp), while the site's own words are squeezed into a picture 363 px wide and 272 px high. *At:* phone, all stops but the studio. *File:* `assets/site/place.js:9`. *Fix:* On a phone keep Next, Back and the named channels in one or two rows and give the picture the space.
- [x] **channels-4** (minor, small, seen, words). Two of the eight channels have nothing on them (4, a film about the sea, and 7, no signal): about 1.6 of 9 screens of scrolling with only 'Nothing to read on this one' and 'Nothing on'. *At:* phone and desktop, channels 4 and 7. *File:* `index.html:37`. *Fix:* Leave them out or use them for the talks and the apps.
- [x] **channels-5** (minor, small, code, tapping). 'Plain page' and 'All worlds' start 8 px inside the box of the studio link above them. *At:* phone, first screen. *File:* `assets/site/site.css:728`. *Fix:* --exits-top: 48px. S5 may have settled it: look again after that. Reviewed all six channels on phone and desktop. The small targets reported by the checker are hidden keyboard alternatives. On this software renderer, speed not measured.

### popup (reads 4 of 5)

Let the whole name be seen on a phone, then make the lists on the pages larger and darker.

- After the shared work, look again: S6 (no Blog at the end), S2 (55 scripts found late).
- Recipes for this world: R1 (on a phone apps were never readable between stops).
- Slow start: 6.0 s in the rough run (M1).
- [x] **popup-0. Scroll and tap only** (R2, small). Today also: drag, swipe, keys. Scrolling turns the pages, a tap works the tabs, the corner and each key of the typewriter, so drop the drags and the keyboard and shorten the two hints. Where: A page can be turned by dragging its corner or with the left and right arrow keys, paper tabs and the slide wheel can be pulled, and the typewriter writes what you type (hands.js).
- [x] **popup-1** (serious, medium, seen, reading). On a phone the first name cannot be read: "GARG" and the fan of the sun stand in front of "PRANAV", of which only a P and a V look out. *At:* phone, first page. *File:* `assets/site/first.js:63`. *Fix:* On a phone raise the back row clear above the front one and lower the fan. *Fixed when:* On a phone PRANAV and GARG can both be read in full.
- [x] **popup-2** (clear, small, seen, tapping). The day job, two buttons and three talks stand line on line on one page, with the buttons and the talk titles in the same red and no gap between them. *At:* phone, Day job. *File:* `index.html:32`. *Fix:* Leave out Open the curtains and Next slide on a phone, and use the room as space between the talks.
- [x] **popup-3** (clear, medium, seen, reading). On a desktop the words on the pages are small and flattened by the slant of the book, in pale red on cream and on yellow; talks and posts take an effort to read. *At:* desktop, Day job, Writing. *File:* `assets/site/site.css:175`. *Fix:* Larger letters for the lists, darker ink, and a camera that looks more from above.
- [x] **popup-4** (minor, small, seen, other). The hints tell a phone visitor to use the arrow keys and a keyboard. *At:* phone, first page and Writing. *File:* `index.html:22`. *Fix:* Say only what works there: scroll, or tap a key.
- [x] **popup-5** (minor, small, seen, layout). Only three posts are shown, and All posts stands above them, tight under the hint. *At:* phone and desktop, Writing. *File:* `assets/site/site.css:210`. *Fix:* Drop the hint and show all five, with All posts at the end. Checked both lists and All posts on the turned pages. Reviewed all five spreads on phone and desktop in Chromium. On this software renderer, speed not measured.
- [x] **popup-6** (minor, small, seen, reading). Blog, Résumé and Studio use 13.44 px before the scene arrives. Landscape also lets the row shrink as far as 12.48 px. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Set a 14 px floor and keep the links on one line. *Checked:* All three opening links read at 14 px or more at 14 sizes, including 320 × 568, 448 × 320, 390 × 844 and 1440 × 900.

### redline (reads 3 of 5)

Give this world a menu: Blog, Résumé and the studio on the first screen.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (30 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **redline-0. Scroll and tap only** (R2, small). Today also: slider, hold, hover. The flight goes by scrolling and the figures and the bomb answer to a tap, so take out the slider, Both eyes and the holding. Where: The slider slows the mirror until the picture falls apart into lines, holding the mouse on the picture does the same (hands.js), leaning the phone or moving the mouse turns the view, and pointing at a post brings its page to the front (scene.js).
- [x] **redline-1** (serious, small, seen, finding the way). There is no menu: the first screen links neither to the blog nor to the résumé; the way to the blog comes with All posts half way down, and the résumé only among the last links after 12 screens. *At:* phone and desktop, first screen. *File:* `index.html:17`. *Fix:* Add Blog, Résumé and the studio under the bio. *Fixed when:* The first screen has Blog, Résumé and the studio, on a phone and on a desktop.
- [x] **redline-2** (clear, small, code, finding the way). Both eyes hides all words and links until it is pressed again, and a phone held upright is only told to turn on its side. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:215`. *Fix:* Take the button out, or keep it for the separate version for play.
- [x] **redline-3** (clear, small, seen, layout). The first screen gives its best place to a slider named Mirror, and the fixed row Both eyes, Rest your eyes, Sound on stays all the way down; none of the three says what it does. *At:* phone and desktop, first screen and whole page. *File:* `assets/site/site.css:148`. *Fix:* Put the menu there; keep one button for stopping the movement and call it that.
- [x] **redline-4** (minor, small, seen, reading). The notes are pure red on black in a light weight, and all running text is the same red, 5.5 to 1 at best; the name in the picture is much darker than that. *At:* phone and desktop, every stop. *File:* `assets/site/site.css:96`. *Fix:* Use weight 500 for the notes and a lighter red for the running text.
- [x] **redline-5** (minor, small, seen, layout). Places and dates break badly on a phone ("San" on one line, "Jose" on the next). *At:* phone, Talks. *File:* `assets/site/site.css:104`. *Fix:* Let the line balance, or keep the place together. Reviewed all stops on both screens, on two software renderers. Speed on hardware pending, speed not measured.

### pinball (reads 4 of 5)

Hold the signs still and whole in the screen, and shorten the travel between them.

- After the shared work, look again: S2 (47 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **pinball-0. Scroll and tap only** (R2, medium). Today also: keys, hold. Scrolling already carries the ball from stop to stop and taps answer, so remove the Play button, the arrow keys and game.js; the ride stays as it is. Where: Play turns the page into a pinball game: left and right half of the screen or the arrow keys move the flippers, arrow up shakes the table (controls.js); taps hit the bomb, the lamps and the two figures.
- [x] **pinball-1** (serious, medium, seen, layout). The signs with Pranav’s words come and go so late and early that they are cut off at the edge of the screen: at even stops the job reads "’m a software engineer at / AWS" and the talks sign stands half outside. *At:* phone and desktop, Day job and Talks. *File:* `assets/site/signs.js:102`. *Fix:* Bring a sign in only when the camera has nearly stopped, and hold it back from the edge. *Fixed when:* At every even stop on a phone the whole sign is inside the screen.
- [x] **pinball-2** (clear, small, seen, words). About two thirds of the 14 screens of scrolling are camera travel; at three of seven even stops on a phone no word was in sight, and the talks were never in view. *At:* phone, between all parts. *File:* `assets/site/site.css:154`. *Fix:* Cut the 110svh between stops to about 40svh.
- [x] **pinball-3** (clear, small, code, finding the way). An arrow key left or right starts the game and all signs, the menu and the exits vanish until Stop playing or Escape. *At:* desktop, whole page. *File:* `assets/site/controls.js:72`. *Fix:* Start nothing from the arrow keys.
- [x] **pinball-4** (minor, small, seen, motion). On arrival the sign is cut off at the top and lies under Plain page and All worlds. *At:* phone, first screen. *File:* `assets/site/signs.js:119`. *Fix:* Show the first sign in its place from the first picture on. Verified all six stops on phone and desktop with two renderers. On this machine, speed not measured.
- [x] **pinball-5** (minor, small, seen, finding the way). The full studio name takes a separate line beneath Blog and Résumé in the first card. Another set of the same links appears over the Talks card. *At:* phone, still print. *File:* `index.html`. *Fix:* Use the short Studio label with the other two links. The links now fit the first card at 320 and 390 px. Checked the opening in six viewports.
- [x] **pinball-6** (minor, small, seen, layout). The machine fills a sideways phone and pushes the introduction and original links off the first card’s visible area. *At:* 844 × 390, before the machine starts. *File:* `assets/site/site.css`. *Fix:* Set the name and first words beside the flippers. All three links and the bio fit beside the flippers in six landscape sizes, including 568 × 320.

### pointers (reads 3 of 5)

Stop moving the words sideways: fade them in place, and this world is among the clearest.

- After the shared work, look again: S6 (no Blog at the end), S2 (11 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **pointers-0. Scroll and tap only** (R2, small). Today also: hover. Nothing is lost: scroll and tap already do everything on a phone; only the hint for the mouse would go. Where: With a mouse, a few arrows follow slow movement, hands wave back at a link that is pointed at, and shaking the mouse does something too; a click or tap makes the flock go up (scene.js).
- [x] **pointers-1** (serious, small, seen, layout). The words slide sideways out of the page while you scroll down, so they are cut off at the edge for a large part of the way: "m a software engineer / t AWS, working", talks without their beginnings or their ends. This was so at three of seven even stops on a phone. *At:* phone and desktop, Talks, Day job, Writing. *File:* `assets/site/scene.js:906`. *Fix:* Fade the words in and out in their place instead of moving them by 1.35 times the width. *Fixed when:* At no place down the page is a line of words cut off at the side.
- [x] **pointers-2** (clear, small, seen, layout). On a phone the pale and dark grounds behind the words have hard edges at the sides, so cut-off boxes and a dark square in the corner drift through the picture like a broken layout. *At:* phone, Studio, Talks, Day job. *File:* `assets/site/site.css:216`. *Fix:* Fade the ground at all four sides, or let it reach across the whole width and only change its opacity.
- [x] **pointers-3** (clear, small, code, tapping). Links in the menu and in the lists are plain lines of 23 px with about 7 px between two entries. *At:* phone, Menu, Talks, Writing. *File:* `assets/site/site.css:109`. *Fix:* Give the links padding above and below. S5 may have settled it: look again after that.
- [x] **pointers-4** (minor, small, code, words). Every part lasts almost two screens of scrolling, and the words are at rest only for a short stretch in the middle of it. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:135`. *Fix:* Hold the words still for longer, or shorten the parts to about 130svh. Reviewed all stops on phone and desktop. On software rendering, speed not measured.

## Batch B: 16 worlds, hard to use or hard to read in places

### greetings (reads 5 of 5)

Shorten the way down (21 phone screens) and keep the menu in sight; the cards themselves are lovely and easy to read.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **greetings-0. Scroll and tap only** (R2, small). Today also: hold, drag, hover, keys. A finger can’t scroll here in places today. Scrolling already turns the card and shows every word; drop the hold and its hint, and leave the telescope out or make it look round by itself. While the telescope is open, main has touch-action: none, so a finger cannot scroll until "Step back" is pressed. Where: Holding the first card for a quarter of a second turns it to its back (scene.js:241-252). "Look through the telescope" opens a small game: drag or arrow keys to look round, and a ticket says what to find (scope.js:41-62). Verified the eight cards at both sizes and a touch scroll through the telescope at 360 by 640. Speed not measured.
- [x] **greetings-1** (clear, small, code, layout). The page is about 21 phone screens long for eight cards (230svh a stop plus 45vh between): the talks begin five and a half screens down, the blog nearly fourteen. *At:* phone, whole page. *File:* `assets/site/site.css:46-60`. *Fix:* Cut .js .stop to about 150svh and the gap to 25vh.
- [x] **greetings-2** (clear, small, code, tapping). Blog titles are 23 px high lines with 5 px between them, talks and "Find me" links are just as low, so neighbours are easy to hit by mistake. *At:* phone, writing, talks, find me. *File:* `assets/site/site.css:222 and 265`. *Fix:* Pad the links to about 40 px (padding 0.5rem 0, less margin on li). S5 may have settled it: look again after that.
- [x] **greetings-3** (clear, small, code, motion). With the telescope open a finger cannot scroll the page any more; only the small "Step back" button on the ticket leaves it. *At:* phone, OpenSearch stop. *File:* `assets/site/site.css:128`. *Fix:* Use touch-action: pan-y and turn sideways only, or close the telescope on a scroll attempt.
- [x] **greetings-4** (clear, small, code, words). Without the picture there is no name on the first screen (h1 is hidden for the eye) and 285 KB of script must arrive first. *At:* phone and desktop, start. *File:* `index.html (h1 class="vh")`. *Fix:* Set name_first: true in _data/look.yml. S3 may have settled it: look again after that.
- [x] **greetings-5** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about 21 screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:64`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* The top board has separate rows for the three links and the exits on a phone. The shared line clears all eight postcards at both sizes.
- [x] **greetings-6** (minor, small, code, other). The scene never sets one of the usual ready marks on the html element, so the automatic test waited 45 s for "the first picture" and no load time is known for this world. *At:* phone and desktop, start. *File:* `assets/site/main.js:16-24`. *Fix:* Add the class lit when the first frame is drawn.
- [x] **greetings-7** (minor, small, seen, letters). The scene notes are in a thin slanted script that takes effort to read at 24 to 27 px; the only instruction on the first card is one of them. *At:* phone and desktop, all stops. *File:* `assets/site/site.css (--aside-face: var(--hand))`. *Fix:* Set the one note that asks for something ("Hold the card...") in Lakeside.

### kolam (reads 4 of 5)

Show the name while it loads and let the stops rest longer; the picture is among the most beautiful.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu), S2 (12 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 5.7 s in the rough run (M1).
- [x] **kolam-0. Scroll and tap only** (R2, medium). Today also: draw or paint, drag, keys. Take the stop "draw" out of way.js, index.html and the first screen ("Draw on the floor"), or keep only the button "Draw me one", which draws by itself. Where: At the stop "Draw a kolam" a finger or the arrow keys draw from dot to dot, with colours to fill in (stops/field.js:145, stops/hand.js:28-83); anywhere else on the floor a drag pours a line of flour. Reviewed all seven stops, including menu clearance and the studio lettering, on both layouts. Speed not measured.
- [x] **kolam-1** (clear, small, seen, words). Nearly six seconds of a black page without a name, and one of the largest downloads (360 KB of script). *At:* phone and desktop, start. *File:* `_data/look.yml`. *Fix:* Set name_first: true, or put the drawn name.svg that already exists for the plain version there until the floor is up. S3 may have settled it: look again after that.
- [x] **kolam-2** (clear, small, seen, words). The words stand still for only about 3 of the 14 screens of the way; in three of the seven pictures down the page there is nothing to read, only floor. *At:* phone and desktop, between the stops. *File:* `assets/site/way.js:8-20`. *Fix:* More rest and less go for each stop, and drop the walk-past places sw, nw and ne.
- [x] **kolam-3** (clear, small, code, other). On a phone drawing works only if the first move is sideways: an up or down stroke scrolls the page and ends the line, which the hint does not say. *At:* phone, draw a kolam. *File:* `assets/site/site.css:289`. *Fix:* Goes away if the drawing game goes; otherwise touch-action: none on .field.
- [x] **kolam-4** (clear, small, code, tapping). The menu on a phone is 14 px text, 12 px apart, and "Plain page" and "All worlds" begin 8 px above the lower edge of the studio link and lie on top of it. *At:* phone, top. *File:* `assets/site/site.css:693 and 940`. *Fix:* Drop the studio link on a phone and set --exits-top: 50px. S5 may have settled it: look again after that.
- [x] **kolam-5** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about fifteen screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:177`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* All seven stops at each size. The menu clears the pigment bowls, all three talks, the studio arrows and the All posts link at the foot of the leaf.
- [x] **kolam-6** (minor, small, seen, layout). "OpenSearch, retroactively" runs from rim to rim of its brass plate and touches the edge. *At:* phone, talks. *File:* `assets/site/site.css:515-521`. *Fix:* Narrower text (72% of the plate) at 0.97em.
- [x] **kolam-7** (minor, small, seen, reading). The studio name written in flour is thin and crumbly, the letters break up at phone size. *At:* phone, studio. *File:* `assets/site/site.css:244`. *Fix:* Draw this heading with a thicker line, or leave the real text visible.

### outbreak (reads 4 of 5)

Stop the post windows from covering each other’s titles, and remove the false second line under each post.

- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 6.6 s in the rough run (M1).
- [x] **outbreak-0. Scroll and tap only** (R2, small). Today also: drag, hover. A finger can’t scroll here in places today. Taps on the close buttons, the bomb and Clean it up already work, so the smallest change is to let panels.grab and loose.grab answer to a mouse only. Where: Title bars and stray windows can be dragged so that they leave a trail (hand.js, panels.js grab, loose.js); with a mouse, a press on the empty screen makes a new window; pointing at a post clears the false second line under it (files.js). Reviewed all six stops on phone and desktop. Speed not measured.
- [x] **outbreak-1** (clear, small, seen, other). Under every post a second line types the end of another post title ("Ruby API for GR Framework!!", then "a Ruby wrapper around a C library"), which reads like a wrong description of the post, and it never stops moving. *At:* phone and desktop, Writing. *File:* `assets/site/files.js:36`. *Fix:* Take the typed line out, or type the date or the post’s own first words.
- [x] **outbreak-2** (clear, small, code, motion). A finger that starts on a title bar or on a stray window drags that window and the page does not scroll; on a phone the bars run across almost the whole width, five of them on one screen. *At:* phone, Talks and Writing. *File:* `assets/site/hand.js:42`. *Fix:* Let only a mouse take hold of a window.
- [x] **outbreak-3** (clear, small, seen, tapping). The dots under the app are four specks of 4 px and do not show which app you are at, because a colour was given where a size belongs. *At:* phone and desktop, Studio, the apps. *File:* `assets/site/site.css:331`. *Fix:* Set --app-dot to a length such as 0.6rem and give the colour with color.
- [x] **outbreak-4** (clear, small, seen, layout). The bar with a joke, Clean it up and Sound on is fixed and takes about 88 of 844 px for the whole page, and carries nothing the visitor came for. *At:* phone, whole page. *File:* `assets/site/site.css:643`. *Fix:* Drop the joke after the first screen and leave one small button, or put Blog and Résumé there.
- [x] **outbreak-5** (clear, small, seen, words). At the end the label in the jar is blank until the ball has jumped in, about 1.5 s, and "Let it out again" takes the links away. *At:* phone and desktop, End. *File:* `assets/site/jar.js:14`. *Fix:* Show the links at once and let the ball arrive behind them.
- [x] **outbreak-6** (clear, medium, seen, overlap). While you scroll, the windows with the posts slide over each other and the words of the lower one show through the upper one, so post titles are printed on top of other titles. *At:* desktop, Writing. *File:* `assets/site/panels.js:122`. *Fix:* Hide the words of a window that lies under another one, or do not swing the windows sideways towards each other.

### woods (reads 4 of 5)

Put the talks in straight lines and show the posts at once: these are the two things a visitor comes to read.

- After the shared work, look again: S2 (10 scripts found late).
- Recipes for this world: R5 (blur that Safari leaves out).
- [x] **woods-0. Scroll and tap only** (R2, small). Today also: hover, hold. Nothing to change on a phone; on a desktop the mouse part can go with scene.js:284-303. The hints 'Hold still and look at something' and 'Put a hand on the tree' can stay as jokes or go. Where: A mouse on a tree draws a hand on it and the picture leans to the pointer (woods/assets/site/scene.js:260-303); leaving the page alone makes the picture breathe more (mood.js:123). With a finger only taps count: on the tree, the puffball and the odd thing at the end (scene.js:275-283). Checked the phone and desktop views through evening. Speed not measured.
- [x] **woods-1** (clear, small, seen, motion). The post titles are wiped on one after another, the last one 4 seconds after the stones come into view; anyone who scrolls on sees half words ('Using C', 'a Ruby', 'Ma') and empty stones. *At:* phone and desktop, Writing. *File:* `assets/site/site.css:279`. *Fix:* 0.5 s for each and 0.1 s between them, or show them at once.
- [x] **woods-2** (clear, small, seen, reading). The studio’s words lie straight on bright moss and leaves with only a soft shadow; the heading runs over the four letter tiles, and the thin running text is hard to follow. *At:* phone, studio. *File:* `assets/site/site.css:339`. *Fix:* Lay a dark wash behind the lower part of the picture on this stop, as .tools::before does at the foot, and move the tiles up.
- [x] **woods-3** (clear, small, seen, reading). While the eyes of the picture open, the top of the screen is black and 'Plain page' and 'All worlds' are written on it in near black. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:554`. *Fix:* Give them a light ink with a dark halo, as the version without the picture has (line 588).
- [x] **woods-4** (clear, medium, seen, reading). The talk titles run round the rings of a tree trunk, so half of each line stands on its side or slants, in letters of about 13 to 15 px: hard to read and three thin, curved links to hit. *At:* phone and desktop, Talks. *File:* `index.html:39`. *Fix:* Show the plain list that is already in the page (.talks .flat, hidden in site.css) on a card under the trunk, and keep only the event names on the rings.
- [x] **woods-5** (clear, medium, seen, words). Stops are painted only when you get there: on a phone the look up into the tree tops was still a flat beige screen with faint rays 1.3 seconds after arriving, and on a desktop the last stop a green and brown blur. The tree-top stop has no words either, so there it is a whole empty screen. *At:* phone and desktop, tree tops, Evening. *File:* `assets/site/scene.js:226`. *Fix:* Paint the next stop while the visitor reads this one, or leave the stop without words out on a tall screen.

### cola (reads 3 of 5)

Give the menu, the exits and the buttons a ground of their own, because the words of the page keep sliding under them.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R5 (blur that Safari leaves out).
- [x] **cola-0. Scroll and tap only** (R2, small). Today also: drag, hover. Tapping the ice and the bubbles and the four buttons are enough; drop the drag of the ice and the hint 'Stir it. Tap the ice. Drag it about.' Where: Moving stirs the drink, ice cubes can be dragged, a quick to and fro or shaking the phone makes it foam (scene.js pointermove, devicemotion). Reviewed every stop on phone and desktop and the writing on a short phone. Speed not measured.
- [x] **cola-1** (clear, small, seen, reading). 'Plain page' and 'All worlds' are thin white words on white ice and can hardly be seen. *At:* phone, first screen. *File:* `assets/site/site.css:631`. *Fix:* Give them a dark halo (--exits-halo) or a cream label like the buttons (--exits-chip).
- [x] **cola-2** (clear, small, seen, overlap). While a stop comes or goes its words slide under the fixed menu and under the fixed buttons in the same colour: Blog and Résumé lie across the studio's text, and the last line of the day job is behind Shake it and Add ice. *At:* phone and desktop, day job, studio. *File:* `assets/site/site.css:59`. *Fix:* Fade .in out before it starts to move (its own opacity reaches 0 only after half a stop), or give the menu and the buttons a ground.
- [x] **cola-3** (clear, small, seen, reading). While the glass fills, about 3 s, the name is colourless glass on a white ground and can hardly be read, just after it stood there in large type. *At:* phone and desktop, first screen. *File:* `assets/site/step.js:39`. *Fix:* Start with the glass filled up to the name, or keep the printed name until the pour is over (2.7 s).
- [x] **cola-4** (minor, small, seen, reading). 'Word Game Pop' in cream lies across the cream foam while the studio's stop moves on. *At:* desktop, studio. *File:* `assets/site/site.css:59`. *Fix:* The same fade as above, or a dark shadow on the h3.
- [x] **cola-5** (minor, small, seen, reading). The hint 'Stir it. Tap the ice. Drag it about.' is small white type over moving bubbles and cannot be read. *At:* desktop, first screen. *File:* `assets/site/site.css:276`. *Fix:* Leave the hint out, the buttons say it.
- [x] **cola-6** (minor, small, seen, letters). The studio's name in the menu breaks into two lines with no space between them. *At:* phone, menu. *File:* `assets/site/site.css:323`. *Fix:* white-space: nowrap at 0.85rem, or say 'Studio'.

### everygame (reads 3 of 5)

Repair the letters m and w in the three pixel typefaces; the word Résumé itself is hit.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **everygame-0. Scroll and tap only** (R2, small). Today also: drag, hover, keys. A finger can’t scroll here in places today. The rally plays itself after 4.5 seconds without a hand, so nothing has to replace it: remove the Hands class and the .hand element, and reword the two notes that say the bat is yours. Where: The right-hand bat follows the mouse anywhere, a finger dragging it, or the arrow keys and W/S (everygame/assets/site/hands.js:13-41). Reviewed all twelve stops on desktop and phone. Also scrolled from the job to the app card and the posts on a phone. Speed not measured.
- [x] **everygame-1** (clear, small, seen, words). When the page has loaded a visitor sees black and four words of menu; whose site it is shows only later. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:114`. *Fix:* Show the bio and the name from the first moment (name-first waits 0.25 s and .stop:not(.on) hides the bio). S3 may have settled it: look again after that.
- [x] **everygame-2** (clear, small, seen, words). Five of the stops have none of Pranav’s words, together about 5.6 of the 13.7 windows of scrolling, and after every stop the words wait until a ring of new picture has crossed the screen. In the phone pictures no word of the job, talks, studio or posts was up in any of the six frames below the first. *At:* phone and desktop, cells, gloss, bump, field, fan, and every change of machine. *File:* `assets/site/sheets.js:83`. *Fix:* Give the stops without words half a window each, and bring the words in at the start of the ring.
- [x] **everygame-3** (clear, small, code, motion). A finger that lands on the right-hand bat does not scroll the page: a patch of 72 px by about 100 px at the right edge takes the touch, where a right thumb scrolls. *At:* phone, whole page. *File:* `assets/site/site.css:192`. *Fix:* Remove .hand, or set touch-action: pan-y on it.
- [x] **everygame-4** (clear, medium, seen, letters). The letter m is a solid block in the pixel typefaces and w is nearly one: the menu reads 'Résu█é', the talks 'A█erica' and 'A█sterdam', and small, games, mobile, make are all hit. *At:* phone and desktop, menu at the early 1980s stop, talks, studio and apps. *File:* `assets/site/type/cells.woff2, tiles.woff2, layers.woff2`. *Fix:* Redraw m and w in these three files one or two dots wider so that the gaps stay open.
- [x] **everygame-5** (minor, small, seen, overlap). As the studio stop leaves, its note ('Early 1990s: layers that slide') slides over the foot of both cards and the button. *At:* desktop, studio. *File:* `assets/site/site.css:126`. *Fix:* Hide the note when the stop's words begin to go.

### glass (reads 4 of 5)

Give the page a scroll that walks from pane to pane; now nothing happens when a visitor scrolls.

- Recipes for this world: R1 (on a phone talks and apps were never readable between stops), R3 (3D prepared while the page stands still).
- Slow start: 6.8 s in the rough run (M1).
- [x] **glass-0. Scroll and tap only** (R2, large). Today also: drag, slider, keys, hover. A finger can’t scroll here in places today. Tapping panes, colours, weather and candles stays; the slider can become four buttons (morning, noon, dusk, night), but the page needs a scroll of its own that goes from pane to pane. Where: Dragging moves the sun, 'Time of day' is a slider (glass/assets/site/hands.js:61-100, bench.js); the arrow keys go from pane to pane (keys.js:54). Reviewed each pane at both widths. Also opened the bench and advanced the app at 360 by 640. Speed not measured.
- [x] **glass-1** (clear, small, seen, finding the way). The only hint says 'Tap a pane to lift it out', which is what the coloured glass does; nothing says that the five titled panes open and hold the words. *At:* phone and desktop, first screen. *File:* `index.html`. *Fix:* Say 'Tap Hello, Day job, Studio, Writing or Links to read' first.
- [x] **glass-2** (clear, small, seen, layout). On a low phone (360 by 640) the studio's pane ends after the app's first line: the link to the app and the arrows to the other apps are below the edge, and nothing shows that the pane scrolls. *At:* phone, studio pane. *File:* `assets/site/site.css:376`. *Fix:* Shrink the picture above the words on low windows, or fade the last line so that it looks cut.
- [x] **glass-3** (clear, small, seen, finding the way). Résumé and Blog are the last lines of the pane 'Links', two taps away and named nowhere on the first screen. *At:* phone and desktop, first screen. *File:* `index.html`. *Fix:* Put Blog and Résumé at the top left, opposite 'Plain page' and 'All worlds'.
- [x] **glass-4** (clear, large, seen, finding the way). The page does not scroll at all. A visitor who scrolls, as everywhere else on this site, sees nothing happen, and every word about Pranav is behind a tap on a pane. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:300`. *Fix:* Make the page as long as the panes and let the scroll walk the camera from one to the next, with the taps kept.
- [x] **glass-5** (minor, small, seen, tapping). The glazier's bench takes the lowest fifth of a phone for toys; its nine colours are about 20 px wide with 4 px between them. *At:* phone, first screen. *File:* `assets/site/site.css:634`. *Fix:* Fold the bench behind one button on phones.

### morphogen (reads 4 of 5)

Let the leopard come in with the name already on its side, so that the first screen always says whose site it is.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **morphogen-0. Scroll and tap only** (R2, small). Today also: draw or paint, drag, slider, hover. A finger can’t scroll here in places today. The animals, the wall colours, the fuse and all words stay; take the dial away, let a tap on an animal wash its spots off, and reword 'Stroke the leopard'. Where: Stroking the leopard and the other animals rubs their spots off (pointing.js); turning the round dial, or its hidden slider, changes spots to stripes to a maze (knob.js). The five wall colours, the fuse and 'Wash it off' are taps. Reviewed the walls at phone and desktop size and the studio on a short phone. Speed not measured.
- [x] **morphogen-1** (clear, small, seen, overlap). The leopard comes in bare and stands in front of the big name; the name on its flank grows only later. 2.5 s after the picture came there was no readable name on a desktop, and only 'Pran' on a phone. *At:* phone and desktop, first screen. *File:* `assets/site/cast.js:53`. *Fix:* Bring the leopard in only once its spots have grown (the class 'grown'), or keep the heading in front until then.
- [x] **morphogen-2** (clear, small, seen, overlap). The round dial is fixed at the foot of the phone, 78 px wide with its black edge, and covers words all the way down: the end of 'OpenSearch', of a post title that is a link, and of 'Find me'. *At:* phone, all stops. *File:* `assets/site/site.css:616`. *Fix:* Take the dial off the phone.
- [x] **morphogen-3** (clear, small, code, tapping). The menu's letters are 13.8 px and its targets about 28 px high, four of them in one row. *At:* phone, menu. *File:* `assets/site/site.css:513`. *Fix:* Drop Sound on from the row or write Studio for the long name, 16 px letters, 0.6rem padding.
- [x] **morphogen-4** (minor, small, code, other). On a phone the dial's words are hidden, so a striped disc sits there with nothing that says what it is for; and a finger that starts on it turns it instead of scrolling the page. *At:* phone, all stops. *File:* `assets/site/site.css:418`. *Fix:* Goes away with the dial; else show its label and set touch-action: pan-y.
- [x] **morphogen-5** (minor, small, seen, letters). The big headings are set so tight that letters run into each other and into the next line: the g of 'damaged' touches the J of 'CronJob'. *At:* phone and desktop, studio, blog, find me. *File:* `assets/site/site.css:86`. *Fix:* Letter-spacing of -0.05em, line height 0.86.
- [x] **morphogen-6** (minor, small, seen, overlap). The snake's head lies over the foot of the Résumé link as the last part comes into view. *At:* desktop, find me. *File:* `assets/site/site.css:36`. *Fix:* Start the snake lower, or put the links above the canvas.

### wok (reads 4 of 5)

Leave the words on the screen while the pictures change: today half of the scroll has none.

- After the shared work, look again: S2 (46 scripts found late).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops), R3 (3D prepared while the page stands still).
- Slow start: 6.2 s in the rough run (M1).
- [x] **wok-0. Scroll and tap only** (R2, small). Today also: drag, hover. Every one has a button beside it (Pull the dough, Toss it, Cut it open), so remove press/stroke/release and the hint 'Pull down anywhere and let go', which on a phone asks for the same move that scrolls the page. Where: Press on a noodle letter and pull it (wok/assets/site/shots/name.js:155-181); press, pull down and let go to toss the wok (shots/toss.js:170-181); a moving mouse stirs the posts, the dumpling and the end (stroke in the other shots). Handlers in page.js:81-95. Reviewed all eight courses on desktop and phone and checked the last bowl at 360 by 640. Speed not measured.
- [x] **wok-1** (clear, small, seen, reading). The words fade out as soon as a shot has moved by a tenth of a screen, and the next ones come only when theirs stands still: for about half of the way down there are pictures only. No talk and no app could be read in any of the seven phone frames. *At:* phone and desktop, all stops. *File:* `assets/site/page.js:43`. *Fix:* Keep the words to 0.35 of a screen (smooth(0.15, 0.4, off)) and shorten .js .row from 190svh to about 150svh (site.css:144).
- [x] **wok-2** (clear, small, seen, letters). In the display face Potta One the small g looks like a q: 'enqineer', 'Bloq', 'Writinq', 'Plain paqe', and before the picture comes the name itself reads 'Pranav Garq'. *At:* phone and desktop, all headings, the last links, the name while loading. *File:* `assets/site/site.css:13`. *Fix:* Use Zen Maru Gothic 700 for headings and links, or another heavy face with a clear g; at the least for the name while loading.
- [x] **wok-3** (clear, medium, seen, layout). On a phone the name is broken into three lines, PRA / NAV / GARG, and there is no other place on the screen that spells it. *At:* phone, first screen. *File:* `assets/site/shots/name.js:22`. *Fix:* Two lines, PRANAV / GARG, with smaller letters, or put the name into the menu line.
- [x] **wok-4** (minor, small, code, other). The hint 'Pull down anywhere and let go' is shown on a phone too, where pulling down scrolls the page back up. *At:* phone, the toss. *File:* `index.html:27`. *Fix:* On a phone, start this note empty and fill it only with the result ('You caught 12 of 20'); the button Toss it stays.
- [x] **wok-5** (minor, small, seen, overlap). 'All worlds' and 'Plain page' run into the gold ring of the bowl. *At:* phone, Find me. *File:* `assets/site/site.css:436`. *Fix:* Make .js .bottom narrower (13.5rem) or lay the seven links in four rows.
- [x] **wok-6** (minor, medium, seen, words). One stop shows only an omelette and one only a wok, with no words of the site at all. *At:* phone and desktop, the plate, the toss. *File:* `index.html:25`. *Fix:* Put the talks’ or the studio’s words into these two shots, or cut one.

### library (reads 4 of 5)

Let the words stay on their shelves for most of each stop, so that nobody scrolls past the talks and the posts.

- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **library-0. Scroll and tap only** (R2, small). Today also: type, hover. Scrolling, tapping a book, the dog, the robot and the fuse stay. The search box is a real way into the blog: keep it, but as a small button on a phone. Where: A word typed in the box at the foot is looked up in the blog and spelled by the books (asking.js, search.js); a mouse over a book shows its word on a slip (pointing.js, hover). A tap on a book asks for that word. Reviewed each stop on phone and desktop. On a short phone, a search opened from the lens, returned post links and closed again. Speed not measured.
- [x] **library-1** (clear, small, seen, words). The words stand on their shelf for only about a third of each stop. In four of the seven places down the phone page, and the same four on a desktop, there is no word of Pranav’s: books in the air, or a big empty black hole where the words will be. The talks and the posts were in none of the pictures. *At:* phone and desktop, studio, talks, blog. *File:* `assets/site/panels.js:100`. *Fix:* Widen the hold from 0.14 to about 0.3 of a stop each way, so that the words are there for most of it.
- [x] **library-2** (clear, small, seen, words). Until the library is up (4.5 s on the Mac) the page is still and nearly black; the hint already speaks of books that are not there. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:21`. *Fix:* A dim still picture of the shelves behind the name until the real ones are up. S3 may have settled it: look again after that.
- [x] **library-3** (clear, small, seen, reading). On a phone the studio's words shrink until they fit their shelf: running text of about 13 px in a slender old face. *At:* phone, studio. *File:* `assets/site/panels.js:65`. *Fix:* Leave out the second paragraph about the app on a phone, and never go below 15 px.
- [x] **library-4** (minor, small, seen, layout). The search box is always there and takes the lowest 80 px of the phone, on top of the fixed menu. *At:* phone, all stops. *File:* `assets/site/site.css:274`. *Fix:* A small button with a glass that opens the box.
- [x] **library-5** (minor, small, seen, reading). On a desktop the words about the job are small (about 14 px) and stand aslant inside the magnifying glass. *At:* desktop, job. *File:* `assets/site/panels.js:63`. *Fix:* Larger letters for this stop, and the wall straight to the eye.
- [x] **library-6** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.

### air (reads 3 of 5)

Fix the name that stays burnt in behind every later section; it makes a good world look broken.

- After the shared work, look again: S6 (no Blog at the end), S2 (10 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **air-0. Scroll and tap only** (R2, small). Today also: drag, hover. All words stay; only the "your hand warms it" hint and the hand picture go. Where: A finger or pointer is a warm hand that stirs the air, a tap snaps the fingers or puffs at the candle (scene.js:400-420). Set it off, Blow it out and Colour filter are plain buttons. Reviewed all six stops at both widths and toggled colour and sound controls on a small phone. Speed not measured.
- [x] **air-1** (clear, small, seen, tapping). Links in the menu and the last list are about 24 px high and 29 px apart line to line. *At:* phone, first screen, Elsewhere. *File:* `assets/site/site.css:170`. *Fix:* Pad the links to 44 px. S5 may have settled it: look again after that.
- [x] **air-2** (clear, medium, seen, overlap). After the first scroll the big name stays burnt into the screen, twice and overlapping, and stands behind the studio, job, talks, posts and last links to the end of the page. *At:* phone and desktop, every section after the first. *File:* `assets/site/scene.js:133`. *Fix:* Likely the warm-air layer (air.t) is no longer renewed or shifted once the page has scrolled: clear it when the name leaves the screen, and check on a real graphics card.
- [x] **air-3** (minor, small, seen, overlap). The two fixed buttons cover the last lines while reading; the app's line and its App Store link are half hidden behind them. *At:* phone, studio, Word Game Pop. *File:* `assets/site/site.css:328`. *Fix:* Fold both into one small round button in the corner.
- [x] **air-4** (minor, small, seen, words). One whole screen between the job and the talks has only a drawing, no words. *At:* phone and desktop, between job and talks. *File:* `assets/site/site.css:87`. *Fix:* Drop the 26vh gap between sections and put the drawings beside or behind the words.
- [x] **air-5** (minor, small, seen, finding the way). The menu is not at the top but two thirds down the first screen, and it is gone after it. *At:* phone, first screen. *File:* `assets/site/site.css:170`. *Fix:* Put the three links in a fixed top row.

### crontab (reads 5 of 5)

Give the labels on the clock face a light ground, because the shadows make them faint.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **crontab-0. Scroll and tap only** (R2, small). Today also: drag, hover. A finger can’t scroll here in places today. A tap already opens the doors and winds the key (letGo); leave out the turning, and the touchstart preventDefault at hands.js:137 that stops the page when a finger lands on the minute dial or the key. Where: Turning the minute hand moves the time and sets the doors off, turning the key winds the music (clock/hands.js turned()). Reviewed all six stops on phone and desktop. At 360 by 640 I tapped the Studio sign, scrolled down the flap and advanced the app. Speed not measured.
- [x] **crontab-1** (clear, small, seen, reading). Under the shadow of the window bars and an open flap the small labels on the clock are too faint: Say hello and Sound on 2.6 to 1, Studio and Talks 3.4 to 1 (the Mac's check, still so in the last run); an open flap also hangs over its own label. *At:* desktop, first screen. *File:* `assets/site/site.css:306`. *Fix:* Draw the labels with their own light ground (a chip behind the text), and stop the shadow above them.
- [x] **crontab-2** (clear, small, code, tapping). A finger that starts on the minute dial or on the key does not scroll the page. *At:* phone, first screen. *File:* `assets/site/clock/hands.js:137`. *Fix:* Remove the touchstart listener and let a tap move the hand on by a quarter of an hour.
- [x] **crontab-3** (minor, small, seen, tapping). The eight links behind the last door stand 31 px apart. *At:* phone, Say hello. *File:* `assets/site/site.css:244`. *Fix:* Set them one under another at 44 px; the door has room below them. S5 may have settled it: look again after that.
- [x] **crontab-4** (minor, small, code, reading). The bio stands on a plate in about 14 px typewriter type on a phone, the smallest words on the first screen. *At:* phone, first screen. *File:* `assets/site/clock/words.js:81`. *Fix:* Make the plate as wide as the clock and two lines higher, or put the bio on the sheet of the first door too.
- [x] **crontab-5** (clear, small, seen, tapping). The Sound button has a 24.7 px box on the clock. The extra area around it reaches into the instruction above and the dials below. *At:* 390 × 844, start. *File:* `index.html` and `assets/site/site.css`. *Fix:* Give Sound an enamel button in the top row. When the time has changed, give Back to now the instruction plate. *Checked:* Checked the row at 16 sizes. At 390 × 844 a tap on the dial advanced the clock 15 minutes, Back to now reset the offset and restored the hint, and Sound kept its own 44 px target.

### daemons (reads 4 of 5)

Take out the playable mode and shorten the corridors, because the scrolled walk already shows everything.

- After the shared work, look again: S7 (layout swaps under the reader), S2 (36 scripts found late).
- [x] **daemons-0. Scroll and tap only** (R2, small). Today also: drag, hold, keys. A finger can’t scroll here in places today. The scrolled tour already shows every word; take out Play, the pad, the keys and the tally, and keep the walk, the map and a tap that throws. Where: After 'Play' one walks with four held keys on the glass or W A S D, looks round by dragging and throws with * or space (play.js); without Play, scrolling walks through the level. Reviewed all six stops on desktop and phone and kept the game source out of the public build. Speed not measured.
- [x] **daemons-1** (clear, small, seen, words). Three of the eight frames, and most of the way between two signs, are corridors with no words; a phone shows the talks after 3.5 screens and the studio after 9. *At:* phone and desktop, between the stops. *File:* `assets/site/main.js:228`. *Fix:* Walk faster (rate 2.9 to about 5) and stand longer at the signs (0.6 to 1.0 of a screen).
- [x] **daemons-2** (clear, small, seen, tapping). The bar's links are small and close: Blog, Résumé and Play in one row with 12 px between them, Map and Sound on under them. *At:* phone, all stops. *File:* `assets/site/site.css:431`. *Fix:* Without Play the row has room: Blog and Résumé at 44 px, the studio below. S5 may have settled it: look again after that.
- [x] **daemons-3** (minor, small, seen, motion). On loading, a whole page of boxes with words is shown and replaced by the title picture half a second later, so the first thing is a flash of another design. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:28`. *Fix:* Hide main until .ready with a short delay, as crontab and cave do. S7 may have settled it: look again after that.
- [x] **daemons-4** (minor, small, seen, other). The note 'Scroll to walk through. Press Play to take over.' stands in large letters above the name and invites to a game before anything else. *At:* phone and desktop, first screen. *File:* `index.html:70`. *Fix:* Only 'Scroll to walk through.'

### flaps (reads 3 of 5)

Bring the words up first when the wall turns; they are unreadable for a second or two at every stop.

- After the shared work, look again: S5 (top links lie on the menu), S2 (47 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops).
- [x] **flaps-0. Scroll and tap only** (R2, small). Today also: hover, type, keys. The wall turns by itself on scroll and a tap sends a wave through it; take out the typing, the field and the two notes that ask for it. Where: Cards lift under a moving pointer (flaps/assets/site/hand.js:39-68); typed letters, or the field on the first page, are spelled by the wall (hand.js:100-130). Reviewed all six stops at both sizes. Speed not measured.
- [x] **flaps-1** (clear, medium, seen, motion). After every step of the scroll the whole wall turns, and for a second or two the words are cards from other pages: in four of the seven phone frames below the first the talks, posts or apps are a mix such as 'Google Sumensions for R2018: A Preface'. *At:* phone and desktop, talks, writing and studio. *File:* `assets/site/wall/cards.js:86`. *Fix:* Turn the cards with words first and only once, straight to the right text, and leave the flutter to the plain cards.
- [x] **flaps-2** (clear, medium, code, tapping). Every printed line is 28 px high on a phone, so Blog and Résumé stand 28 px above Plain page and All worlds, and two one-line post titles are as close. *At:* phone, first screen, talks, writing. *File:* `assets/site/wall/grid.js:12`. *Fix:* Leave an empty row of cards between lines that are links.
- [x] **flaps-3** (minor, small, seen, words). Two of the seven phone frames below the first are the back of the wall, which has none of Pranav’s words. *At:* phone and desktop, the back of the wall. *File:* `assets/site/site.css:51`. *Fix:* 190svh in place of 270svh for .back.
- [x] **flaps-4** (minor, medium, seen, reading). The cracks between the cards run through the words, and the wall is tilted, so the bio and the notes look scratched at their real size of about 17 px. *At:* phone, first screen and the end. *File:* `assets/site/wall/print.js:21`. *Fix:* Let the words lie on one long card without the crack, or print them a fifth larger on phones.
- [ ] **flaps-5** (clear, small, code, reading). On a slow renderer the camera can stay partway through several turns after a swipe. Neither the title nor the next board has a complete line in view. *At:* 390 × 844, samples 2–3, 6–7 and 10–11. *File:* `assets/site/flaps.js`. *Fix:* Let the camera catch up to the reached board after a long frame and settle its lettering together.
- [ ] **flaps-6** (clear, small, seen, reading). The back plate describes Fetch, but it is possible to stop twice in a row on this side without a line about the studio he belongs to. *At:* 390 × 844, back of the wall. *File:* `index.html`. *Fix:* Put the studio’s name on the metal plate above the wheel control.
- [ ] **flaps-7** (clear, small, seen, tapping). The new plate is legible on the short sheet but the first view of the wheel leaves just 10 px of Faster above the bottom edge. *At:* 320 × 568, back of the wall. *File:* `assets/site/flaps.js`. *Fix:* Bring the wheel and the whole button into view on arrival and keep the remaining scroll travel.

### timessquare (reads 4 of 5)

Let the view stand still at every board, so that its words can be read before the next turn.

- After the shared work, look again: S2 (22 scripts found late).
- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- Slow start: 11.0 s in the rough run (M1).
- [x] **timessquare-0. Scroll and tap only** (R2, small). Today also: drag, hold, type. No words are lost: remove the pointermove and keydown handlers and new Hold(w) (scene.js:405), and cut the hint to 'Tap a letter to knock it into the street.' Where: Dragging sideways turns the head (timessquare/assets/site/scene.js:518); holding still for 0.42 s makes a long exposure (square/hold.js:40-62); typing letters puts them on the big sign (scene.js:540). Taps: a letter falls into the street, Light the fuse, Drop the ball. Reviewed all five stops on phone and desktop. Speed not measured.
- [x] **timessquare-1** (clear, small, seen, words). A long wait on an almost black page: 11 s on the Mac until the square was lit. *At:* phone and desktop, while loading. *File:* `index.html:17`. *Fix:* Show the picture that is there for link previews (og.jpg) behind the name until the scene is ready, or say that the lights are coming on. S3 may have settled it: look again after that.
- [x] **timessquare-2** (clear, medium, seen, layout). The words hang on boards that swing past while you scroll, so between two stops they are cut off at the edge or gone: in the seven phone frames only the first and the last can be read whole; the studio, its apps and the talks show half lines. *At:* phone and desktop, studio, talks, writing. *File:* `assets/site/site.css:324`. *Fix:* Hold the camera at every board for about half of its 200svh (a flat part in 'along', _kit/assets/site/kit/world.js:211) and shorten the way between.
- [x] **timessquare-3** (minor, small, seen, other). The hint takes a box of four lines over the picture and speaks of two moves a phone visitor doesn’t need. *At:* phone, first screen. *File:* `index.html:22`. *Fix:* One short line, or none.
- [x] **timessquare-4** (minor, medium, seen, words). Half way between the stops there are only advertising screens and shop signs (JAZZ, BAR, COFFEE) and nothing of the site. *At:* phone, between talks and writing, writing and the end. *File:* `assets/site/scene.js:262`. *Fix:* Turn the shorter way or put the next board’s heading on one of these screens.

### varnish (reads 4 of 5)

Halve the empty wall between the paintings, so that the talks and the apps come within a few swipes.

- Recipes for this world: R1 (on a phone talks and apps were never readable between stops).
- [x] **varnish-0. Scroll and tap only** (R2, small). Today also: drag, hover. Everything can be read without rubbing; change the hints 'Rub sideways to take the brown off' / 'Rub the brown off' and let a tap (already w.poke) or time clean the picture, and drop the swab counter. Where: Rubbing over the painting with a finger sideways, or moving the mouse over it, takes the brown varnish off (varnish/assets/site/scene.js:795-820, hand.js); a tap swings a frame or lights the bomb (scene.js:947). The pictures also clean themselves in part as you scroll past. Reviewed each stop at phone and desktop sizes, with extra startup time for the software renderer. Speed not measured.
- [x] **varnish-1** (clear, small, seen, overlap). For the first seconds the name stands twice: the chalk letters lie over the painted ones, a little shifted, and it looks like a printing error. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:73`. *Fix:* Fade the h1 out when the painting is first shown (.lit) instead of after two strokes are laid (scene.js:217), or put the chalk name exactly where the painted one stands.
- [x] **varnish-2** (clear, medium, seen, words). Long stretches of wall and frame with no words: 3 of the 7 phone frames below the top have none, and the talks and the studio fall between the frames. Each stop is 2.6 screens long with one label in it. *At:* phone and desktop, between all stops. *File:* `assets/site/site.css:453`. *Fix:* Shorten .stop (260vh on a phone, 245vh on a desktop, line 54) to about 170vh so picture and words share a screen.
- [x] **varnish-3** (minor, small, seen, finding the way). Four lamp switches (Daylight, Side light, Ultraviolet, Infrared) and 'Rub the brown off' take the most prominent fixed bar, where a visitor looks for the menu; the real menu is the small right end of the same row at the bottom. *At:* desktop, the shelf. *File:* `assets/site/site.css:102`. *Fix:* Put the site's links at the top on a desktop as on a phone, and keep the shelf for the lamps.
- [x] **varnish-4** (minor, small, seen, finding the way). The end lists eight links and two buttons, with the studio, the résumé and the blog after 'Plain page'. *At:* phone and desktop, The back. *File:* `index.html:42`. *Fix:* Put Résumé and Blog first. S6 may have settled it: look again after that.

## Batch C: 73 worlds, good already, with things to polish

### marble (reads 4 of 5)

Hold the camera still on each sign so that the talks, the posts and the apps can be read whole.

- Recipes for this world: R1 (on a phone apps were never readable between stops).
- Slow start: 7.0 s in the rough run (M1).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **marble-1** (clear, small, seen, overlap). The three brass buttons are fixed at the foot of the phone and lie over the words behind them: on the studio stop they cover the lines about the app and its link 'See Word Game Pop', elsewhere a post title and a talk's date. *At:* phone, studio, and every sign that reaches the foot. *File:* `assets/site/site.css:381`. *Fix:* Take the two toy buttons off the phone and keep Sound on alone in a corner.
- [x] **marble-2** (clear, small, seen, reading). A stop that isn't built yet when somebody gets there shows a flat dark wall, with the words about Pranav’s job in near-black on dark green and nothing readable but 'Day job'. *At:* phone, day job. *File:* `_redesign/_kit/assets/site/kit/world.js:473`. *Fix:* Keep the signs' own ground in CSS for as long as the canvas has the class 'wait'.
- [x] **marble-3** (clear, medium, seen, reading). The signs with the words slide through the picture and are whole only for a short part of the way. Of seven places down the phone page only the first and the last show a whole sign; the studio, the talks and the post titles are cut off at the edge and one place has no words. On a desktop four of the seven have none. *At:* phone and desktop, studio, talks, writing. *File:* `_redesign/_kit/assets/site/kit/world.js:211`. *Fix:* Let the camera stand still on each sign for about half of its stop, with the whole sign inside the window.
- [x] **marble-4** (clear, medium, seen, words). The picture took 7.0 s to come on the Mac. Until then there are only the name and the menu: no bio, no hint, nothing that says it is loading. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:116`. *Fix:* Show the bio sign flat under the name until the picture is up, and load the first stop before the rest. S3 may have settled it: look again after that. Checked the opening, studio, lists and final funnel on desktop and phone. Speed not measured.
- [x] **marble-5** (minor, small, seen, tapping). The last links stand in rows about 30 px apart with no padding. *At:* phone, last sign. *File:* `assets/site/site.css:248`. *Fix:* Padding of 0.5rem above and below each. S5 may have settled it: look again after that.
- [x] **marble-6** (minor, small, seen, overlap). Words of the signs shine through behind the fixed menu, for instance a post's date right behind 'damagedCronJob Studios'. *At:* phone, writing. *File:* `assets/site/site.css:53`. *Fix:* Give the bar a solid ground.
- [x] **marble-7** (minor, small, code, tapping). The menu links are about 33 px high, a small target for a thumb. *At:* phone, menu. *File:* `assets/site/site.css:65`. *Fix:* Padding of 0.6rem above and below. S5 may have settled it: look again after that.

### blink (reads 4 of 5)

Get the room on screen in two seconds instead of thirteen, with the name there from the start.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S7 (layout swaps under the reader), S5 (top links lie on the menu), S2 (10 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 13.0 s in the rough run (M1).
- [x] **blink-0. Scroll and tap only** (R2, small). Today also: hold. Nothing is lost: scroll already blinks and there is a button for it; drop the press and hold. Where: Press and hold keeps your eyes shut (scene.js:856); scrolling or the Blink button shuts them for a moment. Lights on, Sound on and Let it go off are buttons. Reviewed all five stops on phone and desktop.
- [x] **blink-1** (clear, small, seen, words). Nothing is on the screen for the first 0.9 s, because all words are held back on purpose. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:534`. *Fix:* Show the name and menu from the start. S3 may have settled it: look again after that.
- [x] **blink-2** (clear, small, seen, overlap). Three rows of links fill the top; Plain page and All worlds sit on the tops of the name's letters. *At:* phone, first screen. *File:* `assets/site/site.css:645`. *Fix:* Put Lights on, Blink and Sound on at the bottom and the exits in the second row.
- [x] **blink-3** (clear, small, code, reading). Post titles shrink to 12.8 px typewriter type on any window under 760 px high, which is most phones with the browser's bars on screen. *At:* phone, Writing. *File:* `assets/site/site.css:430`. *Fix:* Keep 0.9rem and show four posts there.
- [x] **blink-4** (clear, medium, seen, words). The room took 13 s to come up in the test on a Mac (three pages loading at a time; most others there took 1 to 2 s); until then there is bare wallpaper, then a flat page with the words that is swapped for the room. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:1080`. *Fix:* Find what is built before the first picture (props, shadows, shaders) and put it off; measure again with nothing else running. S3 may have settled it: look again after that. Deferred furniture, blocks and bomb. Yield between texture builds and warm the first shot asynchronously. Speed not measured.
- [x] **blink-5** (minor, small, seen, other). On a phone the line about the word game is left out ("Take DOOR now or wait for DOORMAT?"), so the blocks spelling DOOR make no sense. *At:* phone, studio. *File:* `assets/site/site.css:190`. *Fix:* Show it and drop "The robot is Botch. The dog is Fetch." there instead.
- [x] **blink-6** (minor, small, likely, motion). A lid of black closes over the page at each section while you scroll, so words you are reading go dark for a moment. *At:* phone and desktop, between sections. *File:* `assets/site/site.css:309`. *Fix:* Blink only when the next section takes over, never while the words shown stay the same.

### clay (reads 5 of 5)

Shorten the film, because the talks are nine screens and the posts nearly twelve screens down.

- After the shared work, look again: S2 (31 scripts found late).
- Slow start: 5.3 s in the rough run (M1).
- [x] **clay-0. Scroll and tap only** (R2, small). Today also: hover, drag. A tap already squashes a letter, sends the dog and swaps the mouth, and every shot has a button for it; only the torch hint has to go. Where: In the cellar the torch follows the pointer, and pressing on the clay leaves a thumb print where the finger is (page.js pointermove/pointerdown, acts/cellar.js, acts/yard.js). Reviewed all seven shots on phone and desktop. Speed not measured.
- [x] **clay-1** (clear, small, code, finding the way). The page is a film of 15 phone screens: the talks come after about 9 screens and the posts after 11.6, the menu has scrolled away by then, and nothing shows how far it goes. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:157`. *Fix:* Cut .row from 230svh to about 140svh and keep the menu fixed. Cut each .row to 146svh. *C1 checked:* The line clears the seven scenes, including the receipt and the final call sheet. Sound moves to the upper edge on the phone receipt.
- [x] **clay-2** (clear, small, seen, tapping). On the card at the end Blog, Résumé, GitHub and LinkedIn stand 28 px apart, so neighbours are easy to hit by mistake. *At:* phone, last stop. *File:* `assets/site/site.css:519`. *Fix:* Make the card larger on a phone and give the links a line height of 44 px. S5 may have settled it: look again after that.
- [x] **clay-3** (clear, small, code, layout). The blog's index is 32 px wider than a phone's screen, so it slides sideways (the Mac's check found it, and the rule is still there). *At:* phone, the blog's page. *File:* `assets/site/site.css:756`. *Fix:* inset: -2.4rem 0 0, or overflow-x: clip on .inner .mast.
- [x] **clay-4** (clear, medium, seen, reading). On a wide screen the list of posts lies on the paper at two thirds of its size: about 12 px high, slanted, with lines 15 px apart. *At:* desktop, writing. *File:* `assets/site/acts/desk.js:138`. *Fix:* Turn the paper towards the camera or bring the camera closer for that shot, so that the words are 16 px.
- [x] **clay-5** (minor, small, seen, tapping). The button 'Press a key' stands about 8 px under the link 'All posts'. *At:* phone, writing. *File:* `assets/site/site.css:290`. *Fix:* Leave out the button in this shot or put it at the very bottom.
- [x] **clay-6** (minor, small, seen, overlap). The heading 'damagedCronJob Studios' runs into the robot's head. *At:* desktop, studio. *File:* `assets/site/site.css:238`. *Fix:* Move the robot a little to the right or let the heading break into two lines.

### below (reads 5 of 5)

Show the name in the light at once, so that the first screen is never empty.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **below-0. Scroll and tap only** (R2, small). Today also: hover, keys. Nothing is lost: scroll goes down the shaft and tap does the rest; say "Tap" in the hint instead of "Walk the lamp". Where: The pointer turns the head and lights the moss (hands.js:16), arrow keys walk the two of them (hands.js:30), a tap sends them there, rings a bell or opens a shop window. Set it off and the bells are buttons. Checked each landing on phone and desktop and warmed the shaders asynchronously. Speed not measured.
- [x] **below-1** (clear, small, seen, words). The first screen is empty light for the first second or two: the name that should stand in (name_first is on) is not to be seen. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:159`. *Fix:* Likely the canvas is painted over it: give it --first-z: 1, or paint the canvas only once the letters are ready. S3 may have settled it: look again after that.
- [x] **below-2** (clear, small, code, finding the way). The page is 14 screens long for seven places, twice what most worlds need; the studio is half way, the apps come after eleven screens. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:151`. *Fix:* Cut the run from 1400vh to about 900vh.
- [x] **below-3** (clear, medium, seen, overlap). In Writing, two of the notes hang blank: a note loses its words while Botch and Fetch or another note stand before it, and the empty paper stays. *At:* phone, Writing. *File:* `assets/site/signs.js:101`. *Fix:* Let the pair go behind the notes on a phone, or space the notes so that none passes behind them.
- [x] **below-4** (clear, small, seen, finding the way). No menu after the first screen; Blog and Résumé come back only at the very bottom. *At:* phone and desktop, whole page. *File:* `index.html`. *Fix:* Hang a small sign with Blog and Résumé beside Sound on. *C1 checked:* All seven stops in both layouts, including the delayed opening sign. The three links fit between the talk boards on a phone and clear Sound.
- [x] **below-5** (minor, small, seen, letters). Talk and post titles are 15 px, centred in narrow signs, so a title breaks into three or four short lines. *At:* phone, Talks, Writing. *File:* `assets/site/site.css:312`. *Fix:* Make the signs 15.5rem wide and 1rem text.

### groove (reads 4 of 5)

Shorten the wordless fall at the start and keep the menu; then the talks are about four screens away instead of more than six.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (42 scripts found late).
- Recipes for this world: R1 (on a phone apps were never readable between stops).
- [x] **groove-0. Scroll and tap only** (R2, small). Today also: drag. The record turns by itself, so only the hint "Drag the record round" has to go; the Hands class can keep its taps. Where: Dragging sideways turns the record or pulls the groove wall along, a tap flicks things (hands.js:10-48). The speed buttons 33, 45 and 78 appear only when the sound is on (scene.js:146). Checked the record, labels, lists and sleeves on desktop and phone.
- [x] **groove-1** (clear, small, seen, words). After the first screen there are about four and a half screens of bare grooves before the job line, with one small note about loudspeakers near the end; a visitor who wants the résumé or the talks sees no words and no menu there. *At:* phone and desktop, the fall, between name and job. *File:* `assets/site/site.css:155-157`. *Fix:* Cut .fall from 370svh to about 150svh.
- [x] **groove-2** (clear, medium, seen, words). The first screen is black for about 3.7 s with the bio at the bottom, and the name fades in late behind the empty stage. *At:* phone and desktop, start. *File:* `_data/look.yml (name_first) and _redesign/_base/assets/site/base.css (.name-first, 0.25s delay)`. *Fix:* Show the name without delay and add the drawn record of the no-script version as a first picture. S3 may have settled it: look again after that. Kept the opening name and record visible through startup. Speed not measured.
- [x] **groove-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about 15 screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:143`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* The row sits clear of the stylus, liner notes and album covers at all twelve stops on phone and desktop.
- [x] **groove-4** (minor, small, code, words). More wordless screens later: 130svh before Writing, 60svh before the studio, 40svh before the end. *At:* phone and desktop, writing, studio, end. *File:* `assets/site/site.css:199`. *Fix:* Halve these margins.
- [x] **groove-5** (minor, small, seen, reading). On the last screen the second row of links runs off its dark ground onto brown wood and the edge of the record; amber on wood is weaker there. *At:* desktop, find me. *File:* `assets/site/site.css:251-256`. *Fix:* Keep the links in one column on the dark side or widen the shade behind them.
- [x] **groove-6** (minor, small, seen, reading). The note about the loudspeakers lies over the bright light beams of the needle and is hard to read there. *At:* phone and desktop, end of the fall. *File:* `assets/site/site.css:168`. *Fix:* Move it to the lower edge where the wall is dark.

### loom (reads 5 of 5)

Make the bio readable from the first moment, and put Blog and Résumé in the bar that stays.

- After the shared work, look again: S2 (37 scripts found late).
- Recipes for this world: R1 (on a phone apps were never readable between stops).
- [x] **loom-0. Scroll and tap only** (R2, small). Today also: drag, hover, keys. A finger probably can’t scroll here in places today. Weaving by scroll, the fuse, the snip and the two animals stay; leave out the pull and the pick glass with its button and shorten the note to 'Scroll and it weaves.' Where: Pulling at the cloth bends and tears a thread, the pick glass can be dragged, and moved with the arrow keys once it has been (hands.js:58-145); a mouse makes a draught. Snip, fuse, robot and dog are taps. Reviewed seven phone and six desktop positions. The tap check also counts controls behind the clipping edge before the shuttle reaches them.
- [x] **loom-1** (clear, small, seen, reading). Until the cloth is up the bio stands in near-black letters on a near-black ground and can't be read. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:134`. *Fix:* Light letters, or the label's pale ground, for as long as the page is not 'lit'.
- [x] **loom-2** (clear, small, seen, reading). The links on the light wood beam are hard to see on a desktop, above all the thin 'Plain page' and 'All worlds': contrast is about 3.5 to 1, less over the light grain. *At:* desktop, menu. *File:* `assets/site/site.css:807`. *Fix:* A darker beam under the links, as the phone already has, and more weight.
- [x] **loom-3** (clear, small, seen, tapping). The last links are bare text in rows about 30 px apart. *At:* phone, last label. *File:* `assets/site/site.css:408`. *Fix:* Padding of 0.5rem above and below each. S5 may have settled it: look again after that.
- [x] **loom-4** (minor, small, seen, other). The note on the phone says 'move the pick glass', but on a narrow screen there is none until the button is pressed. *At:* phone, first screen. *File:* `assets/site/hands.js:19`. *Fix:* Leave it out of the note.
- [x] **loom-5** (minor, small, seen, letters). Post and talk titles are in a fat display face whose thin strokes nearly vanish at 18 px on the red labels. *At:* phone and desktop, talks, writing. *File:* `assets/site/site.css:342`. *Fix:* Set the titles in Hind bold, keep Rozha One for the big headings.
- [x] **loom-6** (minor, small, seen, finding the way). The fixed bar at the foot offers two toys but none of the links; the menu is gone after the first screen. *At:* phone and desktop, all stops. *File:* `assets/site/site.css:417`. *Fix:* Put Blog and Résumé in that bar in place of the toys. *C1 checked:* The shared line has its own space above the woven studio title and clear of the three controls on the bottom beam. Checked eight phone and seven desktop views.

### petrichor (reads 4 of 5)

Do not take the name away again once the picture is there: the first screen needs it.

- After the shared work, look again: S2 (22 scripts found late).
- [x] **petrichor-0. Scroll and tap only** (R2, small). Today also: drag, draw or paint, hold. A tap already pours a splash and the two buttons do the rest, so drop the drag and the hold, and let a tap turn a stone by one step. Where: Dragging pours water, holding still keeps the rain off, and three round stones are turned by a circular drag (hands.js); buttons do the search and turn all stones at once. Reviewed six stops on phone and desktop.
- [x] **petrichor-1** (clear, small, seen, words). When the stone appears the name goes away, and it comes back only when the rain has crossed it, about four seconds later; in between the page shows a bare stone floor with no name. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:17`. *Fix:* Keep the plain name on the screen until the wet name can be read, or start with the name already wet.
- [x] **petrichor-2** (clear, small, seen, finding the way). The studio link is missing from the menu on a phone. *At:* phone, first screen. *File:* `assets/site/site.css:219`. *Fix:* Show all three links; there is room on the second line.
- [x] **petrichor-3** (clear, small, code, tapping). The links in lists and the menu are about 24 to 27 px high with little space, and "Coming soon to iPhone" breaks over two lines inside a sentence. *At:* phone, Menu, Talks, Writing, Studio. *File:* `assets/site/site.css:166`. *Fix:* Add padding to every link in the menu and the lists. S5 may have settled it: look again after that.
- [x] **petrichor-4** (clear, medium, seen, reading). Words that come in from below or go out at the top have no shade behind them yet: the studio heading stands white on pale stone, and the bio and the talks run across the big white letters of the name. *At:* desktop, Bio, Day job, Talks, Studio. *File:* `assets/site/scene.js:31`. *Fix:* Move the shade together with the words, or give the words a dark ground of their own.
- [x] **petrichor-5** (minor, small, seen, overlap). The fixed sound button covers the end of the hint next to it when the page moves. *At:* desktop, first screen. *File:* `assets/site/site.css:183`. *Fix:* Let the button scroll away, or keep the hints out of its corner.

### platformer (reads 4 of 5)

Take the game buttons off the phone screen and use the room for larger handwriting.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S6 (no Blog at the end), S2 (87 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 9.0 s in the rough run (M1).
- [x] **platformer-0. Scroll and tap only** (R2, small). Today also: draw or paint, keys, hold. Scrolling already plays it, so take out the four buttons, the arrow keys and the drawing and keep the taps on things; the hint on the first page has to go too. Where: A drag draws a line to walk on (pointer.js); arrow keys or four round buttons, held down, run, jump and drop (hands.js); a tap on a thing or on Botch answers.
- [x] **platformer-1** (clear, small, seen, overlap). The small figures and the pencil stand on top of the words: Botch covers part of "Chapter 1: The One Constant in Life", the pencil crosses the text about the app. *At:* phone and desktop, Writing and Studio. *File:* `assets/site/pages-way.js:77`. *Fix:* Let the figures stop beside the notes, and park the pencil outside the sheets.
- [x] **platformer-2** (clear, small, seen, overlap). Four round game buttons are fixed over the lower edge of every screen and cover the picture and the keys of the keyboard. *At:* phone, whole page. *File:* `assets/site/site.css:221`. *Fix:* Take them out, or show them only after a tap on Play.
- [x] **platformer-3** (clear, medium, seen, reading). The words are small on a phone: handwriting of about 14 px for the studio, the posts and the app, and 14 px for the conferences. *At:* phone, Studio, Talks, Writing. *File:* `assets/site/sheets.js:109`. *Fix:* Make the sheets taller on a phone and the letters at least 17 px.
- [x] **platformer-4** (clear, large, seen, words). The first picture took 9.0 s on a Mac, and a phone will take longer; until then there is squared paper, the menu and a plain name, without the bio. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:56`. *Fix:* Draw the notebook page first and build the other parts of the desk afterwards; show the bio in the page meanwhile. S3 may have settled it: look again after that. Speed not measured.
- [x] **platformer-5** (minor, small, seen, tapping). At the end "All worlds Plain page" stands in one line with a word space between, so it reads as one link; Blog is missing there. *At:* phone and desktop, End. *File:* `index.html:43`. *Fix:* Give both a note like the other links, and add Blog. S6 may have settled it: look again after that.
- [x] **platformer-6** (clear, small, code, tapping). The tape on the studio notepad crowds the two end dots into the app arrows. The two word choices also share part of the app link’s touch area. *At:* 390 × 844, stop 3. *File:* `assets/site/writing.js` and `assets/site/site.css`. *Fix:* Give each action a clear target when the writing is projected on the pad. Check all four apps. *Checked:* In Chromium at 390 × 844 all four app selections and the return to Word Game Pop have distinct targets. The badge, sketch and sheet update together in the held view too.
- [x] **platformer-7** (minor, small, seen, layout). When the page opens straight on the studio, the Sound tab and exits sit on the top edge of the heading until you touch the pad. *At:* 390 × 844, `?u=2`. *File:* `assets/site/scene.js`. *Fix:* Move the document to the same stop as the camera when holding a view. *Checked:* At 390 × 844 the direct link and a return visit both leave clear space above the heading. I checked the menu at all six stops and through the four app changes.
- [x] **platformer-8** (clear, small, seen, overlap). The red pin touches “source” on the top sheet and the blue pin obscures the punctuation on the next one. *At:* 390 × 844, Writing. *File:* `assets/site/sheets.js`. *Fix:* Keep the pins and the runner’s ledges together, just outside the first line. *Checked:* The pins stay on their ledges and clear all five articles at 320 × 568, 390 × 844 and 1440 × 900.
- [x] **platformer-9** (minor, small, seen, type). When the camera returns to the first sheet after a short held view, the pencil has written only part of the surname. *At:* 390 × 844, held photos with two warm steps. *File:* `assets/site/moment.js`. *Fix:* Complete the name in a still photo unless the shot explicitly asks for the drawing in progress. *Checked:* Read the full signature with two warm steps at the same three sizes.
- [x] **platformer-10** (clear, small, seen, reading). Plain page and All worlds run across PRANAV on a short screen. At the usual phone height the edge of Sound sits over the runner. *At:* 320 × 568 and 390 × 844, opening. *File:* `assets/site/site.css`. *Fix:* Keep the whole name and the runner clear of the opening controls. *Checked:* Both rows clear the runner, the flag and the name at 320 × 568 and 390 × 844. The eraser is fully on the paper.
- [x] **platformer-11** (minor, small, code, tapping). The two lines of the first article measure 41.5 and 41.8 px high and the second article measures 42.9 px. *At:* 320 × 568, Writing. *File:* `assets/site/site.css`. *Fix:* Increase the tap height within each sheet after the projection. *Checked:* All five articles open from their centres and fit on the sheet at both phone sizes. Each of the three shortest fragments now has at least 45.6 px of tap height.

### powder (reads 4 of 5)

Take the tray off the phone screen and put the studio’s own words back under its name.

- After the shared work, look again: S2 (38 scripts found late).
- [x] **powder-0. Scroll and tap only** (R2, small). Today also: hold, drag, swipe, keys. A tap already drops a little; without the tray, Tilt and the arrow keys a tap can pour sand, or whatever the room is made of. Where: Holding or dragging pours the material picked in the tray, Tilt and the left and right arrow keys lean the page, and the tray has to be swiped to reach its end (hand.js). Reviewed the five rooms on desktop and phone.
- [x] **powder-1** (clear, small, seen, tapping). Of the eleven materials and the sound button only about seven fit on a phone; Frost, Wind, Tilt and the only way to turn the sound on are off the screen, and nothing shows that the row can be swiped. *At:* phone, whole page. *File:* `assets/site/site.css:298`. *Fix:* Put the sound button outside the row, and show fewer materials or none on a phone.
- [x] **powder-2** (clear, small, seen, overlap). The tray is fixed over the bottom 60 px of every part and cuts through the lists of talks and posts. *At:* phone, Talks and Writing. *File:* `assets/site/site.css:290`. *Fix:* Show it only beside the name.
- [x] **powder-3** (clear, small, seen, layout). On a phone the heading "damagedCronJob Studios" is followed at once by "Word Game Pop" and four buttons; what the studio is comes only after them, with the link to it. *At:* phone, Studio. *File:* `assets/site/site.css:485`. *Fix:* Leave the order as it is in the page.
- [x] **powder-4** (clear, small, code, motion). The left and right arrow keys lean the whole page, words and links included, by up to 49 degrees, and only the opposite key or the Tilt button brings it back. *At:* desktop, whole page. *File:* `assets/site/hand.js:34`. *Fix:* Take the keys out, or let the page swing back by itself.
- [x] **powder-5** (minor, small, code, finding the way). Pranav’s job stands under the heading Talks, without a heading of its own. *At:* phone and desktop, Talks. *File:* `index.html:36`. *Fix:* Move the sentence up to the bio, or give it a heading.

### stepwell (reads 4 of 5)

Cut the walk to about half its length and keep the menu on the screen, because the talks and apps are 10 to 15 screens down.

- Recipes for this world: R1 (on a phone apps were never readable between stops).
- Slow start: 5.1 s in the rough run (M1).
- [x] **stepwell-0. Scroll and tap only** (R2, small). Today also: hover, swipe. All words and all taps stay; let the sun follow the scroll instead of the pointer and drop 'Slide sideways' from the hint. Where: The sun follows the pointer, or a finger that slides sideways, on the first screen only (scene.js:228); taps send the monkeys, throw a bomb and move the lamps.
- [x] **stepwell-1** (clear, small, seen, words). The page is 20 phone screens long. A label of words fills about half a screen of every 2.3, and three of the seven labels (The residents, Dust, Then the rain) speak only of the scene. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:94`. *Fix:* Drop those three stops or cut them to 100vh, and set the others to 150vh on phones.
- [x] **stepwell-2** (clear, small, seen, finding the way). The talks are 10 screens down, the apps about 15 and the posts about 17, and there is no menu on the way. *At:* phone, whole page. *File:* `assets/site/site.css:73`. *Fix:* Keep the stair-shaped menu fixed at the top, and put the job and the studio before the monkeys. Moved the job and studio ahead of the troop. *C1 checked:* All eleven positions checked at both sizes. The row clears the talks, kite and dates, and the last links take over beside the lamps.
- [x] **stepwell-3** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 5.1 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that. Speed not measured.
- [x] **stepwell-4** (minor, small, code, layout). Only three of the five newest posts are shown on a phone, and nothing says so. *At:* phone, Writing. *File:* `assets/site/site.css:393`. *Fix:* Show all five; the label scrolls with the page, so there is room.
- [x] **stepwell-5** (minor, small, seen, finding the way). The heading over GitHub, LinkedIn, Résumé and Blog is 'Lamps on the water'. *At:* phone and desktop, last screen. *File:* `_data/stops.yml:12`. *Fix:* Call it 'Find me' and leave the lamps to the note.
- [x] **stepwell-6** (minor, small, code, motion). The name in plain letters disappears a moment before the picture with the name is there, so the first screen is bare just when it should impress. *At:* phone and desktop, first screen. *File:* `_redesign/_kit/assets/site/kit/world.js:598`. *Fix:* Set the class `lit` only after the first drawn frame, or keep the plain name until the canvas has faded in. S3 may have settled it: look again after that.

### abyss (reads 4 of 5)

Shorten the empty water between sections and give the menu links a thumb-sized target.

- [x] **abyss-0. Scroll and tap only** (R2, small). Today also: drag, hover. Everything readable stays, because the words glow by themselves; drop "Drag to point the lamp" and let the lamp follow the last tap. Where: Pointer or finger moves the lamp (scene.js:198); a tap on the water flashes it or sets off the mine (scene.js:230, 253). Buttons do the same: Flash the lamp, Set the mine off, Lamp off, Take SEA / Wait for SEAL. Checked the descent on phone and desktop.
- [x] **abyss-1** (clear, small, seen, words). Long dark stretches with no words: two of the seven screens down the page show only sea life, two more only a line or two at the top. *At:* phone and desktop, between every section. *File:* `assets/site/site.css:68`. *Fix:* Cut the 115svh gap to about 40svh and the 44svh top padding on phones to about 20svh.
- [x] **abyss-2** (clear, small, code, tapping). Menu links are thin targets: about 25 px high, with the second row of links right under them. *At:* phone, top of the first screen. *File:* `assets/site/site.css:203`. *Fix:* Give .top a 0.6rem of vertical padding and move the exits row down by the same. S5 may have settled it: look again after that.
- [x] **abyss-3** (clear, medium, seen, finding the way). Résumé, Blog and the way home scroll away; from the talks on, the nearest link to them is at the very end. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:203`. *Fix:* Keep the menu, or a small "Menu" chip, on screen like the lamp buttons are. *C1 checked:* The three links stay clear of the SEA blocks, the talks and the lamp switch, all the way to the sea floor.
- [x] **abyss-4** (minor, small, seen, layout). The small hand or eye that marks a hint is invisible, so hints stand indented behind an empty gap. *At:* phone and desktop, every hint (first screen, talks, the bottom). *File:* `assets/site/site.css:4`. *Fix:* Set --aside-mark to var(--cold); currentColor is transparent on .seen words.
- [x] **abyss-5** (minor, small, seen, tapping). The last links stand 36 px apart line to line and are 28 px high. *At:* phone, the bottom. *File:* `assets/site/site.css:180`. *Fix:* Pad .find a to 44 px. S5 may have settled it: look again after that.

### allsides (reads 4 of 5)

Hold each section's words on screen longer, so that a stop between two sections never shows scraps alone.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (13 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **allsides-0. Scroll and tap only** (R2, small). Today also: hover. Nothing is lost; a tap still turns a piece over, only the "where you point" half of the hint goes. Where: The pieces under the pointer line up (scene.js:1177); a tap turns a piece over (scene.js:1228). Look from one side and Light the fuse are buttons. Reviewed all six stops on phone and desktop. Speed not measured.
- [x] **allsides-1** (clear, small, seen, words). The words fade out for about two thirds of a screen between sections and do not settle: stop the thumb there and you see only scraps, or the next words at a few per cent. *At:* phone and desktop, between every two sections (seen between talks and job). *File:* `assets/site/scene.js:1003`. *Fix:* Hold the words longer (fade between 0.35 and 0.5) or make the page come to rest on a section.
- [x] **allsides-2** (clear, small, seen, tapping). Menu links are 22 px high and touch the hint below them. *At:* phone, first screen. *File:* `assets/site/site.css:126`. *Fix:* Pad the links to 44 px and drop the hint a line. S5 may have settled it: look again after that.
- [x] **allsides-3** (clear, small, seen, finding the way). No menu after the first screen; Résumé comes back only in the last section, Blog only as All posts. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:126`. *Fix:* Keep the three links on a paper chip at the top. *C1 checked:* Six stops at both sizes. The line takes the right corner after the opening invitation, clear of the tilted paper, fuse and app selector.
- [x] **allsides-4** (minor, small, seen, tapping). Links under Elsewhere are 27 px high, 32 px apart line to line. *At:* phone, last section. *File:* `assets/site/site.css:118`. *Fix:* Raise the padding to 0.6em. S5 may have settled it: look again after that.
- [x] **allsides-5** (minor, medium, code, motion). The page first shows a normal column of all the words, then throws it away: name and menu jump from the top to the lower third while you read. *At:* phone and desktop, first seconds. *File:* `assets/site/site.css:251`. *Fix:* Lay the first screen out as in the picture from the start (sentence and menu at the bottom). S7 may have settled it: look again after that.
- [x] **allsides-6** (minor, small, seen, finding the way). Two rows of Blog, Résumé and Studio appear when the upper edge of the first row is less than a pixel above the window. *At:* 390 × 844, before the scene arrives, 239 px down the page. *File:* `_base/assets/site/site-menu.js`. *Fix:* Use the same one-pixel rounding allowance on all four edges. Keep the extra line when the first row is clipped. *Checked:* The single original row remains at 239 px on the phone and 526 px on the desktop. One pixel farther on, the shared line takes over.

### asleep (reads 5 of 5)

Stop sliding the words out of the screen: fade them, so a stop anywhere shows whole lines.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (12 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **asleep-0. Scroll and tap only** (R2, small). Today also: drag, hover. Nothing is lost; a tap already makes the fur ripple, so change the hint from "stroke" to "touch". Where: A stroke with pointer or finger combs the fur (scene.js:1010); a tap makes it twitch or lights the bomb (scene.js:1043). Light the fuse is a button. Tap for ripples. Speed not measured.
- [x] **asleep-1** (clear, small, seen, overlap). The words slide sideways with the camera, so over roughly two fifths of the way down they are pushed to one side and cut off at the edge of the screen; talk titles and the job line cannot be read there. *At:* phone and desktop, talks, job (three of seven screens on the phone). *File:* `assets/site/scene.js:773`. *Fix:* Fade the words out and in instead of sliding them, or hold tx at 0 until the scene is halfway to the next stop.
- [x] **asleep-2** (clear, small, seen, tapping). Menu and last links are 24 to 28 px high, 33 px apart line to line. *At:* phone, first screen, Elsewhere. *File:* `assets/site/site.css:125`. *Fix:* Pad the links to 44 px. S5 may have settled it: look again after that.
- [x] **asleep-3** (clear, small, seen, finding the way). No menu after the first screen; Résumé comes back only in the last section, Blog only as All posts. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:133`. *Fix:* Keep the three links on a dark chip at the top. *C1 checked:* The three opening links stay together. A dark strip takes over above the sleeping cat, clear of the fuse, talks, posts and Elsewhere at all six stops on phone and desktop.
- [x] **asleep-4** (minor, small, seen, layout). While they slide, the dark ground behind the words shows as a box with hard upright edges over the fur. *At:* phone, talks, job. *File:* `assets/site/site.css:154`. *Fix:* Make the ground as wide as the screen, or soften its sides too.
- [x] **asleep-5** (minor, medium, code, motion). First comes a full plain page, then the picture throws it away: name and menu move from the top to the lower third. *At:* phone and desktop, first two seconds. *File:* `assets/site/site.css:236`. *Fix:* Set the first screen as in the picture from the start. S7 may have settled it: look again after that.

### atlas (reads 5 of 5)

Fold the tool rule away on phones; it takes an eighth of every screen for things most visitors came past.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **atlas-0. Scroll and tap only** (R2, medium). Today also: drag, type, slider. Scroll and tap keep every word and link; keep Surprise me as the one button and move typing, sun, sea and drag to a separate play page. Where: Typing a word raises it as land (scene.js:548, form .ask); a sideways drag shifts the map (scene.js:640); two sliders set sun and sea (index.html .gear); a tap sends water down a mountain; Surprise me, Rain and Whole map are buttons. The play controls stay in _src pending C3. Speed not measured.
- [x] **atlas-1** (clear, small, seen, overlap). The tool rule is fixed at the bottom and covers about 110 px of every phone screen, with nine controls on it; words pass behind it all the way. *At:* phone, whole page. *File:* `assets/site/site.css:208`. *Fix:* Show the rule only at Open sea, or fold it to one button.
- [x] **atlas-2** (clear, small, seen, words). The name is not on the first screen until the land has been drawn: for that time there is only sea, so nobody knows whose site it is. *At:* phone and desktop, first screen. *File:* `_data/look.yml`. *Fix:* Ask for name_first: true, or print the name on the empty sea in the map's lettering. S3 may have settled it: look again after that.
- [x] **atlas-3** (clear, small, seen, words). A screen called Open sea comes before anything about Pranav and is empty unless a word is typed. *At:* phone and desktop, second screen. *File:* `index.html`. *Fix:* Raise one word there by itself (as the pictures with MANGO show) or move it to the end.
- [x] **atlas-4** (minor, small, seen, layout). On a desktop the arrows for the next app stand under the card, touching its frame and lying on the ice drawing. *At:* desktop, Word Game Pop. *File:* `index.html`. *Fix:* Put the arrows inside the card, beside "See the game".
- [x] **atlas-5** (minor, medium, seen, motion). Land under the talks and posts is drawn late: on the way down the titles float on bare sea for more than a second, then the ground changes under them. *At:* phone, By day, Things I've written. *File:* `assets/site/land.js:124`. *Fix:* Draw the next part of the map before it comes on screen.

### autoroute (reads 4 of 5)

Let each section stand still and whole for a stretch of the scroll, so that no line is cut at the edge.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **autoroute-0. Scroll and tap only** (R2, small). Today also: drag, hover. A finger probably can’t scroll here in places today. Scroll and tap keep all words; dropping the drag also frees the finger to scroll everywhere. Keep Overload it and Plug in the rest. Where: Parts of the board and letter tiles can be dragged (hands.js:103, 45); a tap cuts a wire, sets off the bomb or nudges a part. Overload it, Plug in the rest, Bridge the cut and Put the parts back are buttons. Speed not measured.
- [x] **autoroute-1** (clear, small, likely, finding the way). A swipe that starts on a part of the board picks the part up instead of scrolling; parts fill most of a phone screen. *At:* phone, whole page. *File:* `assets/site/hands.js:131`. *Fix:* Take the drag out for touch; leave tap only.
- [x] **autoroute-2** (clear, small, seen, reading). First letters and line ends of the post titles lie on the rows of light pads round the memory chip, and bright lines cross between the titles. *At:* phone, Blog. *File:* `assets/site/board.js:46`. *Fix:* Set the list in by 12 px on each side, or stop the pads behind it.
- [x] **autoroute-3** (clear, medium, seen, overlap). Words lie on a tilted board and slide with the camera, so between two sections their ends are cut off at the edge of the screen (studio and app on a phone, studio and talks on a desktop). *At:* phone and desktop, studio, Word Game Pop, talks. *File:* `assets/site/stage.js:152`. *Fix:* Hold the camera at each section for part of the scroll, or let the page come to rest on sections.
- [x] **autoroute-4** (minor, small, seen, layout). The last line of the hint falls off the bottom of the first screen, even with no browser bar. *At:* phone, first screen. *File:* `assets/site/board.js:41`. *Fix:* Shorten the hint to its first sentence or move it up.
- [x] **autoroute-5** (minor, small, seen, tapping). Menu and exits stand in two rows of thin type close together, the second out of line with the first. *At:* phone, top. *File:* `assets/site/site.css:633`. *Fix:* Set the exits flush left under the menu with 10 px more space. S5 may have settled it: look again after that.
- [x] **autoroute-6** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.
- [x] **autoroute-7** (minor, small, code, tapping). The tilt of the board shrinks All worlds to 43.7 px and Plain page and Front page to 43.8 px at the sixth stop. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Allow for the extra tilt of the last panel when sizing these links. *Checked:* The touch round passed at 390 × 844, including all three exits.
- [x] **autoroute-8** (clear, small, code, tapping). At a shorter height the final Blog link extends below the glass, and the five socket labels are too shallow to tap comfortably. X has the narrowest target. *At:* 320 × 568 and 393 × 702, last panel. *File:* `assets/site/board.js` and `assets/site/site.css`. *Fix:* Centre the camera on the occupied part of the board and grow the targets around the sockets. *Checked:* Measured 11 camera positions at each of 21 screen sizes. Every link centre hit its own target, with at least 44.8 px of height and 50 px of width.

### bricks (reads 4 of 5)

Keep the words on the booklet longer: a visitor who stops at random meets blank paper one time in three.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still), R5 (blur that Safari leaves out).
- Slow start: 7.3 s in the rough run (M1).
- [x] **bricks-0. Scroll and tap only** (R2, medium). Today also: drag, draw or paint, type, hover, keys. A finger probably can’t scroll here in places today. Scroll and tap keep all words and all the changes of the build; move pulling, drawing and typing to a separate play page. Where: Bricks can be pulled out and placed, the table turned and white tiles drawn on by dragging (bricks/hand.js:255-318), words typed on the typewriter (index.html, data-type), keys move a held brick (hand.js:292). Tip it over, Sort it, Turn it, Launch the rocket, Make them jump and Set it off are buttons.
- [x] **bricks-1** (clear, small, seen, reading). Dark menu words run over black and grey bricks while things are rebuilt, and on a small phone over the wall of bricks all the time; the second row vanishes. *At:* phone, whole page. *File:* `assets/site/site.css:100`. *Fix:* Give the two rows a light ground, or white halo.
- [x] **bricks-2** (clear, small, seen, finding the way). On a small phone the post list is a scroll box inside the page: the last post is cut in half and faded, and a finger that starts there scrolls the list, not the page. *At:* phone, Writing (360 x 640, and with the browser's bars). *File:* `assets/site/site.css:182`. *Fix:* Show four posts at full height and let All posts do the rest.
- [x] **bricks-3** (clear, medium, seen, words). The booklet that carries the words is blank or turning its page for a large part of the way: two of six screens on the way down, and the talks were never caught readable. *At:* phone and desktop, between job, talks and writing. *File:* `assets/site/site.css:120`. *Fix:* Shorten each act from 230svh to about 150svh and turn the page faster. Speed not measured.
- [x] **bricks-4** (minor, small, seen, layout). Three rows of links and buttons at the top, the third out of line with the others. *At:* phone, top. *File:* `assets/site/site.css:562`. *Fix:* Move the brick buttons to the bottom edge, exits flush left.
- [x] **bricks-5** (minor, small, seen, letters). In the stud typeface a capital W looks like a square U with a stroke, so "Writing", "Word" and "AWS" are puzzling at first. *At:* phone and desktop, headings. *File:* `assets/site/type/type.css:4`. *Fix:* Redraw W with slanted or lower middle strokes.
- [x] **bricks-6** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.

### carryon (reads 5 of 5)

Keep Blog and Résumé on screen all the way; the words themselves are easy to read already.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu), S2 (32 scripts found late).
- [x] **carryon-0. Scroll and tap only** (R2, small). Today also: drag, hover. All words stay; let the case turn a little with the scroll and the glass go to where one taps, and drop the drag. Where: Dragging turns the suitcase (hands.js:12), the pointer or finger carries the magnifying glass over the laptop, a tap names a thing in the case. All / Soft / Mixed / Metal, Stop the belt and Light the fuse are buttons. Speed not measured.
- [x] **carryon-1** (clear, small, seen, tapping). Menu links are 27 px high with the exits straight under them, and the last links are 33 px from line to line. *At:* phone, top, Find me. *File:* `assets/site/site.css:152`. *Fix:* Pad them to 44 px. S5 may have settled it: look again after that.
- [x] **carryon-2** (clear, small, seen, words). Before the picture there is a white hole of 600 px on a phone, almost the whole window on a desktop. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:85`. *Fix:* Draw the empty case as an outline in the page itself, with the name in it. S3 may have settled it: look again after that.
- [x] **carryon-3** (clear, small, seen, finding the way). No menu after the first screen; Blog and Résumé come back only at the very end, six to eight screens down. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:238`. *Fix:* Keep Blog and Résumé beside Sound on, which stays anyway. *C1 checked:* All six views verified. The row clears the city labels, GEAR blocks and even the letters made from the contents of the tray.
- [x] **carryon-4** (minor, small, seen, overlap). The fixed Sound on button lies over the bags and their labels. *At:* phone, talks, studio, writing. *File:* `assets/site/site.css:249`. *Fix:* Move it to the lower right corner, or let it go with the page.
- [x] **carryon-5** (minor, medium, seen, overlap). On a desktop the words ride sideways with the belt and are cut off at the edge of the window between two sections. *At:* desktop, job, talks. *File:* `assets/site/site.css:71`. *Fix:* Let the belt come to rest on each section.

### cave (reads 4 of 5)

Keep each place still for longer, because on a phone the talks slide out of the side of the screen while you read them.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still), R5 (blur that Safari leaves out).
- Slow start: 5.1 s in the rough run (M1).
- [x] **cave-0. Scroll and tap only** (R2, small). Today also: drag, hold, draw or paint, hover. Scrolling already carries the lamp and makes the animals run; let a tap set the lamp down there and leave the hand print on a tap, and drop the hints about moving, holding and the wet clay. Where: The lamp follows the mouse or a finger, holding for 0.65 s leaves a hand print, dragging draws finger marks in the clay (fingers.js, ending.js, writing.js). Speed not measured.
- [x] **cave-1** (clear, small, seen, reading). The wall moves sideways while the page scrolls, and the words stand still for only about a quarter of each stop (55 of 210 svh). In between the lists are cut off at the edge of a phone: two of the eight frames show half of the talks, once cut at the right and once at the left. *At:* phone, day job, talks. *File:* `assets/site/tour.js:23`. *Fix:* Raise `rest` from 0.13 to about 0.3, so that the walk between two places is short and quick.
- [x] **cave-2** (clear, small, code, finding the way). After the first screen there is no way to the résumé: the menu scrolls away and the last links hold GitHub, LinkedIn, X, All worlds, Plain page and Back to the name. *At:* phone and desktop, last stop. *File:* `index.html:46`. *Fix:* Add Résumé and Blog to the last links, or keep the menu fixed. S6 may have settled it: look again after that.
- [x] **cave-3** (clear, small, seen, tapping). The last links stand in rows 24 px apart, each about 24 px high. *At:* phone, last stop. *File:* `assets/site/site.css:74`. *Fix:* Give .links a a padding of 0.6em 0 and display: inline-block. S5 may have settled it: look again after that.
- [x] **cave-4** (minor, small, seen, tapping). The talks and posts are single lines of 16 px text with their dates close under them; the links are about 24 px high. *At:* phone, talks, writing. *File:* `assets/site/site.css:66`. *Fix:* Make each list item one link with 0.5em padding. S5 may have settled it: look again after that.
- [x] **cave-5** (minor, small, seen, reading). On a wide screen the V of PRANAV stands half in the dark until somebody moves the lamp. *At:* desktop, first screen. *File:* `assets/site/layout.js:12`. *Fix:* Rest the lamp nearer the middle of the name or make the room light a little stronger on the first stop.

### colony (reads 4 of 5)

Cut the tour to the stops that say something about Pranav, because the posts are 22 screens down.

- After the shared work, look again: S5 (top links lie on the menu).
- Slow start: 12.4 s in the rough run (M1).
- [x] **colony-0. Scroll and tap only** (R2, small). Today also: hover, drag. All the other stops already work by tapping the ground, an ant or the bomb; let a tap scatter the letters and reword the first hint. Where: Moving a mouse or a finger over the leaves scatters the ants that spell the name (tour.js pointermove). Speed not measured.
- [x] **colony-1** (clear, small, seen, words). The first screen has no word on who this is: only the name and 'Every letter is ants carrying leaves'. The bio is on a card about two screens further down. *At:* phone and desktop, first screen. *File:* `index.html:19`. *Fix:* Put the bio in the white box at the bottom of the first screen, above the hint. S3 may have settled it: look again after that.
- [x] **colony-2** (clear, small, seen, tapping). The two rows of white labels at the top touch each other, so Résumé and Plain page, or the studio and Sound on, are one block for a thumb. *At:* phone, first screen. *File:* `assets/site/site.css:424`. *Fix:* --exits-top: 58px. S5 may have settled it: look again after that.
- [x] **colony-3** (clear, medium, code, finding the way). The page is about 30 phone screens long with 13 stops, and 7 of them say nothing about Pranav. The talks are about 9 screens down, the studio 18, the posts 22, and the menu has scrolled away. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:81`. *Fix:* Cut .stop from 230vh to 130vh, leave out four or five of the ant stops, and keep the menu fixed. Shortened the main trail to eight stops. A button brings back the other five. *C1 checked:* Checked 14 views at each size, including the five extra ant stops. The row leaves the count, the talk titles and the studio arrows in reach.
- [x] **colony-4** (minor, small, seen, letters). The little eye or hand before a note stands about 10 px above its first line. *At:* phone and desktop, day job, studio, writing. *File:* `assets/site/site.css:169`. *Fix:* Set --aside-pad-y on .ant to its padding (0.8rem, 0.6rem on a phone).
- [x] **colony-5** (minor, small, seen, overlap). The counter 'Year four, 170 animals in view' lies on the lower edge of the studio's card. *At:* desktop, studio. *File:* `assets/site/site.css:215`. *Fix:* Move the counter to the other side of the card.

### erased (reads 4 of 5)

On a desktop, rub the paper clean behind the words so that they no longer stand on the remains of the name.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **erased-0. Scroll and tap only** (R2, small). Today also: drag, draw or paint, hover. The scenes redraw themselves while one scrolls, and 'Light it', 'Show what was rubbed out' and 'Keep the drawing' are taps; take out the Rub / Draw / Blue switch and the pointer strokes. Where: Moving the mouse, or a finger pressed and moved, rubs the charcoal out; with Draw or Blue chosen it draws (erased/assets/site/scene.js:811-843). Speed not measured.
- [x] **erased-1** (clear, small, seen, reading). On a desktop the words stand on the remains of the big charcoal name: 'damagedCronJob Studios' and its first lines, and 'Writing' with the first post, run through grey letters and black stumps of PRANAV. *At:* desktop, studio, day job and writing. *File:* `assets/site/site.css:138`. *Fix:* Rub the sheet clean behind the block of words, as the phone does below the name, or set the block lower than the name.
- [x] **erased-2** (clear, small, seen, overlap). Before the drawing is up the tail of the g in Garg covers part of the bio ('games'). *At:* desktop, first screen while loading, and for good where there is no WebGL. *File:* `assets/site/site.css:231`. *Fix:* Line height 1 or a larger bottom margin; the typeface is also blown up to 117 percent.
- [x] **erased-3** (minor, small, code, tapping). Blog, Résumé and the studio are 24 px high lines of text, with the bio 9 px above them. *At:* phone, first screen. *File:* `assets/site/site.css:126`. *Fix:* Padding of about 0.6em above and below on the links in .intro nav and .row. S5 may have settled it: look again after that.
- [x] **erased-4** (minor, small, code, letters). Headings and the bio ask for weight 700, but the typeface comes in one weight, so the browser thickens the letters itself; the big name looks blobby where the strokes meet. *At:* phone and desktop, all headings. *File:* `assets/site/site.css:56`. *Fix:* Ask for weight 400 and add font-synthesis: none, as glass does.
- [x] **erased-5** (minor, small, seen, other). The switch Rub / Draw / Blue stays on the screen all the way down, and nothing on the page says what it is for. *At:* phone and desktop, whole page. *File:* `index.html`. *Fix:* Take it out with the strokes, or give it one line of explanation.
- [x] **erased-6** (minor, small, seen, words). On the way from the studio to the day job there is a full phone screen with only smudges and no word. *At:* phone, between studio and day job. *File:* `assets/site/site.css:131`. *Fix:* Stops of 140svh in place of 175svh.

### goldleaf (reads 5 of 5)

Put the talks as real text in the panel under the picture and make the link row taller; the rest is ready to show.

- After the shared work, look again: S7 (layout swaps under the reader).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **goldleaf-0. Scroll and tap only** (R2, small). Today also: hover. Everything stays; the mouse-only hint "Point at a book" already has a touch version. Where: The pointer tilts the light and the goose reads whichever book you point at (scene.js:15-68); on touch the goose reads by itself. Tapping the animals makes them move (scene.js:41-51). Speed not measured.
- [x] **goldleaf-1** (clear, small, code, tapping). The five links under the bio are plain lines of text about 22 px high with 2 px between rows, so a thumb needs care. *At:* phone, first and last stop. *File:* `assets/site/site.css:131-135`. *Fix:* Give .go a a padding of 0.6em 0 and take it back with a negative margin. S5 may have settled it: look again after that.
- [x] **goldleaf-2** (clear, small, seen, reading). The talks are on small cloths in the picture and can be read only close to the stop; half a screen earlier they are a few pixels high, while the text panel below has only one line and lots of free space. *At:* phone and desktop, talks. *File:* `assets/site/sheet.js:132`. *Fix:* List the talks in the vellum panel under "Now and then I give a talk" as .rest already does from the fourth talk on.
- [x] **goldleaf-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about 11 screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:96`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* Both sizes keep the row off the gilt cards. On the phone it fits beside the app copy, clear of the picker.
- [x] **goldleaf-4** (minor, small, seen, overlap). On the way to the shelf the titles of the top row stick out above the painted frame, over the border, cut from their books. *At:* desktop, writing, while walking in. *File:* `assets/site/site.css:167`. *Fix:* Clip .books and .cloths to the picture box (clip-path from state.L.box).
- [x] **goldleaf-5** (minor, small, likely, motion). Before the picture starts, the plain version of the page can flash up and vanish, because its look is the default until goldleaf.js adds .deep. *At:* phone and desktop, start. *File:* `assets/site/goldleaf.js (root.classList.add('deep'))`. *Fix:* Add the class in a one-line script in the head, as other worlds do with .js. S7 may have settled it: look again after that.

### halflight (reads 4 of 5)

Let each poster stand still for longer: now a visitor often meets it half out of the picture.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu).
- [x] **halflight-0. Scroll and tap only** (R2, small). Today also: hover, drag, keys. The light wanders by itself when nobody points; keep that and let a tap put the light down, and take the Mirror button away on touch screens. Where: The pointer, or a finger moved sideways, carries a patch of light that turns the drawing real (scene.js:597-637); the Mirror button lets the arrow keys do it (scene.js:674-711). Speed not measured.
- [x] **halflight-1** (clear, small, seen, layout). The posters stand still for less than a third of their stop (about 0.8 of 2.6 screens); after that they slide off, and the studio poster was met with its left part cut away, words and links included, in picture 4 on a phone and in pictures 3 and 4 on a desktop. *At:* phone and desktop, studio, also job and writing. *File:* `assets/site/scene.js:275`. *Fix:* Raise TURN from 0.3 to about 0.6, or shorten .stop to 160vh.
- [x] **halflight-2** (clear, small, seen, words). The first second shows only cream paper with a menu: no name, no sign of loading. *At:* phone and desktop, start. *File:* `assets/site/site.css:278`. *Fix:* Drop the 1.5 s wait (.slow) so that the drawn stand-in with the name is there at once, or set name_first. S3 may have settled it: look again after that.
- [x] **halflight-3** (clear, small, code, tapping). On the news stand the blog titles are about 20 px high lines with 8 px between them. *At:* phone, writing. *File:* `assets/site/site.css:195`. *Fix:* More line height and margin; there is free room on the stand.
- [x] **halflight-4** (minor, small, code, other). The Mirror button does nothing a phone visitor can understand: it waits for arrow keys, and the only explanation goes to screen readers. *At:* phone, whole page. *File:* `assets/site/scene.js:674-689`. *Fix:* Hide it where there is no hover, or let it start the light wandering.
- [x] **halflight-5** (minor, small, code, tapping). The menu chips are about 29 px high and 5 px apart, and "Plain page" and "All worlds" start 4 px above their lower edge. *At:* phone, top. *File:* `assets/site/site.css:230 and 592`. *Fix:* Padding 0.65rem on the chips and the exits 8 px lower. S5 may have settled it: look again after that.

### kingdom (reads 5 of 5)

Write the name once in plain letters on the first cloud and keep the menu; very readable and lively otherwise.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **kingdom-0. Scroll and tap only** (R2, small). Today also: hover. All of it is scroll and tap already; if the game part is to go, remove .tools and the first hint and leave the town alive. Where: Everything works by tap: tap the land to build and the sea to raise an island, or switch the tap to Storm or Dragon (scene.js:402-440). The mouse only shows which tile is meant. Speed not measured.
- [x] **kingdom-1** (clear, small, seen, overlap). The bar Build, Storm, Dragon stays fixed at the bottom and covers the words that scroll past, here the last talk and its place. *At:* phone, talks, posts. *File:* `assets/site/site.css:220`. *Fix:* Hide it while a cloud with words is under it, or show it only on the first and last stop.
- [x] **kingdom-2** (clear, small, seen, reading). The name is built as slanted battlements half covered by houses, hedges and a sleeper's Zs; on a phone PRANAV is hard to make out, and no plain name stands anywhere on the first screen. *At:* phone, start. *File:* `index.html (h1.name, hidden for the eye)`. *Fix:* Put the name as text above the bio on the first cloud.
- [x] **kingdom-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about eight screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:40`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* Five stops at both sizes. The shared line sits above the castle, game switcher, talk titles and post links.
- [x] **kingdom-4** (minor, small, seen, layout). The menu cloud is crowded on a phone: Sound on hangs directly under Blog, and Plain page and All worlds stand a few pixels lower and overlap the lower edge of the studio link. *At:* phone, top. *File:* `assets/site/site.css:271-275 and 564`. *Fix:* Move Sound on to the corner of the picture and the exits to 47px. S5 may have settled it: look again after that.
- [x] **kingdom-5** (minor, small, code, other). A tap anywhere beside the words builds or destroys something, so a visitor who only wants to stop the scroll with a finger changes the picture. *At:* phone, whole page. *File:* `assets/site/scene.js (addEventListener click)`. *Fix:* Harmless; take it away if the game part goes.

### kitchen (reads 5 of 5)

Pour the name faster; the page is very easy to read and shows its picture almost at once.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R5 (blur that Safari leaves out).
- [x] **kitchen-0. Scroll and tap only** (R2, small). Today also: hold, drag, hover. A finger probably can’t scroll here in places today. The buttons do nearly everything by tap already; drop the hold to pour and its hint. The pan fills most of the first phone screen, and a finger that rests there for 160 ms before it moves pours instead of scrolling (scene.js:863 and 969). Where: Holding a finger in the pan pours batter where it moves (kitchen/scene.js:849-873, 967-1000); moving stirs the soup, wipes the last table and swings the salt; the knife follows the mouse. Speed not measured.
- [x] **kitchen-1** (clear, small, seen, words). The name takes several seconds to be poured, and until then no name stands on the page. *At:* phone and desktop, start. *File:* `assets/site/kitchen/pan.js:379`. *Fix:* Raise speed from 34 to about 70, or start with PRANAV already in the pan. S3 may have settled it: look again after that.
- [x] **kitchen-2** (clear, small, code, motion). A finger that rests in the pan before it moves pours batter and the page does not scroll. *At:* phone, start. *File:* `assets/site/scene.js:863 and 969`. *Fix:* Pour with the button only on touch screens.
- [x] **kitchen-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about six and a half screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:313`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* Five stops at each size. The links clear the pan controls, soup, order cards, cutting board and final plate. On a stacked board the knife enters alongside the ingredient.
- [x] **kitchen-4** (minor, small, seen, layout). Six buttons and a hint fill the space under the bio, and the hint touches the lower row of buttons. *At:* phone, start. *File:* `assets/site/site.css:595`. *Fix:* Leave Flip, Pour and Sound, and give the hint 8 px more.
- [x] **kitchen-5** (minor, small, code, tapping). On phones 376 to 410 px wide "All worlds" begins 8 px above the lower edge of Résumé and lies on top of it. *At:* phone, top. *File:* `assets/site/site.css:881`. *Fix:* --exits-top: 50px. S5 may have settled it: look again after that.

### latecolour (reads 4 of 5)

Keep the words on their boards for longer: now most of the way down shows empty signs.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S6 (no Blog at the end).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **latecolour-0. Scroll and tap only** (R2, small). Today also: drag, hover. Scrolling smears the colours as well, so the drag and its hint can go; tap and the button "Let the cat catch it" stay. Where: Dragging pulls the colours away from the lines, a passing mouse kicks things over and a tap slaps the print (scene.js:749-803). Speed not measured.
- [x] **latecolour-1** (clear, small, seen, words). The words fade out a third of a stop away from their place, and the boards, the laundry and the wall are then blank: in four of the five phone pictures between the first and the last screen there is not a word on the page, and no talk was readable in any of them. *At:* phone and desktop, talks and writing. *File:* `assets/site/scene.js:498 and 431`. *Fix:* Fade between 0.46 and 0.4 instead of 0.34 and 0.16, and shorten the stops to about 150svh.
- [x] **latecolour-2** (clear, small, seen, reading). At the start the drips of blue and violet run behind the menu, and dark Résumé and Plain page are hard to pick out until the colours have settled. *At:* phone and desktop, start. *File:* `assets/site/site.css:81`. *Fix:* A strip of paper colour behind .top, as the frame has on the other screens.
- [x] **latecolour-3** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about nine and a half screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:81`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* All five views leave the row in the margin. The three moon links are slightly taller so their moving boxes clear the phone tap check.
- [x] **latecolour-4** (minor, small, seen, letters). In the headings "damagedCronJob Studios" and "Word Game Pop" the heavy letters touch each other and close up. *At:* phone and desktop, studio. *File:* `assets/site/site.css:178-194`. *Fix:* Take the negative letter spacing away (-0.035em and -0.02em).
- [x] **latecolour-5** (minor, medium, code, finding the way). There is no Blog link among the links at the end. *At:* phone and desktop, find me. *File:* `index.html:41`. *Fix:* Add a fifth lit window for the blog. S6 may have settled it: look again after that.
- [x] **latecolour-6** (minor, small, seen, finding the way). Before the inks start, Studio wraps under Blog and Résumé. The shared row then appears a second time beside the first two talks. *At:* phone, still print. *File:* `assets/site/site.css`. *Fix:* Keep the opening destinations together and put Plain page and All worlds on the next line. At 320 and 390 px the three links share the first line with the two exits below. Checked in six viewports.
- [x] **latecolour-7** (minor, small, seen, layout). The bottom of the sideways print cuts the introduction through its first line. *At:* 844 × 390, before the inks start. *File:* `assets/site/site.css`. *Fix:* Put the bio beside the two-line name on short sheets. The short sheet now keeps the full name and introduction in view from 512 × 320 to 844 × 390.

### longcount (reads 4 of 5)

Set the running text in normal small letters.

- [x] **longcount-0. Scroll and tap only** (R2, small). Today also: drag, type, hover. Scrolling turns the wheels, and water, bomb and sound stay; take out the drag and the birthday box with their note. Where: A wheel can be dragged to any day (hands.js:67-125), a birthday typed into a date box (scene.js), and a mouse on a post turns the wheels back to its day (scene.js:40). Water, bomb and sound are taps. Checked every stop on phone and desktop, including the water and fuse signs. Speed not measured.
- [x] **longcount-1** (clear, small, code, tapping). The menu's links are text about 27 px high, the bar round them doesn't count as part of the link. *At:* phone, menu. *File:* `assets/site/site.css:69`. *Fix:* Let the links fill the height of the bar. S5 may have settled it: look again after that.
- [x] **longcount-2** (clear, small, seen, reading). Signs fade in and out over the busy stone: the talks were caught on a desktop at a stage where nothing on the sign can be read, and one place in seven has no words at all. *At:* phone and desktop, talks, between the stops. *File:* `assets/site/view.js:205`. *Fix:* Hold the sign for longer and fade within a few per cent of the way.
- [x] **longcount-3** (clear, medium, seen, letters). All text is set in small capitals, running text, post titles and notes too, so there are no word shapes to read by; paragraphs are slow and the notes, at about 13 px, hard to make out. *At:* phone and desktop, every sign. *File:* `assets/site/site.css:12`. *Fix:* Alegreya Sans with small letters for running text, small capitals for headings and the menu only.
- [x] **longcount-4** (minor, small, seen, layout). Two bars stay on the phone at all times, 48 px on top and 77 px at the foot, a seventh of the screen; the lower one shows a Maya date and the button for the water. *At:* phone, all stops. *File:* `assets/site/site.css:288`. *Fix:* Only the sound in a corner; the date can go on the signs.
- [x] **longcount-5** (minor, small, seen, words). Until the picture is up the bio's sign has an empty lower half, where the note will come. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:419`. *Fix:* Leave the note out of the layout until then.

### mainframe (reads 4 of 5)

Show the name in plain letters from the first moment, and shorten the empty streets.

- After the shared work, look again: S2 (31 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **mainframe-0. Scroll and tap only** (R2, small). Today also: type, keys. The ride, the painting tap and the fuse stay; the search box is useful but can be left out of a scroll-and-tap version without losing a word. Where: A typed word sends the dog to the line in the posts that holds it (search.js), and any key makes towers flash (hands.js:37). A tap on the street paints the city in other colours. Reviewed the ride at every stop on phone and desktop, plus the page with scripts or 3D unavailable. Speed not measured.
- [x] **mainframe-1** (clear, small, seen, reading). On a phone the name can't be read at the start: when the page comes, and still 2.5 s after the picture, it is a small, blurred glow on the monitor, and it stands nowhere in words. *At:* phone, first screen. *File:* `assets/site/site.css:69`. *Fix:* Keep the heading in plain letters above the bio until the ride has reached the city.
- [x] **mainframe-2** (clear, small, seen, words). Between the stops lie 120vh with no words. Two of seven places on the phone, and two on a desktop, show only streets, and the talks were in none of the pictures; the page is about 12 screens long. *At:* phone and desktop, talks, writing. *File:* `assets/site/site.css:38`. *Fix:* Cut the gap to about 60vh.
- [x] **mainframe-3** (clear, small, seen, reading). The words on a phone have no ground of their own: the studio's lines run across the robot, the dog and bright light trails, the line about Pranav’s job across a thick yellow lane. *At:* phone, job, studio. *File:* `assets/site/site.css:40`. *Fix:* A dark ground behind each block of words on a phone.
- [x] **mainframe-4** (minor, small, seen, overlap). 'Sound on' is fixed at the upper right of the phone, and long post titles and the studio's words pass under it. On a desktop the note about the towers slides under it. *At:* phone and desktop, all stops. *File:* `assets/site/site.css:368`. *Fix:* At the foot of the page, or as a small sign in the corner.
- [x] **mainframe-5** (minor, small, seen, letters). In running text the square typeface draws the accents of 'Résumé' as flat bars and the capitals C and J of 'CronJob' as odd shapes. *At:* phone and desktop, links, studio. *File:* `assets/site/type/tektur.woff2`. *Fix:* A plainer face for running text and links, Tektur for headings.

### mountain (reads 4 of 5)

Shorten the empty climbs between the stops and make 'Find me' the last screen.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (18 scripts found late).
- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **mountain-1** (clear, small, seen, words). The phone page is 16,749 px, about 20 screens, and most of it has no words: of seven places down the page three show only cloth and a fourth only 'Go round again'. The posts and the apps could be read in none of the pictures, on a phone or a desktop. *At:* phone and desktop, between all stops. *File:* `assets/site/site.css:209`. *Fix:* Cut the ways between stops from 112vh and 190vh to about 50vh. Checked the still stops on desktop and phone and the first paint with scripts delayed. Speed not measured.
- [x] **mountain-2** (clear, small, seen, finding the way). The links are not at the end. After 'Find me' come about four more screens without a word of Pranav’s, so whoever goes to the very bottom for the links finds one line and none of them. *At:* phone and desktop, the last screens. *File:* `assets/site/site.css:219`. *Fix:* Put 'Find me' last, or repeat the links on the last screen, and cut 420vh to about 150vh.
- [x] **mountain-3** (clear, small, code, finding the way). Whoever keeps scrolling at the bottom is thrown back to the top of the page without asking. *At:* phone and desktop, the end. *File:* `assets/site/hands.js:177`. *Fix:* Do it only on a tap on 'Go round again'.
- [x] **mountain-4** (minor, small, seen, finding the way). Talks, posts and the last links have no underline or other mark, and a phone has no hover, so nothing shows that they can be tapped. *At:* phone, talks, writing, find me. *File:* `assets/site/site.css:76`. *Fix:* A thin underline on them.
- [x] **mountain-5** (minor, small, seen, motion). 2.5 s after the picture came the name still reads 'PRAN GAR', with half of its letters lying down. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:242`. *Fix:* Let the name stand up within a second.

### naturalia (reads 4 of 5)

Give the talks the full width of a phone and shorten the way to them.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (29 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **naturalia-0. Scroll and tap only** (R2, small). Today also: drag, hold, draw or paint, hover. The plates, the lizard, a tap on an animal and the fruit stay; the lens already moves by itself on the copper, so only two notes need new words ('Take hold...', 'Rub off the ink'). Where: Dragging turns the animals of the name and of the other plates, a long press or a mouse brings out a magnifying glass, moving over the copper rubs the ink off, moving over the last page draws in the marbled paint (all in hands.js). Reviewed the complete book on phone and desktop, including the new lining figures. Speed not measured.
- [x] **naturalia-1** (clear, small, seen, layout). On a phone the talks stand in a narrow column in the right-hand half: titles of four lines, places of three, and beside them an almost empty half; each talk takes a quarter of the screen's height. *At:* phone, talks. *File:* `assets/site/site.css:621`. *Fix:* Give the words the full width under a lower twig.
- [x] **naturalia-2** (clear, small, seen, words). Between the first screen and the talks a phone passes through about two screens of reversed copper and more than a screen of a drawing without a word of Pranav’s; the talks are readable only in the fifth of eight pictures. *At:* phone, first plate, by day. *File:* `assets/site/site.css:167`. *Fix:* Cut the first stage from 300vh to about 200vh and the long plate from 236vw to about 150vw.
- [x] **naturalia-3** (clear, small, code, tapping). Blog, Résumé and Studio are bare text about 22 px high at the foot of the screen, and they are gone after the first plate. *At:* phone, menu. *File:* `assets/site/site.css:569`. *Fix:* Padding of 0.7rem above and below. S5 may have settled it: look again after that.
- [x] **naturalia-4** (minor, small, seen, letters). The typeface's figure one looks like a capital I ('Chapter I:'), and the long tail of its R fills the space after it, so that 'GR Framework' reads as one word. *At:* phone and desktop, posts. *File:* `assets/site/type/taille-douce-400.woff2`. *Fix:* Full-height figures and a short R before a space.
- [x] **naturalia-5** (minor, small, seen, reading). The hints are in a thin, narrow italic in brown on stained paper, about 16 px, and are hard to make out. *At:* phone and desktop, all notes. *File:* `assets/site/site.css:20`. *Fix:* Use the upright face, or 1.15rem.
- [x] **naturalia-6** (serious, small, code, drawing). The software path starts a fresh drawing every 34 ms, even while the previous plate is waiting to reach the screen. It can also print empty plates while their engravings are being assembled. *At:* the ordinary scrolling visit on a software renderer. *File:* `assets/site/scene.js` and `assets/site/folio/sheet.js`. *Fix:* Pace drawings with the browser, keep at most one unfinished drawing in the loop on small machines and cut a plate only after its items are ready. Verify the full visit, the title handoff and tap responses. *Checked:* Both phone visits finished cleanly on software WebGL. Tapping the tern lifted the lens and moved the drawing, then scrolling closed it. The handoff check exposed the following issue on a delayed opening.
- [x] **naturalia-7** (clear, small, seen, reading). The opening can expire while the first plate is still on the press. Until the engraving arrives the name is clipped to a pixel. *At:* 390 × 844, delayed graphics. *File:* `assets/site/site.css`. *Fix:* Set the real heading in the space for the plate while it develops. Keep the links and the bio where they are. *Checked:* The heading occupies the illustration’s space while the plate develops and yields when the drawing appears. Checked the delay at 16 sizes. On short landscape phones the plate sits beside the bio.

### onelitre (reads 4 of 5)

Keep the paint off the lists of words, above all off the posts.

- After the shared work, look again: S6 (no Blog at the end).
- [x] **onelitre-0. Scroll and tap only** (R2, small). Today also: hold, swipe, hover. A finger probably can’t scroll here in places today. All of it works by tap and buttons already; take out the hold and the brush and shorten two notes. Where: Holding a coloured thing for 0.22 s takes its paint and letting go pours it (scene.js:96-118, step.js:98); brushing a letter sideways, or running a mouse through it, stirs it (scene.js:52-70). A tap fills or empties a thing, and there is a button for every trick. Reviewed every stop on phone and desktop. The streams ran beside the columns, with one litre of each colour accounted for at every step. Speed not measured.
- [x] **onelitre-1** (clear, small, seen, tapping). The last links stand in rows only about 29 px apart with no padding, so GitHub, Plain page and Back to the top are easily missed for each other. *At:* phone, find me. *File:* `assets/site/site.css:353`. *Fix:* Padding of 0.45rem above and below each. S5 may have settled it: look again after that.
- [x] **onelitre-2** (clear, small, likely, motion). A finger that rests on something coloured for a moment before it moves takes up paint, and the page then doesn't scroll until it is lifted; the coloured things fill most of the screen. *At:* phone, all pictures. *File:* `assets/site/scene.js:128`. *Fix:* Take the hold out on touch.
- [x] **onelitre-3** (clear, medium, seen, reading). The falling paint runs right across the words: on a phone a thick blue streak lies behind all five post titles, dark letters on strong blue, and red and yellow run through the note about the litres; on a desktop it covers the end of the first title. *At:* phone and desktop, writing, first note. *File:* `assets/site/places.js`. *Fix:* Let the paint run down beside the columns of words.
- [x] **onelitre-4** (minor, small, code, finding the way). The last links have no Blog, which every other world has there. *At:* phone and desktop, find me. *File:* `index.html:50`. *Fix:* Add the link. S6 may have settled it: look again after that.
- [x] **onelitre-5** (minor, small, code, tapping). The menu's targets are about 31 px high. *At:* phone, menu. *File:* `assets/site/site.css:63`. *Fix:* Padding of 0.6rem. S5 may have settled it: look again after that.

### tether (reads 5 of 5)

On a desktop, put the talks under their heading instead of on the moving screens.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (46 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **tether-0. Scroll and tap only** (R2, medium). Today also: keys, drag, hold. The film that plays itself while you scroll, all words and 'Light the fuse' stay; the game leaves the page and gets an address of its own, so a tap no longer starts it by mistake. Where: Arrow keys, WASD, Enter and space take over the two and play (play/keys.js:66); on a phone a tap on the picture starts the game, then you slide on the left, tap on the right and hold Pull or Let out (play/keys.js:151, 192). Scrolling or 'Let them play' ends it. Archived the game under _src/play. Reviewed every stop on desktop and phone and checked the opening on a short phone. Speed not measured.
- [x] **tether-1** (clear, small, seen, overlap). The three talk titles hang on the painted screens and move with them, away from their own heading: a screen and a half down they lie under the hint (two texts on top of each other), and in the next picture, where the heading 'I’m a software engineer' stands, they have gone. *At:* desktop, talks. *File:* `assets/site/site.css:310`. *Fix:* Put the talks as a list under the heading, as on a phone, and leave the painted screens without text.
- [x] **tether-2** (clear, small, code, tapping). A tap anywhere on the picture starts a game with three more buttons at the bottom, also when one only wanted to stop the scrolling. *At:* phone, every screen. *File:* `assets/site/play/keys.js:174`. *Fix:* Start the game only from a button 'Play', or on a page of its own.
- [x] **tether-3** (clear, small, seen, finding the way). The menu goes with the first screen of ten, and the last screen has no link to the blog. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:81`. *Fix:* Keep Blog and Résumé fixed, and add Blog to the last links. *C1 checked:* Blog is now among the final bells and in the phone list. All seven scenes keep the shared links clear of the text, the app and Sound.
- [x] **tether-4** (minor, small, seen, motion). The plain page is replaced by the film after a second, so somebody who has begun to read loses the place. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:181`. *Fix:* Hold back everything but the name, the bio and the menu until the film is there or 3 s have passed. S7 may have settled it: look again after that.
- [x] **tether-5** (minor, small, code, layout). Only three of the five newest posts are shown on a phone, and nothing says so. *At:* phone, Writing. *File:* `assets/site/site.css:442`. *Fix:* Show the titles without dates, or all five in a smaller size.

### tide (reads 5 of 5)

Keep the plain name on the screen until the valley is really there, and say that it is coming.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Slow start: 7.4 s in the rough run (M1).
- [x] **tide-0. Scroll and tap only** (R2, small). Today also: hover, hold. Everything that matters stays, because the tap does the main thing; the wake and the year counter can go. Where: A tap throws a stone into time; holding and moving drags a wake, and pointing shows the year under the pointer on a desktop (scene.js:248, 282). Scrolling brings the ages. Reviewed every stop on phone and desktop. A tap sends a ripple, and the scroll carries the years. Speed not measured.
- [x] **tide-1** (clear, small, seen, words). In the phone picture taken when the page had loaded, the name has already been taken away and the scene is not there yet: a green screen without a name. *At:* phone, first screen. *File:* `_redesign/_kit/assets/site/kit/world.js:598`. *Fix:* Set the class `lit` only after the first drawn frame, or keep the plain name until the canvas has faded in. S3 may have settled it: look again after that.
- [x] **tide-2** (clear, small, seen, other). Nothing says that the picture is still coming: on the Mac it came 7.4 s after the page had loaded (several pages were open at once, so one alone is faster). *At:* phone and desktop, first screen. *File:* `_redesign/_base/_includes/name-first.html:1`. *Fix:* Add one quiet line or a moving mark to the waiting name, shared by all worlds, that goes when the picture comes. S3 may have settled it: look again after that.
- [x] **tide-3** (minor, small, seen, layout). Only three of the five newest posts are shown on a phone, and nothing says so. *At:* phone, Writing. *File:* `assets/site/site.css:350`. *Fix:* Show all five titles without dates.
- [x] **tide-4** (minor, small, seen, finding the way). The heading over GitHub, LinkedIn, Résumé and Blog is 'Much later'. *At:* phone and desktop, last screen. *File:* `index.html:47`. *Fix:* Call it 'Find me' and leave the joke to the note.
- [x] **tide-5** (minor, small, seen, layout). A thin line runs right across the dark panel just above the studio's name, where the wave and the panel meet. *At:* phone, studio. *File:* `assets/site/site.css:178`. *Fix:* Let the wave overlap the panel by 3 px instead of 1 px.
- [x] **tide-6** (minor, small, seen, reading). The small line under the year in the corner is white on a bright city and can hardly be read. *At:* desktop, first two screens. *File:* `assets/site/site.css:262`. *Fix:* Put the year on a label like the menu's, or leave it out.

### walkers (reads 4 of 5)

Stop the notices from sliding sideways: keep each one still and whole until the next one is there.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (13 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **walkers-0. Scroll and tap only** (R2, small). Today also: hold, drag, hover. A finger probably can’t scroll here in places today. Nothing of the words is lost: take out the four handlers at scene.js:915-960. That also ends the case where a finger that rests on a letter holds the page still (touchmove is stopped at line 955). Where: Holding a letter for 0.17 s and dragging it lifts and throws it (walkers/assets/site/scene.js:915-958); with a mouse it goes at once. All the rest (Make them forget, Light it, Steps, Ice, Moon, Let them run) are buttons. Checked all six stops and the phone scroll grid. Speed not measured.
- [x] **walkers-1** (clear, small, code, motion). After the first second the readable page is swapped for another layout: the list becomes one notice per screen, so whoever has begun to read or scroll loses the place. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:22`. *Fix:* Add 'deep' before the first paint (look.yml early) and show the first notice alone until the hall is drawn. S7 may have settled it: look again after that.
- [x] **walkers-2** (clear, small, code, tapping). Links are bare lines of text about 22 px high with little space between them: the three in the first notice, the six at the end and the posts. *At:* phone, first notice, Writing, Elsewhere. *File:* `assets/site/site.css:142`. *Fix:* Give nav a, .row a and li a a padding of about 0.7em up and down. S5 may have settled it: look again after that.
- [x] **walkers-3** (clear, medium, seen, layout). The notices slide in from the side while you scroll, so between two stops the words are cut off at the edge of the screen: 'I’m a software engine', '…ineer', and the talks without their first letters. Three of seven phone frames show it. *At:* phone and desktop, day job, talks. *File:* `assets/site/scene.js:759`. *Fix:* Let the notice fade or rise in its place, or hold it still for more of the way (the 0.7 to 1 and 0 to 0.3 ramps at the top of the same step), instead of moving it by 1.35 screen widths.
- [x] **walkers-4** (minor, small, seen, overlap). The Talks notice covers the jelly letters T A L K S that it belongs to; only their tops show over it. *At:* phone, Talks. *File:* `assets/site/site.css:241`. *Fix:* Give the picture a higher floor on this stop, or take the three buttons out of the notice so it gets shorter.
- [x] **walkers-5** (minor, small, seen, overlap). A red line of the wall chart runs through 'Plain page' at the top. *At:* phone, first screen. *File:* `assets/site/site.css:330`. *Fix:* Move the two links above the paper or start the chart lower.

### zoom (reads 4 of 5)

Let the picture rest at every stop, long enough to read, and stop it from moving by itself.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R1 (on a phone talks were never readable between stops).
- [x] **zoom-0. Scroll and tap only** (R2, small). Today also: hold, hover, keys. Scrolling does the same as holding: remove the 220 ms timer in the pointerdown handler and shorten the hint to 'Scroll in'. Where: Holding the mouse or a finger down for 0.22 s falls on through the picture, with Shift back out (zoom/assets/site/scene.js:159-190); ArrowUp or PageUp at the very top goes on backwards round the loop (scene.js:119). A mouse leans the picture. Taps: the bomb, letters, the ladybird. Checked every stop on phone and desktop and the phone journey end to end. Speed not measured.
- [x] **zoom-1** (clear, small, seen, layout). The words fly past with the picture and are whole only near the middle of each stop: in between they are cut off at the edges ('amagedCronJob Studios', 'are engineer at', 'All wo'). Three of seven phone frames show cut words and two none. *At:* phone and desktop, studio, day job, links. *File:* `assets/site/fall.js:18`. *Fix:* Make the rest at every stop longer: smooth(0.25, 0.75, f) instead of (0.06, 0.94, f), mixed at 1 instead of 0.82.
- [x] **zoom-2** (clear, small, code, motion). After five seconds without scrolling the picture starts to fall on by itself, so on a phone the text you are reading slowly grows and slides off the screen. *At:* phone and desktop, every stop. *File:* `assets/site/fall.js:77`. *Fix:* Drop the drift while a stop with words is on the screen, or altogether.
- [x] **zoom-3** (clear, small, code, finding the way). The page has neither a top nor an end: a small pull down at the top moves the scroll position to the far end while the picture stays the same, so 'Plain page' and 'All worlds' are gone, pulling to load the page again does not work, and further pulls go backwards through all the scenes. Below the last stop it starts over. *At:* phone and desktop, top and end of the page. *File:* `assets/site/scene.js:111`. *Fix:* Take out the three jumps at scrollY <= 0 (lines 90, 111, 121: wheel, touch, keys); keep the loop at the end.
- [x] **zoom-4** (minor, small, seen, finding the way). The links stand far apart in six drops of water, with the résumé alone at the lower left, half way down the page; there is no list of links at the end. *At:* phone and desktop, rain drops. *File:* `assets/site/site.css:461`. *Fix:* Close with the same line of links as on the first screen.
- [x] **zoom-5** (minor, small, seen, overlap). 'Plain page' and 'All worlds' touch the top of the letter V. *At:* desktop, first screen. *File:* `assets/site/site.css:642`. *Fix:* Start the letters some 20 px lower.

### ascii (reads 5 of 5)

Keep the words readable while day turns to night, and cut the three rows of links at the top to one.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **ascii-0. Scroll and tap only** (R2, small). Today also: drag, keys. Nothing is lost: scroll does the whole walk. Drop the drag and WASD and shorten the hint to its first sentence. Where: Dragging sideways turns the head and W, A, S, D walk freely (walk/touch.js:83, 122); a tap wakes things or throws a stone. Rain, night and the fuse are buttons. Reviewed each stop on desktop and phone and the hill on a shorter phone. Speed not measured.
- [x] **ascii-1** (clear, small, seen, layout). Three rows of text links fill the first 95 px of the screen, the third out of line with the others. *At:* phone, top of the first screen. *File:* `assets/site/site.css:209`. *Fix:* Move rain and night to the bottom corner and set the exits flush with the menu.
- [x] **ascii-2** (clear, medium, seen, reading). When night falls or day breaks the words change colour at once while the picture is still half the other colour: the talks, the menu and their links vanish on one half for a second or two. *At:* phone and desktop, day job (day to night), last section (night to day). *File:* `assets/site/walk/weather.js:49`. *Fix:* Change the words' colour with the edge (mask or per-line), or finish the change before a note opens.
- [x] **ascii-3** (minor, small, seen, words). Two screens of the walk (after the name, before the hill) carry no words. *At:* phone and desktop, between name and writing, between talks and studio. *File:* `assets/site/site.css:158`. *Fix:* Shorten the two legs, or open the next note earlier (notes.js: 0.68 to 0.5).
- [x] **ascii-4** (minor, small, seen, finding the way). Studio and apps come last, five to six screens down. *At:* phone and desktop, hill. *File:* `index.html`. *Fix:* Let the studio name in the menu walk you there instead of leaving the site.
- [x] **ascii-5** (minor, small, seen, letters). Dates run on straight after the titles, so "April 2018" and "2018" fall alone on the next line. *At:* phone and desktop, writing. *File:* `assets/site/site.css:131`. *Fix:* Set the date on a line of its own.

### banknote (reads 5 of 5)

Show the name on paper while the note is being drawn, instead of a black screen.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still), R5 (blur that Safari leaves out).
- [x] **banknote-0. Scroll and tap only** (R2, small). Today also: hold, hover, keys. Nothing is lost: scroll turns the note and stops on each side, the rest is on buttons; drop the hold and Tilt. Where: Press and hold brings a magnifying glass (banknote/hand.js:26), the pointer or the phone's tilt tips the note (hand.js:16), arrow keys turn it (hand.js:85). Turn over, Fold, Crumple, Spill, Print a new one and Light the fuse are buttons. Checked all six sides on phone and desktop. Speed not measured. Safari blur fallback awaits a device check.
- [x] **banknote-1** (clear, small, seen, words). Before the note is drawn the screen is black, with two labels and a bar of buttons that do nothing yet. *At:* phone and desktop, first second or more. *File:* `assets/site/site.css:494`. *Fix:* Set name_first: true in look.yml, on the note's paper colour instead of black. S3 may have settled it: look again after that.
- [x] **banknote-2** (clear, small, seen, finding the way). The menu is on the first side only; Résumé returns on the sixth. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:100`. *Fix:* Put Blog and Résumé in the bar at the bottom in place of Fold and Crumple. *C1 checked:* All six sides retain the links at both sizes. They clear the turnover controls and the reading glass.
- [x] **banknote-3** (minor, small, seen, overlap). The button bar covers the lowest 65 px of the note on a phone, on every side of it. *At:* phone, all sides. *File:* `assets/site/site.css`. *Fix:* Keep Turn over and Sound on, fold the rest behind one button.
- [x] **banknote-4** (minor, small, code, tapping). Menu labels are 34 px high, with the exits touching them from below. *At:* phone, top of the first side. *File:* `assets/site/site.css:595`. *Fix:* Raise the padding of .top a to 12 px and move the exits down. S5 may have settled it: look again after that.
- [x] **banknote-5** (minor, medium, seen, letters). In this typeface the figure 1 looks like a small capital I and the colon is jammed against it, so the title reads "Chapter I: The One Constant"; the apostrophe in "Let's" looks like an accent. *At:* phone and desktop, Things I've written. *File:* `assets/site/type/type.css`. *Fix:* Redraw 1, colon and apostrophe in Plate Proof with room beside them, or use lining figures.

### culture (reads 4 of 5)

Let the first screen stand still at once, because for five seconds the name is cut off and the bio hidden.

- After the shared work, look again: S2 (19 scripts found late).
- Slow start: 5.4 s in the rough run (M1).
- [x] **culture-0. Scroll and tap only** (R2, small). Today also: draw or paint, hover, keys. Let a tap leave one spot of colour, which it does already, and leave out the five inks, Fresh dish and the keys. Where: Dragging on the dish spreads bacteria in the chosen colour (lab/touch.js put()), a mouse over a post regrows its dish, l and f are keys for the lamp and a fresh dish. Reviewed all stops on phone and desktop, the journey between them and the plain page. Speed not measured.
- [x] **culture-1** (clear, small, seen, layout). For the first five seconds the camera is still pulling back: on a phone the name is cut off at the right (PRANA, GAR) and the bio is half off the screen and half behind the row of inks; on a wide screen the bio is not in the picture at all. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:146`. *Fix:* Start from the resting place on a phone, or shorten the move to 1.5 s and keep the bio fixed on the glass meanwhile.
- [x] **culture-2** (clear, small, seen, words). Between the studio and the talks and between the talks and the posts the whole screen is plain orange for about half a screen of scrolling. Whoever stops there sees an empty orange page. *At:* phone and desktop, before and after the talks. *File:* `assets/site/scene.js:308`. *Fix:* Halve the range (1.44 to 1.56), or let the next heading show on the orange.
- [x] **culture-3** (minor, small, seen, layout). The menu's and the exits' white labels cover the top 93 px of a phone and five inks, Fresh dish, Lights off and Sound on the bottom 100 px, so the name has the middle. *At:* phone, first screen. *File:* `assets/site/site.css:152`. *Fix:* Leave the inks and Fresh dish out on a phone.
- [x] **culture-4** (minor, small, code, tapping). The inks are 31 px dots 5 px apart, with no word on what they are for. *At:* phone, first screen. *File:* `assets/site/site.css:363`. *Fix:* Leave them out, or 44 px with the word 'Paint'.
- [x] **culture-5** (minor, small, seen, words). The bench between the name and the studio is black and without words (frame 3 on the phone and the desktop). *At:* phone and desktop, between name and studio. *File:* `assets/site/site.css:254`. *Fix:* min-height 160svh for .lit .stop.

### doodles (reads 4 of 5)

Keep the words up between the stops: almost half of the way down is a close-up with nothing to read.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (17 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **doodles-0. Scroll and tap only** (R2, small). Today also: drag, draw or paint, type, keys. Scrolling along the sheet and tapping a doodle already carry the world; take out the drag and pinch handlers, the drawing pad with its two buttons, and the search field. Where: Dragging the sheet sideways moves it and two fingers zoom it, + and − keys and ctrl-wheel do the same (doodles/assets/site/scene.js:602-680). 'Draw one' opens a pad to draw on (scene.js:799-815) and 'Find a doodle' takes typed words (index.html, form.find). Checked all stops and plain views at phone and desktop sizes, including tap controls and captions. Speed not measured.
- [x] **doodles-1** (clear, small, seen, words). Between two stops there are no words at all: they show only while the page is within 27 percent of a stop, so about 46 percent of the way down is bare close-up (red fur, black lines). Three of the seven phone frames below the first have no word on them and give no idea what they show. *At:* phone and desktop, between the studio, the job, the talks and the writing. *File:* `assets/site/scene.js:414`. *Fix:* Keep the words up for longer (0.4 in place of 0.27) or shorten the way between stops (STEP, 1.35 windows).
- [x] **doodles-2** (clear, small, code, tapping). The menu's links are lines of text 23 px high, 26 px from one row to the next, so Blog and Résumé sit right on top of the studio link under a thumb. The links at the end stand 28 px apart. *At:* phone, first screen and the last stop. *File:* `assets/site/site.css:142`. *Fix:* Give the links in .intro nav and .row padding of about 0.6em above and below. S5 may have settled it: look again after that.
- [x] **doodles-3** (clear, small, seen, overlap). On the first screen, before the drawing is up, the tail of the g in Garg lies across the bio, over the words 'on hard'. *At:* desktop, first screen while loading, and for good where there is no WebGL. *File:* `assets/site/site.css:450`. *Fix:* More line height or a bottom margin on that heading (line-height 0.86 leaves the tail outside the box).
- [x] **doodles-4** (minor, small, seen, motion). The name is on the screen, disappears when the picture starts, and the visitor looks at a single doodle zooming out: 2.5 seconds after the picture came only 'GAR' is in view. *At:* phone and desktop, opening. *File:* `assets/site/scene.js:934`. *Fix:* Start with the whole name in view, or make the zoom last about a second.

### exhibit (reads 5 of 5)

Let the g of the name out of its box in the loading picture; on a phone it is cut in half.

- After the shared work, look again: S5 (top links lie on the menu), S2 (11 scripts found late).
- Slow start: 11.5 s in the rough run (M1).
- [x] **exhibit-0. Scroll and tap only** (R2, small). Today also: hover. Tapping the glass (knock) and scrolling already carry it; only the hint 'Move and they gather' has to say 'Knock'. Where: The visitors gather where the pointer moves and lose interest when it is still (exhibit/assets/site/scene.js:960); pointing at a post makes one of them look at it (scene.js:942). Reviewed all stops on desktop and phone, including taps and loading. Speed not measured.
- [x] **exhibit-1** (clear, small, seen, letters). The name that stands there while the scene loads is cut off at the bottom: the g of Garg has lost its lower half and ends in a flat line. *At:* phone, first screen until the scene is up. *File:* `assets/site/site.css:525`. *Fix:* Add overflow: visible to .js:not(.lit) .front h1; it inherits overflow: hidden from line 253 and has a line height of 0.86.
- [x] **exhibit-2** (clear, small, code, layout). 'Plain page' and 'All worlds' are placed 1082 px from the right edge. In windows 1025 to 1061 px wide they are off the screen, from 1191 to about 1260 px (an 11-inch iPad on its side is 1194) they are cut off at the left, and on wide screens they wander into the middle of the picture. *At:* desktop, first screen. *File:* `assets/site/site.css:648`. *Fix:* Place them from the left edge (left: 1rem; right: auto) above 64rem.
- [x] **exhibit-3** (clear, small, code, tapping). The two rows of links at the top are 30 px apart, and the tap area of 'Plain page' and 'All worlds' lies over the lowest 8 px of Blog, Résumé and Studio. *At:* phone, first screen. *File:* `assets/site/site.css:662`. *Fix:* Move the second row down to about 58 px, or to the left side. S5 may have settled it: look again after that.
- [x] **exhibit-4** (minor, small, seen, words). The words show only within 0.3 of a stop, so 40 percent of the way is the room with nothing to read (two of seven phone frames). *At:* phone and desktop, between the rooms. *File:* `assets/site/scene.js:721`. *Fix:* 0.4 in place of 0.3.

### garden (reads 4 of 5)

Show the name, bio and menu from the first moment; the sheet of sand is empty until everything has loaded.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (66 scripts found late).
- [x] **garden-0. Scroll and tap only** (R2, small). Today also: drag. The seasons, the pond, the bomb and the dog run on scrolling and taps; drop the rake and the hint that asks for it. Where: Dragging rakes the sand and the robot puts it right again (garden/assets/site/hand.js:52-120). Reviewed all stops on phone and desktop with the visitors, seasons, pond and studio in view. Speed not measured.
- [x] **garden-1** (clear, small, seen, words). The visitor looks at an empty sheet of sand until the scene is up: the name, the bio and the menu are in the page but not shown. *At:* phone and desktop, first screen while loading. *File:* `assets/site/site.css:37`. *Fix:* Show the raked headings, the bio and the menu as plain type at once (now they wait for the class lit and another 0.7 s), or set name_first in look.yml. S3 may have settled it: look again after that.
- [x] **garden-2** (clear, small, seen, reading). The day job's words are dark on sand that already turns to dusk; when they leave, the contrast is about 2 to 1. *At:* phone and desktop, from the day job to the talks. *File:* `assets/site/site.css:145`. *Fix:* Keep daylight until the words are gone, or fade them out earlier.
- [x] **garden-3** (clear, medium, seen, overlap). The robot and the dog are pulled across the page at every change of season, right under the words: 'Google Summer of Code 2018: Chapter 1', 'Creating an API definition' and the studio's text and buttons are black on a black face for that time. *At:* phone and desktop, talks, studio and writing. *File:* `assets/site/site.css:73`. *Fix:* Let the words of the next stop come in after the two have passed (now .plot.on shows them at once).
- [x] **garden-4** (minor, small, seen, overlap). 'Sound on' stands on the third talk's stone. *At:* phone, talks. *File:* `assets/site/site.css:367`. *Fix:* Lift the talks by the height of the button on tall windows.

### globes (reads 4 of 5)

Take the lamp away from the last G on phones: the name reads GARC.

- After the shared work, look again: S5 (top links lie on the menu).
- Slow start: 12.1 s in the rough run (M1).
- [x] **globes-0. Scroll and tap only** (R2, small). Today also: drag, keys. Tapping a globe takes it down, shakes it or lights it, and the buttons do the rest; drop the drag and the hint's 'Brush them'. Where: With a globe in the hand, dragging spins and shakes it, and the arrow keys do the same (globes/assets/site/room/hand.js:24-62); the hint says 'Brush them and it snows'. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **globes-1** (clear, small, seen, overlap). On a phone the desk lamp hangs in front of the last letter, so the name reads GARC, and PRANAV is broken into PRA and NAV. The name stands nowhere else on that screen. *At:* phone, first screen. *File:* `assets/site/room/plan.js:13`. *Fix:* Move the lamp down to the bench or to the left on tall windows.
- [x] **globes-2** (clear, small, code, tapping). Blog, Résumé and the studio have no padding: 25 px high, with the row 'Plain page / All worlds / Sound on' ending 2 px above them. *At:* phone, first screen. *File:* `assets/site/site.css:286`. *Fix:* Padding of 0.6rem on .top a and the row a little lower. S5 may have settled it: look again after that.
- [x] **globes-3** (clear, medium, seen, words). Two of the seven phone frames below the first have no words, and one of them is almost completely black: the camera goes past a door post in the dark. *At:* phone, from the studio to the store and back to the bench. *File:* `assets/site/site.css:45`. *Fix:* Shorter stops (170svh in place of 210svh) and some light on that post, or a cut in place of the walk.
- [x] **globes-4** (minor, small, seen, words). When the page has loaded on a desktop there is a black window with menu, bio and button but no name; the large name waits another quarter of a second. *At:* desktop, first screen while loading. *File:* `_redesign/_base/assets/site/base.css:441`. *Fix:* No delay in name-first for worlds as heavy as this one. S3 may have settled it: look again after that.

### loading (reads 5 of 5)

Keep the words up for longer at each stop, above all the talks and the posts.

- Recipes for this world: R1 (on a phone talks were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **loading-0. Scroll and tap only** (R2, small). Today also: hold, hover. A finger probably can’t scroll here in places today. Everything but the closer look works by scroll and tap; drop the hold and the line about it, or make a second tap zoom. Where: Holding a finger or the mouse down on the picture for a quarter of a second zooms in and makes the words step aside (hands.js:72-96); a mouse leans the view. A tap on the glass wakes the people. 'Look closer' and 'Tap the glass' are buttons on a desktop. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **loading-1** (clear, small, seen, reading). The words of a stop are fully there for only about half a screen of scrolling and gone for a whole screen or more before the next. In one of seven phone places and two on a desktop there are no words, and the list of posts was caught half faded, pale grey on grey; the talks were in no picture. *At:* phone and desktop, talks, writing, studio. *File:* `assets/site/loading.js:11`. *Fix:* Raise HOLD from 0.036 to about 0.065.
- [x] **loading-2** (clear, small, code, finding the way). On a phone there is no menu and no map on the way down: Blog and Résumé are only on the first and the last of about 11 screens. *At:* phone, menu. *File:* `assets/site/site.css:454`. *Fix:* Put Blog and Résumé in the line at the foot, beside the counter. *C1 checked:* The glass letters now start below the row. All six views clear it at both sizes.
- [x] **loading-3** (minor, small, seen, other). The counter may be taken for the truth: 'Loading 98%' stays at the foot, and the note says 97%. A visitor in a hurry may wait instead of scrolling. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:22`. *Fix:* Say 'Scroll' first in the note, and keep the counter at 97%.
- [x] **loading-4** (minor, small, likely, motion). A finger that rests on the picture for a quarter of a second before it moves zooms in, and the page doesn't scroll until it is lifted. *At:* phone, all stops. *File:* `assets/site/hands.js:139`. *Fix:* Take the hold out on touch.
- [x] **loading-5** (minor, small, seen, other). Two of the seven stops ('Somebody lives in here', 'They’ve seen the number') hold no words of Pranav’s, only notes on the picture. *At:* phone and desktop, second and sixth stop. *File:* `index.html:23`. *Fix:* Drop the sixth stop.

### slime (reads 5 of 5)

Show the posts as one list instead of handing them out one by one over five screens.

- After the shared work, look again: S6 (no Blog at the end).
- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **slime-0. Scroll and tap only** (R2, small). Today also: drag. Feeding by tap, the switch and all words stay; cutting by dragging can go without a visible change, since no hint speaks of it. Where: A drag cuts through the slime (plate/hands.js:86 to 103); a tap puts down an oat or salt, as the Oats / Salt switch says; the dog's oat and the bomb each have a button. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **slime-1** (clear, small, seen, words). Two stretches of about a screen show no words at all: on the way down to the talks and between Writing and Find me. *At:* phone and desktop, before Talks, before Find me. *File:* `assets/site/site.css:255`. *Fix:* Shorten the last stop from 235svh to about 140svh, and let the next heading come in earlier.
- [x] **slime-2** (clear, medium, seen, layout). The five posts and 'All posts' come one or two at a time over more than five screens of scrolling, so the list can never be looked over. *At:* phone and desktop, Writing. *File:* `assets/site/site.css:252`. *Fix:* Show all titles as one list under the heading and let the oats pass below it, or 20svh a post instead of 60svh.
- [x] **slime-3** (clear, small, seen, finding the way). The menu goes with the first screen; what stays over all 13 screens is a switch for oats and salt, also where there is nothing to feed. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:119`. *Fix:* Swap the switch for Blog and Résumé once the plate is out of sight. *C1 checked:* Both tours now keep Blog, Résumé and Studio above the words at all five stops. The oats and salt control is gone on the final forest screen.
- [x] **slime-4** (minor, small, seen, layout). The talks stand in the order of the oats on a desktop, so the oldest one from 2018 is read first. *At:* desktop, Talks. *File:* `assets/site/slime/walk/oats.js:41`. *Fix:* Give the leftmost oat the first talk.

### unseen (reads 5 of 5)

Take the fixed 'Calm' button off the words and put the blog among the last links.

- After the shared work, look again: S6 (no Blog at the end), S2 (12 scripts found late).
- [x] **unseen-0. Scroll and tap only** (R2, small). Today also: drag, hover. Remove the pointer handlers at name.js:184-225 and touch-action and the grab cursor on the canvas (site.css:152); no words and no other part depend on them. Where: A disc of the first plate can be dragged out of its place, and a mouse pushes the discs aside (unseen/assets/site/unseen/name.js:184-212). Everything else is a button: Prove it, Light the fuse, Measure it, Look at the dot, Calm. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **unseen-1** (clear, small, seen, overlap). The round button 'Calm' is fixed at the lower right and lies over the words that pass there: the end of 'Ruby API for GR Framework!!' on a phone, a post title on a desktop. It also doesn’t say what it calms. *At:* phone and desktop, Writing and wherever a line reaches the right edge. *File:* `assets/site/site.css:315`. *Fix:* Put it in the first screen beside 'Prove it', or show it only on the plates that seem to move, and call it 'Stop the tricks'.
- [x] **unseen-2** (clear, small, code, tapping). The menu links are bare text about 22 px high. *At:* phone, first screen. *File:* `assets/site/site.css:147`. *Fix:* padding: 0.6em 0 on .intro nav a. S5 may have settled it: look again after that.
- [x] **unseen-3** (clear, medium, seen, reading). White lines with dots that flash and wheels that seem to turn stand right beside the titles of the posts and talks, and pull the eye off every line; some visitors get dizzy from such patterns. *At:* phone and desktop, Talks, Writing. *File:* `assets/site/site.css:377`. *Fix:* Give the words more plain ground round them and keep the pattern to one side.
- [x] **unseen-4** (minor, small, seen, finding the way). The links at the end leave out the blog, and the ways to talks and posts are gone from the menu once the first screen is. *At:* phone and desktop, Elsewhere. *File:* `index.html:60`. *Fix:* Add Blog to the last list. *C1 checked:* Elsewhere already includes Blog. The line clears the spiral and the word tiles on the way down.

### windhorse (reads 5 of 5)

Paint what comes into view faster, so nobody meets bare cloth, first of all the name on a desktop.

- Recipes for this world: R3 (3D prepared while the page stands still).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **windhorse-1** (clear, small, seen, words). On a desktop the first thing is bare cloth with no name on it: for the first second the page looks unfinished and does not say whose it is. *At:* desktop, first screen. *File:* `assets/site/world.js:11`. *Fix:* Paint the name first and fully before the rest, or draw it finished in the first frame. S3 may have settled it: look again after that. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **windhorse-2** (clear, small, seen, words). Parts that have just come into view are bare cloth with ruled lines and pencil outlines, the letters R A I N and the app’s own small picture among them: for a second or more it reads as missing pictures. *At:* phone and desktop, studio, end of the talks, Find me. *File:* `assets/site/world.js:11`. *Fix:* Raise PAINT.edge (0.13 a second at the edge of the window) to about 0.5, or start painting one screen before a part comes into view.
- [x] **windhorse-3** (minor, small, seen, words). The canvas on the easel next to 'Word Game Pop' stays an empty square while its app is already named beside it. *At:* phone and desktop, studio. *File:* `assets/site/places/studio.js:290`. *Fix:* Start this picture finished, and wash it out only when the app changes.
- [x] **windhorse-4** (minor, small, seen, layout). Every second talk is set to the right edge on a phone, which leaves 'Ruby' alone on a line and makes the list harder to follow. *At:* phone, Talks. *File:* `assets/site/site.css:421`. *Fix:* Set all talks to the left on a phone.
- [x] **windhorse-5** (minor, small, seen, overlap). On the flags the words sit on or touch the patterned border ('To the top', 'All worlds'). *At:* phone, Find me. *File:* `assets/site/site.css:343`. *Fix:* Raise the words by a few pixels, or leave the border out under them.

### workshop (reads 5 of 5)

Part the two lines of links at the top of the phone page; the rest is ready to show.

- After the shared work, look again: S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **workshop-1** (clear, small, seen, tapping). The two lines of links at the top lie on top of each other for a finger: 'Plain page' and 'All worlds' take the taps meant for the upper edge of 'damagedCronJob Studios'. *At:* phone, first screen. *File:* `assets/site/site.css:281`. *Fix:* Move .tall .top to about 3rem, or put the menu first and the ways out under it. S5 may have settled it: look again after that. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **workshop-2** (clear, small, seen, words). On a desktop the words show only within a few tenths of a screen of their stop and stand half faded before and after; three of the seven frames below the top have no words, and the day job and the talks could not be read in any of them. *At:* desktop, between all stops. *File:* `assets/site/run/road.js:39`. *Fix:* Keep the words at full strength for longer (v = 1.6 - off * 2) and shorten the 65svh between the stops (site.css:86).
- [x] **workshop-3** (minor, small, seen, words). The lower half of the screen stays plain dark blue under the day job, the talks and the bio: every stop is at least a screen high, however few words it has. *At:* phone, day job, talks, first screen. *File:* `assets/site/site.css:248`. *Fix:* Let .tall .copy be as high as its words.
- [x] **workshop-4** (minor, small, seen, overlap). The arrows and dots that change the app lie on the rope bridge and are hard to make out. *At:* desktop, studio. *File:* ``. *Fix:* Put the row above the bridge or give it the flat dark ground the button has.
- [x] **workshop-5** (minor, small, code, reading). The village’s own notes and the dates are small beside the rest (about 13 to 15 px). *At:* phone, all stops. *File:* `assets/site/site.css:169`. *Fix:* Set --aside-size to 0.95rem on a phone.

### caustic (reads 4 of 5)

Print the headings Talks and Writing as real words, because the light needs a moment to spell them.

- After the shared work, look again: S6 (no Blog at the end), S5 (top links lie on the menu), S2 (37 scripts found late).
- [x] **caustic-0. Scroll and tap only** (R2, small). Today also: drag, hold, hover, keys. Tap already rings a glass, stirs the light by button and calls the dog; only the two hints ('Push it around. Press and hold', 'Stroke the two of them') have to change. Where: Moving over the light pushes it about, holding gathers it, glasses can be dragged, stroking the robot or dog pets them, arrow keys move the slab on the first screen (hands.js). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **caustic-1** (clear, small, seen, reading). The headings of the day job picture, Talks and Writing exist only as light, and the light is a tangle when the stop scrolls in (frames 3 and 7 on the phone, 6 on the desktop). The real heading is hidden, so a visitor who scrolls on never learns that the list is 'Writing'. *At:* phone and desktop, day job, talks, writing. *File:* `assets/site/site.css:176`. *Fix:* Show the printed h2 (.lit-as) above each list on every screen and let the light be the picture.
- [x] **caustic-2** (clear, small, code, tapping). 'Plain page' and 'All worlds' start 8 px inside the boxes of Blog and Résumé, which are about 33 px high, so a thumb on Résumé can open All worlds. *At:* phone, first screen. *File:* `assets/site/site.css:654`. *Fix:* Put the exits at 48 px from the top or move the two buttons to the bottom and the exits to the right. S5 may have settled it: look again after that.
- [x] **caustic-3** (minor, small, seen, layout). On a phone the glass of every stop fills 60 to 74% of the screen's height before its words come. *At:* phone, day job, talks, writing. *File:* `assets/site/site.css:398`. *Fix:* Lower .js main .view to about 50svh on a phone.
- [x] **caustic-4** (minor, small, code, finding the way). The menu scrolls away and does not come back; the only later links to the résumé and the studio are in the last line of the page, and the blog is not in that line. *At:* phone and desktop, after the first screen. *File:* `index.html:57`. *Fix:* Add Blog to the last links, or keep the menu fixed. *C1 checked:* At all six stops on phone and desktop. On the phone the links sit under Call Fetch and Light the fuse and move below Back to the first glass at the end.

### exploded (reads 4 of 5)

Move the watch down at the studio stop on phones so that the dog no longer stands on 'Visit the studio'.

- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- Slow start: 26.9 s in the rough run (M1).
- [x] **exploded-0. Scroll and tap only** (R2, small). Today also: drag, hover, keys. Scrolling takes it apart and a tap picks up a part, which is the whole idea; drop the drag and its slow turn-back. Where: Dragging turns the watch, with a mouse it also scrolls (exploded/assets/site/hand.js:107-146); Escape puts a part back (hand.js:20). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **exploded-1** (clear, small, seen, overlap). On a phone the robot dog stands on the studio's words: its winding key covers 'Visit the studio' and its aerial cuts through 'The dog is Fetch'. *At:* phone, studio. *File:* `assets/site/site.css:340`. *Fix:* Hang the watch a little lower at this stop on tall screens, or put a patch of the background behind the words.
- [x] **exploded-2** (clear, small, seen, words). Two of the seven phone frames below the first show only parts and no word: the way from the dial to the day job is about three windows long. *At:* phone, from the dial to the train. *File:* `assets/site/site.css:166`. *Fix:* Acts of 170svh in place of 230svh.
- [x] **exploded-3** (minor, small, code, tapping). The links in the bar are 30 px high in a bar of 46 px, so the edge of the bar does nothing. *At:* phone, whole page. *File:* `assets/site/site.css:83`. *Fix:* Padding of 0.7rem on the bar's links in place of on the bar. S5 may have settled it: look again after that.
- [x] **exploded-4** (minor, small, seen, reading). The note 'A watch with 208 parts' is thin grey type and the rim of the crystal runs through its last words. *At:* desktop, just after the first screen. *File:* `assets/site/site.css:211`. *Fix:* Narrow the note or start it lower.
- [x] **exploded-5** (clear, small, seen, overlap). The opening links run down the left over the name before the watch starts. The V in Pranav sits on a line of its own. On the phone the first row is missing Studio. *At:* desktop and phone, printed watch. *File:* `assets/site/site.css`. *Fix:* Use the same short link labels in a row and size the name to its own column. One row at six opening sizes. At 1440 × 900 the full name fits beside the dial.
- [x] **exploded-6** (minor, small, seen, layout). Turn a phone sideways while the page is starting and only the top half of Pranav fits beneath the watch. *At:* 844 × 390, still print. *File:* `assets/site/site.css`. *Fix:* Put the watch beside the name on short, wide sheets. The name and watch fit in two columns with the links clear at four landscape phone sizes.

### fude (reads 4 of 5)

Give the fixed 'Sound on' a patch of paper or let it scroll away; words run through it.

- After the shared work, look again: S2 (34 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **fude-0. Scroll and tap only** (R2, small). Today also: draw or paint, drag. The valley takes colour as one scrolls, without a stroke; let a tap drop one blot that wakes its spot, and drop the brush and the dam's hint. Where: A mouse drag or a sideways stroke of a finger paints on the land and what is painted wakes up; across the dam it starts the wheel (fude/assets/site/fude.js:625-645). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **fude-1** (clear, small, seen, overlap). 'Sound on' stays at the top left without a background, and the words that scroll up run through it: on a phone the date of a post, on a desktop the studio's heading. *At:* phone and desktop, writing on a phone, studio on a desktop. *File:* `assets/site/site.css:248`. *Fix:* Give it a patch of paper, or let it scroll away and stand again at the end.
- [x] **fude-2** (clear, small, code, tapping). Blog, Résumé and the studio are 25 px high lines of text and the only menu there is. *At:* phone, first screen. *File:* `assets/site/site.css:136`. *Fix:* display: inline-block and padding of 0.6em above and below. S5 may have settled it: look again after that.
- [x] **fude-3** (minor, small, seen, reading). On a desktop of 1280 px the conference names on the three hanging scrolls are about 13 px high and set in grey. *At:* desktop, talks. *File:* `assets/site/site.css:180`. *Fix:* Move the camera a little closer, or give the names the size of the titles.
- [x] **fude-4** (minor, small, seen, words). After the day job there is a full phone screen of valley with only the hint about the dam. *At:* phone, between the day job and the writing. *File:* `assets/site/site.css:76`. *Fix:* Stops of 130svh with 60svh between them (now 165 and 85).
- [x] **fude-5** (minor, small, seen, finding the way). On a phone the full studio name forms a second row. The page then shows the shared menu as well as the three opening links. *At:* phone, first screen. *File:* `index.html`. *Fix:* Use the short Studio label from the shared include. One line at all six opening sizes from 320 to 1440 px.

### instant (reads 4 of 5)

Keep the words on screen longer between the stops, and fix the wide first line of notes on the desktop.

- Recipes for this world: R1 (on a phone talks were never readable between stops).
- [x] **instant-0. Scroll and tap only** (R2, small). Today also: drag, hover, keys. The scroll does the show; drop the drag to look round and keep the tap for the flash. Where: Dragging or moving the mouse looks round the frozen moment (scene.js:937-956), the left and right arrow keys go a thousandth of a second on (scene.js:924-935), a tap fires the flash. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **instant-1** (clear, small, seen, letters). At 1264 px and wider the lines of the first note are 44 px apart, its eye stands above the text, and the words lie on the lower edge of the picture; the note at the second name has the same rule. *At:* desktop, start and the second look at the name. *File:* `assets/site/site.css:246-251`. *Fix:* Set the line height on the box and not on p, or raise the 79rem limit in the media query below it.
- [x] **instant-2** (clear, small, seen, motion). Between the stops there are screens with no words, or with the words flying about in pieces on top of each other: the first pictures after the name show no job and no talk on a phone. *At:* phone and desktop, about, day job, talks. *File:* `assets/site/scene.js:681`. *Fix:* Let the words stand still for 0.35 of a step instead of 0.27 and fade them faster.
- [x] **instant-3** (minor, small, likely, reading). Long words of the app text run into the crumbs, the toaster and the blast behind them; the dark glow added since helps but the picture behind "Take BOWL now..." is still busy. *At:* desktop, studio. *File:* `assets/site/site.css (.js .front .copy, text-shadow)`. *Fix:* A soft dark ground on the left third of the picture at this stop.
- [x] **instant-4** (minor, small, code, reading). On phones up to 374 px wide the two small links shrink to about 12.5 px to fit on the menu line. *At:* phone, top. *File:* `assets/site/site.css:515`. *Fix:* Move them to a second line instead.

### nighttrain (reads 4 of 5)

Give each stop more of the way and the tunnels less, so that the talks can't be passed unseen.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S2 (51 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops).
- Slow start: 5.2 s in the rough run (M1).
- [x] **nighttrain-0. Scroll and tap only** (R2, small). Today also: draw or paint, hover. The journey, the lamp, the lid and the wagons stay; on a phone drawing already loses to scrolling, so only the note 'Draw on it' has to go or become a tap that wipes a patch. Where: A finger or a mouse draws on the wet window of the first stop (page.js:44-75); a mouse lights wagons and houses as it passes, a tap does the same. Lamp, lid and sound are buttons. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **nighttrain-1** (clear, small, seen, words). For about five seconds the page is near-black. The note 'The glass is wet. Draw on it.' and the button 'Turn the lamp off' already stand there with no glass and no lamp. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:86`. *Fix:* Show the note and the tools only with the class 'ready', and a still of the window until then. S3 may have settled it: look again after that.
- [x] **nighttrain-2** (clear, small, code, tapping). Blog, Résumé and the studio's name are bare text about 24 px high with no padding. *At:* phone and desktop, menu. *File:* `assets/site/site.css:58`. *Fix:* Padding of 0.65rem above and below. S5 may have settled it: look again after that.
- [x] **nighttrain-3** (clear, medium, seen, words). Long parts of the ride have nothing to read: of seven places down the phone page three are without Pranav’s words, one of them a black tunnel, and no picture caught the talks, only their towns on station signs. *At:* phone and desktop, between the stops. *File:* `assets/site/site.css:173`. *Fix:* Hold the words for longer at each stop and shorten the tunnels.

### origami (reads 5 of 5)

Stop the paper from covering the post titles as the page moves on; the rest is ready to show.

- [x] **origami-0. Scroll and tap only** (R2, small). Today also: drag, hold. A finger probably can’t scroll here in places today. The folding by scroll and all buttons stay; leave out the corner and the drag, and drop the frog's stop or keep its Jump button. Where: Dragging the paper turns it and pulling a corner folds it (hand.js, #down and #move); the paper frog jumps further the longer it is pressed (frog.js). Wings, ears, sail, jump, bomb and turning over have buttons. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **origami-1** (clear, small, code, tapping). The menu's letters are 13.6 px, its targets about 31 px high and only 11 px apart. *At:* phone, menu. *File:* `assets/site/site.css:387`. *Fix:* Write Studio for the long name, 16 px letters.
- [x] **origami-2** (clear, medium, seen, overlap). As a stop scrolls away on a phone, its words slide under the paper, which stays: the heading 'Writing' and the first post's link are covered, as are the notes at the frog and at the studio. *At:* phone, writing, frog, studio. *File:* `assets/site/site.css:259`. *Fix:* Let the words fade out, or the paper move up with them, as a stop ends.
- [x] **origami-3** (minor, small, seen, words). The phone page is 13,588 px, about 16 screens; one of the seven places shows almost nothing but colour and half-folded paper, and the frog takes a whole stop with none of Pranav’s words. *At:* phone, frog, studio, apps. *File:* `assets/site/site.css:263`. *Fix:* Stops of about 170vh on a phone, and no stop for the frog.
- [x] **origami-4** (minor, small, likely, motion). A finger that lands on a corner of the loose sheet pulls it and the page doesn't scroll. *At:* phone, first and last stop. *File:* `assets/site/hand.js:37`. *Fix:* No corners for touch.

### pour (reads 4 of 5)

Keep the headings readable as plain words on a phone; the paint can stay a picture.

- After the shared work, look again: S5 (top links lie on the menu).
- [x] **pour-0. Scroll and tap only** (R2, small). Today also: hold, hover. A short tap already pours for a moment, so drop the holding and change the hint to "Tap and it pours". Where: Holding a finger or the mouse down pours paint, moving while holding pours along the way, and pointing at a link washes its picture (main.js). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **pour-1** (clear, small, seen, overlap). On a desktop the heading and the text of the studio slide up under the fixed menu, so "Blog Résumé" is printed across "damagedCronJob Studios". *At:* desktop, Studio. *File:* `assets/site/main.js:122`. *Fix:* Stop the slide below the menu, or give the menu a dark ground as on the phone.
- [x] **pour-2** (clear, small, seen, reading). The headings exist only as paint that runs: on a phone "OPENSEARCH" and the picture of the studio cannot be made out, and the name loses its shape soon after the picture starts. *At:* phone, first screen, Day job, Studio. *File:* `assets/site/site.css:153`. *Fix:* Show the heading as plain text over the words on a phone, as the studio has it.
- [x] **pour-3** (minor, small, seen, tapping). Plain page and All worlds touch the menu above them and lie on the tops of the letters. *At:* phone, first screen. *File:* `assets/site/site.css:703`. *Fix:* Put them under the bio.
- [x] **pour-4** (minor, small, seen, reading). While the picture changes, bright red drips run behind the small text about the studio. *At:* phone, Studio. *File:* `assets/site/site.css:220`. *Fix:* Darken the ground behind the words.

### shadow (reads 5 of 5)

Give the menu bar a dark ground on a desktop too, so that boards passing behind it don't mix with its words.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **shadow-0. Scroll and tap only** (R2, small). Today also: hover, hold, drag. All words and the play itself stay, since it goes on by scrolling; let a tap move the lamp and make a puppet jump, and drop 'pick up' and 'hold anywhere' from the hints. Where: The lamp follows the pointer or finger and comes closer while you press; a press on the bomb sets it off; the robot and the dog can be picked up and dragged (all in hand.js:14 to 56). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **shadow-1** (clear, small, seen, overlap). Where the board goes up and away, its heading and first lines pass right through the menu, so 'The day job', 'Résumé' and 'damagedCronJob Studios' lie on top of each other. *At:* desktop, from The day job to Writing. *File:* `assets/site/site.css:63`. *Fix:* Give the bar its dark ground always, as it already has below 1190 px, and not only with the class `long`.
- [x] **shadow-2** (clear, small, seen, overlap). The board comes to rest with its heading behind the menu bar: 'The day job' and 'Writing' are half hidden all the while the list is read. *At:* phone, The day job, Writing. *File:* `assets/site/site.css:267`. *Fix:* Never let the board stop higher than 3.6rem from the top unless it is taller than the window.
- [x] **shadow-3** (minor, small, seen, finding the way). The last board with GitHub, LinkedIn and Résumé is called 'That’s everyone', which doesn't say what the links are. *At:* phone and desktop, last screen. *File:* `index.html:35`. *Fix:* Add 'Find me' to the heading.
- [x] **shadow-4** (minor, medium, seen, words). On a phone the stage under the boards is an empty lit cloth in three of seven pictures, with only blurred shadows: the puppets come later than the words. *At:* phone, The day job, Writing, last screen. *File:* `assets/site/site.css:232`. *Fix:* Start the act when the board arrives, or shorten the acts from 195svh to about 150svh.

### singularity (reads 5 of 5)

Shorten the dark ride after Writing and keep the résumé in reach on the way down.

- After the shared work, look again: S2 (35 scripts found late).
- [x] **singularity-0. Scroll and tap only** (R2, small). Today also: drag, hover. Everything stays; only the look round by dragging goes, together with the hint 'Drag to look round'. Where: Dragging turns the view round the hole and the pointer leans it a little (fall.js:194 to 226); a tap greets the robot or the dog or drops a bomb, and the button 'Drop another' does that too. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **singularity-1** (clear, small, seen, words). After Writing come more than four screens without a word of Pranav’s, only black, sparks and two asides, before the links to GitHub, LinkedIn and the résumé. *At:* phone and desktop, At the edge, Inside. *File:* `assets/site/site.css:80`. *Fix:* Cut the two stops from 170svh and 260svh to about 90svh each.
- [x] **singularity-2** (clear, small, seen, reading). The greeting HELLO on the last screen is pale grey on pale grey: hardly to be seen on a desktop, not at all in the phone picture, so the last screen looks blank with red links in a corner. *At:* phone and desktop, last screen. *File:* `index.html:43`. *Fix:* Darken the letters or the light behind them, and show 'Find me' as a real heading over the links.
- [x] **singularity-3** (clear, small, seen, finding the way). The page is almost 17 phone screens long and the menu goes with the first one: the résumé is at the very top or at the very bottom. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:51`. *Fix:* Keep Blog and Résumé fixed in the corner opposite Sound on. *C1 checked:* At all seven stops at both sizes, the row is clear of the name, the curved post labels, Hello, the clock and Sound. The row stays dark as the scene turns white.

### soap (reads 5 of 5)

Put Blog and Résumé into the fixed row at the bottom, and let the words be read while the room is still being made.

- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 7.1 s in the rough run (M1).
- [x] **soap-0. Scroll and tap only** (R2, small). Today also: hover, hold, drag. Everything stays, because every gesture already has a button; only the hint 'Press and hold to blow a bubble' has to change to a tap. Where: Moving the pointer stirs the films, holding blows a bubble, dragging pulls the two rings apart (all in soap/hands.js:33 to 110). The buttons Blow, Pull the rings, Set it off and Dip again do the same. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **soap-1** (clear, small, code, words). While the 3D room is being made (7 s on the Mac with several pages open) there is a still picture and the menu, but the bio, the talks, the posts and the apps are hidden by a rule: whoever scrolls in that time finds nothing. *At:* phone and desktop, first screen and below. *File:* `assets/site/site.css:235`. *Fix:* Hide only the name and the hint; leave the words of `main` readable until the room is up. S3 may have settled it: look again after that.
- [x] **soap-2** (clear, small, seen, finding the way). The menu goes with the first screen of almost 12; the fixed row at the bottom holds only toys. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:43`. *Fix:* Put Blog and Résumé into the fixed row beside Sound on. *C1 checked:* Seven stops at both sizes. The three links stay at the top, clear of Blow, Dip again and Sound below. They miss all eight bubble links with the window both shut and open.
- [x] **soap-3** (minor, small, seen, letters). Headings are set in a hairline face with swashes at 30 px on brick walls and get lost beside the bold yellow app name. *At:* phone, Hello, By day, Things I’ve written, Find me. *File:* `assets/site/site.css:14`. *Fix:* Use the 700 weight of Eyelet for headings on phones.
- [x] **soap-4** (minor, medium, seen, reading). The name is squeezed into narrow letters that are as busy as what lies behind them: GARG is easily taken for CARC. *At:* phone, first screen. *File:* ``. *Fix:* On a phone calm the window behind the letters and make the bar of the G longer.

### torch (reads 5 of 5)

Keep the flame off the words on a phone; everything else reads well.

- After the shared work, look again: S2 (41 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 7.4 s in the rough run (M1).
- [x] **torch-0. Scroll and tap only** (R2, small). Today also: hover, drag, keys. The torch already rests in a good place in every room: nothing has to go on a phone, only the hints ('Move it', 'Hold the torch by a sign') read better without the order to move. Where: The torch follows the mouse, or a finger while it scrolls (torch/assets/site/walk.js:43-49); the left and right arrows nudge it (walk.js:52) and letter keys do small things in some rooms (page.js:24). Taps: the wick, touching a thing. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **torch-1** (clear, small, seen, reading). The flame stands right behind the words: under the finger while you scroll, and at rest at 'open-source project', at 'damagedCronJob Studios' and at 'Visit the studio', where cream letters lie on white fire. *At:* phone, Writing, studio. *File:* `assets/site/walk.js:67`. *Fix:* On a tall window too, keep the point above the top of the words (this.words() is asked only when the window is wide), and raise the resting places in room-writing.js:156 and room-studio.js:256.
- [x] **torch-2** (clear, small, code, tapping). The menu links have no room round them for a thumb. *At:* phone, top of every screen. *File:* `assets/site/site.css:73`. *Fix:* padding: 0.6rem 0 on .top a, and take the same off the top. S5 may have settled it: look again after that.
- [x] **torch-3** (minor, small, seen, words). Black page with the name and nothing else happening for 7 seconds before the picture. *At:* phone and desktop, while loading. *File:* `index.html:15`. *Fix:* Let a small flame or glow burn there from the start (CSS), so it is clear that something is coming. S3 may have settled it: look again after that.
- [x] **torch-4** (minor, medium, seen, words). One whole room holds only a remark ('This room was never finished'), and the way to it is a dark doorway without words: about two and a half screens before the last links. *At:* phone and desktop, the last room. *File:* `index.html:48`. *Fix:* Leave the room out or make its stop half as long.

### town (reads 5 of 5)

Stand still longer at each board and fly shorter, so that nobody scrolls past the studio.

- After the shared work, look again: S2 (23 scripts found late).
- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **town-0. Scroll and tap only** (R2, small). Today also: drag, slider, keys. Take out the pointermove part and the pinch (scene.js:403-440, 455-463) and the bar at the bottom but for Sound on; the tap on a building stays. Then cut the hint to 'Tap a building to lift its roof.' Where: Dragging moves the town under you, two fingers or Ctrl and the wheel zoom (town/assets/site/scene.js:395-463); + and - on the keyboard zoom, Shift with the arrows moves the town (town/assets/site/town/touch.js:202-215); the slider sets the hour of the day (town/assets/site/town/touch.js:184); a tap lifts a roof (scene.js:489). + and − zoom. Reviewed every stop on phone and desktop. Checked the first paint, scrolling and swipes on the phone layout. Speed not measured.
- [x] **town-1** (clear, small, seen, words). Between the boards the camera flies over the town for most of a stop, without words: two of the seven phone frames have none, and the studio with its apps falls between the frames. A stop is 190vh long and only 42% of it stands still. *At:* phone and desktop, after the bio, before By day. *File:* `assets/site/scene.js:211`. *Fix:* Raise HOLD to about 0.6 and .lit .stop down to 150vh (site.css:432).
- [x] **town-2** (clear, small, seen, letters). In the home-made type the colon and the exclamation marks stick to the letter before them: 'Rubyplot:' loses its colon, '2018:' looks like one sign, 'Framework!!' is a comb. The + on the zoom button is no bigger than a dot. *At:* phone and desktop, Things I’ve written, By day, the bar at the bottom. *File:* `assets/site/type/ring-road-700.woff2`. *Fix:* Give : ; ! and + proper side room and size in the font source (_redesign/town/_src/face) and cut it again.
- [x] **town-3** (minor, small, seen, layout). The control bar with six playthings covers the foot of the picture on every screen of a phone. *At:* phone, all stops. *File:* `assets/site/site.css:535`. *Fix:* Keep only Sound on there, as the other worlds do.
- [x] **town-4** (minor, small, seen, words). While it loads, the page shows the name alone; the bio and the rest are in the page but hidden. *At:* phone and desktop, while loading. *File:* `assets/site/site.css:409`. *Fix:* Show the bio under the name until the town is up (.js:not(.lit) main is set to hidden). S3 may have settled it: look again after that.

### trip (reads 4 of 5)

Clear the smear faster, so that every stop shows a room and not a blur.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **trip-0. Scroll and tap only** (R2, small). Today also: hover. Nothing has to change on a phone; on a desktop the pointermove handler can go and time alone makes the room stranger. Where: With a mouse whatever is under the pointer bends more and more (trip/assets/site/hands.js:35-45); with a finger only a tap counts: rings run through the wallpaper, the bomb, the letters and the two robots answer (hands.js:46-70). Reviewed every stop on phone and desktop. Speed not measured.
- [x] **trip-1** (clear, small, code, tapping). Titles of talks and posts are links about 21 px high with 7 px between them, seven or eight on one card. *At:* phone, Talks, Writing. *File:* `assets/site/site.css:350`. *Fix:* Give .leaf .list a a block with 0.45em above and below. S5 may have settled it: look again after that.
- [x] **trip-2** (clear, medium, seen, motion). Between the stops, and for a while after, the picture is a brown or beige smear with black blots that looks more like a broken video than like a trip (1.3 seconds after the scrolling stopped); on the card 'Same room.' at the end the room is not to be seen at all. *At:* phone and desktop, from the day job to the end. *File:* `assets/site/trail.js:26`. *Fix:* Let the trails die sooner (less of the last frame kept) and bring the last room back to sharp before its card comes.
- [x] **trip-3** (minor, small, seen, layout). The dates of the posts run on in the line of the title, sometimes behind it and sometimes under it, and 'Chapter 1' is broken after 'Chapter'. *At:* phone, Writing. *File:* `assets/site/site.css:157`. *Fix:* display: block for .leaf .list span, as in the talks, and text-wrap: balance for the title.
- [x] **trip-4** (minor, small, seen, layout). In the card of an app the name stands twice, as a heading and as the link; it does not say where the link goes. In the last card the remark sticks to the row of links under it. *At:* phone and desktop, studio, end. *File:* `index.html:25`. *Fix:* 'See the game' as in other worlds; a gap above .go in the last card.

### comic (reads 5 of 5)

Print the words at once and let only the pictures draw themselves.

- Recipes for this world: R3 (3D prepared while the page stands still).
- Slow start: 10.4 s in the rough run (M1).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **comic-1** (clear, small, seen, words). Words in boxes and balloons wait for their panel to be drawn, so a reader who scrolls at a normal pace meets empty balloons (the three talks on the desktop's frame 5) and panels in pencil. The bio waits in the same way for the whole first drawing. *At:* phone and desktop, cover, OpenSearch, talks. *File:* `assets/site/balloons.js:7`. *Fix:* Show the words at once and draw the balloon round them: drop the test on v.age and v.scene for .say and .cap that hold Pranav’s words. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **comic-2** (minor, small, seen, letters). All running text, the apps and the studio included, is a hand-lettered face in slanted capitals at about 16 px; whole paragraphs are slow to read. *At:* phone and desktop, studio, apps. *File:* `assets/site/site.css:12`. *Fix:* Keep Inkhand for titles, balloons and buttons and set the paragraphs in Comic Neue, which is already loaded.
- [x] **comic-3** (minor, small, seen, other). The four coloured dots on the cover say nothing about what they do (they switch the printing inks off), and they stand 30 px apart. *At:* phone and desktop, cover. *File:* `assets/site/site.css:709`. *Fix:* Leave them out on a phone, or add the word 'Inks'.
- [x] **comic-4** (minor, small, code, finding the way). The menu scrolls away; Blog and Résumé come back only on the last panel, 6 screens down. *At:* phone and desktop, after the cover. *File:* `index.html:19`. *Fix:* Keep the row fixed on the paper ground. *C1 checked:* All six panels have the three destinations, clear of the speech balloons and the studio strip at both widths.

### cumulus (reads 4 of 5)

Add a menu, because there is no way to the résumé or the blog on the first screen.

- After the shared work, look again: S6 (no Blog at the end), S2 (36 scripts found late).
- Recipes for this world: R5 (blur that Safari leaves out).
- [x] **cumulus-0. Scroll and tap only** (R2, small). Today also: hover. A tap makes Botch throw and puffs the clouds; let scrolling be the wind on a phone and shorten the hint to 'Scroll to fly'. Where: The mouse is the wind that moves the clouds (scene.js pointermove); on a phone a finger only does so while it slides. Reviewed all stops on phone and desktop. Safari not verified. Speed not measured.
- [x] **cumulus-1** (clear, small, seen, finding the way). There is no menu: no Blog, Résumé or studio on the first screen. The résumé is one of six links on the last screen, 11 screens down, and the blog only behind 'All posts' in the middle. *At:* phone and desktop, first screen. *File:* `index.html:17`. *Fix:* Add the usual nav (Blog, Résumé, studio) at the top left, opposite the exits.
- [x] **cumulus-2** (clear, small, seen, overlap). While it loads the name is there twice, thin white letters across the letters of cloud, and neither can be read. It looks like a mistake, and it is the first thing one sees. *At:* phone and desktop, first screen. *File:* `_data/look.yml:12`. *Fix:* Take out name_first here (the painted sky already shows the name), or add a class such as 'painted' to html after paint() in scene.js:63.
- [x] **cumulus-3** (minor, medium, seen, reading). GARG in clouds stands before clouds of the same colour and is hard to make out on a phone, where the letters are narrow and pressed together. *At:* phone, first screen. *File:* `assets/site/cloud/name.js`. *Fix:* Lower the bank behind the second line or darken it.

### cutthrough (reads 5 of 5)

Make the text links taller; this world is otherwise the clearest to read and the easiest to use.

- After the shared work, look again: S7 (layout swaps under the reader), S6 (no Blog at the end), S2 (10 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **cutthrough-1** (clear, small, seen, tapping). The menu under the bio is text links 24 px high in rows 28 px apart, and the last links are the same. *At:* phone, first screen, last stop. *File:* `assets/site/site.css:157`. *Fix:* Give .intro nav a and .row a a padding of 0.6em 0. S5 may have settled it: look again after that. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **cutthrough-2** (minor, small, seen, motion). The name jumps from the lower half to the upper half when the picture comes. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:391`. *Fix:* Let the plain h1 stand where the cut-out letters will be. S7 may have settled it: look again after that.
- [x] **cutthrough-3** (minor, small, seen, overlap). The two exits and Sound on lie against the top edge of the letters A and V. *At:* desktop, first screen. *File:* `assets/site/site.css:470`. *Fix:* A padding-top of 3rem for .deep .intro.
- [x] **cutthrough-4** (minor, small, code, finding the way). The menu is part of the first screen's words and scrolls away; the résumé comes back on the last screen, the blog not at all but for 'All posts'. *At:* phone and desktop, after the first screen. *File:* `index.html:20`. *Fix:* Keep a small fixed row, or add Blog to the last links. *C1 checked:* The three links remain above the cut paper letters, including the word SAW at phone width.
- [x] **cutthrough-5** (clear, small, seen, layout). Studio wraps under Blog and Résumé. The shared menu then appears above the name as well. The button below the links is only 43 px high at 375 × 667. *At:* 844 × 390 and short phones, introduction. *File:* `assets/site/site.css`. *Fix:* Keep the three links together beside the bio when the sheet is wide. Leave the button at least 44 px. *Checked:* The three links stay on one line at 844 × 390. All 17 openings passed, including 568 × 320 and 375 × 667.

### dominoes (reads 5 of 5)

Shorten the empty floor between the sheets, and list the posts on paper on a wide screen too.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **dominoes-0. Scroll and tap only** (R2, small). Today also: drag, hold. Scrolling makes the wave and a tap pushes a stone; leave out the lifting and the mouse drag. Where: A tap pushes a stone; dragging a mouse pushes a row, holding lifts a stone out so that the wave stops there (scene.js push(), take()). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **dominoes-1** (clear, small, seen, words). The page is 17 phone screens long and the way between two sheets is up to 1.5 screens of floor without a word; two of the eight frames have none, and the studio comes after 13 screens. The menu has scrolled away. *At:* phone and desktop, between the stops. *File:* `assets/site/site.css:142`. *Fix:* Lower --run from 1.2 to 0.5 and --stay from 1.9 to 1.4, and keep the menu fixed. Shortened the stops and the gaps. The first fixed menu covered two painted titles on the phone and the counter above Talks on desktop. *C1 checked:* Six stops at each size. The titles fit above the paper on the phone and the menu sits across the hall from the counter on desktop.
- [x] **dominoes-2** (clear, small, code, reading). On a wide screen the sheet called Writing holds only 'All posts': the titles are printed on domino walls that fall as one scrolls, and after that they can no longer be read or pressed until one scrolls back. *At:* desktop, writing. *File:* `assets/site/scene.js:127`. *Fix:* Show the paper sheet with the list on a wide screen too, as on a phone, and leave the walls as the picture.
- [x] **dominoes-3** (minor, small, seen, reading). The studio's label in the menu is 72% white, and the basketball hoop behind it runs through the letters. *At:* phone, first screen. *File:* `assets/site/site.css:76`. *Fix:* Make the labels solid (alpha 0.95).

### fireworks (reads 5 of 5)

Make the six ticks at the top real buttons with names; on a phone nobody can tell that they are a menu.

- After the shared work, look again: S6 (no Blog at the end), S2 (53 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **fireworks-0. Scroll and tap only** (R2, small). Today also: drag, type, hover, keys. Tapping the sky or water for a shell, the eight shell buttons, the fuse and the scrolling stay; drop the sparkler, the typing and the text field at 'Your turn'. Where: Dragging sideways draws with a sparkler (fireworks/assets/site/hands.js:46-75), typed letters go up as fireworks and the 'Your turn' stop has a text field (hands.js:114-150), pointing at a title sends up a word, the left and right arrows change the stop. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **fireworks-1** (clear, small, code, tapping). On a phone the menu is six bare ticks; only the current one has a name, and each tap area is 34 by 22 px. *At:* phone, whole page. *File:* `assets/site/site.css:330`. *Fix:* Let each tick's area be a sixth of the width and 44 px high, or show the next name too.
- [x] **fireworks-2** (clear, small, code, tapping). The posts and talks are packed: one line of title is 22 px high and the next title begins 27 px below it, so 'Ruby API for GR Framework' is easily missed for its neighbours. *At:* phone, writing and the day job. *File:* `assets/site/site.css:322`. *Fix:* 0.8em between the lines; the picture above has room to give.
- [x] **fireworks-3** (minor, small, seen, finding the way). Blog and Résumé can be reached only on the first and the last screen. *At:* phone and desktop, studio to 'Your turn'. *File:* `index.html`. *Fix:* Add both to the line at the top on a desktop, and to the foot of the day job on a phone. *C1 checked:* All six scenes at each size, from the opening name through the finale. The row leaves room for the burning sign, the shell choices and the programme. All 54 phone swipe starts also passed.
- [x] **fireworks-4** (clear, small, seen, overlap). Plain page and All worlds cover the dots that spell Pranav. The full studio name wraps to a second line and leaves two sets of links on the phone. *At:* phone, still poster. *File:* `assets/site/site.css`. *Fix:* Start the poster below the controls and use the short Studio label in the programme. Checked six opening sizes. The phone’s first line now clears the exits.
- [x] **fireworks-5** (minor, small, seen, layout). The letters take up the whole short screen on a sideways phone. Garg runs off the bottom and the introduction is out of sight. *At:* 844 × 390, still poster. *File:* `assets/site/site.css`. *Fix:* Size the poster to the height available above the bio. The full name, introduction and navigation now fit from 568 × 320 through 844 × 390.

### fossil (reads 4 of 5)

Uncover the paper labels before they come into view; only the finds should have to come out of the sand.

- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **fossil-0. Scroll and tap only** (R2, small). Today also: drag, swipe, hold, hover. The wind uncovers each layer by itself as one scrolls and a tap blows a spot free, so the brush, the trowel and the hold can go together with the two hints. Where: Moving the mouse brushes the sand, pressing and dragging digs, holding still blows; on a phone a sideways swipe brushes and holding blows (fossil/assets/site/fossil/hands.js:100-213). Reviewed all stops on phone and desktop. Speed not measured.
- [x] **fossil-1** (clear, small, seen, reading). The labels arrive under sand and are speckled or unreadable until the wind has passed, about one or two seconds: the five posts and, at the very end, the links Plain page, Résumé and Blog. *At:* phone and desktop, writing and the last stop. *File:* `assets/site/fossil/frame.js:106`. *Fix:* Uncover the labels a window earlier (they open when the layer reaches 74 percent of the window), and bury only the finds.
- [x] **fossil-2** (minor, small, code, reading). On a phone the words on the studio's buttons ('Visit the studio', 'See the game') are 12.8 px. *At:* phone, studio and apps. *File:* `assets/site/site.css:536`. *Fix:* 0.95rem; the two buttons may go under each other.
- [x] **fossil-3** (minor, small, seen, overlap). The bar at the foot is as wide as the labels and the same colour, so it lies over the app's arrows and dots as if it belonged to the label. *At:* phone, apps. *File:* `assets/site/site.css:594`. *Fix:* A darker bar, or only while the page stands still at the top.
- [x] **fossil-4** (minor, small, seen, words). One full phone screen between the talks and the writing holds only sand and a buried piece of amber. *At:* phone, after the talks. *File:* `assets/site/site.css:605`. *Fix:* Less padding at the end of .work and the start of .posts-stop.

### ink (reads 5 of 5)

Keep the menu in sight on the way down and drop the painting desk; otherwise one of the best.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S6 (no Blog at the end), S2 (12 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **ink-0. Scroll and tap only** (R2, small). Today also: draw or paint, drag, hover. Tap to drip ink stays; drop the drag strokes and the painting desk (.desk) on the last sheet, and shorten the first hint to "Scroll to wash the page. Tap to drip ink." Where: A press drips ink, a sideways drag paints a stroke, a passing mouse pushes the water (hand.js:46-112). The last sheet is a painting pad with four inks, Wash it off and Keep this print. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **ink-1** (clear, small, code, finding the way). The menu goes away with the first screen; on a phone Blog and Résumé come back only at the end of a page about nine and a half screens long. *At:* phone and desktop, everything between the first and the last stop. *File:* `assets/site/site.css:48`. *Fix:* Keep a small fixed line with Blog, Résumé and Studio (or a menu button) once the first screen is gone. *C1 checked:* The links clear the painted name, the studio buttons and the five writing links. The closing circle stays open.
- [x] **ink-2** (minor, small, seen, reading). For a second or two after a sheet arrives its words carry a dark blue halo on blue paper; the red talk links are then down to a contrast of roughly 4 to 1 (measured in the reduced picture). *At:* phone and desktop, the day job. *File:* `assets/site/ink.js:257`. *Fix:* Keep the halo off the text layer, or rinse a sheet faster (w.rinse).
- [x] **ink-3** (minor, small, seen, motion). While a sheet is washing, the words of the next one are bent and smeared, and a slow scroller sees that state for much of the way. *At:* phone and desktop, between sheets. *File:* `assets/site/ink.js:211`. *Fix:* Let the picture go on to the nearest sheet sooner than 0.9 s after the last scroll.
- [x] **ink-4** (minor, small, code, finding the way). Blog is missing among the links at the end, only Résumé is there. *At:* phone and desktop, find me here. *File:* `index.html (ul.links)`. *Fix:* Add the blog link as other worlds do. S6 may have settled it: look again after that.

### murmur (reads 5 of 5)

Already one of the best; keep the menu on the way down and mark the talk and post titles as links.

- After the shared work, look again: S7 (layout swaps under the reader), S2 (23 scripts found late).
- [x] **murmur-0. Scroll and tap only** (R2, small). Today also: type, hover. Everything but the typed word works by tap; swap the box for two or three words to tap, or leave it out. Where: At the end a word can be typed and the birds fly it (hand.js, form in index.html:62); a mouse is a falcon that the birds flee from, and pointing at a post makes the dog dream of it (hand.js). The dog, the sun, a bird and the fuse are taps. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **murmur-1** (minor, small, seen, finding the way). Talk and post titles have their underline switched off, so on a phone nothing shows that they are links. *At:* phone, talks, writing. *File:* `assets/site/site.css:203`. *Fix:* A faint underline that is always there.
- [x] **murmur-2** (minor, small, seen, motion). The page is laid out twice: first as a plain column with bio, job and studio one under the other, then, as the birds come after about two seconds, the bio jumps down by a quarter of the screen and the rest vanishes. Whoever has begun to read loses the place. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:418`. *Fix:* Put the first screen's words where they will stand from the start. S7 may have settled it: look again after that.
- [x] **murmur-3** (minor, small, seen, reading). The pale reeds at the left edge run behind the pale note 'It cools down at night' and spoil its first letters. *At:* desktop, writing. *File:* `assets/site/marsh/plants.js:169`. *Fix:* Move the note up beside the list, or start the reeds lower.
- [x] **murmur-4** (minor, medium, seen, overlap). Specks of the flock fly over the studio's words and the app's line on their way to the picture, which makes the small text grainy. *At:* phone, studio. *File:* `assets/site/flock/flock.js`. *Fix:* Send the flock round the block of words.
- [x] **murmur-5** (minor, small, code, finding the way). The menu is only on the first screen of a page of 10,781 px (about 13 screens). *At:* phone and desktop, menu. *File:* `assets/site/site.css:125`. *Fix:* Keep Blog and Résumé fixed at the top. *C1 checked:* The fixed line clears the flock above Writing and the live app picker. The birds have their own wires below the talks. Checked six stops in both sizes.

### newyork (reads 4 of 5)

Let the walk stop in front of every board until it has been read.

- After the shared work, look again: S2 (25 scripts found late).
- Recipes for this world: R1 (on a phone talks were never readable between stops).
- Slow start: 5.4 s in the rough run (M1).
- [x] **newyork-0. Scroll and tap only** (R2, small). Today also: drag. The walk, the taps and all words stay; drop the drag and shorten the note to 'Scroll to walk, and tap things.' Where: Dragging sideways, or any way with a mouse, turns the head (scene.js:513-535). Walking is scrolling; the shop window, the trains and the cab are taps. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **newyork-1** (clear, small, seen, words). The city took 5.4 s to come up on the Mac; until then two thirds of the screen are plain dark blue and nothing says that something is loading. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:30`. *Fix:* A still picture of the theatre behind the words until the city is up. S3 may have settled it: look again after that.
- [x] **newyork-2** (clear, medium, seen, reading). The boards with the words are whole only for a short part of the walk. Of the seven places down the phone page, four have no readable words, one shows the studio board cut off at the right edge with half of every line outside; on a desktop one place is a plain white screen and one shows the headlines so large that they run off both sides. *At:* phone and desktop, studio, talks, writing. *File:* `assets/site/scene.js:252`. *Fix:* Stand still in front of each board for about half of its stop, and move faster in between.
- [x] **newyork-3** (minor, small, seen, layout). Until the city is up, the cream board cuts off the foot of the g in 'Garg'. *At:* phone, first screen. *File:* `assets/site/site.css:91`. *Fix:* 0.2em of space under the heading.

### quill (reads 5 of 5)

Shorten the opening and keep the menu and the bio on the screen through it.

- After the shared work, look again: S3 (no name on a phone until the scene is up), S7 (layout swaps under the reader), S5 (top links lie on the menu).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **quill-0. Scroll and tap only** (R2, small). Today also: hover, hold. All that matters already works with a tap, so drop the brushing and the holding and change the first hint. Where: Brushing over the coils bends them, holding one down flattens it (scene.js); a tap opens a flower’s post, sets off the bomb, greets the eye and dyes the last coil. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **quill-1** (clear, small, seen, motion). The bio and the menu show with the page, are taken away again, and stay away for three seconds while giant cut-off letters ("ANA", "AR") fill the screen; a visitor who wants the résumé has to wait. *At:* phone and desktop, first screen. *File:* `assets/site/scene.js:37`. *Fix:* Leave the menu and the bio where they are, and show the whole name within the first second. S3 may have settled it: look again after that.
- [x] **quill-2** (clear, small, seen, reading). Plain page and All worlds are dark letters straight on the orange and purple letters; the pale label meant for them never shows, because it is set under a name that base.css does not know. *At:* phone and desktop, first screen. *File:* `assets/site/site.css:13`. *Fix:* Rename --exits-paper to --exits-chip.
- [x] **quill-3** (minor, small, code, tapping). The titles in the lists have about 23 px a line and 12 px between two entries. *At:* phone, Talks and Writing. *File:* `assets/site/site.css:161`. *Fix:* Add padding to the links. S5 may have settled it: look again after that.

### rivals (reads 5 of 5)

Move the fixed Hold still / Sound on buttons out of the way of the links, and put Blog and Résumé in that place.

- After the shared work, look again: S6 (no Blog at the end), S2 (20 scripts found late).
- [x] **rivals-0. Scroll and tap only** (R2, small). Today also: drag, hover. Everything is left: a tap on the line and the buttons already do it all; change the desktop hint 'Pull the line and let go' to 'Tap the line'. Where: main.js:200 plucks the dividing line when the pointer crosses or drags it, and the cats look at a pointer that comes close; main.js:248 does the same with a tap on the line or a cat. The bombs, the rope and the fuse each have a button. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **rivals-1** (clear, small, seen, overlap). The fixed buttons Hold still and Sound on lie over links on the way down: over 'Résumé' and the third talk on a desktop, over a talk title and 'LinkedIn' on a phone. *At:* phone and desktop, talks and Find me. *File:* `assets/site/site.css:172`. *Fix:* Let the two buttons scroll away with the first stage, or show them only in stages where nothing lies under them.
- [x] **rivals-2** (clear, small, seen, overlap). A drawer that opens by itself covers the first line of the next post title, so the title can't be read or pressed for that moment. *At:* phone, Writing. *File:* `assets/site/writing.js:242`. *Fix:* On a phone let a drawer grow only within its own height (no scale over 1, no shift down).
- [x] **rivals-3** (minor, small, seen, finding the way). After the first screen there is no menu; Blog and Résumé come back only at the end of the page. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:69`. *Fix:* Keep Blog and Résumé in the fixed corner where Hold still and Sound on are now. *C1 checked:* All three links stay clear of the controls on both stages. The line sits at the foot on the phone and above the scene on desktop.

### sunbeam (reads 5 of 5)

Shorten the two longest ways between the places, and keep Blog and Résumé in reach.

- After the shared work, look again: S3 (no name on a phone until the scene is up).
- Recipes for this world: R3 (3D prepared while the page stands still).
- [x] **sunbeam-0. Scroll and tap only** (R2, small). Today also: hover. Everything stays; only the hint 'The light goes where you point' should say 'tap'. Where: The light, and the dog after it, goes where the pointer is (stage.js:275); on a phone a tap does the same, and taps wake planets, nerve cells and the bomb. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **sunbeam-1** (clear, small, seen, words). More than eight of the 14 phone screens lie between the places and hold only the picture and one caption each: fields, potatoes, the house. *At:* phone and desktop, between talks, studio, Writing and Find me. *File:* `assets/site/site.css:73`. *Fix:* Cut the two longest ways from 250svh to about 150svh on phones.
- [x] **sunbeam-2** (clear, small, seen, finding the way). The menu goes with the first screen; the way to the résumé or the blog comes back only at the very end. *At:* phone and desktop, whole page. *File:* `assets/site/site.css:216`. *Fix:* Let a small Blog / Résumé pair stay in the corner opposite the ruler. *C1 checked:* Checked five stops at both sizes. On the phone the links sit between the two lower talks, clear of the dates, and move above the writing panel.
- [x] **sunbeam-3** (minor, small, seen, other). The hint tells a phone visitor that the light goes where they point. *At:* phone, first screen. *File:* `index.html:25`. *Fix:* A second wording for touch: 'Tap, and the light goes there'.
- [x] **sunbeam-4** (minor, small, code, reading). The opening links shrink below 13.5 px with the width of the phone. *At:* 320 × 568, start. *File:* `assets/site/site.css`. *Fix:* Keep the three labels at 14 px or more on a single line. *Checked:* The row fits at 320 × 568 and at 11 more sizes through 1440 × 900.

### taper (reads 5 of 5)

Let the camera rest longer at every stop, because the studio and app words are gone after half a screen of scrolling.

- Recipes for this world: R1 (on a phone apps were never readable between stops), R3 (3D prepared while the page stands still).
- [x] **taper-0. Scroll and tap only** (R2, small). Today also: hover, swipe. All words, 'Set it off', 'Light them again' and the taps stay; blowing out by a sweep goes, with its hint. Where: Moving the pointer or a finger bends the flames, a quick sweep blows them out (hands.js:13, breath.js); a tap lights or blows out one flame, presses a fingerprint into the wax or sends light through the comb. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **taper-1** (clear, small, seen, motion). Words stand still for less than half a screen of scrolling and then fly past for 1.4 screens on a phone (1.8 on a desktop). In between they are cut off or far too small: the studio text loses its left edge, and the app card is a few pixels high. *At:* phone and desktop, studio and apps. *File:* `assets/site/timeline.js:5`. *Fix:* Raise STAY from 0.45 to about 1.1 and cut GO to about 0.8, which keeps the page as long as it is.
- [x] **taper-2** (clear, small, seen, finding the way). The menu is only on the first screen, and there it comes last, below the bio; the page is 14 screens long. *At:* phone and desktop, whole page. *File:* `index.html:24`. *Fix:* Put Blog and Résumé beside the fixed Sound on button. *C1 checked:* The opening links hand over to the shared row at the talks. Checked all eight positions at 390 × 844 and 1440 × 900, including the mould, the last table and a direct desktop jump past the candles.
- [x] **taper-3** (minor, small, code, other). The hint to lean in and sweep means nothing to somebody who only scrolls and taps. *At:* phone and desktop, first screen. *File:* `index.html:26`. *Fix:* Say 'Tap a flame' instead.

### foxtrot (reads 5 of 5)

Fix the place of the menu before the picture comes, so that it doesn't jump on phones.

- After the shared work, look again: S7 (layout swaps under the reader), S2 (50 scripts found late).
- Recipes for this world: R3 (3D prepared while the page stands still).
- Scroll and tap only: it already is. Nothing to change on a phone.
- [x] **foxtrot-1** (minor, small, seen, layout). While loading the menu stands differently from later: the studio link breaks into two lines, 'Plain page' and 'All worlds' are at the right, and all of them jump when the picture comes, just when a thumb may be on its way. *At:* phone, first screen. *File:* `assets/site/scene.js:169`. *Fix:* Set the class 'tall' in the head script together with 'js', from the window's shape. S7 may have settled it: look again after that. Reviewed all stops on phone and desktop. Speed not measured.
- [x] **foxtrot-2** (minor, small, seen, motion). In the first seconds the letters of PRANAV walk in one by one among the letters of GARG, so the name cannot be read 2.5 seconds after the picture came. *At:* phone and desktop, first screen. *File:* `assets/site/acts/title.js`. *Fix:* Start with all letters in place and let them dance from there.
- [x] **foxtrot-3** (minor, small, code, reading). On a phone the posts other than the first are set in two narrow columns at 14 px. *At:* phone, writing. *File:* `assets/site/site.css:413`. *Fix:* One column at 1rem for tall windows.

## Batch D: 20 worlds added after the first 112

The scores describe the original pictures, before the fixes below. Each review covers the opening, talks, studio, writing and last links at 390 × 844 and 1440 × 900. In a long list the reader can always scroll on. An item below calls out a broken line or awkward stopping place even where the browser found no clipping. Keep the text size and the whole list.

- [x] Reviewed 200 original views and revisited every stop after the changes. The first 25 findings and one more from the new station map are checked below. The two screen sizes were browser windows. Physical phones and Safari still need a visit.

### dirigible (reads 5 of 5)

Both names fit the hull. The captain's horn points out of the talk list, the winch clears the app controls and the seal leaves the airmail address legible. On the desktop the entire letter fits. The beacon stays above or beside the links.

- [x] **dirigible-1** (minor, small, seen, layout). On the phone the last title starts at the foot of Writing. The first conference leaves Jose on its own line. *File:* `assets/site/site.css`. *Fix:* Keep San Jose together and let the letter use more of the screen. *Checked:* San Jose holds together. The fifth date and All posts sit above the lower stripe.
- [x] **dirigible-2** (minor, small, seen, finding the way). Blog sits by itself under four links on the phone, with a second group just beneath it. *File:* `assets/site/site.css`. *Fix:* Balance the rows around the beacon. *Checked:* Résumé and Blog share the second row, above two pairs of exits.

### regatta (reads 4 of 5)

The two boats frame the name even on the phone. Both the lighthouse and the crewmates leave their actions in view. The chart numbers match the posts. On the desktop the fifth pin, article and date all fit. The sunset makes a clear break before Find me.

- [x] **regatta-1** (clear, small, seen, layout). On the phone the heading, index link and chart hint take three rows, and the fourth date straddles the lower edge. *File:* `assets/site/site.css`. *Fix:* Put All posts beside Writing where there is room and give the numbered rows the space back. *Checked:* All posts now fits on the heading line. The dates for all five entries sit inside the chart.
- [x] **regatta-2** (minor, small, seen, reading). San and Jose split at the lighthouse and Blog floats alone under the other links at sunset. *File:* `assets/site/site.css`. *Fix:* Keep the place together and balance the final links. *Checked:* San Jose stays together. Résumé and Blog occupy the second row and the exits form two short pairs.

### orrery (reads 5 of 5)

The disc carries the name well at both sizes. The globe leaves room for the talks, and the hanging moons explain the word on the studio card. The constellation and the posts each have their own space on desktop. The shutters open clear of the last links.

- [x] **orrery-1** (minor, small, seen, layout). On the phone a whole row goes to All posts. The fourth date touches the bottom and there is no sign of the fifth title. At the end Blog is alone in the second row. *File:* `assets/site/site.css`. *Fix:* Pair the heading and index, rebalance the exit rows and keep San Jose together under Talks. *Checked:* The globe clears the menu. San Jose is intact, the fifth date sits above the rule, and the short links are paired.

### orangery (reads 4 of 5)

The name remains distinct among the branches, the pruning hint sits near the tree and the seed selector stays inside the green frame. The notebook and steamed glass are easy to recognise in both layouts. The wide spread leaves a clear margin beside the binding.

- [x] **orangery-1** (clear, small, seen, reading). Dates and venues have their own underlines, so each talk and post looks like two links. At phone width Jose is stranded and the fourth notebook date meets the edge. *File:* `assets/site/site.css`. *Fix:* Underline titles only, let the whole row stay tappable, keep the city together and give the list more room. *Checked:* Both words of San Jose stay together. Only the titles have underlines. The index and all five notebook dates are in view on the phone.

### transit (reads 5 of 5)

The ticket reads at both angles. The map and three destinations agree with Talks. The flip board and the app picker can be read together. The first printed date matches the machine. In both endings the five stations line up with five links below the train.

- [x] **transit-1** (minor, small, seen, layout). On a phone the first station leaves Jose on a line by itself. The fifth ticket is partly through the bottom edge while there is space above the turnstile. *File:* `assets/site/site.css`. *Fix:* Keep the city together and bring the last ticket farther into view. *Second look:* The fifth ticket now fits, but All posts still falls below it. Put the index beside Writing and leave sky between the route map and the menu. *Checked:* The map, station names and menu are separated. All posts is beside Writing and the fifth date is above the bottom edge in both sizes.

- [x] **transit-2** (minor, small, seen, reading). On both route maps the selected conference is underlined but the three talk titles are not. On the phone the underline stops before San Jose. *File:* `assets/site/site.css`. *Fix:* Underline the three titles. The filled dot and coloured band can show which route is active. *Checked:* All three talk titles now read as links. At both widths the active station has its own marker and the conference line is plain.

### cyanotype (reads 4 of 5)

The fern edges leave the name clear. On the wide print the studio card and the clipped photograph are distinct. The magnifier stays off the talks and the flower off the titles. On the phone the seed head gives the last card a generous margin.

- [x] **cyanotype-1** (minor, small, seen, reading). Make a print and Visit the studio look like two identical links. One changes the picture and the other leaves the page. *File:* `assets/site/site.css`. *Fix:* Give the printing action a button treatment that belongs on the print. *Checked:* Make a print is now a filled button. Visit the studio remains an underlined link.
- [x] **cyanotype-2** (clear, small, seen, layout). The phone puts Jose on its own line, starts the fifth post at the very edge of the paper and leaves Blog on a line by itself. *File:* `assets/site/site.css`. *Fix:* Keep the city together, allow the paper more height and balance the link groups. *Checked:* San Jose stays together, all five posts fit the print and the contacts use two balanced rows.

### typesetter (reads 4 of 5)

The two inks on the opening sheet work at both sizes. The plate, type case and wheel all have room on desktop. On the phone the final talk fits close to the edge. The printed calling card is clear of the contact details.

- [x] **typesetter-1** (clear, small, seen, layout). The fourth date runs into the foot of the phone picture. The wheel has space above and below. In the last group X sits very close to its neighbours. *File:* `assets/site/site.css`. *Fix:* Let the paper start earlier and allow more room to pick a contact. *Checked:* The wheel leaves room for five titles and a separate date column. X now has a full-sized target.

### beetles (reads 5 of 5)

The wings leave the full name clear. Both the wood slice and the specimen label have breathing room. The magnifier sits in the drawer, well away from the post titles. The arc of beetles fits around the last heading and the links form tidy groups on both screens.

- [x] **beetles-1** (minor, small, seen, finding the way). At the phone stop five articles fit but the only way to see the index link is to scroll past the drawer. The titles also lack the underline used on the cabinet links. *File:* `index.html`, `assets/site/site.css`. *Fix:* Bring All posts beside the heading where space allows and identify the tappable titles without relying on colour alone. *Checked:* All posts sits beside Writing and each title has an underline. The magnifier still clears the drawer.

### reef (reads 5 of 5)

The shoal stays out of the name, the pearl and the word are both legible in the shell, and San Jose stays together under the eels. On desktop the fish sit beside the writing. The manta is easy to spot and the links stand out in the deep water.

- [x] **reef-1** (minor, small, seen, finding the way). On a phone the fifth date is against the edge and All posts is out of sight. Article and talk titles have less of a link cue than the links below the manta. *File:* `index.html`, `assets/site/site.css`. *Fix:* Keep the index near Writing, let the list start a little earlier and add a cue to its titles. *Checked:* The index link and five dates are visible under the fish, with distinct links on both lists.

### lanterns (reads 4 of 5)

The lantern letters are legible in both arrangements. The crew and app mark stay inside the boat. The tiger clears the conference list. Desktop gives the phoenix its own side of the page and the lotus stays above the last links.

- [x] **lanterns-1** (clear, small, seen, reading). On the phone the reflections behind the boat compete with the studio paragraph. Writing shows four entries and no sign of the index. At the end Blog sits by itself. *File:* `index.html`, `assets/site/site.css`. *Fix:* Shade the water behind type, bring All posts into the heading row, make titles easier to spot as links and balance the final rows. *Checked:* The reflections stay above the phone copy. All five dates and the index are visible and the ending links fit.

### midway (reads 5 of 5)

The carousel sign and the organ titles fit in a glance. The winch leaves the studio controls clear, the ticket press sits alongside or above all five titles and the wheel has its own space at the end. Both screens show the action close to its subject.

- [x] **midway-1** (minor, small, seen, reading). Underlining venues and dates like the titles makes the ticket look full of separate links. On the phone Blog sits alone in a row of the last ticket. *File:* `assets/site/site.css`. *Fix:* Reserve underlines for titles, keep each whole ticket entry tappable and even out the last rows. *Checked:* Only titles carry underlines. The phone shows GitHub, LinkedIn and X above Résumé and Blog, with the entire ticket still visible.

### pneumatic (reads 4 of 5)

The depot sign and brass horns read clearly. The stamp and the word on the carriage both agree with the app. The drawing machine clears the list in both layouts. The envelope on the weather vane stays above the last card.

- [x] **pneumatic-1** (clear, small, seen, layout). On the phone San Jose splits after San. There is a lot of blank paper between the app link and arrows, All posts brushes the foot of its card and Résumé sits alone. *File:* `assets/site/site.css`. *Fix:* Bring related controls together, keep the venue together, give the index some space and balance the contact rows. Underline titles only in both lists. *Checked:* The address label holds San Jose on one line. The arrows follow the app link, All posts clears the striped edge and Blog sits beside Résumé. Only titles are underlined.

### aurora (reads 5 of 5)

The reflected name fades before the bio. Both whales leave the talk links in dark water, the ice tiles point to the app and all five entries fit beside the book. The lighthouse beam stays above the final links on the phone and beside them on desktop.

- [x] **aurora-1** (minor, small, seen, layout). On the phone the moon appears to sit on the fox's head, right between its ears. Résumé is on a line of its own. The many underlines compete with the pale dates and venues. *File:* `assets/site/`. *Fix:* Leave a visible gap between the moon and the fox, group the last links and underline just the list titles. *Checked:* The moon sits in clear sky left of the fox. Venue and date lines have no underlines. Blog and Résumé share the second row.

### mosaic (reads 4 of 5)

Both dolphins clear the lettering. The horn and the studio shield stay above their cards on the phone and beside them on desktop. The ink pours towards the drawing and the last ship is well framed in its arch.

- [x] **mosaic-1** (clear, small, seen, finding the way). The fifth date reaches the bottom of the phone, leaving the index below the fold. Underlines run through dates and venues, and Spin the shield looks just like Visit the studio. Résumé is alone on a second line. *File:* `assets/site/site.css`. *Fix:* Give the writing tablet more room, underline titles, distinguish actions from links and balance the final rows. *Checked:* The studio link is underlined and the action has its own filled tile. All five dates and All posts fit on the phone tablet. The closing links group Blog with Résumé.

### cinema (reads 4 of 5)

The projector leaves just enough room for the bio. The clapperboard, reel and film cutter line up with their ticket buttons. All five posts are visible on both screens. The neon sign and its reflection stay clear of Find me.

- [x] **cinema-1** (clear, small, seen, reading). The thin, compressed dates and conference lines sit directly over their own underlines. At phone width both Résumé and Front page end up on lines of their own. *File:* `assets/site/site.css`. *Fix:* Let the secondary text breathe, underline titles alone and give the short rows more even breaks. *Checked:* The three venues and five dates have room below the underlines at both sizes. The last phone panel pairs Blog with Résumé and Plain page with Front page. The first five posts and All posts fit together.

### funicular (reads 4 of 5)

The hanging letters clear the peaks. The clock, the crew in the cable car, the mail plane and the telescope each have a distinct silhouette. The wide tickets fit in full. The studio arrows sit clear of the app title on both tickets.

- [x] **funicular-1** (clear, small, seen, reading). The RubyConf line meets the bottom of the phone picture and Writing ends on the fourth date. On both tickets the venues and dates have underlines of their own. *File:* `assets/site/site.css`, `index.html`. *Fix:* Use less empty ticket stock at the top, leave the underlines to the titles and bring the index into view. *Checked:* Both tickets now fit all three talks, five dates and the index. Only titles carry underlines.
- [x] **funicular-2** (minor, small, seen, layout). Blog is left by itself under the other four contacts. *File:* `assets/site/site.css`. *Fix:* Give the phone rows an even rhythm. *Checked:* The five links form rows of three and two on the phone.

### koi (reads 4 of 5)

The petals leave the name readable against the pond. The bamboo clears the heading, and the dragonfly stays above or beside the writing scroll. The last lanterns are well separated from the links. Both scrolls show their full lists on desktop.

- [x] **koi-1** (clear, small, seen, words). The three plaques on the studio boat spell RIP directly below Botch and Fetch. It looks like a memorial until one reads the question. *File:* `content/_apps/word-game-pop.md` at the repository root. *Fix:* Use PAD and PADDLE, which fit the pond and boat. *Checked:* The boat shows PAD and the studio offers PADDLE.
- [x] **koi-2** (clear, small, seen, reading). On a phone Rubyplot barely starts before the edge, work stands alone at the end of the introduction and the fourth post leaves Life on its own line. Titles look like normal text in both lists. *File:* `assets/site/site.css`, `index.html`. *Fix:* Widen the writing area within the rollers, rebalance the lines, give the links a visible cue and keep the index close to Writing. *Checked:* The scroll shows every venue, five distinct titles, their dates and the lower rail at 390 × 844. The layout also clears the menu at 1440 × 900.

### heliostat (reads 4 of 5)

The name and the field of mirrors work on both screens. The wheel and the beam clear the adjacent text. The aeroplane has room to turn on the wide spread, and the eclipse leaves a clean division before the closing links.

- [x] **heliostat-1** (minor, small, seen, reading). Venues, dates, article titles and actions are all underlined. On the phone the first four articles fill the page, with no way to see the index at the stop. Blog stands alone at the end. *File:* `assets/site/site.css`, `index.html`. *Fix:* Distinguish actions and links, leave dates plain, put All posts near Writing and balance the final rows. *Checked:* The captions are plain, the links are underlined, all five dates fit below the index link and the contact rows balance.

### ebru (reads 4 of 5)

The outlined name stands up to the moving paper. The tulips, the comb, the feather and the butterfly each fill their frames. On desktop the pictures and reading columns balance well. The dark rules stand clear of the text.

- [x] **ebru-1** (clear, small, seen, layout). The phone shows just part of the last venue, the studio link and the fourth title. The text links in both lists are hard to distinguish from copy and Blog is the only item in the second row of the last card. *File:* `assets/site/site.css`, `index.html`. *Fix:* Use a little less height for the prints and rules, keep the studio and blog destinations visible and distinguish linked titles. *Checked:* The studio link, venues and five dates are in frame on the phone. The title underlines and balanced links hold at both sizes.

### kintsugi (reads 4 of 5)

The plate gives the name a clean blue centre. The tea, the lidded jar and the blossom vase read as separate objects. The wind bell clears its hint on both screens. The desktop writing column and all five dates fit beside the vase.

- [x] **kintsugi-1** (clear, small, seen, layout). At phone width the last venue and part of the fourth title run below the picture. The tall hint above Writing and the space around the heading take room from the list. Blog sits alone beneath the contacts. *File:* `assets/site/site.css`, `index.html`. *Fix:* Shorten the gap above the list, move the index into view, make the titles look tappable and balance the last links. *Checked:* Both lists, the date below the fifth title and the index link are visible on the phone. The highest blossom clears the three links at both sizes.

## Batch E: 19 more worlds

I read the opening, studio, work, writing and last links of Caldera, Gantry, Locks, Nesting and Patang at 390 × 844 and 1440 × 900. I also checked the end of Writing on a shorter phone. Each world has its own margins for the picture and for the list.

### caldera

- [ ] **caldera-1** (minor, small, seen, reading). The first talk ends on a line with just “reload”. At Find me, Blog sits on a line of its own below the other four links. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Balance the two lines of the talk and keep Résumé beside Blog.
- [ ] **caldera-2** (minor, small, seen, type). The title about the one constant leaves “Life” to fill a whole line. *At:* 1440 × 900, Writing. *File:* `assets/site/site.css`. *Fix:* Balance the lines of the longer titles.

### bonbon

- [x] **bonbon-1** (clear, small, seen, layout). Scrolling while the scene is held back leaves no gap for the shortcuts between Talks and Writing. They land on top of a talk or its date at seven positions. *At:* 390 × 844, while the page is still flat. *File:* `assets/site/site.css`. *Fix:* Keep a clear strip between the sweets and the receipt before the illustrations arrive. *Checked:* The menu stayed clear across 47 scroll positions each at 390 × 844 and 1440 × 900 with the scene script held back.
- [x] **bonbon-2** (clear, small, seen, layout). With the first gap restored, shorter phones still have a stretch of Writing and Find me with no room for the shortcuts. *At:* 360 × 640, loading view. *Fix:* Leave the same space below the last date on the receipt. *Checked:* Checked the same 47 positions at 320 × 568, 360 × 640, 393 × 702, 393 × 773 and 430 × 932, including the ends of links.

### gantry

- [x] **gantry-1** (minor, small, seen, layout). The end of the writing card runs off the phone under the railway. *At:* 390 × 844. *File:* `assets/site/site.css`. *Checked:* The last date, the bottom rail and a strip of water now fit. The desktop still has the full train.
- [ ] **gantry-2** (minor, small, seen, layout). Blog sits alone under the rest of the contacts. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Group the three profiles and the two site links.
- [ ] **gantry-3** (minor, small, seen, type). “Scratch” in the first article and “iPad” in the studio each sit alone on a line. *At:* 1440 × 900. *File:* `assets/site/site.css`. *Fix:* Shorten the preceding lines a little to keep these phrases together.

### locks

- [x] **locks-1** (clear, small, seen, reading). The songbird and the gaps below it push entry V off the writing card’s first screen. *At:* 390 × 844. *File:* `assets/site/site.css`. *Checked:* All five titles, dates and the brass corners now show under the bird. The app arrows fit below the tumblers.
- [ ] **locks-2** (minor, small, seen, reading). The studio paragraph ends with “iPad.” on its own line. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Keep the two devices together.

### nesting

- [x] **nesting-1** (minor, small, seen, layout). The last date fits but the curl of the page falls below the screen. *At:* 390 × 844. *File:* `assets/site/site.css`. *Checked:* The full curve appears below April 2018.
- [x] **nesting-2** (clear, small, seen, tapping). When the last link comes into view the shortcuts meet the flower button. A painted corner crowds the F in Find me on a short landscape phone. *At:* 320 × 568 and 844 × 390. *File:* `assets/site/site.css`. *Fix:* Give the button and the heading room inside the painted border. *Checked:* The flower prompt clears the menu at 320 × 568. Find me clears both corner flowers at 390 × 844 and 844 × 390.
- [ ] **nesting-3** (minor, small, seen, layout). Résumé hangs below the other four links in the last card. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Let Blog and Résumé share the second line.

### patang

- [x] **patang-1** (clear, small, seen, reading). The last story ends at the bottom of the screen and its date is out of view. *At:* 390 × 844. *File:* `assets/site/site.css`. *Checked:* The title, April 2018 and the edge of the paper all fit below the parrot.
- [x] **patang-2** (clear, small, seen, overlap). Scrolling the last story into view leaves only the end of “Tap to send the letter” beside the menu. *At:* 320 × 568. *File:* `assets/site/site.css`. *Fix:* Leave room for the cue and the menu at both ends of the list. *Checked:* The cue is fully visible above all five titles and dates after scrolling the last link into view at 320 × 568.
- [ ] **patang-3** (minor, small, seen, reading). San Jose breaks after San. Ruby sits on its own line in the last talk. Résumé sits alone below four contacts. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Balance the venue and title lines. Keep Blog and Résumé together.

### peloton

- [x] **peloton-1** (clear, small, seen, tapping). At 568 × 320 the app controls end below the bottom edge of the screen. A short last line of the introduction can also sit alone beside the studio link. *File:* `assets/site/site.css`. *Fix:* Give the link its own line and keep the full 44 px controls on screen with the studio card. *Checked:* The controls end 21 px above the edge at 568 × 320. All six landscape views keep the whole card in frame.

### apiary

- [ ] **apiary-1** (minor, small, seen, layout). The shortcuts sit over the lower rail of the honey-coloured frame. Its right peg disappears and the last row touches the edge of the phone. *At:* 390 × 844, writing. *File:* `assets/site/site.css`. *Fix:* Reserve room below the frame while keeping the dates and All posts together.

### calico

- [ ] **calico-1** (minor, small, seen, layout). The shortcuts cover part of the stitched border below the studio, the list of articles and Find me. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Keep the complete band of diamonds above the three links.
- [ ] **calico-2** (clear, small, seen, motion). The printer crosses the lower part of Garg during a print and jumps when tapped again partway through. *At:* opening on a phone, repeated taps. *Fix:* Route the printer clear of the letters and let the next print start from where the block is.

### falconry

- [ ] **falconry-1** (minor, small, seen, layout). The menu hides the lower right jewel and part of the gold frame on the last three sheets. *At:* 390 × 844, Studio, Writing and Find me. *File:* `assets/site/site.css`. *Fix:* Leave the border intact when reading in either direction.
- [ ] **falconry-2** (minor, small, seen, type). The studio story leaves Fetch alone on its last line. *At:* 390 × 844. *File:* `assets/site/site.css`. *Fix:* Keep enough of the sentence together to make the last line worth reading.

### illusion

- [ ] **illusion-1** (minor, small, seen, layout). The shortcuts sit on the gold rule and the lower right corner of three red cards. The last line below the app selector leaves Fetch by itself. *At:* 390 × 844, Studio, Writing and Find me. *File:* `assets/site/site.css`. *Fix:* Leave the rule and corner visible on both approaches and keep the end of the studio paragraph together.

## 8. Waits for PG

Nothing here is a fault. Do not start any of it without PG's answer.

- [x] **C1. One small menu that stays.** Approved. The shared line in `_base/` takes over when a world's own Blog, Résumé and Studio links go out of view. Checked all 36 linked items in Chromium at 390 × 844 and 1440 × 900. Each entry records what the row must clear.
  - [x] A focused link used to hold the menu still over the next painted title. Keep the focus as the row moves out of the way, then return it to the matching link in the opening. Exercised in `node _redesign/_tools/browser/menu-test.mjs` at both sizes.
- **C2. Which worlds to rest.** `worlds rest <name>` takes one out of the draw and keeps its address. Candidates: the 14 that read worst today (air, casino, cola, everygame, ferro, flaps, insideout, kaleido, kinegram, piano, pointers, rainpane, redline, scope), and four whose idea is hard to enjoy at first sight (blink, greetings, torch, trip).
- **C3. The games.** Which of the 22 get a page of their own, and where it is linked from. The strongest: daemons, everygame, overworld, pinball, platformer, scope, tether, truck.
- **C4. Which app comes first.** Word Game Pop is first in every world and can't be had yet. `studio: featured:` in `content/site.yml` changes it in all worlds.
- [x] **C5. What the front page says about the worlds.** The Remix link and its one-line explanation follow the bio.
- [x] **C6. From the blog.** This label replaces “Latest post” and keeps the article link.
- **C7. The speed test on the Mac.** PG asked for one command to run the two M1 passes locally. The Mac needs the Chromium window in front, then a phone on its Wi-Fi.
- **C8. The studio's pages.** `/studio/`, `/apps/` and the pages of the apps say nearly the same as damagedcronjob.com, and nothing new links to them. Keep, or send people on.
- **C9. The list of worlds.** Groups or favourites at the top, and whether `/remix/` starts a first visit with a hand-picked world instead of any.
- [x] **C10. A quieter plain page.** Ivory background, charcoal type and underlined teal links. Text has 13.4 to 1 contrast and links have 7.45 to 1.

## 9. Not checked, and leads that went nowhere

- The original pictures were taken in Chromium. Follow-up tests in Linux Firefox and WebKit cover selected regressions, including text and menu layout. Automated audio checks cover the controls and the audio context.
- Still to check on hardware are Safari, real phones including Android Firefox, screen readers, sound by ear, how scrolling feels and both M1 runs.
- Looked at and fine: no world fetches anything from another site before Analytics; no world hides Pranav's words behind a gesture; the fonts arrive; a lost graphics card is given back; the pages for people without a script have all the words; the four faults that an earlier review found in `apply.sh`, `llms.txt`, the removed worlds and `startOver` are fixed.
- Don't chase: `size-adjust` and other font overrides in Safari (supported; only windhorse uses the newer ones), and the 40 seconds that crontab and greetings once showed (the test waited for a sign that never came).
