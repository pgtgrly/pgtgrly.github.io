<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Making a world

A world is the whole site in one look: the same words, somewhere else. These are the rules all of them keep. To have one made for you, tell any assistant: "Read `_redesign/MAKING.md`, run `_redesign/_tools/worlds new <name>`, and turn it into <your idea>."

## The idea

- **One idea that no other world has.** Look at them all first: `worlds see`, then `/remix/worlds/`. If the new one is an old one in other colours, find another idea.
- **It's a place where something happens**, not a page with a picture behind it. The name is made of what the world is made of. Things move for a reason. A scroll can change the scene, and a tap can bring it to life.
- **Everything is code.** No photos, no models, no recordings, nothing from another site. The only files are typefaces, each with its licence beside it, `og.jpg`, the picture for shared links, and `icon.png`, which is made from your `icon.svg`.

## The words

- **Pranav's words come from the data.** In the page: `{{ t.bio }}`, `{{ k.short }}`. In a scene: `import words, { cast, tiles } from './words.js'`. Never type a name, a number, a job or an app into a world.
- **The scene's words are set apart.** What to tap or what to look at goes in `<p class="aside">` or `<p class="aside look">`, one short sentence, in another colour or face than Pranav's words. The scene never says "I", "me" or "my".
- **Lists grow.** A world must look right with one post and with twelve, with one talk and with six, and with titles of 90 characters.
- Plain sentences. No long dashes. No email address anywhere.
- Nothing is left for whoever built it: no test buttons, and no output for the browser's console, except one line where something could not be drawn.

## The studio

- **All the apps are there**, the featured one first, one at a time. `apps:` in `look.yml` names the way one gives way to the next. The scene changes too: `apps.on(…)` in `apps.js` tells it when, and `marks.js` gives each app's picture as an outline to build. Next year there will be other apps, so nothing may depend on which they are.
- **Nobody waits at an empty page.** On a slow phone a scene can take a while. Until it is up, the page shows the name, the first line and the links. If the scene is what draws the name, put `name_first: true` in `look.yml`.
- **The way things move** can come from `app.motion`. The same material might jump, draw its neighbours close, circle a centre or pour. Keep a default for an app with no suggestion.
- **The word game's letters** come from `tiles` in `words.js`: two to eight of them, or none. Every world has a pair of words of its own, `pair:` in `look.yml`. With a game that spells nothing, or no app at all, there must be no hole and no error.
- **Botch and Fetch belong to the studio.** Botch is a small orange robot: a big round head that is mostly a dark screen, two tall pale eyes, one bent antenna. Fetch is his dog, ivory and dark teal: a small screen, one floppy ear, an orange collar, a tail of bent wire. Make them out of what your world is made of. They're big, they're busy with something that belongs there, and they answer when somebody presses. Their names come from `cast`.

## How it looks and sounds

- **An icon of its own**, `icon.svg`: PG in your world's own way, readable at 16 px, on light and dark. As shapes, no text element, with `id="pg"` on what holds the letters. `worlds icon <name>` makes the one for phones and shows you both.
- **A typeface of its own**, two families at most: `worlds font <name> "<Family>"`. Easy to read at 16 px.
- **Text is 13.5 px or more** at every size of window, stands out from what is behind it (4.5 to 1), and is never cut off or covered.
- **A tune of its own** in `tune.js`: a melody, a bass, a harmony that moves, 45 seconds before it comes round again. Nothing taken from a piece that exists. What a visitor does makes the sound of what it's made of. Nothing is heard until somebody asks.

## For everybody

- **Scroll and tap only.** A finger can scroll from anywhere, including on the artwork. No dragging, holding, drawing, typing, sliders or actions that need a hover. A link can change colour under a pointer. Keep games on separate pages.
- Test at 390 by 844 with touch. At every stop, start a scroll at all nine places on a three by three grid. Every one should move the page. Each link and button needs at least 44 px of height and its own tap area. Leave the scroll keys and Tab, Enter and Space to the browser.
- With scripts held back for four seconds, the name, first sentence and menu must already be visible one second after the first paint. Let people read and keep their place as the scene starts.
- Look between stops too. At twelve evenly spaced places, no two in a row may lack a complete line from the data at full strength, 13.5 px or larger. Keep each talk, post and app still long enough to read anywhere in its part of the page. The phone checks in `worlds check` report these problems.

- Without a script and without 3D it's a plain page with all the words. A part that can only be used with the script gets the class `live` and is left out there. With less movement asked for, nothing moves by itself.
- The Tab key reaches everything, in order, and shows where it is.
- It runs well on a phone. The first picture comes within 2.5 seconds on a computer and 4 on a phone. The other budgets are in `_tools/budgets.json`.

## The code

- Every file starts with the line that says it is Pranav's and may not be copied. `worlds notice` puts it there.
- One file, one job, and a line at the top that says which. Functions you can see whole on a screen. Numbers that matter have a name, at the top.
- No leftovers. If nothing loads a file, `worlds shrink` finds it.
- What every world needs is in `_base/`, what 3D worlds need is in `_kit/`. Change those only for all of them.
- An illustrated scroll can borrow `journey` and the brushes in `paintbox.js`. Only the designs that import them load them. Koi is an example. Give a `canvas.world` a size in CSS. Mark sections with `data-stop` and reserve room for pictures with `data-view` inside them.
- Pass `journey` a `draw(s)` function. It gets the context `s.c`, size `s.W` and `s.H`, seconds `s.t`, fractional stop `s.u`, `s.frame(i)` with the picture’s centre and size, and `s.app`. Supply `size(s)`, `tick(s, dt)`, `tap(s, x, y, i)` or `change(s, direction)` as needed. Use `s.act(fn)` for button actions. Set `pixels` to cap the drawing surface and `settle` to the number of steps a still needs.

## The way there

1. `worlds new mill` (or `--flat`, or `--like library`). It runs at once, and `check` finds one fault: the icon isn't yours yet.
2. `worlds see mill`, and leave it open. Save a file, reload the page.
3. Make the first picture and the studio's stop before anything else. If those two don't make you want to see the rest, change the idea.
4. Look at every stop yourself, on a computer and on a phone. Set `WORLDS_SHOTS` to a folder outside the repo when running `worlds check` to save the pictures. A check can say that text is readable. It can't say that a picture is good.
5. `worlds picture mill`, then describe that picture in `og_alt`. Draw PG your world's way in `icon.svg`, then `worlds icon mill`.
6. `worlds notice mill`, `worlds check mill`, then `worlds time mill`.
7. Commit the folder. `worlds put` puts it into the site.
