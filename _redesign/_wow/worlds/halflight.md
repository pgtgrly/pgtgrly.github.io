<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# halflight

**Lift.** By Claude. Score today 14 of 20. Size L. Order: wave 10. Shared parts: sheets, levels, toys, flight.

The picture is already one of the most beautiful of all, and it only lacks the moment in which a drawing comes true.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

A village square where the light decides what things are made of. In the shade the wall, the people and the name are pencil. Where the sun lies they are plaster, cloth and stone. In the evening everything turns to thick paint, and the last stop is a lit wall at night. A tap throws a patch of light on the drawing.

**Weak:** The best idea of this world is never shown as an event: things are drawn on one side and real on the other, but nothing is seen to change over. The patch of light wanders across the name without causing anything. A tap changes 5 to 14 percent of the picture. Botch and Fetch stand still by the cart. On a phone the last line of the studio's card sits on the title of the app, and half way out of the posts the words are cut off at the edge.

**Keep:** The pencil strokes that follow each surface, the slanted edge of sun across the talks, the café people, the painted evening, the carved letters, the cat on the sign, the birds that sing on the wall.

**What was lost since 26 December, and what to give back:** The patch of light no longer follows you, it goes where you tap, which is right. The flights between stops are 40 percent shorter, so the square feels smaller. Give those back: 0c1b145d, halflight/site.css.

## The idea

**Botch sketches a dog on the shaded wall. The edge of the sun slides over the sketch, and Fetch jumps out of it, ivory and teal, and lands on the stones.**

- **First three seconds:** The whole square is pencil on cream paper, still being drawn: the last strokes of the name go in. A cloud moves off. The edge of the sun runs along the wall from the left, and letter after letter turns from hatching into carved stone, with a small fall of plaster dust at each.
- **On the way down:**
  - Stop 1: the name, half stone and half drawing, the edge standing in the middle
  - Between: Botch walks ahead with his pencil and draws what is missing, a lamp, a chair, the dog
  - Stop 2: the studio: the sun reaches the dog and he jumps; the cart gets its colours
  - Between: you pass close behind the tree, its drawn leaves turn green over your head
  - Stop 3: the job and the talks, the slanted edge lying across them
  - Between: evening, the pencil gives way to thick paint
  - Stop 4: the posts under the lamp
  - Between: lamps come on, and each makes real what stands under it
  - Stop 5: the name by night
- **A tap:** A round of sun lands where you tap and whatever is drawn there comes true: a bird flies off, a door opens, a flower pot grows. It stays true for the rest of the day.
- **Light:** One sun with one edge, and the edge is the whole story. It falls across the words too: the paper behind them goes from sketch to sunlit card.
- **Depth:** Leaves and an awning pass close by, the square stands in the middle, the tower and the clouds move slowly behind.
- **What makes it move:** A cloud's edge moves at one steady speed over everything, up walls and over people, so its line bends with each shape it crosses.
- **The end:** At night the lamps go out one by one and everything turns to pencil again, the name too. Only what you tapped true stays in colour. Fetch lies down in his patch of light, and Botch draws a sun for the morning.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, what is sketched in the shade is real when the sun reaches it. Not to be mixed up with windhorse, banknote, cave, erased, platformer, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter bricks fall over the cart as drawings and turn to painted wood where they cross the sun. HALF is one knock; wait for HALFWAY and the whole awning springs open in colour.
- **crowd** (Magnet Mob): Pencil people run through two arches, +10 and x3, and come out in colour. The magnet is a mirror in Botch's hand: every pigeon and every loose sheet in the square flies to its spot of light.
- **rim** (AFTERARC): The spot of sun itself bounces inside the ring of the tower clock, an awning bent like a crescent slides round to catch it, window panes shatter.
- **grains** (Drizzl): Pencil dust pours grey from the shady side and lands as coloured sand in the sun, in a heap that slides.

## Levels

- **light**, build this one first: Every stop is made once into two pictures of 720 by 900 dots, the drawn one and the real one, plus a rough depth picture. One pass shows the one or the other on each side of the moving edge, bent by the depth. That is two or three lookups for each dot and exactly the same event. People and dog are small cut-outs, in both versions. Made while you read, never while you scroll. Dropped first: leaves in the wind, then the cloud shadows on the ground.
- **full:** As now, with the travelling edge and the drawing that comes true.
- **still:** The drawn picture with the real one on top of it, and a slanted mask that moves with the scroll.

## Speed today, on an M2

Heavy. 20 ms for a frame on the M2 means it already misses 60 pictures a second there, and it stands still for almost three seconds while loading. On the Redmi that would be about twenty seconds with the page stuck.

**Most expensive:** Half a million triangles of walls, pencil strokes and paint dabs, drawn again in every frame, with fresh shadows from the sun and from the patch of light.

Numbers of 29 December, phone size: first picture 4746 ms; script 8.9 / 14.4 ms, while scrolling 9.5, worst 25; script plus graphics 20 ms a frame; 248 draws, up to 306; 493,000 triangles, up to 780,000; 16 shaders; frozen while loading 3647, longest 2812 ms; none while scrolling; 3 drawing surfaces, 4.5 million dots; 51 files, 153 kB

## Building it

- **Drawn today with:** True 3D (WebGL): a village square drawn with pencil strokes in the shade and with paint in the sun, real shadows
- **Needs of its own:** Making each stop into a drawn and a real picture with the world's own code, and a sketch of Fetch whose lines match the real dog at the moment he jumps.
- **Files that change first:** `scene.js`, `light.js`, `draw.js`, `cast.js`, `crew.js`, `wares.js`, `site.css`
- **Watch out:** The world latecolour lets colour run after a drawn town. Here it must stay one edge of real sunlight that also changes what things can do, never a wave of colour.

## Done when

**Here, on any machine**

- [ ] At rest and with nothing alive in view no frame is drawn.
- [ ] At 390 by 844 no word is cut off at any place of the scroll, and the lines of the studio card do not touch.
- [ ] A thing made true by a tap is still in colour at the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check halflight` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says without help that the sun makes the drawings real.
- [ ] The light level holds 30 pictures a second on the Redmi A7.
- [ ] The dog's jump is on the screen for at least one second at normal scrolling.

**After building:** new score, date, and what was not tested.
