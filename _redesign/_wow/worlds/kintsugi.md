<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kintsugi

**Lift.** By Codex. Score today 6 of 20. Size L. Order: wave 2. Shared parts: softname, flight, swarm, toys, levels.

The material is the best Codex made here, and it leaves out the one thing the craft is about: something you love breaks first.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 1 | 0 | 1 | 0 | 0 | 1 |

## Now

A painted porcelain plate with the name, real 3D, rocking gently between a bowl of gold dust and a brush, on a dark table. A tap breaks the rim into eight pieces that slide apart and join again in gold. Below: a bowl of green tea, Botch and Fetch as figures on a jar, a vase with blossom, a wind bell.

**Weak:** The plate is already mended when you arrive, so nothing is at stake, and the break leaves no trace. The other four stops are museum pieces that sway, one per list, with black between them. The bell is a weak end. Faults: the apostrophe has a wide gap (I’ m, Let’ s), and small text falls back to the plain typeface of the phone.

**Keep:** The glaze and its reflected window, the real broken edges, the gold that runs along a crack, the painted plate, the porcelain Botch and Fetch, the tea, the calm dark room.

## The idea

**The plate smashes. Gold mends it. Then the lamp goes out, the plate disappears in the dark, and the gold cracks alone read PRANAV GARG.**

- **First three seconds:** A white and blue plate with the name in the middle turns slowly in the lamp. No sound. It slips. Black. Smash. Forty pieces slide over the lacquer towards you, the name in bits, and one rocks for a long time.
- **On the way down:**
  - Stop 1: The pieces lie spread out, the name broken over five of them.
  - Between: Scrolling draws them together. Each one clicks home.
  - Stop 2: The tea bowl leaks through three cracks. Gold runs down them, the leak stops, steam rises. Three cracks, three talks.
  - Between: You go into a crack. White clay walls as high as a gorge, and a river of slow gold beside you.
  - Stop 3: Out on the bench. Botch paints the cracks with a long brush. Fetch brings the missing piece in his mouth, and it fits. The apps live in the lidded jar.
  - Between: Along the shelf, gold dust falling close to you.
  - Stop 4: The vase with five gold lines for five posts.
  - Between: The room gets dark, the lamp burns low.
  - Stop 5: The plate on its stand, whole, all its lines gold.
- **A tap:** You break it. A crack shoots out from your finger with a ping, stands black for a moment, and fills with gold. It never goes away.
- **Light:** One oil lamp that burns down as you scroll. The glaze lives off it, and the less light there is the stronger the gold shines.
- **Depth:** Shards slide past you, the plate in the middle, the window and the shelf behind.
- **What makes it move:** Shards have weight, slide, turn and rock to rest. Gold is thick: it creeps, bulges a little and stops at a dry edge.
- **The end:** The lamp goes out. For a second nothing. Then you see that the cracks were handwriting all the time, and the ones you made stand round the name like rays. What broke it wrote it.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, the plate disappears and its gold cracks are left. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, workshop, planisphere, caustic, culture, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are glazed tiles that drop into the jar and stack. TEA is one ping; wait for TEAPOT and the lid flies off with Botch and Fetch on it.
- **crowd** (Magnet Mob): Small clay men run between two tea whisks marked +10 and x3. The magnet pulls the gold out of every crack, and the plate falls apart again.
- **rim** (AFTERARC): A bead of gold bounces inside a cup, the paddle is a broken piece of rim, the crystals are chips of glaze.
- **grains** (Drizzl): Gold dust and blue pigment pour into the jar, heap up and slide.

## Levels

- **light**, build this one first: Twenty-four pieces of 200 triangles, the glaze light painted beforehand and one moving highlight, about 0.4 million dots, one pass. Gold is one mask with a bright spot that travels along it. The ride through the crack is two painted walls that slide apart. Flowers are cut-outs. Dust goes first. The last picture is only gold lines on black, almost free to draw, and the strongest of all.
- **full:** Forty pieces with thickness, true lamp light, gold that creeps, a ride through the crack.
- **still:** The mended plate as a picture that fades to black while the gold sheet over it stays.

## Speed today, on an M2

Good on the M2. 4 ms a frame there is about 160 ms on the weak phone. The vase with its flowers is 141,000 triangles.

**Most expensive:** The glaze: one long calculation for every dot, with noise and eight reflections, over the plate and everything on it.

Numbers of 29 December, phone size: first picture 619 ms; script 0.7 / 1.5 ms; gap 16.7 ms; 37 draws, 43562 triangles; 2 shaders; frozen while loading 675, longest 549 ms; scrolling: 95th 7.4, worst 202 ms, frozen 494, longest 203 ms, up to 140906 triangles and 113 draws; cpu plus gpu 4 ms; 18 canvases, 1.1 million dots; 49 files, 114 kB

## Building it

- **Drawn today with:** True 3D (WebGL): real thrown shapes with a glaze that reflects a window, one drawing step
- **Needs of its own:** A drawing of the cracks that looks like honest breakage by day and reads as the name in the dark, once for wide and once for tall screens.
- **Files that change first:** `dish.js`, `fracture.js`, `glaze.js`, `kiln.js`, `scene.js`, `painting.js`, `vase.js`
- **Watch out:** If people see the letters in the cracks too early the end is lost. Test the drawing on somebody new first.

## Done when

**Here, on any machine**

- [ ] Every crack made by a tap is still there at the end.
- [ ] Apostrophes sit tight and all small text is in the typeface of this world.
- [ ] The plate falls in the first three seconds without a touch.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kintsugi` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Before the lamp goes out nobody new says that the cracks are letters. After it they read the name in two seconds.
- [ ] On the Redmi A7 the smash holds 30 frames a second.

**After building:** new score, date, and what was not tested.
