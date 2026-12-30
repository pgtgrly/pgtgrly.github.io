<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# powder

**Lift.** By Claude. Score today 11 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 7. Shared parts: grid, swarm, flight, toys, levels.

It is the one world where everything really falls, so it is the one that may ask what happens if you turn it over.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 2 | 1 | 1 | 1 | 1 |

## Now

The name in giant letters of wood, ice, wax, stone, leaves, glass and glowing rock over a lake of lava. Below it lie chambers in dark rock: a cold one for the studio, a green one, one with candles, and a red one where everything that fell has piled up into hills that read as the name. A tap pours sand, and each chamber has its own kind.

**Weak:** Everything lives, and nothing big happens. The chambers are boxes with a list below each, and on a phone much of the way is bare rock. Only a few percent of the picture move half way between two stops, against more than half at the first. What you pour in one chamber stays in it. The hills at the end grow slowly, and most people will have left before they are a name.

**Keep:** The grains and their rules, letters that burn, melt and grow back, the light of the lava, the dog and robot made of grains, and the hills that remember what you poured, in layers.

**What was lost since 26 December, and what to give back:** The tray of materials and tilting are gone, rightly. The sand pictures of the apps now let go in no time; give back the slower fall (0c1b145d, powder/assets/site/show/picture.js), it was the best part.

## The idea

**Everything you made fall lies at the bottom. Then the page is turned over like an hourglass, and all of it pours back up into the name.**

- **First three seconds:** The name stands there in plain print. A crack, and the print is grains that were only leaning together: the edges run, wood, ice and ember come out from under it, and the first grains fall down past the text out of the picture.
- **On the way down:**
  - Stop 1: the name, dripping, shedding, burning.
  - Between: you fall with the grains through a crack in the rock, close to the wall.
  - Stop 2: the cold chamber. What falls in freezes to snow.
  - Stop 3: the green one. It sprouts.
  - Stop 4: the candles. It glows and turns to ash.
  - Stop 5: the red one. Everything lies here in stripes, and Botch and Fetch sit on top of it.
  - After it: you go on scrolling, and the whole picture turns, slowly, once half round. The hills hang above you. One grain comes loose. Then all of them.
  - Last stop: the first chamber.
- **A tap:** You pour. It falls through every crack to the bottom, and you find it there again as a stripe in your colour.
- **Light:** Lava and embers light the rock from below. When the page turns, the glow is above you, and the falling grains light the walls of the crack as they go by.
- **Depth:** Big dark grains fall past in front of you, the back wall lies in haze.
- **What makes it move:** Grains know only one rule: go down if there is room. The rules already take any direction for down, so the turn is honest.
- **The end:** The avalanche fills the empty letters from below, one after another, in stripes of everything there was on the way: snow, seeds, ash, your sand. The last grain is the bent aerial of Botch, who comes sliding down after it.

**Keep it apart from its neighbours:**

- It all runs backwards or back up: here, the page is turned over like an hourglass, once, at the end. Not to be mixed up with woods, ebru, cola ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are pressed blocks of sand. Take SAND and it crumbles; wait for SANDWICH and it is squashed flat with a layer of everything between.
- **crowd** (Magnet Mob): A crowd made of grains, ten each, runs through two arches of ice, +10 and x3. The magnet draws the black powder out of every heap on the page.
- **rim** (AFTERARC): An ember bounces inside a ring of glass, a piece of ice slides round the rim, crystals of salt splinter.
- **grains** (Drizzl): This world is Drizzl. Tap pours, fast scrolling tilts the chamber, the heap slides, and you hear it hiss.

## Levels

- **light**, build this one first: Grains twice as big: a sheet of about 145 by 315 on the screen, 30 steps a second. Light is one small blurred copy of whatever glows. Painting is one look at the grain and its two neighbours above, about 0.45 million dots. Chambers nobody looks at stand still. Dropped first: haze, then heat shimmer, then the shine on ice. Big bright grains in the dark look deliberate, and the avalanche is as good at this size.
- **full:** As now, plus the turn and the falling light.
- **still:** A picture of each chamber, and the last one turned over by the browser while a strip of falling grains runs across it.

## Speed today, on an M2

Good for what it does: no standstill while scrolling, a third of a second at most while loading. One picture costs 11 ms on the M2, which is some 400 on the weak phone.

**Most expensive:** The light: five passes that follow every glow through the grains, on top of the grains themselves and a detailed painting of every dot.

Numbers of 29 December, phone size: first picture 1529 ms; script 1.2 / 10.7 ms; frame gap 16.7 / 233.3 ms; 22 draws, up to 32 while scrolling, no triangles; 16 shaders; frozen while loading 673, longest 346 ms; frozen while scrolling 0, longest 0 ms; script plus graphics 10.7 ms; 3 canvases, 1.5 million dots; 60 files, 103 kB

## Building it

- **Drawn today with:** The whole page is one tall sheet of small grains on the graphics card that fall, run, burn, freeze and grow by rules, with their own light
- **Needs of its own:** Empty moulds of the letters that fill from either side, and the turn itself, with the words of the page out of the way while it happens.
- **Files that change first:** `powder/assets/site/powder.js`, `powder/assets/site/grains.js`, `powder/assets/site/look/move.js`, `powder/assets/site/look/light.js`, `powder/assets/site/show/hills.js`, `powder/assets/site/world/rooms/end.js`, `powder/assets/site/world/page.js`
- **Watch out:** A turning picture makes some people dizzy: slow, once only, and simply a fade with reduced motion.

## Done when

**Here, on any machine**

- [ ] The number of grains before and after the turn is the same, burnt ones apart.
- [ ] The poured stripe is there at the bottom and again in the name.
- [ ] Scrolling back up turns the page back.
- [ ] The links can be used before and after the turn.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check powder` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The name is full three seconds after the turn, at 30 pictures a second on the Redmi A7.
- [ ] Somebody new turns the phone over in the hand to check.

**After building:** new score, date, and what was not tested.
