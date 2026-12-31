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

**Three ideas that have nothing in common**

- **Chosen:** You go down inside the doll, and the smallest one has the biggest in it. It is the only one that uses what everybody already knows about this toy, it makes the scrolling itself mean something, and its end is its beginning.
- A lathe: a block of wood turns, your scroll is the chisel, and the name comes out of the shavings. Beautiful once, but nothing on the way would be a doll.
- A shop window at night: hundreds of dolls on shelves, and each one you tap lights up and says who she is. A list with faces, and nobody would tell a friend about it.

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

- [x] From the last doll back to the first there is no cut that anybody can point out. Looked at thirty pictures a second: her old skin gives way to the new one in 0.2 s, and for that long two faces lie over each other.
- [x] Every upper half can be stopped and turned back by scrolling up.
- [x] Text on the belly is as readable as on a flat page: 4.5 to 1 everywhere, measured by the check.
- [x] The counter (SPEED.md, S0) passes at the light level. When the machine has little else to do; not every run on a busy one, see below.
- [x] `worlds check nesting` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No freeze over 50 ms on the M2 when a new doll appears.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 30 December 2026

**18 of 20**, by the one who built it, from still pictures and rows of pictures in time. Nobody else has scored it yet.

| Test | Before | Now | Why |
|---|---|---|---|
| Opening | 0 | 2 | The name is on her belly. She opens, and each letter leaves her as a doll of its own, until ten of them stand there |
| Name | 1 | 2 | Ten turned dolls with a letter each. They come along: on the balcony inside her, and round the last one |
| Journey | 0 | 2 | You go down into every doll. On the way a string of dolls opens, books fly off a shelf, Botch follows down a jack and Fetch after the grain |
| Light | 0 | 1 | A morning window on the lacquer, and inside only what comes in at the seam. But the halls are all warm, and no single moment is about the light |
| Depth | 0 | 2 | Everything is turned wood in one space, with rails, ramps and the shells you came through above you |
| Alive | 0 | 1 | Eyes follow the finger, they blink, doze and lean over the rail. Most of it runs on a clock and not by its own weight |
| Tap | 1 | 2 | She rocks, the shells knock back, a painted flower stays where you knocked. Each doll has an answer of her own |
| Payoff | 0 | 2 | The grain opens, the first doll climbs out of it, and a tap turns the hall into the workshop round her |
| Cast | 0 | 2 | Botch is the second doll and also climbs down after you. Fetch hunts the grain from the first picture to the last |
| Retell | 0 | 2 | The one where the smallest doll has the biggest one in her |

**The two to believe least:** Journey, because between the talks and the writing two halls in a row are orange wood with rows on balconies. Opening, because it was only seen with a clock turned by hand, never by somebody for the first time.

**While it loads:** the first screen itself, drawn, 9 KB packed. It is night in the workshop. Botch stands on a stool with a screw and goes up on it while he paints a bare wooden doll from the foot to the crown, with a brush that is far too long. The name is burnt into the wood and comes out of the wet paint in gold. Fetch has stepped into the red and walks once round the front. The sun comes in from the right as the work goes on. When everything is ready Botch drops to the table, a shine runs over the lacquer, she opens her eyes, and the real ones are there: same places, same size, same words. All five skins are painted before the page opens, so nobody meets a doll without a face.

**The counter at the light level**, 30 December, with little else running: nothing over a limit in two runs. Words after 0.3 to 0.5 s, picture after 6.4 to 6.8 s, because everything is painted first. Longest stop 179 ms while loading, 110 ms while scrolling, 105 ms while tapping. Script 5.7 to 6.7 ms a picture, 2 programs, none late, 0.3 million dots. On a busy machine it is often over: of all 13 finished runs 5 passed, and the worst stood still for 625 ms while loading. The painted loader has its part in that. Taken in turn with the plainer one before it, 8 runs each, it passed 3 times and the plainer one 6 times. On a quiet machine it makes no stop longer, but the page opens about half a second later.

**What it is made of:** one outline gives each doll her shape, her hollow and the place of every spot on her skin. One shader for all solid things, one for shade and glow. The skins are painted with a brush made of code while you read. An unseen board stands in each doll, so that what she covers is never worked out.

**Different from the plan, and why**

- The dolls stand in halls with balconies, and don't get smaller and darker. Five times the same dark shell was the same thing five times.
- The cottage is gone. The last doll is the first one, and nothing should stand between them.
- The grain is held up by Fetch's hunt but not stopped by his paw. It opens by itself as you scroll, so nobody misses the end.
- Whoever skips the wait and scrolls very fast can meet a doll in one plain colour, for a moment, until her skin is painted.

**Not tested:** any real graphics card, the M2 and the weak phone included, so both boxes above stay open. Safari. A real phone. The sounds by ear.
