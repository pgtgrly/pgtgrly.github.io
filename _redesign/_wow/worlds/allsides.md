<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# allsides

**Rebuild.** By Claude. Score today 7 of 20. Size L. Order: wave 9. Shared parts: sheets, lamp, toys, levels.

Beautiful drawings and a good idea that nobody notices, after a wait nobody sits through.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 1 | 1 |

## Now

For 6 to 15 seconds blank cream and yellow paper with the name in plain type. Then the cards turn over and show a warm old room, cello, laptop, piano, bomb on a checked cloth, each piece from a slightly different side, like a cubist still life. When you scroll, the cards flip to the next corner of the room.

**Weak:** The blank paper: at every stop on phone and desktop there is no room at all at first. Once it is there nothing moves (0 percent of the picture). The trick is lost on a phone, where most cards agree so well that it looks like a photo with cracks. A tap opens a black hole in the name. The end is a door you can hardly make out.

**Keep:** The room, its colours and lamp light, the torn paper edges round the words, the flipping cards between the stops.

**What was lost since 26 December, and what to give back:** Visible: the cards no longer line up into one picture where you point, which was the reaction the world was named for. It can come back with a tap (allsides/assets/site/scene.js at 0c1b145d).

## The idea

**All the pieces let go. The whole picture slides down the wall and lies there as a heap of paper in which every card goes on living, and behind it stands the real room, whole, with the lamp on.**

- **First three seconds:** Dark. One card flips and shows an eye of the room, moving. Ten more, from other sides and other hours of the day. In three seconds eighty cards clatter over and the name stands on the shelf, broken in eighty ways.
- **On the way down:**
  - Stop 1: the name in pieces, half in morning light, half at night.
  - Between: the cards turn like a departure board, in a wave that starts at your thumb.
  - Stop 2, studio: the table.
  - Stop 3, talks: cello and chairs; one card shows the bow playing, another the bow resting.
  - Stop 4, job: the laptop.
  - Stop 5, posts: the piano; its keys go down on different cards at different times.
  - Between: cards begin to fall and don't come back.
  - Stop 6, links: the last ones go.
- **A tap:** Agreement: from your finger a ring runs outward, card after card turns to the same side and the same hour, and for one breath the room is whole. Then it breaks again, and the card you touched keeps the right view for good.
- **Light:** Each card has its own time of day; the tap brings all of them to yours.
- **Depth:** Cards swing out towards you when they turn and drop past the lens when they fall.
- **What makes it move:** Paper on one pin: swings, slaps, sheds, slides in the heap.
- **The end:** In the quiet real room the pieces you touched lie on top of the heap, still showing what you saw in them. Botch comes in with a broom. Fetch jumps in.

## The apps

- **fall** (Word Game Pop): Each letter falls through cards that disagree about where it is and lands right. Take SIDE; or wait, and SIDECAR drives through the picture and sweeps cards off the wall.
- **crowd** (Magnet Mob): One toy soldier marches; each card he crosses shows another of him, and past the gate all of them are real. The magnet pulls cards flat against one spot.
- **rim** (AFTERARC): The round table top seen from above is the ring; the ball rolls from card to card and time jumps with it; glasses break.
- **grains** (Drizzl): Sugar from a tin runs down over the edges of the cards, heaps on each one, and slides off when they tilt.

## Levels

- **light**, build this one first: No 3D. The world's own code bakes the room from nine sides at three hours for each stop, as one sheet of small pictures. A card is a flat piece that points at one of them, with a shadow drawn as a dark copy. 80 cards, one pass, nearly nothing painted twice. The two sheets around you are loaded, the rest come later. Different hours go before different sides. The clatter of flipping cards carries it.
- **full:** Room carved at build time and shipped packed; cards redrawn only when they turn.
- **still:** The broken picture and the whole room; the cards fall as 24 CSS pieces.

## Speed today, on an M2

The room is carved in workers while you look at paper. Then every card is a small 3D picture with shadows of its own.

**Most expensive:** Carving the room at every visit.

Numbers of 29 December, phone size: first picture 1521 ms (blank paper; the room itself 6 to 15 s with three copies open); script 0/1.7 ms; load frozen 255 ms; scroll script 1.7/11.9/23 ms; 6 draws, 4,376 triangles; one frame 13.3 ms; 56 files, 188 kB; 1.3 million dots

## Building it

- **Drawn today with:** Own WebGL: a modelled room is drawn once for each of 78 to 158 paper cards, every card from its own viewpoint, and the cards are laid out as a cut picture
- **Needs of its own:** A build step for the views; paper that hangs, swings and slides in a heap.
- **Files that change first:** `allsides/assets/site/scene.js`, `allsides/assets/site/room/cut.js`, `allsides/assets/site/room/paint.js`, `allsides/assets/site/room/grow.js`
- **Watch out:** More disagreement makes it richer but the name harder to read: let the letter cards differ in light, not in place.

## Done when

**Here, on any machine**

- [ ] The first card with a view shows within 1 s.
- [ ] On a phone at least a third of the cards visibly disagree at every stop.
- [ ] One tap makes the room whole within a second.
- [ ] Cards never fall across words.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check allsides` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
