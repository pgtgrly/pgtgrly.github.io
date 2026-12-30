<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# dominoes

**Lift.** By Claude. Score today 11 of 20. Size M. Order: wave 6. Shared parts: flight, toys, levels.

It has the strongest rule of all, your scroll is the push, and starts and ends too quietly for it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 0 | 2 | 1 | 1 | 2 |

## Now

A sports hall in morning sun. Forty-nine thousand stones stand on the floor, and yours is the push: scrolling runs one wave through the name, three rosettes, a maze, the titles of the posts, the studio's picture and down to a slab with the links.

**Weak:** For four seconds nothing moves. In front of this beautiful hall lies a cartoon drawing of eight dominoes, like clip art. Half way between stops a phone shows bare boards and a thin line of stones. The best thing in it, a row where each stone is larger than the last, is already built, but it is small and you arrive when the slab is lying. The apps are four pictures laid in the same field.

**Keep:** The hall and its light, the name that turns blue where a wave runs through it, the counter on the wall, the maze that finds its way, the balloons, Botch holding Fetch back.

**What was lost since 26 December, and what to give back:** Visible: the ways between the stops are less than half as long, so the wave is hardly followed any more, and the stand-in drawing no longer leaves when the hall is up, because commit e3a0d83b cut its rule in site.css. Put `.lit .chain { display: none; }` back, and give back stay 190 and run 120 percent (0c1b145d, site.css).

## The idea

**After the studio the row changes. Each stone is half as big again as the one before: a book, a door, a van. Thirteen steps later a stone as tall as the hall stands over you, hangs for one second on its edge, and comes down.**

- **First three seconds:** A blank ivory field in the first sun. Fetch yawns, his tail touches one stone. The wave spreads, doubles its speed, and as the stones lie down their red backs are the name. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name, lying
  - Between: you race at floor height beside the front of the wave, stones flick past your ear, the clatter rises and falls
  - Stop 2: three rosettes fall in spirals, one for each talk
  - Stop 3: the maze; the wave has to find its way out and you see it guess wrong
  - Stop 4: five long banners, one for each post, slap down in turn
  - Stop 5: the studio's field, whose fall is always another picture
  - Between: bigger, bigger, and the light goes, because of the shadow
  - Last: the slab
- **A tap:** A push where you touch. The stones there go down in a ring of their own, meet the big wave, and stay down on the way back up.
- **Light:** Low sun through the high windows; the bars of light are cut by whatever falls through them. The last stone puts everything in shade.
- **Depth:** Floor level: the near row is a fence rushing by, the far wall hardly moves.
- **What makes it move:** True: a domino can push over one half as big again, so thirteen of them turn the push of a finger tip into the fall of a wall.
- **The end:** The slab lands on the page with a boom, its face carries the links, dust shoots out, and every fallen stone in the hall hops once. Tap, and all of them stand up again, back to the blank field.

**Keep it apart from its neighbours:**

- Something as big as the page tips over: here, it is prepared for: each stone half as big again, and the last one falls slowly, once, at the end. Not to be mixed up with flaps, popup, regatta, backstage ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter stones drop on end into a row. MINT topples in a second. Wait for MINTY and the longer row reaches the shelf and brings the whole shelf down.
- **crowd** (Magnet Mob): The crowd is the wave itself: at a gate marked x3 the row splits in three, and really three waves run on. The magnet pulls every fallen stone upright again at once.
- **rim** (AFTERARC): A steel ball bounces in a ring of standing stones, a crescent of them tilts to catch it, the crystals are glass stones.
- **grains** (Drizzl): Crates are tipped out: thousands of stones pour, rattle, heap up at their own angle and slide across the boards.

## Levels

- **light**, build this one first: Stones are three faces without bevels; the 4,000 nearest are drawn, the rest is a flat picture in which each dot is one stone, standing or lying, chosen by the time the wave arrives. Floor, reflection and sun bars are baked into one picture. One pass at 0.45 million dots, 30 a second, nothing drawn while nothing falls. Dropped first: soft focus, beams, then the mirror. The wave of colour running through the name, and the last stone, need none of these.
- **full:** As now, with the opening wave and the row that grows to 8 metres.
- **still:** The field before and after as two pictures, with a slanted edge running between them, and the slab as a CSS card that falls towards you.

## Speed today, on an M2

Script is no problem, the fall is worked out once. The start stands still for 1.3 seconds. The graphics card draws 820,000 triangles, then the floor again as a mirror, then the beams, then the blur.

**Most expensive:** Drawing the hall several times over for reflection, beams and soft focus.

Numbers of 29 December, phone size: first picture 2815 ms; script 0.1 / 5.5 ms, scrolling 2 / 5.7, longest 18; frame gap 16.7 / 167; 198 draws, 820,818 triangles; 36 shaders; frozen 1511 (1336) loading, 0 scrolling; script plus graphics 11.4 ms; 57 files, 190 kB; 5 canvases, 4.9 million dots

## Building it

- **Drawn today with:** Own 3D drawing of tens of thousands of stones whose fall is worked out in advance, with sun beams, a shiny floor and soft focus
- **Needs of its own:** The camera beside the front of the wave, and the last thirteen stones with their shadow.
- **Files that change first:** `giants.js`, `tour.js`, `scene.js`, `site.css`, `index.html`, `course/course.js`
- **Watch out:** The slab must fall by scroll or by its own time, never both; let the scroll start it and its weight finish it.

## Done when

**Here, on any machine**

- [ ] The first picture is a blank field and the name is lying in it within three seconds
- [ ] Between any two stops falling stones fill at least a third of a phone screen
- [ ] The last stone is seen standing, taller than the window, before it falls
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check dominoes` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No standstill over 200 ms at the start on the M2
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
