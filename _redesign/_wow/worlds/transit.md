<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# transit

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 5. Shared parts: swarm, softname, sheets, flight, toys, levels.

It is a tidy set of station toys, and it leaves out what everybody remembers from a metro: the wind that comes before the train.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |

## Now

A copper day ticket with the name cut out of it, small trains running through the letters, and a blue train passing underneath. Below come a map box, a platform with Botch and Fetch in caps, a turnstile, and a train on a viaduct in the evening. A tap punches the ticket or turns the machine.

**Weak:** Four of five stops are one machine above one list, on the same pale map paper, and nothing carries you from one to the next. You never ride a train. Botch and Fetch only stand there. The badge with a bar through a circle, on caps, tickets and turnstile, has to go.

**Keep:** The punched ticket, the trains inside the letters, the three coloured lines that lead to the three talks, the sunset viaduct, the clear bold drawing.

## The idea

**The wind of a coming train tears the name off the wall, ticket by ticket. The train roars past, and the pull behind the last carriage slaps every ticket back.**

- **First three seconds:** A tiled tunnel wall, the name pasted on it with 900 old tickets. One corner flutters. Then a row. Light grows in the tunnel, the letters peel from the left and whirl past you, the train cuts through, its windows one long band of light. Gone. The tickets fly back and slap home, a little crooked.
- **On the way down:**
  - Stop 1: The wall with the name.
  - Between: You are on board. Three coloured cables run along the tunnel wall and rise and dip beside your scroll, as they do from every train window.
  - Stop 2: Each cable leaves the bundle and ends at one talk.
  - Between: Brakes, light, the platform slides in from the right.
  - Stop 3: The train stands. One carriage with a lit window for each app. The arrow moves the train on by one carriage.
  - Between: Up the stairs against a stream of passengers.
  - Stop 4: The turnstile takes five tickets, the posts.
  - Between: Dark, then the tunnel mouth.
  - Stop 5: Evening, the viaduct, the huge low sun.
- **A tap:** A punch: a round hole goes clean through the page where you tapped and stays. The paper dot flies off with the wind, and the lamps of every later train shine through the hole.
- **Light:** The headlamp of the train. It throws the shadow of every loose ticket along the wall, long before you see the train.
- **Depth:** Tickets blow past your face, the train fills the middle, the tiled wall curves away behind.
- **What makes it move:** One number, the speed of the air. A train pushes it ahead and drags it behind; each ticket lifts when it is stronger than its paste. Your scroll is the speed of the train.
- **The end:** The train runs out over the town and its wake pulls every ticket of the page out of the tunnel. They cross the sun, and for two seconds their black shapes read PRANAV GARG again.

## The apps

- **fall** (Word Game Pop): Suitcases with a letter each drop from the luggage rack and stack in the doorway. RAIL and the doors shut with a ping; wait for RAILWAY and the heap bursts them open.
- **crowd** (Magnet Mob): Passengers pour through ticket gates marked +10 and x3 and fill the carriage. The magnet hangs on the front of the train and drags hats, coins and the name's tickets along.
- **rim** (AFTERARC): A brass token bounces in the round tunnel mouth, a curved piece of rail catches it, the crystals are signal lamps.
- **grains** (Drizzl): Coins pour from the ticket machine and heap up; when the train brakes, that is when you scroll, the heap slides forward.

## Levels

- **light**, build this one first: 260 tickets as small turning squares in one drawing step, about 0.4 million dots, one pass. Wall and train are baked once; the train is one long strip pushed across. Its light is one bright band that travels over the wall. Dropped first: bending, then the far tickets. A black tunnel, a growing light and paper in the air need no more.
- **full:** 900 tickets that bend, true shadows from the headlamp, a carriage passing close.
- **still:** The wall as a picture, the train strip sliding over it once.

## Speed today, on an M2

Smooth on the M2. The painting of the next machine stops the page for a fifth of a second, more than a second on the weak phone.

**Most expensive:** Building a stop's pictures just before you reach it.

Numbers of 29 December, phone size: first picture 1134 ms; script 0.7 / 2.2 ms, up to 211 while scrolling; gap 16.7 / 18.1; frozen while loading 243; scrolling frozen 437, longest 216 ms; 86 drawing steps; 36 canvases, 8.3 million dots; 33 files, 102 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** The air model, and a new badge that belongs to this world alone.
- **Files that change first:** `ticket.js`, `rolling.js`, `lines.js`, `skyline.js`, `press.js`, `scene.js`
- **Watch out:** If the tickets come back too late the name is missing when somebody wants to read it. It must stand again by second three.

## Done when

**Here, on any machine**

- [ ] The name can be read within three seconds of the first picture and at the end against the sun.
- [ ] No circle with a bar is left anywhere in this world.
- [ ] Holes made by taps are still there after scrolling away and back.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check transit` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the train passes at 30 frames a second.

**After building:** new score, date, and what was not tested.
