<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# fude

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 8. Shared parts: sheets, grid, flight, toys, levels.

The name is already land; it only has to be shown turning from writing into land.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 0 | 2 | 1 | 1 | 1 | 1 | 2 |

## Now

A valley drawn with a brush, black on cream paper, with the name lying in it as fields. Where you tap, a drop of ink lands and colour creeps out: green, blue, a stream, a mill wheel. Scrolling flies you through it, past a pavilion, a mill, paper boats and a big tree, up to a hill where they fly kites.

**Weak:** It opens as a drawing that stays still until you touch it or wait. There is no light at all: every place has the same paper glare. On a phone the upper half of every stop is blank paper with a list. At the first stop a thick black stroke lies right across PRANAV. The apps are the same black icon twice, on a swatch and on the drum.

**Keep:** The brushwork, the way ink creeps along the ditches first, the tree trunk that passes your face, the mill, the boats beside the posts, the kites.

**What was lost since 26 December, and what to give back:** Painting by hand is gone, rightly, and with it the answers to it (the bridge, the split rock). A tap now wakes a small spot; on Dec 26 the ink also ran ahead of your scroll. The studio picture is written in half a second instead of one and a half. On a wide screen the last line of each talk is now cut off by the lower edge of its scroll ('2025, San Jose'). Give back the slower writing (0c1b145d, yard.js) and let the ink run along the scroll again (fude.js).

## The idea

**One sluice gate opens, and the brushed letters turn out to be rice fields: water runs in, stroke by stroke, and each stroke fills with sky.**

- **First three seconds:** PRANAV GARG in thick black ink on white paper, seen straight from above, flat as calligraphy. Fetch digs at the edge of the P. A trickle runs in. The black stroke turns into a mirror with a cloud going through it, then the next bank gives way, and the next. At three seconds the paper tilts, and you are flying low over flooded terraces.
- **On the way down:**
  - Stop 1: the name of sky
  - Between: low over the water, your own shadow a crane, the reflected clouds going the other way
  - Stop 2: the talks: the pavilion upside down in the field before it, the right way up above
  - Between: rain, a thousand rings, the sky breaks up and heals
  - Stop 3: the job: the mill, the stream loud
  - Between: the old tree passes, blossom falls on the mirrors
  - Stop 4: boats with the posts, evening red in the water
  - Between: dusk, frogs, the first star is in the field before it is in the sky
  - Stop 5: the studio: the yard by lantern
  - Between: up the hill
  - Stop 6: the whole name, far below, full of stars
- **A tap:** A drop falls. A ring runs to the banks, the sky shakes, and rice comes up green where it landed. It is there for good, and grows a little every time you scroll.
- **Light:** The sky, and it is brightest where the land is flooded. One day passes from first stop to last. Paper stays paper, only the water shines.
- **Depth:** Grass blades and the tree trunk at your eye, the fields, hills in three washes, and all of it again downwards.
- **What makes it move:** Water runs downhill from field to field and has to fill one before it spills into the next.
- **The end:** Botch pulls the lowest gate. The stars run out of the letters one by one, and what is left from up here is black strokes on white paper, wet, with your green tufts in them.

## The apps

- **fall** (Word Game Pop): Letters written on drying sheets drop off the line. FLOW opens a ditch; wait for FLOWER and the bare tree bursts into blossom all at once.
- **crowd** (Magnet Mob): Ducklings! They paddle in a row through bamboo gates, +10 and x3, until the field is black with them. The magnet is a handful of grain: they all turn round.
- **rim** (AFTERARC): The moon's reflection bounces in a round pond, a crescent boat turns it back, lotus buds pop open.
- **grains** (Drizzl): Rice pours out of a sack on to a mat, heaps up, slides with a hiss, and runs in under the talks.

## Levels

- **light**, build this one first: Hills, pavilion, mill and tree are each painted once into a sheet and hung in space. The fields are one flat mask; the mirror is a painted sky, 256 by 512, slid by the camera and shaken by a small ripple grid. About eight sheets, 0.45 million dots, 40 moving strokes for the crew. Dropped first: grass, then the far hills' slide. Black letters filling with moving sky are a one-colour effect that needs no detail.
- **full:** As now with real mirrors: the scene drawn once more upside down, half size.
- **still:** Two pictures, ink and sky, wiped into each other stroke by stroke.

## Speed today, on an M2

Fine on the M2, some 250 ms a frame on the Redmi. 'Never ready' also means the shared reveal cannot tell when it may show the picture.

**Most expensive:** Tens of thousands of brush ribbons on top of each other, every one with its hairs worked out dot by dot, over 2 million dots.

Numbers of 29 December, phone size: never says it is ready; script 0.2 / 3.4 ms, 2.7 to 18 while scrolling; frame gap 16.7 / 32.8; up to 50 draws and 440,000 triangles; 16 shaders; frozen while loading 1379, longest 781 ms; script plus graphics 6.5 ms; 54 files, 206 kB; 2 canvases, 2 million dots

## Building it

- **Drawn today with:** A 3D valley drawn with ribbons of brush hairs and flat washes, woken by ink that creeps over a map
- **Needs of its own:** Order of fields along each stroke, and water that fills them; the tilt from page to valley without a cut.
- **Files that change first:** `fude.js`, `land.js`, `wash.js`, `wake.js`, `ride.js`, `yard.js`, `site.css`
- **Watch out:** If the mirror is prettier than the brush it stops looking like ink. Keep brush edges round every field.

## Done when

**Here, on any machine**

- [ ] No stroke crosses the name at the first stop.
- [ ] On 1280 by 800 every line of the three talks is whole.
- [ ] Rice grown by a tap at stop 1 is in the last picture.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check fude` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] At 0 seconds nobody could say it is not flat calligraphy, at 3 seconds nobody could say it is.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
