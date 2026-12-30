<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# channels

**Lift.** By Claude. Score today 7 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 1. Shared parts: lamp, sheets, toys, levels.

It has the right room and the right dog and stops just before the one thing everybody remembers about these sets: the dot.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 1 |

## Now

A dark living room at night, an old television, a robot dog asleep on top of it with his tail hanging over the picture. The set shows the name in chrome letters. Scrolling changes the channel: weather, a puppet show with Botch and Fetch, two text pages, then the end of the evening. A tap thumps the set, wakes the dog or switches the lamp.

**Weak:** You never go anywhere: the seat stays the same and the picture is swapped five times. The name is lettering on a screen. On a phone a remote with eight keys still sits below the glass and takes the room its floor. The page for the talks and the page for the posts are lines of text on black. The end is the weakest moment: the glass goes dark and three rows of links stand on it.

**Keep:** The room, the glow of the set on the wall, the sleeping dog and his tail, the puppet show, the chrome name, the way the picture jumps when it is thumped.

**What was lost since 26 December, and what to give back:** Two programmes are gone, the film about the sea and the channel with no signal, and the list of worlds still promises eight. Give back the snow (0c1b145d, channels/index.html and assets/site/dial.js) as the last thing before the set goes off, and correct the number.

## The idea

**The set is switched off. The picture shrinks to one white dot, and the dot does not go out: it drops out of the glass on to the floor, and the dog chases it through the dark room.**

- **First three seconds:** Black. One white dot in the middle of the glass, for a whole second. It opens into a line, the line opens into the name, and the light of it falls into the room and on the dog, who opens one eye.
- **On the way down:**
  - Stop 1: the name on the glass.
  - Between: Fetch's tail swings and hits the knob. That is what changes the channel, every time, a little more annoyed.
  - Stop 2: weather and the job.
  - Stop 3: the puppets and the apps.
  - Stop 4: the talks. Leaning in, you see the red, green and blue stripes of the glass.
  - Stop 5: the posts, on a picture that is getting worse.
  - Between: snow. An orange hand comes round from behind the set and turns the knob.
  - Stop 6: dark. The dot, the drop, the chase.
- **A tap:** A thump where you tapped. The picture tears at that height, and that row of the picture stays bent for the rest of the evening. In the dark the dot runs to your finger, and the dog after it.
- **Light:** Always one source: the glass, and at the end the dot alone. It shows the room bit by bit: skirting board, plant, mug, paws.
- **Depth:** Dog and tail in front of the glass, the room round it. At the end the dot runs right under your nose, as wide as a coin.
- **What makes it move:** A small light that bounces and rolls, and a dog who is always half a second late and slides on the wood.
- **The end:** Fetch gets it under his paw. Light leaks out between his toes. He lifts the paw to look, and it opens into a line, and the line into the name, across the whole wall.

**Keep it apart from its neighbours:**

- One light in a dark room: here, the dot of the switched-off set falls out and rolls, and the dog chases it. Not to be mixed up with varnish, glass, taper, cave, shadow, lanterns ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are the wooden blocks of the show. SHOW gets a curtain call; wait for SHOWER and it rains on the whole stage.
- **crowd** (Magnet Mob): The snow on the glass turns into a running crowd, with gates of two bright bars, +10 and x3. The magnet bends the picture and all colours run to the finger.
- **rim** (AFTERARC): The dot bounces inside the round test picture, a grey bar on the rim is the paddle, coloured squares shatter.
- **grains** (Drizzl): Picture grains trickle to the bottom of the glass and pile up inside the set, in layers of red, green and blue.

## Levels

- **light**, build this one first: The room is one picture of 480 by 1040, worked out in tiles while the first dot is on the screen. The programme is 256 by 192 dots, 15 times a second, which is what an old set looks like anyway. The dark room is the same picture times the distance to the dot. One pass, and most of the screen is black. Dropped first: reflections on the glass, then glow. A single light in a dark room loses nothing on a weak phone.
- **full:** As now, plus the dark room lit by the dot, and the dog running.
- **still:** The room as a picture, the name on the glass, and a white dot moved by the browser.

## Speed today, on an M2

Smooth once it stands. The room is worked out in one long go at the start, and the page stands still for 1.4 seconds.

**Most expensive:** Working out the light of the whole room, once for every seat.

Numbers of 29 December, phone size: first picture 2778 ms; script 0.4 / 6.4 ms; frame gap 16.7 / 283.3 ms; 2 draws, 0 thousand triangles, up to 4 and 0 while scrolling; 11 shaders; frozen while loading 1441, longest 1441 ms; frozen while scrolling 0, longest 0 ms; script plus graphics 8 ms; 4 canvases, 1.3 million dots; 56 files, 147 kB

## Building it

- **Drawn today with:** A painted room worked out once by the graphics card, with a small live picture on the glass of an old television
- **Needs of its own:** Fetch as a dog who can jump down and run: nine drawn poses are enough in the dark.
- **Files that change first:** `channels/assets/site/evening.js`, `channels/assets/site/room.js`, `channels/assets/site/dog.js`, `channels/assets/site/tube.js`, `channels/assets/site/dial.js`, `channels/index.html`, `channels/_data/look.yml`
- **Watch out:** The links stand in the dark part. They need a faint light of their own, or nobody can use the end of the page.

## Done when

**Here, on any machine**

- [ ] The number of programmes in the text is the number on the dial.
- [ ] No standstill over 100 ms while the room is worked out.
- [ ] The links at the end pass the contrast test with the dot anywhere, and the remote takes less than a fifth of a phone screen.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check channels` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new laughs or points when the dot drops out of the glass.
- [ ] On the Redmi A7 the chase runs at 30 pictures a second.

**After building:** new score, date, and what was not tested.
