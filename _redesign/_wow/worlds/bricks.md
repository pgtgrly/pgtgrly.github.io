<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# bricks

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 7. Shared parts: swarm, toys, levels.

Same bricks, everything new: the idea is right and the opening proves it; it needs its middle back and an end that means something.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 2 |

## Now

Coloured bricks rain down and click together into the name as tall as a table lamp, with Botch looking over the top. Scrolling takes everything apart and the same bricks become a rocket, a stage, a typewriter, Botch's head and a rainbow.

**Weak:** From the second stop on the phone shows a strip of picture and a large sheet of paper. The rebuild, the whole point, is over in a blink. A tap moves one or two percent of the picture, one brick. The end is a rainbow, the picture everybody would expect. The page has two menus at once, one above and one below. An app is another thing in Botch's hand and an icon on a tile.

**Keep:** The opening, one of the best there is. The clicks, the instruction booklet with its parts list, the marquee that says HELLO, the wall of sorted bricks behind, Fetch fetching what you pull out.

**What was lost since 26 December, and what to give back:** Visible: the bricks move about five times as fast and each act is 150 instead of 230 percent of the window, so one model snaps into the next. Give back the old speed limit and length (0c1b145d, bricks/scene.js, most and the 7 in the follow line).

## The idea

**The name builds itself, click by click, and one brick is missing. Fetch has it. You chase him through everything the same six thousand bricks become, until all of them together are one giant Botch, who bends down, takes the brick and clicks it in.**

- **First three seconds:** Bricks rain past the window and click into place, the name is done in 2.3 seconds, and there is a hole in the second A. Silence. Botch looks at the hole. Fetch runs off with something red in his mouth.
- **On the way down:**
  - Stop 1: the name with the hole
  - Between: the build lets go and you stand inside the storm: rings of one colour each turn round you, near bricks pass at both sides, and the red one goes by in Fetch's mouth
  - Stop 2: the rocket; Fetch is on the ladder
  - Stop 3: the stage; he crosses it behind the speaker
  - Stop 4: the typewriter; he sits on the space bar
  - Stop 5: Botch's head and the bomb
  - Last: every brick there is becomes a Botch as high as the window
- **A tap:** The brick under your finger pops out, bounces, rolls. Fetch puts one back, but in the wrong colour, and it stays wrong in every build after that.
- **Light:** The patch of window sun on the wall wanders through the day; the giant stands up into it and throws the room into shade.
- **Depth:** The storm goes right round you, with bricks as large as your hand in front.
- **What makes it move:** Nothing is added and nothing is lost. The top comes off first, the bottom goes in first, and every landing clicks.
- **The end:** One loud click. The hole is closed, a wave of small clicks runs through the giant, and he holds up the finished name. Scroll up, and Fetch steals it again.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he has the last brick, and you chase him through all of it. Not to be mixed up with ascii, fossil, origami, overworld, wok, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter bricks drop and stack with a click. STUD is one brick. Wait for STUDIO and a whole small house builds itself out of the six.
- **crowd** (Magnet Mob): Small wind-up Botches of six bricks each run over the table through arches marked x3, and three come out for one. The magnet pulls the loose bricks out of the name, then throws them back.
- **rim** (AFTERARC): A round peg bounces in a ring of curved bricks, a crescent of three slides round it, the crystals are see-through bricks that scatter.
- **grains** (Drizzl): The smallest round pegs pour from the box, rattle, heap up in layers and slide off the table edge.

## Levels

- **light**, build this one first: About 1,600 larger bricks as plain boxes, pegs only painted on the top, light and corner shade baked into each brick for each build. Every brick carries its start, its ring and its goal, and the graphics card moves it, so the script does nothing in the storm. One draw of 16,000 triangles, a soft blob for the shadow, the wall as one picture, 0.45 million dots, 30 a second. Dropped first: shine, then the bricks lying about. Colour, clatter and the storm all round you stay.
- **full:** As now, storm at the old length, with near bricks and the giant at the end.
- **still:** The finished models as drawings, which already exist for the booklet, with 40 loose bricks falling across as CSS layers.

## Speed today, on an M2

Script moves every brick by hand and uploads all of them while anything moves, up to 34 ms a frame. Every brick is drawn with round studs although from this distance most of them are dots.

**Most expensive:** 850,000 triangles a frame, and again for the shadow.

Numbers of 29 December, phone size: first picture 1999 ms; script 5 / 20.9 ms, scrolling 7.1 / 33.5, longest 246; frame gap 16.7 / 83.2; 59 draws, 847,289 triangles; 42 shaders; frozen 514 (291) loading, 398 (245) scrolling; script plus graphics 14 ms; 71 files, 360 kB; 14 canvases, 4.8 million dots

## Building it

- **Drawn today with:** 3D toy bricks, several thousand separate ones drawn as copies, with shadow, corner shading and shiny plastic; their places are worked out by script
- **Needs of its own:** The giant Botch as a build of all bricks, standing up and bending, and one brick that stays itself through every build.
- **Files that change first:** `bricks/scene.js`, `bricks/flight.js`, `bricks/builds/`, `bricks/dog.js`, `bricks/plastic.js`, `bricks/doings.js`
- **Watch out:** The bricks need a look of their own: square pegs with a dent in them, no round knobs, no two-brick men, no knobbed ground plates. The chase must never cost reading time: Fetch and the red brick stay outside the paper.

## Done when

**Here, on any machine**

- [ ] The hole is still visible in the name at the top and closed at the end
- [ ] The storm lasts at least a second at a normal scroll speed
- [ ] A wrong-coloured brick from a tap is found again in the last build
- [ ] No round knob, no two-brick man and no knobbed ground plate is left.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check bricks` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second in the storm on the Redmi A7

**After building:** new score, date, and what was not tested.
