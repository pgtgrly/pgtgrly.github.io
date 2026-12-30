<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# luthier

**Rebuild.** By Codex. Score today 3 of 20. Size M. Order: wave 2. Shared parts: swarm, flight, lamp, sheets, toys, levels.

Beautiful wood that never sounds; a maker finds the tone with sand on a plate, and that is a picture nobody has seen on a website.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 1 |

## Now

A guitar lies on a bench with the name inlaid in dark wood below the bridge. Then the head of a guitar with Botch and Fetch as wooden puppets, a plane on a strip of maple, a violin body in clamps, and a metronome in a velvet case. A tap plucks the strings, curls a shaving, lifts the violin's top or starts the metronome.

**Weak:** One of the finest drawings and one of the stillest: between 0 and 0.4 percent of the picture moves at four of the five stops. It is about sound, and nothing in it shows sound except six thin lines for two seconds after a tap. The window light is painted on. Five benches, five lists, and the metronome at the end only swings if you ask.

**Keep:** The maple and its shimmer, the inlaid name, the rosette, the plane with its curl, the violin that opens, the puppets, the marquetry panels.

## Three ideas, and one of them

1. **Sand on a singing sheet writes the name.** A maker of violins finds the tone of a sheet with sand on it. The sand can't stay where the wood shakes, so every tone draws a figure, and one of them is the name.
2. **A house inside a violin.** Somebody lives in there while it is played. The sun comes in through two sound holes, the ceiling booms, and the visitor walks from room to room.
3. **One shaving without an end.** The page is a ribbon of maple that comes off a plane, the words stand on it, and it curls round everything on the bench.

The first was chosen: it can be told in one sentence, it is true physics, it moves from the first second, and nobody has it on a website. The other two are not lost. The house is the hall that the way goes through at the writing, and the shaving comes off the plane that Fetch rides.

## The idea

**Dark sand lies on a thin sheet of spruce. Botch draws a bow along the edge, the wood sings, and the sand leaps up and crawls into stars and lattices. The tone slides higher, and at one pitch the figure is the name.**

- **First three seconds:** A bare pale sheet of spruce in lamplight, sand all over it. A bow touches the edge. Every grain jumps at once, they run together into a ring, a star, a net, and when the tone stops sliding they lie still as PRANAV GARG.
- **On the way down:**
  - Stop 1: the name in sand. Scroll is the pitch.
  - Between: the name hops apart. You are down among the grains, they leap past you as big as pebbles.
  - Stop 2: Botch bows, Fetch howls along, and part of the sand follows Fetch. The studio.
  - Between: the plane comes through like a ship, a curl of maple rises beside your scroll. The thinner the wood, the deeper the tone.
  - Stop 3: three figures, three talks.
  - Between: the sheet is cut to a violin, its sides go on, you slip in through the sound hole.
  - Stop 4: inside: a long brown hall, two curved windows of light on the floor, five posts written on the ribs.
  - Between: out along the strings, as thick as tree trunks.
  - Stop 5: the finished guitar on the bench, dusted over with all the sand of the day. The links.
- **A tap:** You knock on the wood. A ring of leaping sand runs out from your finger, and that spot becomes a place that cannot move: the whole figure bends round it and a small star of sand gathers there. It stays in every figure after it.
- **Light:** One low lamp from the side. Sand in the air throws shadows and sand at rest does not, so you can see the sound even with the sound off.
- **Depth:** Grains fly past your eye, the figure lies in the middle, bench and window behind.
- **What makes it move:** A grain only knows how hard the wood shakes under it. Much: it is thrown a long way, anywhere. Not at all: it stays. That one rule draws every figure.
- **The end:** The guitar plays its first chord by itself. The forgotten sand on the whole bench jumps once more and settles, over tools, strings and velvet, as the name.

## The apps

- **fall** (Word Game Pop): Letters are mother-of-pearl tiles set into the neck. FRET is one pluck; wait for FRETWORK and the sheet saws itself into lace and the sand falls through.
- **crowd** (Magnet Mob): Steel filings march like people over the frets, +10 and x3. The magnet is the pickup under the strings: filings and strings bend to it, and let go with a twang.
- **rim** (AFTERARC): A pearl bounces round the sound hole, the paddle is a plectrum, the crystals are chips of shell in the rosette.
- **grains** (Drizzl): Sawdust of spruce, rosewood, ebony and maple pours into a striped heap. One note, and the heap falls down and becomes a figure.

## Levels

- **light**, build this one first: 1,500 larger grains in one draw, each moved by the one rule in a few sums, on one baked picture of spruce. About 0.4 million dots. When the tone stops nothing is drawn at all. Shadows of flying grains go last, because they are the picture; the wood's shimmer goes first.
- **full:** 12,000 grains with shadows, wood that shimmers as the lamp moves, true tones from the figure you see.
- **still:** The name in sand and three figures as four pictures, faded into each other.

## Speed today, on an M2

Almost nothing moves, so it costs little. But each bench is painted when you arrive, up to 193 ms on the M2, more than a second on the weak phone, on 59 separate canvases.

**Most expensive:** Printing the wood of each bench in full detail in the middle of a scroll.

Numbers of 29 December, phone size: first picture 1222 ms; script 0.4 / 0.9 ms; gap 16.7 / 18.6 ms; 30 paint calls a frame; frozen while loading 325, longest 325 ms; scrolling: script 1.8, worst 192 ms, gap 95th 50 ms, frozen 357, longest 193 ms; 59 canvases, 4.6 million dots; 32 files, 102 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): five very finely printed pictures of wood and brass, with a few parts that turn
- **Needs of its own:** A list of shaking patterns for the sheet, with the name as one of them, and a smooth way from one to the next that follows the pitch.
- **Files that change first:** `scene.js`, `tonewood.js`, `guitar.js`, `plane.js`, `ribs.js`, `marionettes.js`, `tune.js`
- **Watch out:** A slow crawl of sand looks like any particle logo. It must jump, scatter and only then settle, in time with a tone.

## Done when

**Here, on any machine**

- [ ] Between two figures at least a third of the grains are in the air.
- [ ] From the last slide of the tone to a readable name takes under a second.
- [ ] A knocked spot keeps its little heap in every later figure.
- [ ] With no tone and no touch, no frames are drawn at any stop but the studio.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check luthier` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
