<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# peloton

**Rebuild.** By Codex. Score today 5 of 20. Size L. Order: wave 4. Shared parts: sheets, swarm, flight, toys, levels.

The riders are the best thing Codex drew here, and there are only three of them on one stop out of five.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 0 | 0 |

## Now

Three big cyclists sprint under a yellow arch with the name on it, and their legs really pedal. A tap makes one break away. Then come a mountain railway, a wheel test, a small oval track from above and a gold medal over a podium.

**Weak:** A bunch of three is no peloton. The mountain and the track stop are as good as still: half a percent of the picture moves. The five pictures share nothing, they are cut off with a straight edge and stacked. The medal and the W icon are clip art.

**Keep:** The riders with their true pedal stroke, the overtaking on a tap, the loud poster colours, the numbered talk strips.

## The idea

**A photo-finish camera sees one thin line and prints time instead of space. Sixty riders race into that line and come out as a print, and the print reads PRANAV GARG.**

- **First three seconds:** A white line stands in the middle of the screen. The bunch roars in from the right. As each wheel crosses, the left half is printed line by line, wheels bent into eggs, the road turned to pure stripes, and out of sixty shirts comes the name.
- **On the way down:**
  - Stop 1: Live race on the right, the print of it running off to the left.
  - Between: You drop back into the bunch, wheels and elbows a hand away.
  - Stop 2: From a helicopter the bunch is a coloured ribbon on the hairpins. The talks are its roadside signs.
  - Between: Downhill through a tunnel, lamps whipping past.
  - Stop 3: Botch leans out of the team car with a wheel. Fetch runs in front and all sixty shelter behind him.
  - Between: Side wind. The bunch fans out across the road by itself.
  - Stop 4: The track at night. Five laps, five posts, a bell before the last.
  - Between: The final kilometre.
  - Stop 5: The white line again, and this time you cross it.
- **A tap:** The rider next to your finger attacks. The bunch stretches, chases and swallows them. The print keeps it as one long drawn-out bicycle.
- **Light:** A low sun behind the riders throws their shadows ahead over the road, and flashes go off at the line, soft and never more than three a second, like the lamps in the tunnel.
- **Depth:** Shoulders and spokes brush past, the bunch fills the middle, the mountains hardly move.
- **What makes it move:** Each rider keeps to the wheel in front. Out of the wind it is easy, in front it is hard, so the leader tires and drops back, and a touch of the brakes runs through the bunch as a wave.
- **The end:** Your whole visit comes out of the camera as one print, from the first stop to the last with every attack in it. The name is there, and Botch, Fetch and you cross in the same thin line.

**Keep it apart from its neighbours:**

- Speed and spin make the picture: here, a camera that sees one line prints time. Not to be mixed up with midway, kinegram, redline, planisphere ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters roll in on disc wheels and stack at the line. RACE is one bell; wait for RACER and the finish arch goes up in ribbons.
- **crowd** (Magnet Mob): The bunch itself rides through arches marked +10 and x3 until it fills the road. The magnet pulls every steel bike to it.
- **rim** (AFTERARC): The ball bounces inside a spinning wheel, the paddle is the brake block on the rim, the crystals are reflectors.
- **grains** (Drizzl): Coloured chalk dust that fans throw on the mountain. It banks up in the bends and slides when you speed up.

## Levels

- **light**, build this one first: The print is the cheap part: about four new lines of dots a frame, so that the name is out in three seconds, the rest only slides. Twenty riders, each a sheet of eight pedal poses, half height. Road and sky are two still strips. Shadows go first. The stripes and bent wheels look the same on any phone.
- **full:** Sixty riders in six drawings and ten colours, long shadows, crowd, a sharp print.
- **still:** A finished print of the race, made by the same code, sliding slowly to the left.

## Speed today, on an M2

Smooth on the M2. The backgrounds and the riders of the next stop are painted on arrival, a jolt at every stop on the weak phone.

**Most expensive:** Building the next stop while the finger moves.

Numbers of 29 December, phone size: first picture 1062 ms; script 0.9 / 2.5 ms; gap 16.7 ms; frozen while loading 128 ms; scrolling: 95th 8.1, worst 98 ms, frozen 249, longest 100 ms; 70 canvases, 3.3 million dots; 34 files, 119 kB

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 70 cut-outs painted once
- **Needs of its own:** The line camera: copy the line under the white stripe into a long strip, about four times a frame, each with the riders a little further on. The name is mixed into the shirts only there.
- **Files that change first:** `scene.js`, `sprint.js`, `riders.js`, `cycles.js`, `summit.js`, `velodrome.js`
- **Watch out:** People may not see why half of the picture is odd. The white line must be plain and the first wheels must cross it slowly.

## Done when

**Here, on any machine**

- [ ] Within three seconds the name can be read in the print and nowhere in the live half.
- [ ] A tap leaves a mark in the print that is still there ten seconds later.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check peloton` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The bunch never overlaps badly or freezes in one minute of watching.
- [ ] On the Redmi A7 the opening holds 30 frames a second.

**After building:** new score, date, and what was not tested.
