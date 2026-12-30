<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kolam

**Lift.** By Claude. Score today 14 of 20. Size M. Order: wave 10. Shared parts: grid, swarm, flight, sheets, toys, levels.

It draws itself gorgeously and then nothing happens to it, although a kolam is made to be eaten.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

Wet black stone at night, oil lamps, and one white line of rice flour that loops into his name and fills with red and pink powder. Scroll and the line goes on, round the day job, three brass plates, Botch and Fetch, a banana leaf, until the view lifts and the whole yard is one drawing in the morning sun.

**Weak:** The name is finished when you arrive, so the best trick is missed unless you scroll. A tap changes almost nothing (8 percent of the picture). At the end a few sparrows hop at the edge and the name just lies there; the button that washes the floor is easy to overlook. On a phone the last row of links is cut into by the drawing and runs off both sides. The apps are drawings of their signs beside Botch.

**Keep:** The one line that never lifts, the grains, the wet stone with flames in it, the brass plates for the talks, the hours from night to sunrise. It is one of the most beautiful pictures on the site.

**What was lost since 26 December, and what to give back:** The walk along the line is cut from about 7 screens to under 2, so the pouring rushes by. Drawing your own went, rightly. Give back a middle length, about 3 screens (0c1b145d, kolam/assets/site/way.js, third and fourth numbers).

## The idea

**The sun comes over the wall, and hundreds of sparrows land on the name and eat it, letter by letter. That is what the rice flour is for.**

- **First three seconds:** Night, one lamp. A thread of flour falls from above the screen, and the whole name is drawn in one stroke without lifting, faster and faster, the colours blooming into the loops behind it. 2.5 seconds, and the thread runs out of the picture: follow it.
- **On the way down:**
  - Stop 1: the name
  - Between: the view drops to the stone and goes along with the falling thread. How fast you scroll is how fast it pours; stop, and a small heap grows
  - Stop 2: the day job. The stop after it today, with the button that draws a pattern, goes
  - Stop 3: the talks on three brass plates, with the line looping round them
  - Stop 4, the studio, Botch pouring and Fetch bringing the colours
  - Stop 5, writing on a green leaf: ants have found the flour and carry it off along the lines of the list
  - Between: the view lifts, the whole yard is one drawing, the sun's edge runs over it and every ridge throws a long shadow
  - Stop 6: one sparrow, then ten, then three hundred
- **A tap:** At night a pinch of colour falls from your finger, spreads on the stone and stays. In the morning a tap is a clap: the birds go up in a wave from that spot, and the wind of the wings leaves a smooth fan in the powder.
- **Light:** Oil lamps at the height of the stone, so every grain has a shadow, then the low sun, which makes the flat drawing look like a wall seen from above.
- **Depth:** A lamp and a bowl of colour pass right under the eye; birds cross in front of the lens.
- **What makes it move:** The line is one length of flour. A bird goes to the nearest flour left, pecks a hole in it, and moves on. A frightened bird frightens its neighbours.
- **The end:** Only the grid of white dots is left, and two crumbs of colour on Fetch's nose. Botch throws a bucket of water, the last colours run off in a sheet, he sets one dot, and the thread starts again.

**Keep it apart from its neighbours:**

- A flock, and what it leaves: here, sparrows eat the name. Not to be mixed up with murmur, pointers, library ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz sets white dots in a row and one loop joins them into letters: DOT closes with a puff of flour. For DOTTED the loop runs back round all six, and colour floods the whole yard.
- **crowd** (Magnet Mob): The crowd are ants, each with a grain. They pass a x3 drawn in flour and come out as three trails. The magnet is a lump of brown sugar: every ant on the page turns to it.
- **rim** (AFTERARC): A brass bead rolls inside a round kolam, the paddle is a curved oil lamp going round the rim, the crystals are lumps of sugar that burst into white dust.
- **grains** (Drizzl): The five bowls tip. Dry colour runs out, stands at its own angle, slides, and buries the foot of the brass lamp in stripes.

## Levels

- **light**, build this one first: Each stop's floor is drawn once at 768 dots, colour and height in one picture; one pass at 0.45 million dots lights it from two lamps, with the reflection of a flame as a stretched spot. The falling thread is a strip with 200 grains. 60 sparrows in one draw, two wing pictures and a shadow. What is eaten is a grid of 64 by 64. The long search for shadows along each ridge goes first; for the sunrise it is worked out once. Coloured loops on black and one flame are still the strongest thing on the screen.
- **full:** As now, with the birds, and three screens of line between stops instead of under two.
- **still:** The name by lamplight, the yard at sunrise, the name half eaten; the line uncovers itself with a mask.

## Speed today, on an M2

Scrolling is clean, no standstill at all. Loading stands still for a second over 74 shader programs. Each picture costs 13.5 ms because for every dot the floor asks eight lamps, sixteen objects and nine steps along each beam whether a ridge of flour is in the way.

**Most expensive:** The floor's light: eight lamps times nine shadow steps for every dot on the screen.

Numbers of 29 December, phone size: first picture 2171 ms; script 2.9 / 44.9 ms, scrolling 4.7 / 12.5, longest 36; frame gap 16.7 / 233; 45 draws, 100 at most; up to 275,774 triangles; 74 shaders; frozen 1109 (484) loading, 0 scrolling; script plus graphics 13.5 ms; 98 files, 356 kB; 25 canvases, 1.3 million dots

## Building it

- **Drawn today with:** real 3D floor of wet black stone with flour that has height and throws shadows, lit by oil lamps, then by a low sun
- **Needs of its own:** Sparrows that land, hop, peck and flee, with the flour mask they eat from.
- **Files that change first:** `way.js`, `line/journey.js`, `floor/floor.js`, `floor/flour.js`, `animals/sparrows.js`, `stops/clean.js`, `hours.js`
- **Watch out:** The links stand on the name at the end. The birds must eat the letters and leave the words alone.

## Done when

**Here, on any machine**

- [ ] The name is whole and readable 3 seconds after the first picture
- [ ] At the end a letter can be watched disappearing, and a tap sends the birds up within a tenth of a second
- [ ] All links work while the birds are down
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kolam` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No standstill over 100 ms while the line is poured fast
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
