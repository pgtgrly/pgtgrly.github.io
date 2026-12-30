<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# caustic

**Lift.** By Claude. Score today 15 of 20. Size M. Order: wave 11. Shared parts: sheets, swarm, toys, levels.

It is there until the last stop, where a page about light must not simply run out of it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 2 | 1 | 2 | 2 | 0 | 1 | 2 |

## Now

A block of glass on dark wood, and the light that falls through it swims together and writes the name. As you scroll, the same ribbon of light flows on to a lens, a tumbler, a crystal ball and a wine glass, and writes the next word there.

**Weak:** There is no ending: the page stops at a list on brown linen. The glasses are small and stay the same. At the studio two tangles of light lie over Botch, Fetch and the pool and nobody can tell them apart, and the word in the pool was missing in every phone picture. A lot of empty table.

**Keep:** The opening, one of the best there is: three seconds of loose light becoming a name. The ribbon that travels with you. The tap that gathers light in a point.

**What was lost since 26 December, and what to give back:** Nothing of weight. The light no longer runs after the hand. Two small buttons sit on top of the glass block on a phone.

## The idea

**All the light on the table gathers in one white point. It smokes, it catches, and it burns.**

- **First three seconds:** As it is: a dark table, loose light like water, a slow swim, and PRANAV GARG. Then a glint runs along the edge of the glass.
- **On the way down:**
  - Stop 1: the name in light on walnut.
  - Between: the letters let go and pour over the wood towards the next glass.
  - Stop 2: the lens. It pulls the light tight: a point, a thread of smoke, a small brown spot. The first warning.
  - Between: the spot stays behind; you go on.
  - Stop 3: the studio under the tumbler, Botch and Fetch as warm light, nothing else on top of them.
  - Between: over the pool, light from below.
  - Stop 4: the crystal ball breaks the light into a hundred sparks; the talks between them.
  - Between: the sparks run together like mercury.
  - Stop 5: the wine glass, red light, the posts.
  - Between: the lamp sinks; all light grows long and thin.
  - Stop 6: the bare walnut again.
- **A tap:** Light runs to your finger from all over the picture until it is white hot, and leaves a small scorched ring that smokes for a moment and stays in the wood.
- **Light:** It is the only thing in this world: one lamp, which goes down as you scroll, so everything the glass writes gets longer and redder.
- **Depth:** Smoke rises between you and the table. Glass stands on it with real shadows. Cloth lies under it.
- **What makes it move:** Light bent by glass is never lost, only moved: where letters get bright the wood beside them gets dark. Squeezed small enough, it burns.
- **The end:** The lamp goes out. Every word written in light is gone in one instant. In the dark a thin red line creeps along the wood: the name, burnt in by the light that lay there the whole time, and your own spots glowing round it. Links in the ember light.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, light thrown through glass gathers on a table by day and burns it. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, workshop, planisphere, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The letters are light in the pool. ICE cracks; wait, and ICEBERG floats up from below, and most of it is under the table.
- **crowd** (Magnet Mob): The crowd is specks of light running through glass rings marked +10 and x3 that really split them. The magnet is a lens: all light bends to it.
- **rim** (AFTERARC): The ball is one bright spot in the ring under a wine glass, the paddle a curved piece of glass, the crystals prisms that burst in colour.
- **grains** (Drizzl): Coloured light pours like sand through the neck of a decanter and heaps up on the linen.

## Levels

- **light**, build this one first: The net at a quarter of the rays, about 16,000 triangles, drawn into a 256 wide picture and laid over the table once. Table, glasses and shadows are baked sheets. The nets are worked out at build time; for the sinking lamp they are only stretched and reddened. Colour fringes and halo go first. A glowing name on black wood is half dark, so it is cheap and still magic.
- **full:** As now, plus smoke, embers and the second lamp height.
- **still:** Eight baked moments of the light swimming together, cross-faded; embers as a CSS sweep.

## Speed today, on an M2

Healthy. The hard part, which glass sends light where, is worked out in a worker. The net of rays is drawn with adding light, so overlaps cost most.

**Most expensive:** The net of light when it covers the whole screen between stops.

Numbers of 29 December, phone size: first picture 1998 ms; script 1 / 2.8 ms; gap 16.7 / 33.4 ms; 9 draws, 129,556 triangles, 30 shaders; frozen loading 256 ms, longest 205; scroll script 2.2 / 5.9 / 74 ms, one gap of 400 ms, frozen 77 ms, 486,776 triangles; whole frame 6.6 ms; 59 files, 177 kB; 1.6 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: the light of each word as a net of rays that is worked out once and then moved, thrown on cloth and wood, with ray traced glasses kept as pictures
- **Needs of its own:** Burning along a path, smoke, and the lamp that sinks.
- **Files that change first:** `flock.js`, `light.js`, `draw.js`, `studio.js`, `world.js`, `hands.js`, `site.css`
- **Watch out:** The burning must stay small, slow and pretty. The words at each stop need to be complete within a second, or people scroll past them.

## Done when

**Here, on any machine**

- [ ] Word gathered within one second after you stop.
- [ ] The ember name can be read in the dark at once.
- [ ] Scorch marks from stop 1 are there when you scroll back.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check caustic` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] At the studio, both figures can be told apart in a phone picture.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
