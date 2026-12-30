<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# library

**Lift.** By Claude. Score today 14 of 20. Size L. Order: wave 12. Shared parts: swarm, sheets, flight, lamp, toys, levels.

The birds are there, the wall is there; it only needs to begin with them and end with all of them.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 1 | 2 | 2 | 2 | 0 | 1 | 2 |

## Now

A library at night. Every book is one word of the blog, and the pale edges of the books turned round spell the name. Scroll and hundreds of books pull out, open like birds, fly past your face and shelve themselves as the next picture: a magnifying glass, a bomb, a quill. Tap one and they spell its word.

**Weak:** The name stands finished and still for as long as you watch. On a phone the words lie on a black box over the lower two thirds, and you see a strip of shelf above it. The last stop is a green door with a list, the quietest picture of the six. Botch and Fetch look on.

**Keep:** The flight between the stops, one of the best in the whole collection. One book, one word. Asking for a word. Rain on the skylight.

**What was lost since 26 December, and what to give back:** On a phone much changed. Until Dec 26 books left a dark gap in the wall and the words stood in it, and 'OpenSearch' stood inside the magnifying glass. Now a black box lies over the shelves and the glass is empty. Bring the gaps back (0c1b145d, site.css and panels.js) at today's larger type. Better than before: the search box folded into a small brass lens, a binding for each app.

**Given back on 30 December, on the branch `claude/give-back`:** The words stand in the gaps again, with no box behind them (`gap` in `panels.js`): "OpenSearch" inside the magnifying glass, the studio, talks, posts and search results on the empty shelves. The type is 15 to 17.5 px and upright; what does not fit passes by as you scroll. On a phone the pictures hang two to four shelves higher (`pics.js`), and a low window leaves out the floor (`stand.js`). On a computer the gaps replace the dark side panels. Contrast is at least 11 to 1 on phones and 7 to 1 on a computer. **Left out:** letters slanted along the shelves on phones, to keep the type sharp. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**Hundreds of books take wing at once, and the gaps they leave in the dark wall spell the name in light.**

- **First three seconds:** A wall of dark books, rain, one lamp. No name anywhere. One book coughs, dust, tips forward, falls, opens just above the floor and flies. Its neighbours turn their heads, as it were. Then a flock leaves the wall with a roar, and the places it leaves are PRANAV GARG, with warm light coming through from a room behind the shelves, long beams in the dust.
- **On the way down:**
  - Stop 1: the name as light through empty shelves
  - Between: with the flock down the aisle, one of them so close that you can read it
  - Stop 2: they settle as a magnifying glass, and what it says stands inside it
  - Between: up the spiral stairs
  - Stop 3: the studio's picture in bindings, words in the gap
  - Between: straight up between the walls
  - Stop 4: talks under the skylight, lightning
  - Between: a whole shelf writes a quill
  - Stop 5: the posts, each in its own gap
  - Between: they get restless, dust falls from the top shelves
  - Stop 6: the reading room
- **A tap:** The book under your finger wakes, looks round, flies up and comes back with every other place where that word stands: twenty books, and they spell it. It leaves its place empty, and light comes through there for the rest of the visit.
- **Light:** The lamp behind the shelves. Every gap is a window. The more books are flying, the lighter the hall.
- **Depth:** An open book crosses your face, the flock, the far end of a hall eighty steps long.
- **What makes it move:** Birds of paper: they flap when they climb, glide when they fall, and brake before the shelf.
- **The end:** All of them go, every word of the blog, up in one spiral and out through the skylight into the morning. The hall is empty and full of sun. On the whole wall only the books that spell the name are left. Fetch brings back the first book in his mouth.

**Keep it apart from its neighbours:**

- A flock, and what it leaves: here, books fly off, and the gaps they leave are the name. Not to be mixed up with murmur, pointers, kolam ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters drop as books. BOOK claps shut with a puff of dust; wait for BOOKWORM and a hole is eaten straight through every shelf on the page.
- **crowd** (Magnet Mob): Pocket books hop along the aisle on their covers, through turnstiles of +10 and x3. The magnet pulls the brass: ladders, lamp chains and name plates roll and swing towards it.
- **rim** (AFTERARC): The moon lamp bounces inside the great globe's ring, a crescent book end catches it, ink bottles burst.
- **grains** (Drizzl): The sand they used to dry ink with. It runs out of an open book, dunes in the aisle, and slides when you scroll.

## Levels

- **light**, build this one first: The hall is five painted pictures with a near and a far layer. The wall is one sheet of spines and one mask of gaps, and the light through them is a second sheet that is added. 350 books fly, each two leaves with one fold, in one draw; far away they are one flat leaf. Three layers, 0.45 million dots. Dropped first: dust, then the beams. White wings in front of a dark wall with glowing letters is all it takes.
- **full:** The hall as now, still books painted into the wall while they stand still.
- **still:** The dark wall, and the light behind the letters turned up slowly.

## Speed today, on an M2

Five and a half seconds to the first picture, among the longest, and then a frame that is just too slow even for the M2.

**Most expensive:** The light: every dot of the hall asks for its nearest lamps, gloss and shadow, over thousands of spines that stand still.

Numbers of 29 December, phone size: first picture 5531 ms; script 8.1 / 23.4 ms at rest, 2.2 while scrolling, worst 49; frame gap 16.8 / 200; 62 draws; 502,000 triangles; 76 shaders; frozen while loading 1476, longest 453 ms, none while scrolling; script plus graphics 17.8 ms; 64 files, 340 kB; 20 canvases, 4.5 million dots

## Building it

- **Drawn today with:** Real 3D: a library with one book for every word of the blog, hundreds of them flying in one draw from picture to picture
- **Needs of its own:** A wall in which each book can be there or not, with light behind it; a flight with a start like birds, not like leaves.
- **Files that change first:** `flock.js`, `crossing.js`, `name.js`, `stack.js`, `light.js`, `panels.js`, `asking.js`, `site.css`
- **Watch out:** Holes must read as letters even with rows of shelf boards across them.

## Done when

**Here, on any machine**

- [ ] At 1 second there is no name in the scene, at 3 seconds it is readable from the gaps alone.
- [ ] No black box behind words on a phone at any stop.
- [ ] After the last flight the only books in view are the name and the one in Fetch's mouth.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check library` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The first picture appears within 2 seconds on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
