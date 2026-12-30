<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# origami

**Lift.** By Claude. Score today 11 of 20. Size M. Order: wave 6. Shared parts: levels, toys, flight.

One of the best simple ideas of all, told without a first second and without a great gesture.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

An orange square with the name lies on pink paper. As you scroll the same square folds into a crane, a fox, a boat, Botch's head and a bomb, each on its own bright page, and at the end it is flat again with every crease still in it.

**Weak:** Nothing happens at the start: four seconds after loading the sheet lies there with one curled corner. Half way between stops it is a small tile or a sliver seen from the side over two empty blocks of colour. Each stop is a figure above a list, always the same size. For the apps without letters the paper is a picture frame.

**Keep:** The colours, the raking shadow, the folds that are real folds, the crane's striped wings, the back of the sheet with pictures of all it has been.

**What was lost since 26 December, and what to give back:** Visible: the corners no longer lift by themselves. The frog is gone, so the sheet becomes one animal fewer, and for a new app it turns over in 0.8 seconds instead of 2, too quick to see it fold. Give back both times (0c1b145d, show.js NEXT) and the frog as something that passes by itself.

## The idea

**Fetch pulls one corner of a packet no bigger than a stamp, and in one single movement a sheet with the giant name opens across the whole screen, a hundred facets flashing in the light. It is the fold that satellites use, so it is true.**

- **First three seconds:** A small folded packet on a pink page. A paper Fetch trots in, bites a corner, leans back. Everything opens at once, in one second, overshoots, and lies there with the name and its creases.
- **On the way down:**
  - Stop 1: the name on the open sheet
  - Between: creases run ahead like cracks of light, the sheet lifts, swings close past you so that its back fills the window, and folds
  - Stop 2: the crane; its wings really beat and it holds itself in the air
  - Stop 3: the fox, who watches the talk you are reading
  - Stop 4: the boat, rocking on rings in the page
  - Stop 5: Botch's head, and Fetch with the loose corner
  - Stop 6: the apps
  - Last: every crease of every animal at once, and the sheet shuts again in one movement
- **A tap:** A fold runs outward from your finger over the whole figure and back. A small star of creases stays there, on every figure the sheet still becomes, and on the last page.
- **Light:** One low sun. Each facet is one flat tone, so every movement is a run of flashes. The sun goes once round the page with the scroll.
- **Depth:** The turning sheet passes the lens once between every two stops. Its shadow falls away as it lifts.
- **What makes it move:** One corner moves everything: the whole sheet has a single way to go.
- **The end:** Fetch pushes the corner. The name shuts to a stamp, he picks it up and carries it off the page. Tap, and he brings it back.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he pulls one corner, and the sheet opens in one movement, at the start. Not to be mixed up with ascii, bricks, fossil, overworld, wok, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Paper cubes puff up from flat squares and stack. BIRD is a small rustle; wait for BIRDSONG and all eight letters unfold into birds and leave.
- **crowd** (Magnet Mob): A crowd of thumb-sized paper frogs hops through folded arches, and behind x3 there are three times as many. The magnet is a comb rubbed on wool: every loose scrap jumps to it.
- **rim** (AFTERARC): A paper pellet bounces in a ring of locked units, the paddle is a folded crescent, the crystals are star boxes that open flat when hit.
- **grains** (Drizzl): Offcuts in the four paper colours pour out of a cone, lie in heaps, slide, and are tipped off when the page tilts.

## Levels

- **light**, build this one first: One sheet of 400 facets, each a single flat tone, print in one 1024 picture. The folds are baked at loading as 24 positions per figure and the graphics card moves between them, so the script costs almost nothing. The shadow is the same sheet drawn flat and dark, with a soft edge baked in. One pass at 0.5 million dots. Dropped first: light through the paper, then the paper grain. Flat bright colour, the flashing facets and the long shadow lose nothing.
- **full:** As now, with the opening sheet, a sun that moves and the sheet passing close to you.
- **still:** The figures as drawn shapes that swing round between pages like turned cards.

## Speed today, on an M2

One of the lightest of Claude's. The processor rebuilds every facet and sends it up in each frame, and the shadow is drawn once from the lamp and then softened many times over.

**Most expensive:** Refolding and uploading the whole sheet 60 times a second even while it lies still.

Numbers of 29 December, phone size: first picture 2347 ms; script 6.1 / 7.6 ms, scrolling 4.2 / 19.7, longest 46; frame gap 16.7 / 33.3; 18 draws, 114,242 triangles, scrolling 36 and 146,644; 8 shaders; frozen 263 loading, 84 scrolling; script plus graphics 8.3 ms; 51 files, 89 kB; 6 canvases, 5 million dots

## Building it

- **Drawn today with:** One sheet of paper folded point by point by the processor, with real soft shadows and light that shines through the paper
- **Needs of its own:** The opening fold, a grid of slanted squares with a single angle, laid over the name, and the baked folds.
- **Files that change first:** `scene.js`, `fold.js`, `show.js`, `models.js`, `light.js`
- **Watch out:** The packet must be readable as the name within a second and a half, so the plain heading has to stand in until then.

## Done when

**Here, on any machine**

- [ ] The packet opens to the full name in one movement in under 1.5 seconds
- [ ] Between the opening and the last fold the sheet is never smaller than a quarter of the window
- [ ] All four apps move without a tap
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check origami` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second on the Redmi A7

**After building:** new score, date, and what was not tested.
