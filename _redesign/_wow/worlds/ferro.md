<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ferro

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 7. Shared parts: swarm, flight, toys, levels.

It has the best material and the least camera.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 2 | 2 | 0 | 1 | 2 |

## Now

The name in glossy black spikes standing on bright orange, with a bristling ball beside it. A tap makes a mound of spikes shoot up between the letters. Scrolling melts one word and pours the next, with a bomb, a lens, a target and a pen of the same stuff.

**Weak:** The name is already standing. Every stop is the same shot: word on top, object below, text under it, on one flat orange. On a phone the letters are small black fur and the spikes are lost. The pen leaves the screen after two letters. The last object is a spiky cushion that means nothing.

**Keep:** Orange and black, one of the strongest posters of all. The way a word breaks into drops and stands up again. The bomb that throws the word apart.

**What was lost since 26 December, and what to give back:** The first word used to rise out of puddles; give that back (liquid.fill = 0 in step.js at 0c1b145d). Holding a finger to pull the letters is rightly gone.

## The idea

**You are the magnet. The view sinks to the sheet, and every spike on it stands up, leans towards you and follows you as you pass.**

- **First three seconds:** A black puddle, flat as a mirror. Something comes nearer. One dimple, then a ring of seven, and in one instant the whole puddle bristles and is the name.
- **On the way down:**
  - Stop 1: the name from above, combed by a slow pull from side to side.
  - Between: the view tips and drops until you fly a hand's width over the spikes, which rise and nearly touch the glass.
  - Stop 2: the studio. Botch and Fetch are puddles with eyes that bristle when you come.
  - Between: the spikes behind you fall flat one row after another.
  - Stop 3: the day job: the word seen from the side, a black mountain range.
  - Between: up and over, the field weakens, all of it runs like oil.
  - Stop 4: the talks, rings that travel out from the middle, one a talk.
  - Between: a single drop rolls ahead and gathers the others.
  - Stop 5: posts, lines of short spikes like combed fur.
  - Between: everything black on the page is running to one place.
  - Stop 6: the ball.
- **A tap:** A pulse of the field: a ring of tall spikes runs out from your finger through the letters and the word bounces in its shape. A few drops are thrown off and stay where they land.
- **Light:** One strip lamp that travels with you, so the shine runs along every spike.
- **Depth:** Tips out of focus right at the lens, the word in the middle, orange haze behind.
- **What makes it move:** This is real: below a certain field the liquid is a mirror, above it spikes jump up all at once, always in a pattern of six. They point along the field.
- **The end:** Every drop the page has used flows into one ball as wide as the screen. You come too close, it leaps at the glass, and for a second the spikes pressed flat against it spell the name backwards, then forwards. The field lets go: a flat black puddle.

## The apps

- **fall** (Word Game Pop): The letters are iron tiles that sink in the puddle. IRON clanks; wait, and IRONIC falls and nothing at all happens, then the bomb goes.
- **crowd** (Magnet Mob): Made for this world. The crowd is drops rolling through steel rings marked +10 and x3; tap and the name itself is dragged across the sheet.
- **rim** (AFTERARC): The ball is a steel bearing in a ring of spikes, the paddle a tall wave that runs round it, the crystals droplets that shatter.
- **grains** (Drizzl): Iron filings pour in black, rust and silver, stand up along the field and slide when it turns.

## Levels

- **light**, build this one first: Spikes become up to 1,500 painted cones in one draw, each leaning by one sum, with a fixed highlight that slides. The sheet is flat orange with one round shadow. No drop worked out by rays, no blur, half a million dots. It may look even stronger: flat orange, black points, one gloss.
- **full:** Real spikes in height and light, near tips out of focus.
- **still:** The name in spikes as a picture, a CSS highlight sweeping over it, puddle to spikes in eight baked steps.

## Speed today, on an M2

Light for the processor and very heavy for the card: 18 ms a frame on the M2. The drop is found step by step for every dot, then shaded, blurred four times and finished.

**Most expensive:** The hanging drop, and the first time each new word is laid out.

Numbers of 29 December, phone size: first picture 1499 ms; script 1.3 / 7.8 ms; gap 16.7 / 166.7 ms; 15 draws, 1,746 triangles, 24 shaders; frozen loading 214 ms; scroll script 2.2 / 26.8 / 259 ms, frozen 326 ms, longest 261; whole frame 18.3 ms; 38 files, 113 kB; 1.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: a few thousand spikes with weight, moved in script, turned into a height map, then lit; the hanging drop is worked out ray by ray
- **Needs of its own:** A field with the camera as its source, and the cone painter.
- **Files that change first:** `step.js`, `places.js`, `field.js`, `light.js`, `liquid.js`, `hands.js`
- **Watch out:** A fast low flight over sharp things can make people dizzy: keep the horizon level and the speed gentle.

## Done when

**Here, on any machine**

- [ ] The first picture is the flat puddle, and three seconds later the name stands.
- [ ] The spikes near the middle always point at the viewer.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ferro` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Whole frame under 8 ms on the M2.
- [ ] Nobody needs the Studio title to tell the four apps apart.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
