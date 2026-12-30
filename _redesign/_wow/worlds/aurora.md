<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# aurora

**Lift.** By Codex. Score today 6 of 20. Size M. Order: wave 2. Shared parts: lamp, swarm, sheets, toys, levels.

The place is one of the finest paintings among Codex's worlds, and it needs a reason why the sky is on fire.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 0 |

## Now

Green and violet lights over a black fjord, with the name in ice letters and its reflection in the water. Scrolling slides landmarks along the same shore: a whale and a narwhal, Botch and Fetch in fur on a floe, a white fox with a lantern, a lighthouse. A tap sends a falling star, a breach or a sweep of the lamp.

**Weak:** The lights only wave, the same at every stop and before and after every tap. They light nothing: snow, fox and rocks have the same white with or without them. The name is lettering on top. The fox, the best animal here, lies still beside a list. The lighthouse is a quiet end.

**Keep:** The painted fjord with its village lamps, the fox, the narwhal, the fur coats, the shore that slides past in one piece.

## The idea

**A white fox runs along the ridge, and every flick of his tail throws sparks off the snow that stand up as the northern lights. In Finland the lights are really called fox fires.**

- **First three seconds:** No lights at all: black sky, stars, a dark ridge. A small white spot runs in from the left. His tail hits the snow, one green spark climbs, and behind him the curtain tears open upward. By three seconds he has run the whole ridge and the folds of the curtain read the name.
- **On the way down:**
  - Stop 1: the name hangs in the sky, its lower edge sharp and pink, its top fading red.
  - Between: he jumps from ridge to ridge at the speed of your scroll; run fast and the curtain burns white, stop and he looks round at you.
  - Stop 2: the whale comes up through green water, lit by the light above him. Talks.
  - Between: the fox crosses close to you, his tail as wide as the phone, sparks past your eyes.
  - Stop 3: Fetch tries the same with his wire tail. One poor orange spark. Studio.
  - Between: the curtain thins, he is getting tired.
  - Stop 4: he lies curled by the lantern, the sky is empty. Writing.
  - Between: dark; Fetch climbs the ridge alone.
  - Stop 5: Fetch runs.
- **A tap:** A flick of the tail where you tap: a new tall ray shoots up at once, the folds beside it swing, and that ray stays in the sky, a little taller than the rest, to the end of the page.
- **Light:** The curtain is the only lamp. Snow, water, fur and the edge of the words take its colour as it passes over.
- **Depth:** Sky, ridge, far village, water, and the fox who sometimes runs right past the glass.
- **What makes it move:** Sparks rise straight along the lines of the magnetic field, stop at one height and glow: pink below, green, then red. The curtain folds like cloth in slow wind.
- **The end:** All page long the dog got one spark at a time. Now his tail catches, and the whole sky goes up in his own orange and teal. The fox opens one eye. It is the opening again, done by the one who could not do it.

## The apps

- **fall** (Word Game Pop): Letters are ice blocks that Fizz slides onto the floe. ARC cracks off with a chip; wait for ARCTIC and the whole floe rings and lifts.
- **crowd** (Magnet Mob): Sparks run in a stream between two poles marked +10 and x3 and come out as a crowd. The magnet bends the curtain of the whole sky down to it.
- **rim** (AFTERARC): A green spark bounces inside the ring of light that lies round the pole, a crescent of moon catches it, ice crystals shatter.
- **grains** (Drizzl): Snow pours and slides in layers that take the colour of the lights, and it slowly buries the paws of the fox.

## Levels

- **light**, build this one first: The fjord is one baked picture. The curtain is one strip of 64 pieces with a baked streak picture, drawn once in the sky and once upside down in the water, about 0.35 million dots together. The light on the snow is one brightening mask that follows the fox. Twelve painted poses for the run, 120 sparks. Goes first: the second fold, then sparks. A white animal and one green edge on black stay striking.
- **full:** Curtain of three folded sheets with streaks, its light thrown on snow and water, 600 sparks, running fox with a loose tail.
- **still:** Fjord and name in the sky as two pictures; the curtain slides and fades over it, the fox is a small strip of poses.

## Speed today, on an M2

Fine on the M2, but every frame recomposes sky, curtains and water with 345 pasted pictures. Six times slower script alone is about 18 ms on the Redmi.

**Most expensive:** The curtains and their reflection: thin slices pasted one by one into the sky, then the sky pasted again in strips for the water.

Numbers of 29 December, phone size: first picture 1198 ms; script 3 / 4.6 ms; gap 16.7 / 18.7 ms; 345 drawing calls a frame, no 3D; frozen while loading 440, longest 440 ms; scrolling: script 5.6, worst 86 ms, 95th gap 33.4 ms, frozen 274 ms; 43 canvases, 6.1 million dots; 38 files, 44 kB; moving by itself 11/21/23/21/15 percent by stop, changed by a tap 25/24/25/20/18

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame from baked pictures
- **Needs of its own:** A run for the fox, and later the dog, that has weight: twelve poses each, painted by the world's own code.
- **Files that change first:** `lights.js`, `fjord.js`, `ermine.js`, `scene.js`, `water.js`, `wintergear.js`
- **Watch out:** The run must be beautiful. A stiff fox kills it. Make the run first, on black, before anything else.

## Done when

**Here, on any machine**

- [ ] Before the fox runs there is no light in the sky, and the name can be read three seconds after opening.
- [ ] A ray made by a tap at the first stop still stands at the last.
- [ ] The snow is visibly greener under the curtain than beside it.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check aurora` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the run holds 30 frames a second.

**After building:** new score, date, and what was not tested.
