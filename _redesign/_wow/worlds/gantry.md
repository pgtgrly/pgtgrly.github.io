<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# gantry

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 5. Shared parts: sheets, flight, lamp, swarm, toys, levels.

The drawings are good, but it is seen from the one side where a crane is not exciting.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 1 | 1 |

## Now

The name stands on two rows of freight boxes at a turquoise harbour, the V still hanging from an orange crane. Below come Botch and Fetch at a small crane, a tug, a mail train on a bridge, and a lighthouse at night, each above a list. A tap lowers the V, sounds the horn, moves the train or turns the light.

**Weak:** On the fast Mac it runs at about 5 pictures a second, so nothing can feel heavy or smooth. The stops are toys on a flat sea, all from the same side, with empty water between them. A harbour is about size and weight, and nothing on the page is big, falls or lands.

**Keep:** The letters painted on ribbed steel, the V on its ropes, the colours, the tug, Botch at the levers, the beam of the lighthouse.

## The idea

**You stand on the glass floor of the crane's cab and look straight down. Far below, ten box roofs spell the name. One lets go of the ground and falls up at you, bigger and bigger, until its roof is the page.**

- **First three seconds:** Straight down, morning. A yard like a carpet of coloured roofs, people as small as crumbs, a gap in the name. A box slides out from under your feet, the V on its roof, sinks away on four ropes, smaller and smaller, and drops into the gap. Clunk. The whole cab shakes. PRANAV GARG.
- **On the way down:**
  - Stop 1: the name far below, and the shadow of your own crane across it, with someone waving in the shadow of the cab.
  - Between: scroll is the winch. A roof comes up at you, turning a little, the ropes groan.
  - Stop 2: the roof is the panel: the studio. Botch at the levers, Fetch running over the roofs down there.
  - Between: it drops back. The cab rolls out over the edge of the quay, and the ground is gone: black water, gulls flying under you.
  - Stop 3: a tug far below pulls a white line behind it; up comes the box with the talks.
  - Between: rails slide in underneath, a train runs through the picture.
  - Stop 4: five wagon roofs, five posts.
  - Between: the shadows get long, turn, and swallow the yard. Lamps.
  - Stop 5: night, the loaded ship, the links.
- **A tap:** A box drops from right under your finger. It falls for a whole second, gets tiny, bangs, throws up dust and gulls, and stays where it lands.
- **Light:** Low sun. From above you only see how high a thing is by its shadow, so the shadows do the drawing, and they turn round every box like the hand of a clock as you scroll.
- **Depth:** Ropes and hook in front of your eyes, gulls half way, the ground fifty metres down.
- **What makes it move:** A box on fifty metres of rope is a slow pendulum. It swings out when the cab stops and turns on its ropes. A fast scroll makes it swing more.
- **The end:** The ship sails with the name on its deck, and with every box you dropped. The beam of the lighthouse passes over it, and for that second you can read it again.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, looking down is the start, and one of the boxes comes up at you. Not to be mixed up with daemons, badlands, atlas, overworld, outbreak, groove ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are box roofs set down on one stack. LIFT goes up one floor; wait for LIFTOFF and the cab shoots into the sky and the whole harbour shrinks to a stamp.
- **crowd** (Magnet Mob): Dockers, only orange helmets from up here, run through lanes painted +10 and x3 and fill the quay. The magnet plate on the hook picks up every box in the yard at once.
- **rim** (AFTERARC): A buoy bounces in the round turning basin, seen from above. A tug with a curved bow is the paddle, the crystals are blocks of ice.
- **grains** (Drizzl): The grab opens over the ship: grain, coal, sulphur and salt pour into the hold, make cones, and slide when the ship leans.

## Levels

- **light**, build this one first: From straight above everything is flat, which is a gift: the yard is one baked picture, the boxes are 60 textured plates in one draw, every shadow is one dark slanted shape whose length and direction are two numbers. About 0.45 million dots, no overdraw to speak of. People go first, then gulls. A box that grows from a crumb to the whole screen needs nothing but size.
- **full:** Real boxes with height, long rope, 2,000 roofs, people and gulls, water with a wake.
- **still:** The yard from above; one roof grows over it with a plain CSS scale.

## Speed today, on an M2

About 5 pictures a second on the M2. The cause is one word in a shared file: a paper pattern kept in slow memory and laid over the picture in every frame. Without it the world ran at 60.

**Most expensive:** That paper pattern, laid over the whole sea in every frame.

Numbers of 29 December, phone size: first picture 1356 ms; script 1 / 24 ms; gap 200 / 466.6 ms; 122 paint calls a frame; frozen while loading 2287, longest 425 ms; scrolling: script 1.9, worst 214 ms, gap 95th 233.3 ms, frozen 15537, longest 246 ms; 19 canvases, 6.4 million dots; 30 files, 100 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): printed boxes, crane, ship, train and lighthouse moved as pieces over a sea of painted ripples
- **Needs of its own:** A new set of drawings from above (roofs, ship, train, tug, crane, Botch and Fetch), and one rule for shadows from height and hour.
- **Files that change first:** `../_base/assets/site/paintbox.js`, `scene.js`, `quay.js`, `crane.js`, `loading.js`, `tug.js`, `mail.js`, `water.js`
- **Watch out:** Looking straight down is hard to read in the first second. The shadows and the crumbs of people must say 'height' at once. Slow moves only: this view can make people dizzy.

## Done when

**Here, on any machine**

- [ ] A tapped box can be found on the ship at the end.
- [ ] The panel text stays still while the box under it sways.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check gantry` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First, whatever else happens: 60 pictures a second on the M2 after the pattern is fixed.
- [ ] Somebody new says 'I am looking down' within two seconds.

**After building:** new score, date, and what was not tested.
