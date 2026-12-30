<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# The shared parts

Almost every new idea in this plan needs the same few things: eight parts that draw or steer, and two helpers behind them, `ahead` and `bake`. Each is made once, in `_base/assets/site/` when flat worlds use it too and in `_kit/assets/site/kit/` when only 3D worlds do, and copied from the world that proves it first. Only worlds that import a part load it.

| Part | What it is | Worlds that need it | First made for |
|---|---|---|---|
| **levels** | picks full, light or still by real frame times | all 147 | sunbeam |
| **toys** | the four apps as small working models | all 147 | sunbeam |
| **sheets** | painted things as big cut-outs that move, bend and tilt | 113 | sunbeam |
| **flight** | one camera path through the page | 91 | heliostat |
| **swarm** | up to thousands of small things in one draw | 76 | heliostat |
| **lamp** | one real moving light over a flat painting | 60 | sunbeam |
| **grid** | a small field of numbers: water, sand, heat, growth | 30 | garden |
| **softname** | the name as pieces, rope or cloth that can break and mend | 14 | pneumatic |

Keep each under about 300 lines, with its few numbers at the top and a comment that says what it costs. They are written in plain WebGL2 so that flat worlds need no three.js. Worlds in three.js can use `swarm`, `grid`, `flight`, `levels` and `toys` as they are, since those only hand out numbers.

What follows is the shape they should have. Better names and details are yours to choose, as long as each world's page can still be built from it.

## levels

```js
import { level, watch } from './levels.js';
level.now;                 // 'full', 'light' or 'still'
level.on((now, was) => …); // told once when it steps down
const drawn = watch(gl);   // call drawn(t) after each picture that shows movement
```

- The first guess is in the page head (SPEED.md, S2). `levels.js` only corrects it, and only downwards.
- It looks at windows of half a second in which something moved. A window fails when the middle gap between pictures is over 24 ms at `full` or over 45 ms at `light`, or when `paced()` in `surface.js` had to skip more than a third of its pictures. Three failures in four windows: one step down. It never steps up again in the same visit.
- A world that steps down keeps its place, its light and everything taps have left. It drops things in the order given on its page, and fades over a third of a second. Nobody should notice more than that it runs well now.
- `light` draws at most every 30 ms by the clock, at 0.4 to 0.5 million dots, without edge smoothing of the canvas. A world may ask for 60 when its whole picture is that cheap and its idea needs it (unseen does).
- `still` runs no scene at all. It shows the plates: one picture for each stop, drawn once by the world's own code (at build time where that takes long), and moved with CSS `transform` and `opacity` while scrolling. It is also what people see who ask for less motion, and what shows while a stop is not ready yet. For those who ask for less motion nothing in it moves by itself, whatever a world's page says about `still`: it only follows the scroll.
- The level is remembered in this browser beside `looks`, for a month, and sent nowhere.
- **A world is designed at `light` first.** `full` adds to it. The other way round never worked.

**Test, here:** with a fake clock that reports 60 ms gaps, a page goes from full to light in two seconds and to still in four. With one long gap of 400 ms nothing changes.

## toys

The four apps. See [APPS.md](APPS.md).

## sheets

Replaces painting every stroke again in every picture.

```js
const s = sheets(gl, { memory: 8e6 });
const horse = s.paint(480, 360, (c) => drawHorse(c), { bends: 8 }); // painted once, on a plain canvas
s.put(horse, { x, y, z, turn, tilt, size, bend, tint, lit });       // each picture
s.draw(camera);
```

- A sheet is a quad, or a strip of quads that can bend (a flag, a page, a tail, a neck). True perspective from `z`, so near things pass faster and grow.
- Many sheets share one or two large textures, so that a whole scene is one or two draws, back to front. Trim empty borders: see-through dots cost as much as painted ones.
- Things with limbs are several sheets on pins. Three to five parts are enough for Botch and for Fetch. Movements that are hard to fake are 6 to 12 painted poses.
- Painting happens in `ahead.js` jobs, a sheet at a time, and never while the finger moves.
- The brushes in `paintbox.js` go on working: a sheet is just a plain canvas to them.

**Cost:** 40 sheets that cover the screen about twice fit the light level.

## lamp

Sunbeam's `lamp.js` and `shaders.js`, made shared. A far sheet, a near sheet and one with what burns by itself, and between far and near stands a light: shadows, rays through gaps, a bright edge on the side that faces it.

- `full` stays as it is: three lights, a roll of 1536 by 256, soft glow, about 20 small passes.
- `light` has one light, the roll at 256 by 64 with six small additions, no blur chain. What glows has its glow painted into its own sheet. One pass over the picture, 0.45 million dots, 12 to 16 texture looks.
- Take over `sheets` as input, so that far and near no longer have to be repainted and sent for every picture. Then the script cost of Sunbeam falls from 5 ms on the M2 to under 1.
- It stays on. Today it switches itself off when the first pictures are slow, and with it goes the whole idea. At `still` the plates are painted with the light in them.
- The look has four numbers for each place: how dark unlit things are, how far the light reaches, haze, edge. Start dark: unlit things keep 7 to 20 percent of their colour.

## swarm

```js
const w = swarm(gl, { most: 4000, light: 400 });
w.each((p, i, dt) => …);          // forces, in script: position, speed, age, kind
w.draw(camera, { shapes: atlas }); // one draw, every one a small quad from an atlas or a simple mesh
```

- Neighbours are found with a coarse grid of cells, never everyone with everyone.
- At the light level each one is steered every second or third picture and moved in all of them.
- Under about 500 it is fine in script. Above that, positions live in a float texture and a small pass moves them (`EXT_color_buffer_float` is there on nearly every Android phone).
- Points can be told where to go (`goal`), with a spring and a little noise, so that they can form a name **because something pushes them**. Dots that simply fly together into letters are the oldest trick there is. Each page says what the cause is.

## flight

One path for the whole page, instead of five pictures faded into each other.

```js
const f = flight([{ at: [x, y, z], look: [x, y, z], wide: 40 }, …]); // one for each stop, and points between
const eye = f.at(u, dt);   // u from the scroll
```

- The camera follows the scroll with a spring: it falls behind a little and overshoots a little when you stop. At rest it breathes by a few dots.
- Something near passes your eye between any two stops. Its place is on the path, not in the scene.
- The way between two stops is 1 to 1.4 screens long. The words of the last stop leave before those of the next one come. The rule in MAKING.md about readable lines still holds.
- Speed is worth showing: near things stretch along the way, the sound rises.
- For three.js worlds it only hands out numbers.

## grid

A small field, 64 to 128 cells wide, worked out in script or in one small pass, and shown large through a material: height as water or sand, heat as shimmer, growth as pattern.

- 64 by 128 at 30 times a second costs about 0.3 ms on the M2.
- It is drawn by the one main shader, which reads it smoothly and lights it from its slope. It is never shown as squares unless the world is made of squares.
- Letters, words and buttons can be walls in it. Their outlines come from `letters.js` once.
- What it has done can be kept (a frozen ripple, a print, a burn) by writing it into a second field that is never cleared.

## softname

The name as matter: ten letters or some hundred pieces, with joints that hold, break and mend.

- Outlines come from `_kit/assets/site/kit/letters.js` or the world's own alphabet.
- Points on joints, five rounds of correction for each step, at most 300 points at the light level.
- Three ways to use it: pieces (plates, tiles, bones), a rope that runs through all letters, a cloth with the letters in it.
- The heading in the page stays readable text at all times. When the drawn name is in pieces, the page's own heading is still there for reading aloud and for the first second.

## ahead

The queue that builds scenes and links programs before they are needed: SPEED.md, S4. Every world hands it its stops, and `sheets` paints through it.

## bake

Some 20 pages say "baked" and mean pictures or numbers that are the same for every visitor: light on walls, heights, sculpted bones, shadows of things that stand still, 12 poses of a figure.

- One tool for all, `worlds bake <name>`: it opens the world's own `_src/bake.html` in the test browser, runs its code, and saves what it returns to `assets/site/baked/` (WebP for pictures, plain binary for numbers). It works without a graphics card, only slowly.
- The code that makes them is kept beside them, and the tool is run again when it changes. No file in there is ever made by hand or by another program.
- At most 400 kB for a world at the light level, and only what it saves in time: `worlds check` compares the download with the budget.
- What takes under 50 ms on the weak phone is not baked but made on the spot, in `ahead`.

## Four changes to MAKING.md that come with this

The first three were made on 30 December 2026.

1. "The card changes, the scene follows": the studio's stop now runs a toy, not an outline. Rewrite the part "Make the app out of the things in the scene" when the toys exist.
2. "An illustrated scroll can borrow `journey`": new worlds use `flight` and `sheets`. `journey` stays for the worlds that are not rebuilt yet.
3. "Test at 390 by 844": test at 360 by 820 as well. That is the weak phone.
4. (Not needed so far: `ahead` paints on the visitor's device what was to be baked, and there is nothing to download.) "The only files are typefaces, `og.jpg` and `icon.png`": add what `worlds bake` makes. Everything is still code, it only ran earlier.

## Safety

Several worlds end in the dark with lights that go on and off. Never more than three flashes a second, never a sudden white screen out of a dark one, slow to rise and slow to fall, and none of it with reduced motion. Take special care with firefly, kinegram, cumulus, redline, fireworks, cinema, peloton, instant, heliostat, groove, lanterns, scope, transit and typesetter.
