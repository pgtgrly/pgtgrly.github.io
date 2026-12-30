<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# windhorse

**Lift.** By Claude. Score today 12 of 20. Size L. Order: wave 12. Shared parts: sheets, lamp, toys, levels.

The drawings are rich enough for anything, but the horse has to leave the cloth.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 2 |

## Now

A Tibetan-style scroll painting with the name built of cloud and a white horse with a flame mane galloping in front of the sun. Tap and he gallops to your finger, and what he passes wakes up. Below are dragons with the talks, a long book with the posts, a meadow and prayer flags.

**Weak:** The horse gallops on the spot and the cloth does not know he is there. Down the page it is cream cards over a picture. On a phone every app is an icon on an easel, 200 dots wide, and Botch and Fetch exist only in that one meadow, half cut off by the edge. The flags at the end are a menu.

**Keep:** The drawing: clouds, water, dragons, the horse's gallop. The tap. The empty flag he rides home to.

**What was lost since 26 December, and what to give back:** On Dec 26 you arrived on bare cloth with the painter's grid, and colour, ink and gold went on in front of you; now the first scene is finished when it appears and every other one starts three quarters done. Give that back for the scenes below, which are painted as he arrives: 0c1b145d, world.js (PAINT edge 0.13, and no head start). The first scene stays finished, because the new opening needs it so. Also new: the labels GitHub, LinkedIn and X lie on top of the pictures on their flags, because the shared rule for profile links in site-head.html centres them.

**Given back on 30 December, on the branch `claude/give-back`:** Below the first scene you arrive on bare cloth with the painter's grid again, and charcoal, colour, ink and gold go on from the lower edge upwards while you scroll (`world.js`, `scene.js`). New: a piece that has been in the window for a second is painted faster, so a scene where you stop is finished after about 2.3 seconds, and one you left goes on when you come back. What is in the window when the page opens is finished, also after a reload. The words on the flags GitHub, LinkedIn and X stand below their pictures again (`site.css`). **Left out:** the first scene being painted. **Also mended:** the line about the empty flag lay on two flags of a phone held sideways, and on a wide window it covered his flag, whose words were under the border. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**The painted horse has no eye. One drop of ink gives him one. He blinks, shakes himself and tears off the cloth.**

- **First three seconds:** The finished painting hangs still, flat and silent, and the horse is as flat as the rest, with a white almond where his eye should be. A brush comes in from the side and sets one dot. Half a second of nothing. He blinks. His shadow appears on the cloth, he pulls one leg free, then the others, and is gone, leaving a horse-shaped hole of bare linen in front of the sun.
- **On the way down:**
  - Stop 1: the name of cloud, the hole, wind through it
  - Between: he gallops down in front of the cloth, big, his shadow running under him, and the paint behind him starts to move
  - Stop 2: the dragons, dragged awake by their pearls
  - Between: the cloth billows and he jumps the fold
  - Stop 3: the long book on the water, its leaves lifting as he passes
  - Between: cloud, hooves right over you
  - Stop 4: the meadow
  - Between: evening, he is tired and walks
  - Stop 5: the flags, one of them empty
- **A tap:** He comes to your finger. What he brushes against stays awake for good: the crane walks, the water runs, the dragon follows you with its head.
- **Light:** The jewel on his back is the lamp. It finds the gold wherever he is, and his shadow says how far he is from the cloth.
- **Depth:** He runs in front, the cloth hangs behind, its folds between; twice he passes so close that you see only mane.
- **What makes it move:** The cloth is a real hanging sheet: his wind pushes it, it swings back.
- **The end:** He leaps into the empty flag, goes flat, and the wind drops. The flag is a horse print again. The eye is the last thing that moves: it looks at you, and closes.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, the last thing painted is the eye, and he tears off the cloth. Not to be mixed up with halflight, banknote, cave, erased, platformer, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): RAIN falls as painted drops that spell it; wait for RAINBOW and one stands across the whole page.
- **crowd** (Magnet Mob): A herd of little printed horses gallops off the flags through gates of +10 and x3. The magnet pulls the gold leaf off every painting in sight, and flings it back a little wrong.
- **rim** (AFTERARC): The dragon's pearl bounces inside the ring of the sun, the crescent moon catches it, jewels shatter.
- **grains** (Drizzl): Coloured sand is tapped out of a brass funnel into a round picture. Tilt it and the colours run; at the end it is swept into one grey heap.

## Levels

- **light**, build this one first: Each scene is painted once into one sheet, 720 wide. The horse is ten cut-outs with joints and one soft shadow, the wave in the cloth is bent in the sheet's 12 by 20 points, gold is a mask that shines near the jewel. Three layers, 0.45 million dots, 1 ms of script. Dropped first: the crane, then the second dragon. A white horse on ultramarine with a flame for a mane needs nothing else.
- **full:** Cloth as a bending sheet, painted once per stage, the horse as twelve jointed pieces with a real shadow.
- **still:** The painting, with the horse as one cut-out that slides across it.

## Speed today, on an M2

Twenty milliseconds of script a frame while nothing happens: horse, dragons, crane and flags are drawn again from single brush marks each time. On the Redmi that is over 100 ms.

**Most expensive:** Redrawing living things mark by mark in script.

Numbers of 29 December, phone size: first picture 1723 ms; script 19.8 / 35.3 ms at rest, 22 to 61 while scrolling; frame gap 17.4 / 233; 23 draws, up to 78; 170,000 to 233,000 triangles; 4 shaders; frozen while loading 1800, longest 669 ms; script plus graphics 5.6 ms; 57 files, 146 kB; 2 canvases, 0.6 million dots

## Building it

- **Drawn today with:** Thousands of brush marks sent to the graphics card, with a painting shown in six stages from bare cloth to gold
- **Needs of its own:** A jointed horse that can be flat paint or stand clear of the cloth; the drop of ink; the horse-shaped hole.
- **Files that change first:** `world.js`, `steed.js`, `draw/horse.js`, `paint/panel.js`, `places/name.js`, `places/end.js`, `places/studio.js`, `_base/_includes/site-head.html`
- **Watch out:** Giving a painting its eyes is a real rite in Tibetan art. Here it is a horse, not a deity, and it should be played with respect. No religious figures.

## Done when

**Here, on any machine**

- [ ] The eye is dotted within 1.5 seconds and he is off the cloth by 3.
- [ ] No label covers a picture on any flag at 390 and 1280 wide.
- [ ] The hole he left is still there when you scroll back up.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check windhorse` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Script stays under 3 ms a frame on the M2 with everything awake.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
