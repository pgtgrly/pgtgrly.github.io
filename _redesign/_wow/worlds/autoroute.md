<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# autoroute

**Lift.** By Claude. Score today 9 of 20. Size M. Order: wave 3. Shared parts: sheets, flight, toys, levels.

The board is beautiful and nothing is at stake on it; current is the one thing here that could tell a story.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 0 | 0 | 1 |

## Now

A dark green board seen from close above, the name as wide gold copper with drill holes, a battery, a fuse, a radio valve and a red counter. Light runs along the wires. The words are printed on a chip, a small screen and a gold-framed socket.

**Weak:** Each stop is a dark plate with a list, seen from nearly straight above, and the lights running along wires never matter: nothing depends on whether the current arrives. On a phone it is murky green on green. Botch and Fetch are two small toys beside the bomb. The end is a column of plugs. The apps are an icon on a round scope with a wavy line under it. A tap on the parts did nothing that can be seen.

**Keep:** The gold name, the parts (coil, valve, fuse, bulb), wires that really go round things, the cutting of a wire, the overload bang.

**What was lost since 26 December, and what to give back:** The coloured silicon behind the posts, the best surface in the world, glowed blue, violet and brown on Dec 26. It now lies under a nearly solid dark panel (site.css, commit ee17ecfc). Phones also get 2 samples a dot instead of 4 (bench.js). Take the panel away and darken only right behind the letters.

**Given back on 30 December, on the branch `claude/give-back`:** The silicon behind the posts shines again, violet, brown and blue, with the light that runs across it (`site.css`). The dark panel is gone. Only a strip right behind each line is darkened by half, so the colours go on around the words and between them. Against the brightest spark or gold edge that came to stand behind a letter, the contrast was 5.9 to 1 on a computer and 6.5 to 1 on phones. The list sits half a millimetre further in, clear of the contacts (`board.js`). **Left out:** four samples a dot on phones, a matter of speed. **Also mended:** on a phone held sideways the menu lay on the heading of the talks. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**The current pours through the gold name and stops dead at a crack across the board. Everything beyond is black. Fetch looks at the gap, lies down across it with a paw on each side, and the whole board lights up through him, out to the horizon.**

- **First three seconds:** Black. A battery clicks into its clip. Light fills the name from the P, one stroke in two seconds, spills out of the last G, runs along one wire and dies in sparks at a crack.
- **On the way down:**
  - Stop 1: the lit name, and the dark beyond the crack
  - Between: you ride at the front of the current, a hand above the board, parts rushing by; it hits the crack, you hang over it
  - The view stays here while you scroll on: Fetch walks in, sniffs, lies down; his eyes go white, his antenna glows, the light jumps
  - Stop 2: the big chip wakes, pin by pin
  - Stop 3: the studio, on power
  - Stop 4: talks on a small screen that warms up
  - Stop 5: posts under glowing silicon
  - Between: the current is thin now, one wire, one spark
  - Stop 6: it reaches the last lamp
- **A tap:** You cut the wire you touch. Everything after it goes dark in the order the current would have reached it, words last and never too dim to read. Botch runs in and solders it, and his blob of solder stays shiny there.
- **Light:** Only what the current feeds gives light. No other lamp. So the picture is black, gold and whatever is awake.
- **Depth:** Low and close, like flying over a town at night: coils pass beside you as big as houses, far lights run together.
- **What makes it move:** Current has a front that moves along the real length of each wire, splits at joints and is shared out: the more it feeds, the dimmer.
- **The end:** The bulb comes on, and in its light you see the whole way back to the dog, still lying there. Botch lays a real wire beside him. Fetch gets up, shakes off sparks, and nothing goes out.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he lies down across the gap and is the wire. Not to be mixed up with ascii, bricks, fossil, origami, overworld, wok, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Keys fall into the sockets. CHIP makes one light; wait for CHIPMUNK and the bank of capacitors goes off and throws every part in the air.
- **crowd** (Magnet Mob): Sparks run in single file, split at joints marked x3 and +10, and arrive as a flood. The coil is the magnet: loose screws and resistors fly to it.
- **rim** (AFTERARC): A spark bounces inside a ring of copper, a curved contact slides round to catch it, crystals in tin cans crack.
- **grains** (Drizzl): Solder beads pour out of a tube, heap up, and slide when the board tips. Where they touch two wires, they join them.

## Levels

- **light**, build this one first: The board is painted once by its own code, in the dark and fully lit, as two pictures of four screens. A third small one says for every dot how far along the wire it is. One pass shows the lit picture where the current has been, with a white edge at the front. Eight parts and Fetch are cut-outs that pass close by. 0.4 million dots, one pass, nothing drawn when the front rests. Black with gold light is the strongest thing a cheap screen can show.
- **full:** As now, with the crack and light that comes only from the current.
- **still:** Lit and dark prints of each stop, the lit one uncovered by a moving mask.

## Speed today, on an M2

Nearly the whole frame is graphics: many parts with real light, then blur and glow over the full picture.

**Most expensive:** The blur for depth of field plus glow after 390,000 triangles: 14.5 ms, more than half a second on the Redmi.

Numbers of 29 December, phone size: no ready signal; script 2.3 / 3.4 ms; gap 16.7 / 18.3; 81 draws, 388k triangles, up to 136 and 481k; 62 shaders; frozen while loading 861, longest 463; script plus graphics 14.5 ms; 45 files, 275 kB; 3 canvases, 1.2 million dots

## Building it

- **Drawn today with:** A true 3D circuit board with a camera, depth of field and glow; the wires are found by the site's own route finder
- **Needs of its own:** A map of wire length for the whole board, taken from the routes that are already worked out; a lying Fetch with light in his seams.
- **Files that change first:** `glow.js`, `shade.js`, `board.js`, `scene.js`, `crew.js`, `step.js`, `hands.js`, `signal.js`
- **Watch out:** Before Fetch lies down the words at later stops would be dark: if somebody jumps there from the menu, the power must already be on.

## Done when

**Here, on any machine**

- [ ] Cut any wire: what goes dark is exactly what hangs behind it.
- [ ] Every list can be read with the current on and with it cut.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check autoroute` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Seven of eight people say that the dog is the wire.
- [ ] One frame costs under 1.5 ms of script on the M2 at the light level.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
