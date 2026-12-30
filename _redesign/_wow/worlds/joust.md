<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# joust

**Rebuild.** By Codex. Score today 4 of 20. Size L. Order: wave 3. Shared parts: sheets, flight, swarm, toys, levels.

A joust is one enormous blow, and here nobody gets hit.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |

## Now

A red banner with the name hangs over a tournament field where two small knights trot. A tap makes them ride past each other. After that a knight, a shield, a scroll and a helmet float over a darkened copy of the same field, each above a framed card.

**Weak:** Four of five stops are one clip-art object on the same dim background. The sun, dimmed, becomes a grey disc behind every figure. On the phone the knights are thumb-sized and never touch: there is no blow. The old letters make the name read as Pranau.

**Keep:** The horse and its gait, the knights, the striped tents, and the starling who lives in the helmet.

## The idea

**You are inside the helmet. The name is sunlight coming in through its breathing holes, and through the slit a rider is coming straight at you.**

- **First three seconds:** Dark. Clang. A hole opens in black steel and a ray of sun comes in. Botch hammers on from outside, clang by clang, until the holes read PRANAV GARG.
- **On the way down:**
  - Stop 1: Black steel, the name in points of sun, a bright slit above it with tents, crowd and one tiny rider at the far end.
  - Between: The drum starts. The slit bobs with the gallop and the rays swing across the steel.
  - Stop 2: He passes with a bang, splinters fly past the slit, and you turn at the end of the field. The talks are cut in the lit steel below.
  - Between: The slit is dented and the picture tilts.
  - Stop 3: The studio. Botch fills the slit, knocking the dent out. Fetch jumps up with a new lance in his mouth.
  - Between: Trumpets, flags swing close past the slit.
  - Stop 4: A herald holds up the roll of honour, five lines for five posts.
  - Between: The last charge. The rider grows until his shield is all you see.
  - Stop 5: The blow lifts the helmet off and daylight fills the whole screen for the first time.
- **A tap:** Botch strikes where you tapped. A new hole opens and its ray stays with you for the rest of the visit.
- **Light:** One sun outside. It enters only by the slit and the holes, and its bright bar slides over the words as the horse turns.
- **Depth:** Steel at your nose, dust in the rays, the field and rider outside.
- **What makes it move:** The head bobs on a spring behind the horse. Splinters fly and drop. The light spots land where the sun really would put them.
- **The end:** The helmet lies in the sand and the low sun shines through it, so the name lands on the tent wall in spots of light, with every hole you made. The starling moves in.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, sun through the holes of a helmet, on the inside, close to your eyes. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are tin plates that drop on the edge of the slit. LANCE is a poke; wait for LANCER and the lance goes to splinters.
- **crowd** (Magnet Mob): Squires run between tent poles marked +10 and x3. The magnet pulls swords, pots and the rivets of your own helmet.
- **rim** (AFTERARC): The ball bounces inside a round shield, the paddle is the hand guard of a lance, the crystals are its jewels.
- **grains** (Drizzl): Coloured sand pours in through the breathing holes, piles up inside the helmet and slides as you gallop.

## Levels

- **light**, build this one first: Only the slit moves, about a quarter of the screen, so 0.12 million dots a frame. The steel is one still picture with a bright bar slid over it, the rays are one soft sheet. Rider and horse are six cut-outs that grow. Dust goes first. A bright slit in the dark is as strong as on a big phone.
- **full:** Rays with dust, a crowd that rises, splinters, a full field of tents and flags in the slit.
- **still:** Steel with lit holes, a long picture behind the slit that slides sideways, a glow that comes and goes.

## Speed today, on an M2

Light for a 2D world. Each figure is a few hundred curves drawn again every frame.

**Most expensive:** The two knights and horses, redrawn line by line.

Numbers of 29 December, phone size: first picture 1046 ms; script 1.6 / 2.7 ms; gap 16.7 ms; frozen while loading 193 ms; scrolling: 95th 5.7, worst 9 ms, never frozen; 3 canvases, 2.3 million dots; 30 files, 90 kB

## Building it

- **Drawn today with:** One flat 2D canvas over a stage picture painted once, with the figures drawn anew each frame
- **Needs of its own:** A slit that shows the outside scene, and light spots thrown through the holes.
- **Files that change first:** `scene.js`, `court.js`, `knight.js`, `court-games.js`, `visor.js`
- **Watch out:** Bobbing can make people sick, so it stays small and stops when the page rests. The dark must not feel empty. The daylight at the end comes up over half a second and is a picture, never plain white. Heliostat also writes the name in spots of sun: here they stay few and soft, on cloth, with the helmet that throws them in view.

## Done when

**Here, on any machine**

- [ ] The words on steel keep 4.5 to 1 while the bright bar passes.
- [ ] A hole made by a tap at the top is still there at the end.
- [ ] At the light level less than a third of the screen is drawn again while the horse runs.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check joust` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says within five seconds that they are inside a helmet.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
