<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# nesting

**Rebuild.** By Codex. Score today 2 of 20. Size M. Order: next four. Shared parts: sheets, flight, lamp, toys, levels.

The simplest and strongest toy there is, and the page opens it once.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |

## Now

A painted wooden doll with the name on her belly. A tap lifts her upper half and a small doll looks out. Below come toy versions of Botch and Fetch, two musicians, a doll with a quill, a cottage under glass, each over a card with a wooden frame.

**Weak:** The first picture does not move at all. The one thing everybody wants, to go on opening, stops after one doll. She is drawn from one side, so she does not turn. After her come four pictures with cards that have nothing to do with nesting. The wallpaper is the same everywhere.

**Keep:** The faces, scarves and flowers, the name split across the belly, Botch and Fetch as dolls, the little theatre and the cottage as rooms.

## The idea

**Ten dolls come one out of another, each with a letter, down to one as small as a grain of rice. At the very end that grain opens too, and out of it climbs the first and biggest doll.**

- **First three seconds:** One doll, whole name on her belly, silent. She rocks. Something inside knocks. Clack, she opens, out hops P, clack, R, clack, A, faster and smaller, every one a tone higher, ten letters in a row on the shelf by three seconds. Last comes a grain. It rolls off the shelf and Fetch runs after it.
- **On the way down:**
  - Stop 1: ten open dolls, their halves still spinning.
  - Between: your scroll is the twist: the big upper half turns, squeaks, lifts and goes up past you; the next doll stands inside and grows until she fills the screen.
  - Stop 2: her belly is the page, words painted on lacquer. Studio.
  - Between: again; look up and the open shells stand round you like rings in a tree.
  - Stop 3: the belly with the theatre. Talks.
  - Between: the grain rolls through, Fetch behind it.
  - Stop 4: older, darker wood, bare grain. Writing.
  - Between: smaller, the wood fibres are as wide as ropes.
  - Stop 5: a table of dust specks, and the grain.
- **A tap:** A knock. The doll answers from inside, and all shells around her knock back, one after another, deeper and deeper. A painted flower stays where you knocked.
- **Light:** Daylight through the seam: first a line, then a ring, then the whole room; the deeper you are, the smaller and warmer the ring above.
- **Depth:** You stand in a tunnel of shells. The lifted half passes so close that you see the marks of the chisel.
- **What makes it move:** Wood on wood: it sticks, gives with a jerk, spins, wobbles on its round foot and settles.
- **The end:** Fetch stops the grain with his paw. It has a seam. Tap it: it opens, and the first doll climbs out, as large as the phone, dusts off her apron, and clacks shut over everything. Behind her the page has gone back to its top, and nothing jumped.

## The apps

- **fall** (Word Game Pop): Painted beads drop on a peg. NEST is one click; wait for NESTLING and all the beads hatch.
- **crowd** (Magnet Mob): Tiny dolls waddle through two painted arches, +10 and x3: each opens and lets out more. The magnet lifts all the upper halves off.
- **rim** (AFTERARC): A bead bounces inside an open shell seen from above, a curl of wood shaving catches it, sugar crystals shatter.
- **grains** (Drizzl): Sawdust in four colours pours from the lathe, heaps and slides, and fills the lower half of the doll.

## Levels

- **light**, build this one first: The row of ten at the start is ten painted cut-outs. After that only two halves and one doll are on screen: 1,200 triangles with painted skins and one soft light, 0.4 million dots, one pass. Shells above are baked rings. Shine is one bright strip that slides. Goes first: dust, then the third shell. Big, round, red and close: it needs no effects.
- **full:** Turned shapes with lacquer shine, the light ring, dust, wood grain that grows with you.
- **still:** Each half as a picture; the upper one moves up, the next doll grows by the browser alone.

## Speed today, on an M2

Almost nothing is drawn, 0.2 ms, because almost nothing moves. New stops cost up to a quarter of a second when you reach them.

**Most expensive:** Painting each shelf the moment it is first seen: 245 ms at a stretch on the M2, well over a second on the Redmi.

Numbers of 29 December, phone size: first picture 1044 ms; script 0.2 / 1.1 ms; gap 16.7 / 33.4 ms; 8 drawing calls a frame, no 3D; frozen while loading 248, longest 248 ms; scrolling: script 1.4, worst 245 ms, 95th gap 18.5 ms, frozen 578 ms; 39 canvases, 7.4 million dots; 33 files, 90 kB; moving by itself 0/8/6/4/2 percent by stop, changed by a tap 35/10/10/5/3

## Building it

- **Drawn today with:** A flat 2D painting made of pasted pictures, redrawn when something changes
- **Needs of its own:** A turned shape made from one outline, open or closed, with the painted face and belly wrapped round it.
- **Files that change first:** `turning.js`, `home.js`, `scene.js`, `portraits.js`, `stagecraft.js`, `winter.js`
- **Watch out:** Opening five dolls by scroll can feel the same each time. Each needs its own trouble: one sticks, one spins, one opens from inside.

## Done when

**Here, on any machine**

- [ ] From the last doll back to the first there is no cut that anybody can point out.
- [ ] Every upper half can be stopped and turned back by scrolling up.
- [ ] Text on the belly is as readable as on a flat page.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check nesting` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No freeze over 50 ms on the M2 when a new doll appears.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
