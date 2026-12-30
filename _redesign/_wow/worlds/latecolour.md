<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# latecolour

**Is there, needs polish.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 5. Shared parts: sheets, flight, toys, levels.

It has an idea nobody else has, a real chase and real weight; it only has to dare more of its own idea.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 1 | 2 | 1 | 1 | 2 | 1 | 1 | 0 | 2 |

## Now

An empty printed frame, a cat of one black line, and then a town whose colours arrive late and in the wrong place. PRANAV GARG is a red sign on a roof. As you scroll, the cat, a line without colour, chases a bomb, which is colour without a line, over market, train, washing lines and night roofs. A tap shakes the inks loose.

**Weak:** The delay is timid: at reading speed the colours are only a hand's breadth out, so many people will see a pretty town with a printing fault and miss the idea. Botch and Fetch sit small in a train window and cause nothing. A tap leaves nothing. The end is a calm list under a moon.

**Keep:** Everything drawn. The cat and the bomb, the springs of each ink, the ride over the roofs, the train, the lit windows as links, the marks in the margin.

**What was lost since 26 December, and what to give back:** The colours no longer lag behind a passing hand and the picture no longer shifts; that is fair on a phone. The ride between stops was cut from 210 to 150 percent of the window, which is exactly where the world happens. Give it back (0c1b145d, assets/site/site.css, height of a stop). The train now carries each app; keep that.

## The idea

**The town runs ahead as bare black line, and its colour slams into it a moment later like a wave.**

- **First three seconds:** White paper. The cat's line runs across it, and the end of his tail pulls out all the roofs and the name in one stroke. Silence, everything bare. At two seconds the colour hits from the left, the letters rock on their frame, and drops fly over the margin.
- **On the way down:**
  - Stop 1: the name, colours still swinging.
  - Between: scroll, and the line leaves its colours behind: at full speed the town is bare. Slow down, and four waves break over it, yellow, pink, blue, black.
  - Stop 2: the market, talks on the boards.
  - Between: you overtake the painters: Botch pushes a roller as wide as the street, Fetch has a tin in his mouth. They are why the colour is late.
  - Stop 3: the train. It leaves, and its colours leave a second after it.
  - Stop 4: posts on the washing lines; wet ink drips off the sheets.
  - Between: dusk, one ink after another runs out.
  - Stop 5: the last roof at night.
- **A tap:** A slap on the paper: a ring runs out, the inks jump off their lines and swing home. One blot of ink stays where you hit it, the next tap leaves the next ink.
- **Light:** Day to night in the four inks: at dusk the yellow goes first and is left only in the windows.
- **Depth:** Chimneys and wires pass close as thick black strokes, houses in the middle, hills as pale ink without a line.
- **What makes it move:** Each ink hangs on the line by two springs, one tight, one loose. The faster the line goes, the longer they stretch.
- **The end:** On the last roof the cat at last catches the bomb, and for the first time in the whole print all four inks land exactly in their lines, with a click. The cat gets his colour, the bomb gets a line, and they sleep under the moon.

## The apps

- **fall** (Word Game Pop): Letters drop as outlines and their colour drops on them a moment later. CAT makes the cat look up. Wait for CATER and a whole table comes down, line first, dishes after.
- **crowd** (Magnet Mob): Outline people run through two gates, +10 and x3, and their coloured bodies come running after them. The magnet pulls the colour out of the street and leaves it bare; a second tap slings it back.
- **rim** (AFTERARC): A spot of ink bounces in a ring, always a step behind its own circle, the paddle is a slice of moon, crystals burst into four inks.
- **grains** (Drizzl): Dry ink powder in four colours pours on to the roof, slides, and mixes where two heaps meet.

## Levels

- **light**, build this one first: The town is printed once into a long strip of pictures: the four inks sit in the four channels of one picture, the line in another. Each frame is one pass over 0.45 million dots that reads that strip five times at five places and mixes the inks. So the effect that makes this world is almost free, and the wave can be as wild as on a fast phone. Cat, bomb and painters are one small sheet of drawings, twelve a second. Dropped first: leaning houses, then birds.
- **full:** As now, with room for the colours to fall much further behind.
- **still:** Five prints as two layers, line and colour; the colour slides into place late by plain page motion.

## Speed today, on an M2

Smooth on the M2. The first picture comes late, because the town is worked out piece by piece. On the weak phone a frame would take a third of a second.

**Most expensive:** The whole town is drawn once for each ink and once for the line, every frame.

Numbers of 29 December, phone size: first picture 3440 ms; script 1 / 8.7 ms, 3 while scrolling, worst 30; gap 16.7 / 33.3; 76 draws, up to 121; 109,000 triangles, up to 212,000; 8 shaders; frozen while loading 113; script plus graphics 8.6 ms; 52 files, 130 kB; 1 canvas, 1.3 million dots

## Building it

- **Drawn today with:** A small town in true 3D, printed as one black line and four see-through inks, each ink from its own late camera; drawn by hand-written graphics code
- **Needs of its own:** Botch with the roller and Fetch with the tin as running figures; a front of wet ink with a torn edge.
- **Files that change first:** `scene.js`, `press/press.js`, `press/springs.js`, `press/chase.js`, `press/crew.js`, `press/last-roof.js`, `site.css`
- **Watch out:** While the colour is away the words must never lose their ground: boards and sheets keep their paper white.

## Done when

**Here, on any machine**

- [ ] At two seconds the name is readable as bare line, before any colour has come.
- [ ] A fast scroll frozen half way between two stops shows a picture without colour.
- [ ] In the last picture the edges of all four inks lie within one dot of the line.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check latecolour` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says in their own words that the colour is late.
- [ ] The slam is felt: it arrives within half a second after the thumb stops, at 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
