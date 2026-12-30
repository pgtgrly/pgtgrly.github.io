<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# planisphere

**Lift.** By Claude. Score today 8 of 20. Size M. Order: wave 2. Shared parts: lamp, sheets, swarm, levels, toys.

It is beautiful and true, and nothing happens in it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 1 |

## Now

The name stands in star dust across the true night sky over Bangalore. Botch looks through a telescope, Fetch sits by a lantern. Scrolling moves the night on: constellations as engraved animals, talks under the sky of the city they were given in, the pole star of other ages, and star trails at dawn.

**Weak:** Nine stops, and most are the same dark picture with a heading and a list. Between 0.2 and 7 percent moves. For the first seconds the ground is missing and the sky ends in a green haze. Botch and Fetch only come into view between the stops. The last stop, the trails, is the quietest.

**Keep:** The real sky and hour, Botch at the telescope by lantern light, the grass, the lion and the bull, the line at the bottom that says when and where, the trails.

**What was lost since 26 December, and what to give back:** The stars used to drift together into the name; now it is there at once. The nights between stops are a third shorter and an app changes in 0.44 instead of 1.5 seconds. Give back the gathering (0c1b145d, planisphere.js and written.js).

## The idea

**At the end the shutter stays open for the whole night. The stars draw circles round the pole, and Botch runs through the dark grass swinging his lantern: the streak he leaves reads PRANAV GARG.**

- **First three seconds:** A small warm island: tent, telescope, lantern, black above it. Botch turns the lantern down. Your eyes get used to the dark: ten stars, a hundred, then thousands, the Milky Way, and last of all the faint dust between them, which is the name.
- **On the way down:**
  - Stop 1: the name overhead, the two of them below, always in view on a phone
  - Between: the sky wheels, the ground stands still, the tent's shadow turns
  - Stop 2: the day job under the lion
  - Between: a satellite crosses and goes out
  - Stop 3: the studio; the telescope shows what the app is
  - Between: the horizon tips, another city's lights come up
  - Stop 4: the three talks, one after another, each under its own sky
  - Between: the Milky Way sets behind the tree
  - Stop 5: the posts, read by lantern
  - End: first light, the open shutter, the name on the meadow
- **A tap:** A shooting star comes down where you tap and lights the grass for a moment. It stays on the plate: at dawn each one is a white scratch across the circles.
- **Light:** One lantern, warm, near the ground. Out, the sky appears; swung, it writes. Dawn is the second light and ends the picture.
- **Depth:** Grass blades close to your face, the camp, the lake, the hills, then nothing until the stars.
- **What makes it move:** Everything above turns about one still point. Faint things can only be seen when bright ones are out.
- **The end:** At the start the lamp had to go out so that the name could be seen. At the end the lamp writes it.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, one lantern, one long exposure, one unbroken streak. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, workshop, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).
- Speed and spin make the picture: here, the sky turns, and the shutter stays open. Not to be mixed up with midway, kinegram, redline, peloton ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Meteorites with letters fall hissing into the meadow and stack. ORB is a spark; wait for ORBIT and the pile takes off.
- **crowd** (Magnet Mob): Fireflies stream out of the reeds through gaps between the trees marked +10 and x3. The magnet is the lantern: every one of them comes to it.
- **rim** (AFTERARC): The Moon bounces inside a circle of star trails, the telescope's tube swings round it as the paddle, bright stars burst into meteors.
- **grains** (Drizzl): The Milky Way runs down through the notch in the hills like sand and heaps up on the grass. Scroll tips the horizon.

## Levels

- **light**, build this one first: The sky is one baked picture that turns, 300 live stars on top, three black cut-outs for grass, camp and hills with a second, lamp-lit version that is faded in. The trails cost nothing: the same sky drawn over itself without wiping. One pass at half size. Dropped first: the reflection in the lake, then the engraved animals' shimmer. Black shapes under a turning sky are strong on any screen.
- **full:** As now, with the open shutter: each frame is added to the last at a quarter of the size.
- **still:** Three pictures: dark, stars, trails with the name, faded over each other.

## Speed today, on an M2

The sky is painted again for every dot in every frame although it only turns, and the grass is hundreds of thousands of triangles.

**Most expensive:** The painted sky (Milky Way, haze, water) over the full screen.

Numbers of 29 December, phone size: first picture 1558 ms; script 0.6 / 1.1 ms, 2.4 to 20 while scrolling; frame gap 16.7 / 49.9; 5 draws, up to 26; 175,637 triangles, up to 648,533; 30 shaders; frozen while loading 824, longest 442; script plus graphics 15.2 ms; 61 files, 300 kB; 21 canvases, 3.2 million dots

## Building it

- **Drawn today with:** A real star catalogue drawn as points over a painted sky, with 3D grass, hills, tent and robots built piece by piece
- **Needs of its own:** The open shutter, and Botch's run along the letters.
- **Files that change first:** `planisphere.js`, `ground.js`, `written.js`, `crew.js`, `crossing.js`, `stage.js`, `index.html`
- **Watch out:** The run must be legible: he has to write big, slowly enough, and the camera must be above the grass.

## Done when

**Here, on any machine**

- [ ] Botch and Fetch are in the picture at four of the six stops on a phone.
- [ ] The lantern's name can be read at 390 wide within five seconds of reaching the end.
- [ ] Three taps leave three scratches at dawn.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check planisphere` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody can tell the lantern going out from the page loading slowly.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
