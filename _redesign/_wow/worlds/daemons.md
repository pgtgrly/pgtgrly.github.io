<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# daemons

**Lift.** By Claude. Score today 11 of 20. Size L. Order: wave 11. Shared parts: swarm, flight, levels, toys.

It has the best hidden idea of all these worlds and throws it away in the last second.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 1 | 1 | 0 | 1 | 1 | 1 |

## Now

A painted title in chunky pixels, two blue creatures climbing over the riveted name with a furnace below. Scrolling melts it down like wet paint and walks you through dark halls of servers and red curtains, with two hands holding a machine in front and the robot dog running ahead. At the end there is a map, and the halls you walked are the letters of the name.

**Weak:** The big secret, that you walked through the name, is told by a cut to a small dark map with links under it. Standing still, nothing moves (0 percent at three of seven places). Taps change almost nothing (0 to 0.7 percent). Between the signs the halls look alike. The hands with the machine promise shooting that no longer happens. The signs are lists on a wall.

**Keep:** The fire under the name, the dog as guide, the wall textures and the 256 colours, and above all the plan of the maze.

**What was lost since 26 December, and what to give back:** The game is gone, rightly, the camera follows twice as fast. With the game went the reason for the machine in the hands: give it a new job.

## The idea

**The ceiling lifts off and you rise straight up out of the maze: corridor by corridor falls away beneath you, and the lit streets you have just walked are the name, as big as a city, with hundreds of small daemons streaming through it carrying lights.**

- **First three seconds:** The name in riveted iron over the heat of the machine room, two small daemons polishing it. With your first scroll one plate under it swings open, and you go down the ladder into the first corridor without a cut.
- **On the way down:**
  - Stop 1: the title and its fire.
  - Between: a walk with a lantern; the dark closes again behind you except where a lamp has been lit.
  - Stop 2 day job, stop 3 talks behind the curtain, stop 4 writing in the hall of cabinets: each sign lights its own hall, and small daemons go about their jobs in it.
  - Stop 5, studio: a round arena with an open sky, the first hint that there is an up.
  - Between: Fetch pulls a lever and the ceilings slide away one by one, towards you.
  - Stop 6, end: you rise, slowly and then fast, until the whole name burns below.
- **A tap:** A flare flies from your lantern, sticks where you aimed, really lights walls and faces round it, and burns until the end, so your flares are the brightest points in the name.
- **Light:** Your lantern and your flares only; from above each corridor glows with what you lit, and one you ran past is dimmer.
- **Depth:** Door frames, chains and pillars pass close, figures in the middle, long halls ending in dark; at the end the depth turns upright.
- **What makes it move:** The daemons walk by simple rules: keep to the right, follow a light, step round you.
- **The end:** The title you saw at the start and the ground you walked on are the same ten letters.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, the maze you have just walked, rising straight up out of it. Not to be mixed up with gantry, badlands, atlas, overworld, outbreak, groove ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The letters are stone blocks lowered on chains; WAIT drops with a thud, WAITER brings the wall down and opens a new hall.
- **crowd** (Magnet Mob): The crowd is small daemons marching through two iron doors marked +10 and x3; the magnet hangs from the ceiling and takes the rivets, the chains and your flares.
- **rim** (AFTERARC): The ring is the round furnace mouth, the paddle its iron lid, the ball a fireball, the crystals slag.
- **grains** (Drizzl): The grains are sparks and slag from the furnace, orange, teal and violet, pouring from a pipe and piling up on the floor.

## Levels

- **light**, build this one first: The same again: 195 by 360 dots, about 3,000 wall and floor pieces from one texture sheet, fog by colour table, 60 daemons as flat figures all photographed before the first step. The number of daemons goes down first, then the flares' reach. It keeps its look completely.
- **full:** The same picture, drawn by the graphics card with the same colour table, so that lights can be real and the camera can look down.
- **still:** The title, one painted hall per stop, and at the end the lit name from above, zoomed out with the scroll.

## Speed today, on an M2

Walls and floors are computed dot by dot in script, and new figures are modelled in 3D and photographed on the way, which makes the walk stutter even on the M2.

**Most expensive:** A step of the walk that takes 55 to 130 ms of script; about half a second on the weak phone.

Numbers of 29 December, phone size: first picture 3960 ms; script 0.1 ms (95th 54.6); frozen while loading 1424 ms, longest 322; scrolling script 11 ms (95th 73, worst 131), frozen 649 ms in all; 63 files, 177 kB; 6 canvases, 0.1 million dots

## Building it

- **Drawn today with:** A walk drawn like the first 3D games: walls, floors and figures worked out column by column in script, about 195 dots wide, with an old 256-colour table.
- **Needs of its own:** A small painter for walls, floors and flat figures with a 256-colour table on the graphics card, able to look down.
- **Files that change first:** `assets/site/view.js`, `assets/site/main.js`, `assets/site/chart.js`, `assets/site/crowd.js`, `assets/site/run.js`
- **Watch out:** It needs its own nature: no bar with a face at the bottom, no two hands with a machine, no melting title, no demons. One hand with a lantern, and daemons as what they are in a computer, small busy clerks with lights. Seen from above the corridors must read as letters at once, so the walls need clean edges and the outside must be black.

## Done when

**Here, on any machine**

- [ ] There is no cut between the last corridor and the finished name.
- [ ] A flare thrown at the second stop can be found in the name at the end.
- [ ] No bar with a face, no hands with a machine and no horned creature is left on any page.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check daemons` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No script step over 8 ms on the M2 while scrolling.
- [ ] The name from above is read by somebody who was not told.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
