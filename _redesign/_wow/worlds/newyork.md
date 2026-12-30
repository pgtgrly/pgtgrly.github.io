<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# newyork

**Lift.** By Claude. Score today 10 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 11. Shared parts: sheets, flight, swarm, toys, levels.

It is a handsome walk that nobody would tell a friend about, and the best idea is already lying on its wet ground.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 0 | 1 |

## Now

A wet square at dusk. The name stands ten storeys high in red letters full of light bulbs, over a theatre, and the road holds all of it upside down. Scrolling walks you past a shop window, down into the subway, up into a street with snow, and to a river at dawn. A tap puts out a letter, startles pigeons, makes a taxi hoot.

**Weak:** The stops are strong, the ways between them are not: half way you look at an empty pavement, a tiled wall, or a poster so near that it is a blank sheet. When you stop scrolling, the walk snaps to the nearest sign. Botch and Fetch stand behind glass in the shop, and nobody would miss them. The most beautiful thing here, the city in the puddles, is only decoration.

**Keep:** The red name with its bulbs, the reflections, the people with umbrellas who pass close to you, violet dusk, warm shop window, lamps in the snow, the low sun on the river.

**What was lost since 26 December, and what to give back:** Taken: looking round, the small sway of a person who stands still, and length (the walk between two signs is 150 percent of the screen instead of 260). Given: brass signs for the apps, a painted theatre for slow machines. Give back the sway (scene.js of 0c1b145d).

## The idea

**You bend over a puddle. The whole city hangs in it, upside down and burning red. Your face goes through, and you fall between the towers into their sky until the stars turn into station lamps and you stand on a platform.**

- **First three seconds:** You begin with your head down. Black water, rain on it, red lights in pieces. The rain stops, the rings die out, and the pieces come to rest as the name, upside down. You lift your head, and it is ten storeys high.
- **On the way down:**
  - Stop 1: the name over the square
  - Between: Botch walks ahead with an umbrella, wheels hiss by, you follow the coloured light on the ground
  - Stop 2: the studio's shop window
  - Between: Fetch trots to the biggest puddle, looks at it, jumps in and is gone. You bend down, and fall: lit windows stream past, upside down, faster; the violet sky below turns black; its stars draw up in two rows; you roll over
  - Stop 3: the platform, talks on the tiled board, Fetch shaking himself dry
  - Between: the wind of a train, up the stairs, the first flakes
  - Stop 4: posts in the snow, no sound at all
  - Between: the snow turns to drops as it gets light
  - Stop 5: the river, the links, one last puddle
- **A tap:** A drop falls where you tap. Rings run over the wet street, and every light in it shakes. On a letter it puts the bulbs out with a crack, and they stay out, above and below.
- **Light:** The name is the lamp: red on the road, on wet coats and on the undersides of umbrellas. It goes out of sight, and dawn takes over.
- **Depth:** Umbrellas brush past, the towers stand behind, and under your feet there is as much depth again.
- **What makes it move:** Still water is an exact mirror: as deep as the city is high. A ring bends it, and it takes as long to come to rest as real water.
- **The end:** There is no sign at the river. But in the last puddle the red name is burning, with the letters you put out still dark. One tap, one ring, and you fall back to the beginning.

## The apps

- **fall** (Word Game Pop): Theatre letters drop off their rail on to the pavement. CAB rolls away as a small taxi. Wait for CABINET: a steel one falls from a window, bursts, and the street is white with paper.
- **crowd** (Magnet Mob): People with umbrellas cross at the lights, through posts marked +10 and x3. The magnet has them by the steel ribs: the whole crowd is dragged along behind its umbrellas.
- **rim** (AFTERARC): A silver ball inside a round neon tube, the paddle a loose bent piece of it, the crystals light bulbs that pop.
- **grains** (Drizzl): Snow slides off the awning in pink, blue and gold sign light, heaps up on the pavement, and a passing bus shakes it down.

## Levels

- **light**, build this one first: Each place is baked at build time as four deep cut-outs. The puddle is the same cut-outs turned over, with one shader that shakes them by up to eight rings, so the reflection costs no second drawing. The fall is two walls of windows as long strips running past in true perspective. One pass, 0.45 million dots; bulbs, flakes and rain are one swarm of 600. Blur and shade go first. Red letters shaking on black water need no sharpness.
- **full:** As now, with one mirror drawing, which the fall uses as its own city.
- **still:** The name and its mirror picture, one a cut-out turned over the other, and a slow fall of window strips in CSS.

## Speed today, on an M2

Five seconds to the first picture on a strong Mac. The city is drawn twice in every frame, once upside down, and the next part of the walk is built while you are walking.

**Most expensive:** The second drawing of the city for the wet ground, a million triangles in all.

Numbers of 29 December, phone size: first picture 5018 ms; script 0 / 121.8 ms; gap 17 / 434; 101 draws, 1102000 triangles; 66 shaders; frozen while loading 2966, longest 1322 ms; scrolling: script worst 516 ms, frozen 717, longest 516, up to 1134000 triangles and 155 draws; script plus graphics 12.4 ms; 50 files, 341 kB; 10 canvases, 2.8 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): streets, a station and a snowy lane as models, with a second drawing of the whole city upside down for the wet ground
- **Needs of its own:** The turn through the surface: the picture and its mirror change places in one frame without a seam. A Fetch who hesitates, jumps, and leaves a ring.
- **Files that change first:** `scene.js`, `city/stuff.js`, `city/square.js`, `city/life.js`, `city/touch.js`, `city/subway.js`, `site.css`
- **Watch out:** Falling head first can make people queasy: short, straight, no spin. The towers and the bridge at the river need their own nature: invented ones.

## Done when

**Here, on any machine**

- [ ] Head down at the start, the name reads correctly when the picture is turned over.
- [ ] A letter put out at stop 1 is dark in the last puddle.
- [ ] No shader is compiled and no part built while scrolling.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check newyork` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Three people out of three say afterwards where they fell through.
- [ ] First picture in under 2 seconds on the M2, 30 frames a second in the fall on the Redmi A7.

**After building:** new score, date, and what was not tested.
