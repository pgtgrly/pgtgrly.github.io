<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# garden

**Lift.** By Claude. Score today 14 of 20. Size M. Order: next four. Shared parts: grid, sheets, toys, levels.

It is one of the most beautiful pictures of the 147 and the only thing missing is that something happens to it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 2 | 2 |

## Now

The name is raked deep into sand, seen from above in low sun. You walk down one long garden through a year: a pond in spring, a lantern night, autumn leaves, snow, and a seat on the boards at the end. Botch and Fetch rake as you go.

**Weak:** The opening: the name lies there finished from the first moment and nothing is raked in front of you. A tap on the sand is answered only by a paw print or a small ring. Each app is an icon laid in leaves, and on a phone Fetch stands on the corner of it in all four. The end is a lovely seat with nothing left to happen.

**Keep:** The sand, the shadows in it, the year, the snow in the grooves, the gardeners made of flowerpots, HELLO across the far gravel.

**What was lost since 26 December, and what to give back:** Better: words now lie in their own quiet beds and no longer run under Botch. Taken: raking by hand (rightly: scroll and tap only), and leaves that used to take a second in the air now jump in half of one. Botch rakes 2.6 times as fast and looks hurried. Give back LONG and ROUND from 0c1b145d, studio/leaves.js, and his old pace.

## The idea

**A petal lands on blank sand. The sand ripples like water, the rings break round letters nobody can see yet, and then it all sets hard as raked lines with the name standing in them.**

- **First three seconds:** Blank, smooth sand and one petal coming down with its shadow. It touches. Rings run out, meet the edges of the letters, bounce back, slow down, and at 2.8 seconds stop. Only now the sun comes round and the ridges throw shadows. Botch looks at his rake.
- **On the way down:**
  - Stop 1: the name, the petal still in the middle of its rings
  - Between: one ring runs ahead of you down the garden and draws the lines you walk along
  - Stop 2: the job: the ring crosses the bank and is real water, the koi scatter, and comes out as sand again on the far side
  - Between: dusk, the sand is only the lantern's circle
  - Stop 3: talks on wet black stones, moths throw big shadows
  - Stop 4: the studio: autumn, the leaves come down on the rings
  - Between: snow fills every groove until the garden is white and empty
  - Stop 5: Fetch runs through the snow and the posts lie open behind him
  - Between: your eyes come up from the ground to the horizon for the first time
  - Stop 6: the boards, HELLO, the tree in blossom
- **A tap:** Your finger is a drop. A ring runs out, bends round stones and letters, and freezes where it stops. It stays there for the rest of the year; the snow lies in it.
- **Light:** One low sun that goes round once a year. Everything you read in the sand is its shadow.
- **Depth:** Petals and branch shadows close to you, the sand, and at the end a whole garden to the wall.
- **What makes it move:** A shallow wave on a grid, slowed by dry sand until each crest stays where it is.
- **The end:** The tree lets go of one petal. It falls past your eyes on to HELLO, the rings go out, and the garden is smooth again, with the marks of your own taps the last to go.

## The apps

- **fall** (Word Game Pop): Letter stones drop from the bamboo spout into sand, each with its ring. POT is a clay clink; wait for POTATO and something round pushes up under the page and cracks the raked lines.
- **crowd** (Magnet Mob): Little stacked stones hop down the furrows through bamboo gates, +10 and x3 raked in front of them. The magnet is a lodestone: black iron sand streams out of the letters to it and leaves the name pale.
- **rim** (AFTERARC): A pebble rolls round a raked ring, a crescent rake catches it, icicles are the crystals.
- **grains** (Drizzl): The spout pours coloured sand. It piles up, slides down the ridges and fills the grooves in stripes.

## Levels

- **light**, build this one first: The whole garden is baked once into one long strip of heights and shadows, one per season, and faded. Only the ripple is worked out live, 64 by 128 cells, 30 times a second, and lights itself from that. One pass, 0.45 million dots. Botch and Fetch are cut-outs from twelve painted poses, the koi are twelve shapes in one draw. Dropped first: petals, then grain glitter. Low sun on deep letters is strong even at this size, and the ripple is the one thing that moves.
- **full:** As now, with the ripple, and every stop prepared before you may reach it.
- **still:** Four baked seasons that fade, a petal falling in front.

## Speed today, on an M2

Scroll straight down and the page stands still for up to 4.7 seconds on the M2, most likely because the pond, the lantern and the snow are first prepared when you reach them.

**Most expensive:** The sand: for every dot of the screen, 13 steps towards the sun and 6 looks around.

Numbers of 29 December, phone size: first picture 2258 ms; script 0 / 0.1 ms at rest, 5.7 while scrolling; frame gap 16.7 / 117.8; up to 248 draws and 408,000 triangles; 154 shaders; frozen while loading 1337, longest 952 ms; scrolling down: frozen 10,385 ms, longest 4,696; script plus graphics 13.3 ms; 85 files, 371 kB; 9 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Real 3D: a height map of sand that a rake writes into, lit by a low sun that is traced through the ridges
- **Needs of its own:** The ripple that freezes: letters, stones and banks as walls for the wave, and crests that set as the height map the rake uses.
- **Files that change first:** `sand.js`, `scene.js`, `year.js`, `stops/name.js`, `stops/hello.js`, `studio/leaves.js`, `studio/studio.js`
- **Watch out:** The rings must read as water first and sand second; too fast and it is a loading effect.

## Done when

**Here, on any machine**

- [ ] At 1 second the sand is still blank round the petal, at 3 seconds the name is readable.
- [ ] A ring made at stop 1 is still there after going to stop 5 and back.
- [ ] On a 390 wide phone no app is covered by Fetch.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check garden` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] A straight scroll to the end in 2 seconds never freezes for more than 100 ms on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
