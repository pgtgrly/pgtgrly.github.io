<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# crontab

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 8. Shared parts: sheets, lamp, flight, toys, levels.

Lovely things to look at, but it hides the best fact about such a clock: something heavy has to fall for time to go on.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 2 | 1 | 1 | 1 | 0 | 1 | 1 |

## Now

A tall green clock against a wall, with the name in white enamel in front of turning wheels, five dials for minute, hour, day, month and weekday, and doors. The light on the wall is that of your own hour. Scrolling goes from door to door: painted wooden figures work, talk, write, and Botch and Fetch keep the bell on the roof.

**Weak:** On a phone each stop is a small stage at the top and a big sheet of paper with a list under it, five times the same. The figures repeat one gesture. The wheels turn, but you never feel what they are for. The end is three birds on sticks and a list. The apps hang on the stage as an enamel sign with an icon. The menu covers the figures' heads, and the last stop says 'Back to now' as its big moment.

**Keep:** The light of your own hour with the shadow of a window crossing the words, the painted wood with its chips, the enamel, the true wheels, the bell on the roof.

**What was lost since 26 December, and what to give back:** No drawing was lost. The hands can no longer be turned, rightly, and the cloth signs drop two to three times as fast (jobs/signs.js, commit 0f072896); slow those down again.

## The idea

**Your scroll is the weight that drives the clock. Botch and Fetch sit on it and ride down through the whole case beside you, and everything runs because they fall. Then it touches the floor, and time stops: hammer in the air, bird on one wing, not a tick.**

- **First three seconds:** Silence. The clock stands. Fetch jumps up on the brass weight next to Botch, the chain goes tight, the first wheel gives, the next one, up through the wheels behind the name; at two seconds the bell strikes your hour and the ticking starts.
- **On the way down:**
  - Stop 1: the name in front of turning wheels, the weight hanging beside it
  - Between: you sink with them past chains and wheels as wide as the screen; scroll faster and the whole clock runs faster
  - Stops 2 to 5: the weight passes each door and trips a lever, the door flies open, the figure does its job once, properly, and stops when you have gone by
  - Between: the bottom of the case, dust, a dropped screw, a mouse hole of light
  - Stop 6: bump. Nothing moves.
- **A tap:** You push the big hand on by a quarter of an hour, wherever you are: every job due in it goes off, near or far, and a small paper tally with the minute on it stays pinned to that door.
- **Light:** As now, the window of your hour. While the clock stands still, its light creeps on alone.
- **Depth:** Chain and weight close enough to touch, wheels behind, the doors in the wall, the window's light on top of all of it.
- **What makes it move:** The weight falls, the escapement lets it down one tooth at a time, every wheel gets its share. Hand off the screen, it sinks one tooth a second.
- **The end:** Botch climbs off to the crank, Fetch into the treadwheel. They haul, and you go up with the weight past everything you saw, to the name (only the picture moves, the links stay where they are). It strikes, and every job in the clock is due at once: all doors, all figures, both of them on the bell.

## The apps

- **fall** (Word Game Pop): Fizz drops enamel tiles on the shelf. TIME is one chime; wait for TIMER and the alarm bell shakes screws out of the case.
- **crowd** (Magnet Mob): Tin soldiers march out of one door, through brass gates marked +10 and x3, and come out of all the others. The magnet pulls the hands off the dials.
- **rim** (AFTERARC): A steel ball inside a dial; the big hand carries a crescent and sweeps round to catch it; the hour marks are glass and crack.
- **grains** (Drizzl): An hourglass on its side: coloured sand runs, heaps up and slides when the clock tips. It drives a small mill wheel.

## Levels

- **light**, build this one first: This clock is made of flat tin and painted boards, so it may be flat: case, doors and rooms are baked once into two tall sheets, wheels are single round cut-outs that turn, a figure is three to five painted parts on pins. About 60 pieces in two draws, 0.4 million dots. The window's light is one bright shape laid over everything. Shadows of the wheels go first. The big slow wheels and the hard window light carry it.
- **full:** As now with a dozen shared surfaces instead of 132, the chain and the ride.
- **still:** The case as one tall picture, the weight as a sheet that slides down it with the scroll.

## Speed today, on an M2

One of the slowest starts of all: the page stands still for 3.7 seconds at a stretch on the M2, over 20 on the Redmi.

**Most expensive:** 132 separate surface programs that all have to be built before the first picture, and 410 separate things in every frame.

Numbers of 29 December, phone size: first picture 7489 ms; script 5.8 / 9.9 ms; gap 16.7 / 33.4; 410 draws, 481k triangles; 132 shaders; frozen while loading 4447, longest 3696 ms; script plus graphics 18.1 ms; 78 files, 336 kB; 53 canvases, 2.4 million dots

## Building it

- **Drawn today with:** True 3D: a wooden and brass clock with real shadows, enamel, reflections and a train of wheels at the right ratios
- **Needs of its own:** Weight, chain and treadwheel; levers that link the weight's height to each door; a clean stop in mid gesture for every figure.
- **Files that change first:** `clock/works.js`, `clock/tour.js`, `clock/step.js`, `clock/rooms.js`, `clock/stuffs.js`, `crew/botch.js`, `jobs/signs.js`, `site.css`
- **Watch out:** The dials must still show your real time at the start and at the end, or the joke of the title is gone.

## Done when

**Here, on any machine**

- [ ] Stop the finger half way: only one tooth a second goes on.
- [ ] At the floor nothing but the window's light moves for a full second.
- [ ] At 390 by 844 the menu covers no face and no figure.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check crontab` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture on the M2 under 1.5 seconds and no standstill over 200 ms.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
