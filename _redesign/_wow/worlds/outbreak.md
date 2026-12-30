<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# outbreak

**Is there, needs polish.** By Claude. Score today 16 of 20. Size M. Order: wave 9. Shared parts: levels, toys, sheets.

It is funny, it is alive, and the trick is the name itself; only the way through it and the last picture can still grow.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 1 | 2 | 2 | 2 | 1 | 2 |

## Now

An old beige computer whose windows have got stuck: each one leaves a trail of itself wherever it moves, and the trails sweep out the name like thick coloured ribbon. Scrolling changes the desktop: a search box whose windows double when closed, a puppet theatre, letters that fall out of the posts, a bomb, and at the end the culprit, a ball of windows with eyes, sits in a jam jar holding your links.

**Weak:** Between stops one desktop is swapped for the next; it is the only part that feels like a slide show. The apps are icons painted with trails, then nothing moves (0 percent). On a desktop screen the last G of GARG reads as a C, because its bar is one small pale window. Unless you press the cleaning button, Botch only stands there with a cup. The menu sits on the title bars and closing buttons and once stands in the middle of the picture.

**Keep:** Everything the windows do: trails, doubling, the dog on the ribbon, the falling letters, the mop, the jar with the eyes, the honest line that it is only a picture of a computer.

**What was lost since 26 December, and what to give back:** The trail pictures of the apps are painted in half a second instead of one and a half, too quick to enjoy (painter.js, commit 237d6cca). Give the slow painting back. Dragging a window is gone, rightly.

## The idea

**The view goes back from the glass at the very end, and you see that the stuck window was you. Everything you scrolled past still hangs there, one long trail of a thousand copies in the colours of the places you read, and the trail says PRANAV GARG.**

- **First three seconds:** A plain grey window with the name in plain type. It hangs. It slides a finger's width, leaves itself behind, again, faster, whips round and has written the P. Then nine windows fall off it and write the rest in a second and a half.
- **On the way down:**
  - Stop 1: the name in ribbon
  - Between: you hang on to the first window; it pulls away and its copies run past both sides of your eyes like the walls of a tunnel
  - Stop 2: the search box
  - Stop 3: the theatre
  - Stop 4: the posts
  - Stop 5: the studio
  - Between each: the same ride, always a new direction, up, round, back, in the colour of the place you left
  - Held: the last ride stops hard. The view backs off, out of the glass, past the lamp
- **A tap:** The window you touch closes and is two, which run off, each writing its own trail until they hit something. Those trails stay for the rest of the visit and are there in the last picture.
- **Light:** One lamp on the desk runs along the edges of thousands of copies; the screen itself lights the room in the colour of the trail.
- **Depth:** Copies stand behind one another by the hundred: the tunnel is real depth made of nothing but repeats.
- **What makes it move:** Nobody wipes. A thing that moves leaves itself behind. That is the only rule.
- **The end:** The name was written twice: once by windows that had got loose, once by you. Botch comes with the mop, looks at it, and puts the mop away. The jar is in front of it, the eyes read along.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, a trail of a thousand windows on a screen. Not to be mixed up with daemons, gantry, badlands, atlas, overworld, groove ([IDEAS.md](../IDEAS.md)).
- The view pulls back: here, off the glass, once, at the end. Not to be mixed up with zoom, culture, doodles, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Tiles with trails drop into a window. BUG is a beep; wait for BUGLE and a blast from the horn sweeps all windows into a corner.
- **crowd** (Magnet Mob): Small windows run through two boxes that say +10 and x3. The magnet drags every window on the screen to it, trails and all, into one ball with eyes.
- **rim** (AFTERARC): The clock pointer bounces inside a ring of windows, one bent window goes round to catch it, warning signs shatter.
- **grains** (Drizzl): Coloured dots pour out of a paint tin on to the tops of windows, heap up, and run off when a window is closed under them.

## Levels

- **light**, build this one first: What is never wiped never has to be drawn again, so this trick is almost free. One picture of 360 by 780 dots is kept, and each frame adds only the 10 to 60 copies that are new. It is shown in one pass with a slight curve and a dark rim. The room is one baked picture with the screen's colour laid over it. The tunnel is the kept picture drawn a little larger under itself. Dropped first: the light along the edges, then the reflection.
- **full:** As now, with the tunnel.
- **still:** The six finished desktops, printed one over the other as the page goes down.

## Speed today, on an M2

Almost no triangles and yet 18 ms: the whole price is the room and the curved glass, drawn over the full picture with blur, glow and a reflection.

**Most expensive:** Lens, glow and glass after the screen: several passes over 3 million dots.

Numbers of 29 December, phone size: first picture 5316 ms; script 2.2 / 8 ms; gap 16.7 / 50; 32 draws, 38k triangles; 70 shaders; frozen while loading 1065, longest 777; one standstill of 104 ms on the way down; script plus graphics 18 ms; 61 files, 300 kB; 7 canvases, 3.1 million dots

## Building it

- **Drawn today with:** A pretend screen whose memory nobody wipes, shown on the curved glass of a 3D computer in a lamplit room
- **Needs of its own:** A path through the whole name that the scroll writes, kept as places and colours so that it can be drawn again after a turn of the phone.
- **Files that change first:** `scene.js`, `desktops.js`, `stand.js`, `pen.js`, `painter.js`, `end.js`, `name.js`, `site.css`
- **Watch out:** It must never look like a real fault of the visitor's own device: plain grey first window without buttons, and the honest line stays in view.

## Done when

**Here, on any machine**

- [ ] The last G reads as a G at 1280 by 800.
- [ ] Scroll straight down in two seconds: the last picture still reads as the name.
- [ ] A trail from a tap at stop 2 can be found again in the last picture.
- [ ] At the light level nothing is drawn while nothing moves.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check outbreak` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
