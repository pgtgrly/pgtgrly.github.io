<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# wok

**Lift.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 5. Shared parts: lamp, sheets, softname, swarm, flight, toys, levels.

Everybody is hungry in the first second; what is missing is somebody who eats.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 2 |

## Now

A stall at night. The name hangs in the air as noodles, thrown up out of an iron wok, with fire behind it and rings of spring onion floating round it in slow motion. Scrolling lets it fall and then shows an egg, an omelette, a toss, small pans for the apps, three bowls for the talks, wooden tags for the posts and a last bowl that is eaten down to the links.

**Weak:** The throw itself is never seen: the name already hangs there when the picture comes. Then eight shots are joined by a quick swing of the camera: a menu, not a meal. Tapping the name, the most tempting thing on the page, does nothing; there are buttons, and only three of the eight shots answer a finger. On a phone Botch and Fetch are missing at the toss. The last bowl empties, and nobody is eating.

**Keep:** The noodles, which are the best material of all the worlds, the fire that lights them, steam, the egg, the toss past the camera, and the links painted on the bottom of the bowl.

**What was lost since 26 December, and what to give back:** A toss in the small pans takes 0.4 seconds instead of 1.5 and flies lower, so an app is swapped and no longer cooked. Pulling a noodle by hand went. Shots are 158 percent of the screen instead of 190. Give back the slow toss (FLIGHT in mark.js of 0c1b145d).

## The idea

**The whole name is one single noodle. Fetch has got hold of the end. He pulls, the last G goes, then the R, and the name runs away letter by letter until the tail whips round and slaps the glass.**

- **First three seconds:** Black. A burner catches with a thump. The wok jerks, a tangle flies up at you through the flame, and at the top of its flight, where everything stands still for a moment, it is the name. One second. Then it starts to sag.
- **On the way down:**
  - Stop 1: the name in the air. One loose end hangs out of the last G and out of the picture
  - Between: you follow that end down, close enough to see the oil on it, through fire and steam
  - Stop 2: the egg; the noodle runs round its edge
  - Stop 3: the omelette is cut open, and the noodle comes out at the other side
  - Stop 4: the toss. All of it goes up and the noodle draws one huge loop past your ear
  - Stop 5: the studio and its pans
  - Stop 6: three bowls, talks, one noodle through all three
  - Stop 7: posts, wooden tags threaded on it like washing
  - Between: it slides down into the last bowl, and lays itself in curves
  - Stop 8: from above. The curves are the name
- **A tap:** You pluck it. The noodle jumps, swings and throws off drops, and one splash of sauce stays on the glass for the rest of the page.
- **Light:** The fire under the wok. It leaps at every toss, shines through the noodle, and is only a red ring by the end.
- **Depth:** The strand is as thick as your arm in front, and a hair when it reaches the lamps behind.
- **What makes it move:** One noodle with weight. It cannot stretch, so if somebody pulls at one end, everything in between has to follow round every bend.
- **The end:** What was thrown up at the start lies in the bowl and is slurped: G, R, A, G, a breath, V, A, N, A, R, P. The end whips round, wet, against the glass. Fetch licks his nose. At the bottom of the empty bowl are the links.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he slurps the name, letter by letter. Not to be mixed up with ascii, bricks, fossil, origami, overworld, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Steamed buns with letters drop on to the board. EGG: crack, one fried egg. Wait for EGGPLANT: it is purple and huge, falls into the wok, and the flame goes up to the lamps.
- **crowd** (Magnet Mob): Dumplings on little legs run along the counter through steamers marked +10 and x3. The magnet takes ladles, knives, lids and the wok itself, with everything in it.
- **rim** (AFTERARC): A fish ball rolls round the rim of the wok, the paddle is the ladle, the crystals are prawn crackers.
- **grains** (Drizzl): Rice, sesame and chilli powder pour into the bowl and heap up; when you scroll hard the cook shakes it, and the heap slides.

## Levels

- **light**, build this one first: One noodle, 160 joints, drawn as a ribbon that looks round by its shading. Wok, egg and bowls are painted beforehand as cut-outs in three layers. The fire is one small moving map, 128 dots wide, blown up large, and it lights the ribbon and the edges of all cut-outs. 40 bits of onion and sparks as one swarm. One pass, 0.45 million dots. Steam goes first. A glowing noodle on black is enough.
- **full:** The bundles stay for the food; the one long noodle is a chain of 600 joints with its own light.
- **still:** The name as a picture; a mask eats it letter by letter as you scroll.

## Speed today, on an M2

Each new shot is built when you reach it, which stops the page for up to three seconds on the M2. Up to 620 noodles of 20 joints each push each other aside in script.

**Most expensive:** The first arrival at the later shots; after that the script for the noodles.

Numbers of 29 December, phone size: first picture 3212 ms; script 3.9 / 20.5 ms; gap 16.7 / 50.1; 57 draws, 617000 triangles; 44 shaders; frozen while loading 1574, longest 1373 ms; scrolling: script 9.7, worst 2950 ms, frozen 5093, longest 2951, up to 889000 triangles and 437 draws; script plus graphics 15.9 ms; 68 files, 504 kB; 11 canvases, 2.1 million dots

## Building it

- **Drawn today with:** three.js with its own light, lens and fire: hundreds of noodles as chains with weight, moved by script, and eight sets, one after another
- **Needs of its own:** The strand that is a name in the air, a guide through seven stops and a name again in the bowl, and that can be pulled out along itself without a jump. A Fetch who slurps: cheeks, ears, shame.
- **Files that change first:** `scene.js`, `shots/name.js`, `shots/end.js`, `shots/list.js`, `wok/strands.js`, `wok/name.js`, `wok/noodles.js`, `wok/mark.js`, `wok/crew.js`, `page.js`
- **Watch out:** The letters must read although they are one line. Only Fetch eats; Botch must never take the other end.

## Done when

**Here, on any machine**

- [ ] The strand runs from the first P to the last G and on to the bowl without a gap.
- [ ] A tap on any letter moves it within a tenth of a second.
- [ ] Going back up, the strand comes out of his mouth again.
- [ ] No shot is built and no shader compiled while scrolling.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check wok` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Three people out of three laugh or groan at the slap.
- [ ] A straight scroll to the end never stops for more than 100 ms on the M2; 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
