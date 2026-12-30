<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# tether

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 8. Shared parts: sheets, lamp, flight, toys, levels.

One of the most charming casts of all, but filmed from too far away and without one big swing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 0 | 1 | 2 | 2 |

## Now

The name as wooden letters with lit windows, floating over a sea of cloud at dusk, painted like an old animated film. A small robot and his dog, tied by a rope, climb and swing through islands as you scroll, light cinemas and bells, and it gets morning.

**Weak:** On a phone the half way points are nearly empty cloud, with the figures hidden behind the words. The rope is a detail: on a phone they are 20 dots tall and you miss the swing. Tapping does almost nothing (1 to 7 percent changed, and only if you hit them). The apps are the icon on a wooden board, three times over.

**Keep:** The painting, the light from dusk to morning, the rope, the film played by scroll in both directions, the bells.

**What was lost since 26 December, and what to give back:** Little lost. The game is gone, rightly. Islands arrive in 0.56 s instead of 1.7 s, which looks like a jump instead of hauling (picture.js: COMES). Give back 1.7 s.

## The idea

**They swing all night on a rope that goes up out of the picture. At the last stop you see what it is tied to: the moon. One tug pulls the moon down, and on the other end the sun comes up.**

- **First three seconds:** Botch jumps off the V with the dog. The rope snaps tight and they come straight at you in a huge arc over the clouds, legs filling the screen, and land on GARG, which sinks and bobs up.
- **On the way down:**
  - Stop 1: the name at dusk, the rope going up out of sight.
  - Between: each time one great swing, slow at the top, rushing at the bottom through cloud that tears; the camera swings with them.
  - Stop 2, talks: they land on the stage and it tips; the three screens light.
  - Stop 3, posts: a tower of books, the longest and highest swing, stars.
  - Stop 4, studio: the house on its island, the fuse.
  - Stop 5, apps: the crane lowers one toy island after another.
  - Stop 6, links: the bells.
- **A tap:** Tug the rope: a wave runs up it out of sight, something up there jerks, the light jumps and all islands sway. The clouds they tore stay torn.
- **Light:** The moon is the only lamp and swings as they swing, but it stays above the picture until the last stop; shadows of the letters sweep over the clouds.
- **Depth:** Cloud heads and leaves pass close, islands in the middle, the painted sky stays.
- **What makes it move:** A true pendulum: height at the top becomes speed at the bottom. Scroll moves along it.
- **The end:** All bells ring. They pull together, the moon goes under the cloud, the sun rises on the same rope and strikes the whole name from behind.

## The apps

- **fall** (Word Game Pop): Fizz lowers letter crates on the crane. Tap drops FORK; wait, and FORKLIFT drives off and pushes the rock pile over the edge.
- **crowd** (Magnet Mob): Paper lanterns drift through rope gates and multiply. The crane's horseshoe pulls lanterns, nails and Botch by his antenna; tap again and they scatter as stars.
- **rim** (AFTERARC): A wooden crescent runs round the rim of a ring of cloud and bats Fetch's ball at stars, which break into sparks.
- **grains** (Drizzl): An island leaks sand from its underside and builds the next one below; scroll fast, the island tips, and the slope slides.

## Levels

- **light**, build this one first: Figures drawn once as 24 poses each and shown 12 times a second, which is how such films were made. Five layers at 0.45 million dots, one moon glow, no grain. Rope is one strip. Cloud puffs go first. Silhouettes against cloud in swinging moonlight carry it.
- **full:** Layers bent by the swing, moonlight on them, grain.
- **still:** The name, the sky and the pair on a rope as three CSS layers that swing.

## Speed today, on an M2

The picture is cheap. The script repaints robot, dog and penguin with a brush each frame and sends them to the card.

**Most expensive:** Repainting the figures.

Numbers of 29 December, phone size: first picture 1884 ms; script 8.1/41.1 ms; load frozen 440 ms (longest 187); scroll script 8.4/39.8/57 ms, frozen 110 ms; 35 draws, 640,178 triangles at most; one frame 3.8 ms; 63 files, 140 kB; 1.4 million dots

## Building it

- **Drawn today with:** Paintings made by code as layers, two drawn figures repainted every frame, film grain on top (own WebGL)
- **Needs of its own:** A camera hung on the pendulum; bigger figures for the swings.
- **Files that change first:** `tether/assets/site/picture.js`, `tether/assets/site/scene.js`, `tether/assets/site/cel/cel.js`, `tether/assets/site/play/director.js`
- **Watch out:** A swinging camera can make people sick: swing sideways only, keep the horizon level, and stand still at the words.

## Done when

**Here, on any machine**

- [ ] During each swing the pair is at least a third of a phone screen tall.
- [ ] The rope is visible from the first second to the last.
- [ ] The sun rises because of the tug.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check tether` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Script under 1.5 ms a frame on the Mac at the light level.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
