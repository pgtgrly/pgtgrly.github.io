<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# quill

**Lift.** By Claude. Score today 9 of 20. Size L. Order: wave 3. Shared parts: lamp, sheets, toys, levels.

Superb objects under a lamp that never moves.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 1 |

## Now

The name stands on white card in rolled strips of paper, yellow to blue. A single strip loops from picture to picture: a peacock, three balloons, a hedge with a flower for every post, the studio, and at the end a wave all in white.

**Weak:** The name is finished in the first picture and nothing happens in four seconds. The view never leaves its place straight above, so the walls of paper look like a flat print. The page scrolls like any page: heading, list, picture. Talks, posts and the end change zero percent when left alone. An app is its icon in coils, and the same flower beside it three times. The small menu lies on top of the hedge and of Fetch.

**Keep:** The coils themselves, the colours of the name, the peacock, one of the finest single pictures of all, the white wave with one coloured coil, the ribbon between the stops.

**What was lost since 26 December, and what to give back:** Visible, and one of the greatest losses: the opening is gone, in which the strip wound itself into the name in 3.8 seconds while the view drew back. Give it back (0c1b145d, scene.js, OPENING), shorter, and add the lamp.

**Given back on 30 December, on the branch `claude/give-back`:** The opening (`scene.js`, `pictures/name.js`). You are close to one coil on an empty card. More drop round it and spring open, strips roll out as outlines, and the view draws back until the name is whole, after 2.7 seconds. The big roll then unrolls under the name. The first line and the links stay readable: a clearing in the card lies behind them until the name is done (`site.css`). Scrolling winds the rest at four times the speed. A tap finds the coil under the finger while the view moves. **Left out:** the lamp, which belongs to the new idea; hiding the words; coils that shiver under a pointer. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**The name is made of white paper on white card, and from above it is almost nothing: hair-thin lines. Then the lamp sinks to the table, and the coloured insides of three thousand coils throw their colour on each other. The name fills with light like a pool.**

- **First three seconds:** White on white. One strip races in and winds itself into the last letter. The lamp drops from the ceiling to the edge of the table in one second, long shadows shoot across the card, and colour floods from left to right.
- **On the way down:**
  - Stop 1: the name
  - Between: the strip runs ahead of you, and the lamp travels with it, so every wave in the strip lights and dies
  - Stop 2: the lamp walks round behind the peacock and the fan opens eye by eye
  - Stop 3: the lamp goes under the balloons like a burner; they glow and lift
  - Stop 4: morning to evening over the hedge, each flower turns with the light
  - Stop 5: the studio, letters and robot in their trays
  - Last: a white wave, and only what you have touched has colour
- **A tap:** One coil is let go. It springs open to twice its size, shoves its neighbours, and the shove runs through the picture. It never winds up again, so its colour stays brighter than the rest.
- **Light:** One lamp at table height, always moving with the scroll. It is the whole show: high means white, low means colour.
- **Depth:** Strips stand up like walls; from low down the near ones pass big in front of the words.
- **What makes it move:** Every coil is a spring in a crowd of springs. Colour is only what bounces off the next wall.
- **The end:** The lamp touches the table and the white wave shows every coil you opened, in full colour. Then the loose end is pulled and all of it runs back into one tight coil.

## The apps

- **fall** (Word Game Pop): Coils in the shape of letters drop into trays. PEA rolls away. Wait for PEACOCK and the fan opens across the whole card.
- **crowd** (Magnet Mob): Little rolled people run through paper arches; x3 unrolls each of them into three. The magnet is a strip being wound: everything loose is caught in it and wound in.
- **rim** (AFTERARC): A tight coil bounces in a ring of strip. The paddle is a crescent coil, the crystals are diamond coils, and both are real quilling shapes.
- **grains** (Drizzl): Snipped paper fringe pours in four colours, piles up as fluff and slides down the strip.

## Levels

- **light**, build this one first: Each picture is drawn once from above into three small maps: height, direction of the strip, colour. One pass then lights them from wherever the lamp is: white tops, coloured flanks, colour thrown on the neighbour, a shadow found in six steps. That is flat work of 0.45 million dots without any triangles. A tap pushes about 40 coils, as small patches of those maps. Dropped first: the near walls, then the bounce. The flood of colour when the lamp sinks is exactly what this method does best.
- **full:** As now, pictures wound in small portions ahead of the scroll, the lamp low and moving, the view tipping a little so that the walls show.
- **still:** Two baked pictures per stop, lamp high and lamp low, with a soft edge wiping between them.

## Speed today, on an M2

Scroll straight down and the page stands still for 3.7 seconds on the M2, while the next pictures are wound in one go. On the Redmi that is over twenty seconds. Every turn of every coil is real geometry.

**Most expensive:** Up to 1.7 million triangles, most of them walls that are seen exactly from above.

Numbers of 29 December, phone size: first picture 2580 ms; script 1.7 / 5.7 ms, scrolling 2.7 / 30.3, longest 3707; frame gap 16.7 / 417; 120 draws, 871,805 triangles, scrolling 348 and 1,663,117; 14 shaders; frozen 3103 (1764) loading, 3796 (3708) scrolling; script plus graphics 17.2 ms; 52 files, 108 kB

## Building it

- **Drawn today with:** 3D paper strips standing on edge, thousands of coils drawn as copies, one lamp with real shadow and colour bouncing off the paper
- **Needs of its own:** The baking of coils into height, direction and colour, and the lighting that reads them.
- **Files that change first:** `scene.js`, `strips/light.js`, `strips/springs.js`, `strips/coils.js`, `letters/field.js`, `stage.js`
- **Watch out:** White on white must not look like an empty page; the plain name stays readable until the lamp comes down.

## Done when

**Here, on any machine**

- [ ] From nearly white to full colour in one movement within three seconds
- [ ] A coil opened by a tap at the name is coloured in the white wave
- [ ] The menu never covers a figure
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check quill` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No standstill over 100 ms when scrolling straight down on the M2
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
