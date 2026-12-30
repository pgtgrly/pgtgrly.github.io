<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# torch

**Lift.** By Claude. Score today 12 of 20. Size L. Order: wave 5. Shared parts: lamp, sheets, flight, toys, levels.

The walls are superb but every room is another wall at arm's length; a tomb should once be bigger than your light.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 2 | 2 | 1 | 1 | 1 | 1 | 1 |

## Now

You carry a torch through a painted Egyptian tomb: the name in gold cut into a wall, walls of signs, seated scribes, painted friezes, Botch and Fetch as wall paintings, an unfinished room, then stairs up into the sun. Shadows of the people behind you fall on the walls, and a mummy leaves its coffin when you are not looking.

**Weak:** On a phone the flame rests under the name, so PRANAV is dull brown instead of gold. From the talks on, words lie over a dim wall on the lower half and the picture is one strip. The way after writing shows a bare wall for a whole screen. The walking mummy is so quiet that nobody will notice. The apps are a small plaque next to the same painting of Botch.

**Keep:** Raking light over gold in cut stone, the torch in your hand, the corridor passing close, the walk up into the sun and the look back at the door.

**What was lost since 26 December, and what to give back:** The walk between rooms is 0.85 screens instead of 1.9, so doors and corridors rush by, and the torch no longer comes with your finger. Give back about 1.4 screens (0c1b145d, torch/assets/site/walk.js, STEP), and let the flame rest inside the name on phones, as on Dec 26. Each app now has a gilded plaque.

## The idea

**The floor ends in black. You throw the torch in, it keeps falling, and it falls past a stone face as tall as a hill. It is Botch, and Fetch lies between his feet like a sphinx.**

- **First three seconds:** Black, one breath. A spark, the torch catches, and its light runs along the wall so that the gold in the name takes fire from P to G. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name
  - Between: the corridor goes by close on both sides, for one full screen again
  - Stop 2, the day job, among the painted signs, then stop 3, the talks, with the seated scribes
  - Stop 4, writing: the last painted wall, and beside it the floor breaks off
  - Between: the torch goes over the edge. It turns as it falls and shows an eye, a cheek, a hand like a house, a knee, and lands, and the scroll falls with it
  - Stop 5, the studio: at his feet, everything lit from below. The two stone eyes open
  - Between: the stairs
  - Stop 6: the morning, and the door in the rock
- **A tap:** A tap throws a torch there. It flies, rolls and keeps burning where it stops, up to five, so rooms you have been in stay lit behind you.
- **Light:** Fire you can throw. The light goes where the thing goes, turns with it and lies on the ground at the end.
- **Depth:** Door frames and corridor walls pass within reach. The giant is seen only in pieces, each as big as the screen.
- **What makes it move:** The torch has weight and spin, and its flame is dragged out behind it. It bounces twice.
- **The end:** Outside, the sun stands exactly in the line of the door, as builders really arranged it. Its light goes down the stairs, over the giant's face and all the way in, and the last thing you see is the gold name burning at the far end.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, a stone face, huge and still, seen only in the light of what falls past it. Not to be mixed up with beetles, petrichor, pour, abyss, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz pushes carved stone letters down a chute into a niche. TOMB opens one small shutter. For TOMBOLA the wall of blocks bursts and gold rolls across the floor.
- **crowd** (Magnet Mob): The painted people walk along the frieze and through painted gates, and come out three deep. The magnet is a horseshoe on the giant's palm: every leaf of gold in the tomb lifts off and flies to it.
- **rim** (AFTERARC): A gold ball bounces inside the sun's ring on the ceiling, the paddle is a crescent moon that goes round the rim, the crystals are blue glass beads.
- **grains** (Drizzl): Sand runs out of a hole in the wall. As it goes, the great stone door it was holding up sinks shut, which is how the builders closed them.

## Levels

- **light**, build this one first: Walls and giant are saved with the site as small pictures of slope and colour, 512 to 1024 dots, made by the page's own carver. One pass at 0.45 million dots, one flame plus two lying torches, shadows from four steps through the relief. No shadow picture, no soft focus, no glow chain; the flame is a card. A giant in the dark lit by one falling spark costs almost nothing and is the best thing on the page.
- **full:** As now, with walls prepared ahead away from the page, and the giant as one large relief.
- **still:** The name, the face lit from the side, the door in the sun.

## Speed today, on an M2

Standing in a room is cheap. Walking is not: a room is made when you step into it (tomb.js, enter and room), and only the next one is prepared, after half a second of rest. 60 of its 108 shader programs come into being on the way down, because every kind of wall writes its own numbers into the text of the carving shader (carve.js, bake), so the graphics driver has to build a new long program at the moment of the first drawing. That is the 17 seconds. When the programs are already stored from an earlier visit, 2 to 3 seconds remain: the scribes and mummies of the talks room are modelled by script in one go.

**Most expensive:** The wall-carving shader, built again for each kind of wall in the middle of a scroll. One program with the numbers handed in would end it.

Numbers of 29 December, phone size: first picture 2350 ms; script 1.8 / 6.4 ms, scrolling 2.4 / 651, longest 17568; frame gap 16.7 / 650; 31 draws, 46 at most; up to 476,064 triangles; 48 shaders, 108 at the end of the page; frozen 1042 (999) loading, 18220 (17569) scrolling; script plus graphics 6.8 ms; 64 files, 433 kB; 123 canvases, 4.9 million dots

## Building it

- **Drawn today with:** 3D rooms whose walls are carved and painted by the page itself: each is drawn, measured for depth, and lit by one flame with real shadows
- **Needs of its own:** The giant as a relief 6 screens tall. Throwing: flight, spin, bounce. A build step that saves the carved walls.
- **Files that change first:** `tomb.js`, `carve.js`, `walk.js`, `rooms.js`, `room-writing.js`, `room-studio.js`, `flame.js`
- **Watch out:** The fall must stay readable: the words of the writing stop have to be done before the torch goes over the edge.

## Done when

**Here, on any machine**

- [ ] A thrown torch lies where it was tapped and still burns after scrolling away and back
- [ ] The gold name can be seen through the door at the end on a phone
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check torch` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Scrolling straight down never stands still for more than 100 ms on the M2, where it was 17 seconds
- [ ] Three people out of three see that the giant is the robot
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
