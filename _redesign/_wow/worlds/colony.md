<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# colony

**Lift.** By Claude. Score today 14 of 20. Size L. Order: wave 12. Shared parts: swarm, grid, sheets, flight, toys, levels.

Alive like few others; it needs one thread through the whole tour and less card.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 2 | 2 | 1 | 1 | 1 | 2 |

## Now

The name on bare soil, written by hundreds of ants that each carry a green leaf. Scrolling lowers the camera to their height, follows the trail, goes down into the nest and up again, and ends in a golden evening full of winged ants.

**Weak:** White cards cover up to half of a phone. The nest is not ready when you arrive: at the day job there is a brown panel with a small flat drawing of ants, on phone and desktop. The card of the trail has an empty line on top. Nothing holds the ten places together except the subject. The apps are the icon in coloured sugar, being carried off, which is almost right.

**Keep:** The name in leaves, the view at ant height, the sugar that is really carried away, the wedding flight.

**What was lost since 26 December, and what to give back:** Visible: the way between the stops is nearly halved (stops 230 to 130 percent of the window), so you jump instead of travel. Give back assets/site/site.css (.stop heights). The flat stand-in drawing appeared and is seen too often.

## The idea

**The name walks. Letter by letter the leaves march down the hole, the colony lives on them, and at the end the name comes out of the ground with wings.**

- **First three seconds:** Bare soil. From all four edges ants stream in with leaves; in three seconds the crowd falls into step and stands as PRANAV GARG, swaying.
- **On the way down:**
  - Stop 1: the name.
  - Between: the first letter breaks into a line, you drop to the ground and walk behind it, leaves like green sails overhead.
  - Stop 2, bio: the hole, seen from the edge. Down.
  - Stop 3, job: the leaves are chewed into the white garden; you can still read a pale P in it.
  - Stop 4, talks: the nursery, white pupae in rows.
  - Stop 5, studio: the surface, the sugar.
  - Between: a gap in the ground. Ants hook their legs together, build a bridge, and you cross on their backs.
  - Stop 6, posts: up a green stem.
  - Stop 7, links: evening.
- **A tap:** A crumb of sugar falls where you touch. The nearest ants turn, others follow, a new road appears and stays for the visit.
- **Light:** The low sun outside, only its shaft in the hole below, gold through wings at the end.
- **Depth:** Grass blades and leaf edges brush past the lens.
- **What makes it move:** Each ant follows the scent in front and leaves some of its own; roads grow from that alone.
- **The end:** Thousands of winged ants boil out of the soil, and for two seconds against the sun they are PRANAV GARG again. Then they scatter, and one lands and digs.

## The apps

- **fall** (Word Game Pop): Ants carry sugar letters in. Tap takes ANT; wait, and ANTLER arrives on the horns of a stag beetle who ploughs through everything.
- **crowd** (Magnet Mob): The column runs under twig arches x2 and x3 and swells. A dropped fruit is the magnet: every ant on the page comes. Lift it and they flood back.
- **rim** (AFTERARC): A dew drop rolls inside a ring of small mushrooms, an ant with a bent leaf runs round the rim as paddle, sugar crystals burst.
- **grains** (Drizzl): They dig: crumbs of black, red and yellow soil are thrown out and heap up as a cone in layers that slides when you scroll.

## Levels

- **light**, build this one first: Soil, garden and stem are baked pictures. An ant is a flat cut-out: 8 directions by 6 steps, 700 of them in one call, a dark smudge as shadow. Scent grid 64 by 128, twice a second. Near leaves are three big blurred cut-outs that slide past. Seen from above this still reads as a living name. Leaves on far ants go first.
- **full:** Steering in a small grid of scent; ants in one call; 300,000 triangles.
- **still:** Four baked places; a strip of walking ants runs along the edge of the words in CSS.

## Speed today, on an M2

Script steers every ant and every leg, 768,000 triangles are drawn twice for the shadows, then blurred.

**Most expensive:** Ants as full models with script for each one.

Numbers of 29 December, phone size: first picture 2079 ms, whole scene lit after 5 to 6 s with six copies open; script 12.6/37.5 ms; load frozen 902 ms (longest 100); scroll script 0.8/22.7/73 ms, frozen 879 ms (longest 74); 399 draws, 767,680 triangles at most; one frame 21.3 ms; 45 files, 327 kB

## Building it

- **Drawn today with:** 3D (three.js): thousands of copies of modelled ants, soil, grass and nest rooms, one camera on a rail, lens blur
- **Needs of its own:** Scent roads; the bridge of linked ants.
- **Files that change first:** `colony/assets/site/tour.js`, `colony/assets/site/ants.js`, `colony/assets/site/nest.js`, `colony/assets/site/site.css`
- **Watch out:** Two crowds in the shape of the name must be readable for a full second each on a 390 dot wide phone.

## Done when

**Here, on any machine**

- [ ] The name forms out of walking ants within 3 s.
- [ ] No card is taller than 40 percent of a phone screen.
- [ ] No flat drawing is ever seen in place of the nest.
- [ ] A road made by a tap is still there on the way back.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check colony` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
