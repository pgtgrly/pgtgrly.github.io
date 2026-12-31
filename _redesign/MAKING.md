<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Making a world

A world is the whole site in one look: the same words, somewhere else. These are the rules all of them keep. To have one made for you, tell any assistant: "Read `_redesign/MAKING.md`, run `_redesign/_tools/worlds new <name>`, and turn it into <your idea>."

## The idea

- **One idea that no other world has.** Look at them all first: `worlds see`, then `/remix/worlds/`. If the new one is an old one in other colours, find another idea.
- **It's a place where something happens**, not a page with a picture behind it. The name is made of what the world is made of. Things move for a reason. A scroll can change the scene, and a tap can bring it to life.
- **Everything is code.** No photos, no models, no recordings, nothing from another site. The only files are typefaces, each with its licence beside it, `og.jpg`, the picture for shared links, and `icon.png`, which is made from your `icon.svg`. A world may also keep pictures of itself, as `ruins` does for weak phones: `.webp` files in its own `assets/site/`, made with the world's own code by a script in its `_src/`. The script has to be there, so that they can be made again.

## The words

- **Pranav's words come from the data.** In the page: `{{ t.bio }}`, `{{ k.short }}`. In a scene: `import words, { cast, tiles } from './words.js'`. Never type a name, a number, a job or an app into a world.
- **The scene's words are set apart.** What to tap or what to look at goes in `<p class="aside">` or `<p class="aside look">`, one short sentence, in another colour or face than Pranav's words. The scene never says "I", "me" or "my".
- **Lists grow.** A world must look right with one post and with twelve, with one talk and with six, and with titles of 90 characters.
- Plain sentences. No long dashes. No email address anywhere.
- Nothing is left for whoever built it: no test buttons, and no output for the browser's console, except one line where something could not be drawn.

## The studio

- **Show the featured app first.** `apps:` in `look.yml` names the transition. Read the first selection from `apps.app` in `apps.js`. A world that reloads on rotation can open with a different app already selected. Draw a new picture when the selection changes, including when the visitor goes back. Leave room for the studio on its own when there are no apps.
- **Keep a tap cheap.** Use `apps.on(({ app, was, d }) => …)` for a label or a change of state. For a texture or a mesh use `apps.onFrame(…)` to draw only the last choice before the next frame. Both return a function to unsubscribe. Retire the old picture and its handlers together.
- **An app is something that plays, not a picture of it.** `toyFor` in `toys/toy.js` gives a small working model for the selected app: letters that fall, a crowd that runs through gates, a ball in a ring, or sand. The app's `motion` picks it. The toy holds the rules and says where everything is, and the world draws that in its own material and connects what happens to the scene: `land` shakes dust, `pop` throws the light, `pull` bends what is loose. [_wow/APPS.md](_wow/APPS.md) says how, and the top of each file in `toys/` what it reports. Pass `after: oldToy` when the app changes, and the new one sweeps up what the old one left.
- **The outline stays small, as the stamp beside the name.** In `marks.js`, `draw` fills a canvas path, `loops` gives the outlines, `dots` fills them with points and `strips` cuts them into trapezoids. The last three work around the origin with y pointing up. Tomorrow the list can have different apps. Read its shape from the data.
- **Nobody waits at an empty page.** On a slow phone a scene can take a while. Until it is ready, the page stays where it is behind the world's own loader, with the name, the first line and the menu in sight. See [The loader](#the-loader).
- **The way things move** can come from `app.motion`. The same material might jump, draw its neighbours close, circle a centre or pour. Keep a default for an app with no suggestion.
- **Letters go with the app that spells them.** Use `spelling(app)` and `tilesFor(app)` in `words.js`. Both use the world's `pair:`. There are two to eight letters, or none. Give another app its own picture and take away the letters, their controls and any guest.
- If the scene makes a physical set of letters once, `speller.js` gives the first app with letters and its tiles. In Liquid use `speller`, `spell_now`, `spell_later` and `data-speller` on those controls. `game` in `words.js` and `game.html` is the first app in the list, which may be a different one.
- **Botch and Fetch belong to the studio.** Botch is a small orange robot: a big round head that is mostly a dark screen, two tall pale eyes, one bent antenna. Fetch is his dog, ivory and dark teal: a small screen, one floppy ear, an orange collar, a tail of bent wire. Make them out of what your world is made of. They're big, they're busy with something that belongs there, and they answer when somebody presses. Their names come from `cast`.

## How it looks and sounds

- **An icon of its own**, `icon.svg`: PG in your world's own way, readable at 16 px, on light and dark. As shapes, no text element, with `id="pg"` on what holds the letters. `worlds icon <name>` makes the one for phones and shows you both.
- **A typeface of its own**, two families at most: `worlds font <name> "<Family>"`. Easy to read at 16 px.
- **Text is 13.5 px or more** at every size of window, stands out from what is behind it (4.5 to 1), and is never cut off or covered.
- **A tune of its own** in `tune.js`: a melody, a bass, a harmony that moves, 45 seconds before it comes round again. Nothing taken from a piece that exists. What a visitor does makes the sound of what it's made of. Nothing is heard until somebody asks.

## For everybody

- **Scroll and tap only.** A finger can scroll from anywhere, including on the artwork. No dragging, holding, drawing, typing, sliders or actions that need a hover. A link can change colour under a pointer. Keep games on separate pages.
- Test at 390 by 844 with touch, and at 360 by 820, which is the weak phone. At every stop, start a scroll at all nine places on a three by three grid. Every one should move the page. Each link and button needs at least 44 px of height and its own tap area. Leave the scroll keys and Tab, Enter and Space to the browser.
- With scripts held back for four seconds, the name, first sentence and menu must already be visible one second after the first paint, and the menu must work. The page can't be scrolled yet: Pranav asked for that on 30 December 2026.
- Look between stops too. At twelve evenly spaced places, no two in a row may lack a complete line from the data at full strength, 13.5 px or larger. Keep each talk, post and app still long enough to read anywhere in its part of the page. The phone checks in `worlds check` report these problems.

- Without a script and without 3D it's a plain page with all the words. A part that can only be used with the script gets the class `live` and is left out there. With less movement asked for, nothing moves by itself.
- The Tab key reaches everything, in order, and shows where it is.
- It runs well on a phone. The first picture comes within 2.5 seconds on a computer and 4 on a phone. The other budgets are in `_tools/budgets.json`.

## The code

- Every file starts with the line that says it is Pranav's and may not be copied. `worlds notice` puts it there.
- One file, one job, and a line at the top that says which. Functions you can see whole on a screen. Numbers that matter have a name, at the top.
- No leftovers. If nothing loads a file, `worlds shrink` finds it.
- What every world needs is in `_base/`, what 3D worlds need is in `_kit/`. Change those only for all of them.
- **A new world is drawn with the parts in `stage/`**, described below. `journey` stays for the worlds that already use it.
- An illustrated scroll can borrow `journey` and the brushes in `paintbox.js`. Only the designs that import them load them. Koi is an example. Give a `canvas.world` a size in CSS. Mark sections with `data-stop` and reserve room for pictures with `data-view` inside them.
- Pass `journey` a `draw(s)` function. It gets the context `s.c`, size `s.W` and `s.H`, seconds `s.t`, fractional stop `s.u`, `s.frame(i)` with the picture’s centre and size, and `s.app`. Supply `size(s)`, `tick(s, dt)`, `tap(s, x, y, i)` or `change(s, direction)` as needed. Use `s.act(fn)` for button actions. Set `pixels` to cap the drawing surface and `settle` to the number of steps a still needs.

- For the book layout in Koi, add `@import url('/assets/site/folio.css');` at the top of `site.css` after the notice. The build puts it in that same stylesheet. Put the opening navigation and the exits inside `.menu` in the first stop. The links can take two lines at large type sizes. A printed page shows the heading and all the apps.
- The shared Blog, Résumé and Studio line looks for a clear edge. For words drawn in a canvas, put `data-menu-clear="letter tiles"` on the small box that reserves their space. Give the drawing a short description there. For opening links with those same destinations, use `{% include site-links.html %}`.
- A journey can offer a tap on the picture through its hint, too. Put a native `<button type="button" data-tap>` around the hint's words inside `<p class="aside live">`. It calls the same `tap` at the centre of that stop's view and works from the keyboard.

- A WebGL journey can pass its prepared context as `gl`. Set it up on `canvas.world` with `surface`, then call `journey`. Use `size(s)` to set its viewport and `draw(s)` to paint. Keep the heading readable without the `lit` class in case the browser drops the context.

### The loader

Nobody scrolls before the world is ready: everything is there that a scroll needs, so nothing stutters and nothing is half made. Until then the page shows a loader made of what the world is made of. `_base/_includes/name-first.html` does the waiting, for every world.

**Draw it** in `_includes/loader.html`: a `<style>` and a few elements, 9 KB packed at most, no script and no other file. Without one, the world's PG icon fills up. Put `name_first: true` in `look.yml`, so that the name, the first line and the menu stand there too, and keep clear of them.

- Write its rules plainly (`.tapers b`). When the site is put together, every class, id and animation in it gets a name of its own (`l-tapers`), so the world's rules don't reach it and its rules don't reach the world.
- `art` is the whole first screen behind the words. The words then stand below `--words` (37svh, set it on `#first-view`). `box` in it is a square where the eye looks first, `--size` wide.
- `back` is the world's paper, for a loader that parts or burns away. See the way out below.
- `fore` is what lies in front: the ground of the scene, carried on below the words to the bottom edge, and something near in its corners. Write it as a second `<div class="art fore"><svg viewBox="0 0 10 10">` after the first: 0 0 is the top middle of the window and 1000 its bottom edge. It leaves with the rest. On a phone no word stands beyond 165 from the middle below 850, beyond 105 below 925, or anywhere below 978. A window lower than 480 px doesn't show it.
- The two links at the top stand at the top edge while a world loads, wherever the world has them later. A loader with its own menu up there says where they go with `--exits-first`. One in which something passes behind them gives them a ground with `--first-chip`, in a rule for `html`.
- The words take the world's `--ink`. When the loader is light and the world is dark, or the other way round, give their colour as `first_ink` in `look.yml`.

- It is one thing from this world that comes to its end when the world is ready: a fuse burns down, a glass is filled. No spinner, no bar in other colours, nothing that another world has.
- `--p` goes from 0 to 1. Put the class `goes` on an element (without it, it jumps) and use `--p` in its `transform` or `opacity`, in a straight line (`translateX(calc(var(--p) * 100%))`): that keeps moving while a script or the graphics card keeps the page busy. To uncover something, slide a box with `overflow: hidden` one way and what is in it the other way.
- `--q` is the same number for everything else: a dash that gets longer, a lamp that comes on at `clamp(0, (var(--q) - 0.4) * 9, 1)`. It rests while the page is busy. `--n` is it in hundredths, for `counter-reset`.
- Something always moves by itself, with an animation of `transform` or `opacity` on an HTML element. Parts of an SVG stand still while the page is busy.
- **It turns into the opening.** When the page opens, `#first-view` gets `data-open`. Say there how the loader leaves, in 0.9 s at most. Say nothing and it fades, in 0.45 s. When it parts or burns away instead of fading, give it an element with the class `back` that has the paper, and move that: the page behind is ready to be seen.
- With less movement asked for, nothing moves by itself and it must still look right.

**How good it has to be.** It is the first thing that anybody sees of the world, so it gets the same care (PG, 30 December 2026: "make the loading things look premium too"). `ebru` is a good one to look at.

- The whole window is the picture, on a phone and on a computer: something near, something in the middle, something far, up to all four edges. The words stand in it. Not a small thing above a text, with half the window empty.
- One light from one side falls on everything: soft shading, a sharp highlight, a shadow on what lies below, grain where the thing has grain. The light of the whole picture changes as it fills.
- It is a little scene. It is there within half a second, something happens at a quarter, at a half and at three quarters, and the end has a finish of its own. Things have weight: they start slowly, swing past and settle. Botch or Fetch does the work where that fits.
- The last picture is the first picture of the world: the same place, size and colours.
- Nothing lies on top of the words or a link, at 390 by 844, 360 by 640, 844 by 390 and 1440 by 900.
- It runs while the phone is at its busiest. Filters, blend modes and big blurs only on what stands still, and never more than about eight large layers that move.
- See it without waiting for its world: `node _redesign/_tools/browser/loader-look.mjs <built site> <folder> 390x844 0.1,0.4,0.7,0.98 <world>`.

**Say when it is ready.** The page opens when the root has a class like `lit`, its letters are there, and six pictures in a row came without a standstill. A world that makes later stops on the way down must have them made before that:

| In a script | What it does |
|---|---|
| `window.loading?.wait(promise)` | don't open before this has settled. Call it as often as you like |
| `window.loading?.to(0.4)` | how much of the scene is made, from 0 to 1 |
| `window.loading?.done()` | the scene is up, for a world without a class that says so |
| `await window.loading?.opened` | the page can be scrolled now. An opening begins here, or nobody sees it |
| `window.loading?.on` | whether the page is held |
| `window.loading?.busy` | whether something is being made behind the loader. Then a slow picture says nothing about the device, so nothing is made simpler because of it |
| `window.loading?.spare()` | whether there is time left, about six seconds in all, for things that are nice to have ready but can also be made later |

`look.warm(scene, camera)` in the kit does more than link the programs while the page is held: every shape, picture and shadow in the scene goes to the card once, also what nobody can see yet. So put all stops into the scene before it. That stops when `spare()` says so, and on a device without a graphics card. Link programs yourself only where `early(gl)` from `linking.js` says yes: it does behind the loader, in every browser.

**Draw nothing behind the loader.** Nobody sees it, and it was most of the wait: Truck drew 18 full pictures there, Varnish about 100. So start a world's own frame with `if (window.loading?.busy) return;`, after what builds and before what draws (the kit's `world.js` and `Look` do it for you), and still put the class that says so on the root. Start everything that can run side by side at the same moment, then wait for all of it. Mirrors come from `reflection()` in the kit's `mirror.js`, which makes its programs once. Give numbers that differ from one surface to the next as uniforms, not as text in the shader, so that they share one program.

While it is held the root has `data-loading`. `loading: own` in `look.yml` is for a world that draws its loader in its own scene: the page is held, nothing is laid over it, `--p` is on the root, and `document` gets a `loading` event with the number in `detail`.

**It always opens**: after 20 seconds, when a script is missing or breaks, when the browser gives no 3D, for whoever goes on with the Tab key, and at a button that comes after 8 seconds. Nothing is held without scripts or with `?u=` and `?still`. `node _redesign/_tools/browser/loader-test.mjs <address> <world>` tries all of that. A long wait is a fault of the world, not of the loader: make less, or make it ahead (see `_src/` in `_kit`).

### Two levels, and the parts for them

A world is drawn at one of three levels: `full`, `light` for a weak phone, and `still` for the weakest and for whoever asked for less movement. The page's head makes the first guess, and `level` in `stage/levels.js` steps down when the pictures come too slowly. Build the light level first. It has the same idea, the same opening and the same ending, with fewer things in it.

| Part in `stage/` | What it is for |
|---|---|
| `levels` | which level it is, being told when it changes, and measuring the pictures |
| `card` | the few WebGL calls that all of these need |
| `ahead` | makes pictures and places in small pieces, before somebody gets there and never while they scroll |
| `sheets` | painted things as cut-outs that move, bend and tilt, all of them in one draw |
| `lantern`, `lamp` | a light with real shadows, for the light level and for the full one |
| `swarm` | hundreds of small things that go to their places, and push each other |
| `flight` | a camera on a path through a place, moved by the scroll |
| `softname` | the name as soft pieces, ropes or cloth, with joints that break and mend |
| `grid` | a small field of numbers for water, heat, scent, sand and growth |

The first lines of each file say how to use it and what it costs. `sunbeam` uses the first five and `heliostat` the two after them.

- Paint things once and move them from then on. At the light level nothing is sent to the graphics card while the page runs, and no program is linked once somebody scrolls.
- What a scene needs later is painted on the visitor's own device, by `ahead`. A piece over 50 ms on a weak phone is too long: give the painter its strip, let it leave out what is outside, and `yield` in between.
- `worlds count mill` visits the world as a weak phone would, with the processor slowed six times, and says what is over the limits in `_tools/budgets.json`. It counts the same on every machine. It can't say how fast a graphics card is: that takes `worlds time --phone`.
- After changing a part in `stage/`, run `node _redesign/_tools/browser/stage-test.mjs` and `node --test _redesign/_tools/*.test.mjs`.

### Keeping a page light

- The first script in the page head sets `data-low-power` on small devices and for Save-Data. It only uses the hints available on this visit. Try `?quality=low` and `?quality=full` to switch that decision for one page. Both still respect reduced motion and existing driver limits. Keep text at browser resolution. In a scene, read `lowPower` from `surface.js` or `s.low` on an illustrated journey. Budget the depth, colour and shadow buffers together.
- A book with its own illustrated opening can put `data-cover` on the header, wrap the name in a span inside its heading and leave out `name_first`. In Kintsugi the same heading is immediately readable during loading, without a script and after graphics loss. App imprints use `game.mark`.
- Precompute repeated work when the saved time pays for the extra transfer. Keep the source with the design. Compare the bytes served and the actual results, including smaller screens. For example, Colony reuses two rows of terrain calculations at a time and discards them when the survey finishes.
- Let the name and links appear before starting the graphics. `surface.js` can ask the scene's own canvas for a context. Match the renderer's options on that first call. `reader.js` can remember where a visitor has scrolled while the scene is being made.
- For a scene that runs continuously, `whileVisible(step, { resume, pause, target, interval, signal })` in `visible.js` stops calling `step` when the tab is hidden. Use `resume(time)` to reset the clock and `pause()` to rest any workers. An optional `target` lets a strip on a post rest off screen too. Set an interval in milliseconds for something slower than a frame. To finish, return `false` from the step, call the returned function or abort the signal. Use `whenIdle(work, { timeout })` for optional work that can wait while the tab is hidden.
- When a scene has its own sounds alongside the tune, ask for `output()` in `sound/page.js` on the visitor's tap. The tune shares that context. Keep it for the next tap. Stop repeating sounds and timers when muted or hidden.
- Reuse drawing surfaces and cap caches. Try going through the apps three times, turning the phone and coming back to the same one. Check that textures, buffers and listeners have stopped growing. Check the first visit too, including a tap before a slow import finishes.
- For an illustrated crossfade, `paperPair(paint)` in `paintbox.js` keeps two sheets and frees the older backing store before it paints the next one. Call `.release()` on resize. `backedBy(draw, ...sheets)` adds the same method to a drawing with fixed sheets. Test both with `node _redesign/_tools/browser/paintbox.mjs`.
- Keep reading text on one layer. On a phone the shared CSS removes shadows from body copy, dates and links inside an illustration. Give the surface itself enough contrast. A moving sign should leave the letters at native resolution wherever it can. After building, run `node _redesign/_tools/browser/lettering.mjs` to check the front pages, blog and an article with every built theme at 393 × 702. The first argument can be a different Jekyll output directory. Also inspect the illustrated pages and check them on a device.
- Run `node _redesign/_tools/browser/budget.mjs` for device profiles, canvas budgets, native taps after layout changes and graphics loss. From the top of the repo, `node _redesign/_tools/browser/selector.mjs` checks the transitions and the app order. `node _redesign/_tools/browser/audio.mjs` checks delayed scores, mute, restart and visibility. Both use the browser installed for `worlds check`. Run `node _redesign/_tools/browser/visible.mjs` for clocks, off-screen strips and idle work, and `node _redesign/_tools/browser/linking.mjs` for graphics startup and sample counts.

## The way there

1. `worlds new mill` (or `--flat`, or `--like library`). It runs at once, and `check` finds one fault: the icon isn't yours yet.
2. `worlds see mill`, and leave it open. Save a file, reload the page.
3. Make the first picture and the studio's stop before anything else. If those two don't make you want to see the rest, change the idea.
4. Look at every stop yourself, on a computer and on a phone. Set `WORLDS_SHOTS` to a folder outside the repo when running `worlds check` to save the pictures. A check can say that text is readable. It can't say that a picture is good.
5. `worlds picture mill`, then describe that picture in `og_alt`. Draw PG your world's way in `icon.svg`, then `worlds icon mill`.
6. `worlds notice mill`, `worlds count mill`, `worlds check mill`, then `worlds time mill`.
7. Commit the folder. `worlds put` puts it into the site.
