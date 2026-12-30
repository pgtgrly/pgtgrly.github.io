<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ruins

**Rebuilt on 30 December 2026, on the branch `claude/ruins`.** By Claude. Score before 11 of 20, now 17 (Opening 2, Name 2, Journey 2, Light 2, Depth 2, Alive 1, Tap 1, Payoff 2, Cast 1, Retell 2), given by the one who built it. Size L. Shared parts: none of `stage/`; one line in `_kit/assets/site/kit/world.js` (`w.hour`).

It is a place you want to stay in, and its one great event is hidden from nearly everybody.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 2 | 0 | 0 | 1 | 0 | 1 |

## Now

A huge ruined gate stands in dark water, with the name in blue and gold tile over its door. Through the door glows a small star in a cage, nearly out. You walk in along a brass line, past a hall of light, a court with books and a workshop, right up to the star, and then look back over the whole city. A button wakes the star.

**Weak:** The best moment, waking the star, hides behind a button at the sixth of seven stops. Hardly anything moves once you stand still: at the middle stops the share of the picture that changed was zero, and a tap changed half a percent. Botch and Fetch have nothing to do. On a phone the signs with the talks and the posts ran out of the picture on the right. Weak machines and every iPhone get a flat brass drawing instead of the place.

**Keep:** The gate with its tiled name and its reflection, the water, the star with fire in its cracks, the brass line, the mix of building styles, the walk itself, the look back.

**What was lost since 26 December, and what to give back:** This world lost most: the real city no longer loads on any iPhone, the view no longer breathes, and the walk is a third shorter. The engraving is handsome but it is another world. Load the city for everybody through the new light level, and take back the slow sway of 0.55: 0c1b145d, ruins/scene.js.

**Given back on 30 December, on the branch `claude/give-back`:** The view breathes again (`breathe` in `scene.js`): it turns slowly about the stone in front of you, so the words stay put and the city behind them moves. It rests with reduced motion. The walk is about one screen long, also in through the gate (`LEG`, `site.css`). **For iPhones:** since `_base/_includes/level.html` counts them as strong, they get the city too, no longer the engraving. How it runs there nobody has seen. **Left out:** steering the view by hand. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## What came of it, 30 December

- **Opening:** a picture of the gate, made by the city's own code, is there with the page. The name on it fills with light from below while the city loads, and the page stays at the gate until then (`loading: own`, `kindle.js`, and the lock that every world has). Then the living gate takes over in the same place.
- **Loading:** the stones come ready-made (`_src/quarry.mjs`, `assets/site/baked/`), and nothing is carved on the phone.
- **The walk:** no more slabs. The words stand on the picture, with a shade that moves with them. Between two stops you turn past the star, nearer every time. Fetch trots ahead with a lantern.
- **The star** wakes by itself when you stand in front of it, and its light runs out window by window. At the end you rise round it, over the roofs.
- **Light level:** the same walk through eleven pictures of the real city (`_src/prints.mjs`, `assets/site/prints/`, `prints.js`), asleep and awake. Each knows how far away everything in it is, so you can walk into it, and the light runs over it by the true distance from the star. No more engraving.
- **Seen in Chrome on an M2 Mac:** both levels at 390 by 844, 360 by 640, 768 by 1024, 844 by 390 and 1280 by 800; the still level at 360 by 640.
- **Numbers there, 390 by 844:** first picture of the city 0.4 to 2.1 s (before: 1.3 s on a quiet machine, 6 to 25 s on a busy one); light level 0.2 to 0.9 s; both levels 16.7 ms a frame while scrolling, 18.6 at worst for 95 in 100. Files came from memory, so the network is not in it.
- **Weight:** the full level loads about 0.7 MB more than before. The light level loads about 1.3 MB, all of it before the page lets go.
- **The full check in a browser** without a graphics card: right at every size, for every button, the long lists, the lock and the limits for a weak phone.
- **Not tested:** a real phone, a weak one above all; Safari; Firefox; a slow network.
- **Open:** `worlds check --read` finds 50 files that are not code, the pictures and the stones. `signs.js`, `words3.js`, `etching.js`, `relief.js` and `seal.js` are no longer used and can go.

## The idea

**The caged star wakes. Its light runs outward through the drowned city, window by window, street by street, until the horizon is lit.**

- **First three seconds:** Night. Only the water, and a red glow in the door. The glow beats once, slowly, and with that one beat the tiles of the name light up from the bottom, each a little after the one below it, and go dark again except for their edges. It is asking to be woken.
- **On the way down:**
  - Stop 1: the gate, the name breathing with the star
  - Between: you wade through the door, the water splits before you
  - Stop 2: about: the brass line, with sparks running along it towards the star
  - Between: Fetch swims ahead with a lamp on his head
  - Stop 3: the hall and the talks, dry leaves drifting in the shafts
  - Stop 4: the court and the posts, books on the wet shelves
  - Stop 5: the workshop: Botch is mending the last length of the line
  - Between: he plugs it in, and the hum begins
  - Stop 6: the star, black crust, as tall as four phones
  - Stop 7: above the roofs, with the links, while the wave runs out
- **A tap:** Your tap lands as a drop of light in the water. The ring spreads, and every window it reaches comes on and stays on, faint and warm, long before the star is awake.
- **Light:** The star only. First a dull red in the door, then white gold. Every wall, wave and sign turns its lit side towards it, and the signs grow from amber on black to dark on gold.
- **Depth:** Broken arches and hanging leaves pass close by, the water carries everything a second time upside down, towers stand behind towers to the horizon.
- **What makes it move:** Light here walks: it leaves the star at the pace of a wave in water and needs four seconds to the last tower. What is further away comes on later, and so does its sound.
- **The end:** The crust cracks, one breath of silence, and the wave runs out. You rise with it, over roofs, bridges and towers that come on in rings. The last thing it reaches is the gate you came in by: the tiles of the name flare up from the bottom, as they tried to at the start, and this time they stay, doubled in the water. The birds take off.

**Keep it apart from its neighbours:**

- Light runs through a city: here, outward from one star, window by window, under water, to the horizon. Not to be mixed up with kingdom, stepwell, fireworks ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Tiles fall into the shallow water and stack on the steps. VINE makes a tendril curl; wait for VINEGAR and the green runs up the whole wall and flowers.
- **crowd** (Magnet Mob): Tiny lamplighters wade through two arches, +10 and x3, and each new one carries a light. The magnet is the cage: chains, gates, bells and boats swing towards the star and fall back.
- **rim** (AFTERARC): A spark bounces between the turning brass rings of the cage, one broken ring is the paddle, window glass shatters.
- **grains** (Drizzl): Sand runs through a hole in the roof into the flooded hall, builds an island, slides, and buries the brass line.

## Levels

- **light**, build this one first: Each stop is one picture made at build time by the world's own code, with a second picture beside it that says for every dot how far it is from the star and whether it is a window. One pass compares that distance with the age of the wave, so the wave costs nothing. Near arches and leaves are three cut-outs that slide over it. The water is the lower half turned over with a slow wobble. 0.4 million dots, still when nothing runs. Dropped first: motes, then the wobble. Lights coming on in the dark are the show, and they work on the cheapest screen.
- **full:** The city as it is, with the light wave.
- **still:** The dark city and the lit city as two pictures, with a round opening that grows with the scroll.

## Speed today, on an M2

The scene costs 9 ms a frame on the M2, about 0.4 seconds on the Redmi, and the page is not ready before nine seconds even on the M2, with two and a half of them stuck at a stretch.

**Most expensive:** 180 small drawing programs and up to 660,000 triangles in 575 separate draws, prepared on every visit.

Numbers of 29 December, phone size: first picture 9246 ms; script 0 / 108.8 ms, while scrolling 0.5, worst 143; script plus graphics 9.2 ms a frame; 0 draws, up to 575; no triangles at rest, up to 664,000; 180 shaders; frozen while loading 6848, longest 2362 ms; frozen while scrolling 343, longest 143 ms; 22 drawing surfaces, 7.0 million dots; 53 files, 309 kB

## Building it

- **Drawn today with:** True 3D (WebGL, three.js): a flooded city with water that mirrors it, plants, animals and a boiling star; on weak machines a flat engraving
- **Needs of its own:** The distance picture for each stop, walked along streets and water rather than measured straight; the same for the full 3D city.
- **Files that change first:** `threshold.js`, `scene.js`, `alive.js`, `star.js`, `city.js`, `places.js`, `etching.js`, `site.css`
- **Watch out:** The weak phone cannot make these pictures itself (180 programs, 660,000 triangles), so they are made at build time. Load the first at once and the others while people read.

## Done when

**Here, on any machine**

- [x] Every phone, iPhones included, gets the city, never the engraving.
- [x] At 390 by 844 every sign and every line of the talks and posts lies fully inside the screen.
- [x] The wave starts by itself when you reach the star, without a button.
- [ ] No drawing program is prepared while scrolling.
- [ ] The wave needs between three and five seconds from the star to the horizon.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ruins` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The light level holds 30 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
