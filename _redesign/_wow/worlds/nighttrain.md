<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# nighttrain

**Lift.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 2. Shared parts: lamp, sheets, flight, toys, levels.

It has the best mood of all the worlds and no event in it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 2 | 1 | 1 | 2 | 1 | 1 |

## Now

You sit in a train at night. The name is written by a finger in the breath on the window, it drips, and lights go by behind it. Scrolling takes you through short tunnels to a yard full of wagons, a halt in the rain, a bunk with a sleeping village outside, the dining car, and the last window at sunrise.

**Weak:** The name simply hangs there when you arrive. The one thing everybody remembers from a train, another train beside you, is already built, and comes so late that nobody meets it. The places are six sets with a black wall pulled across between them, not one train. On a phone less than one percent of the first picture moves. And a quick scroll to the end stands still for five seconds at a time.

**Keep:** The glass with its drops, the lights out of focus, the lamp you can turn off, the clock with your own time, the windows lit in the village, and the last picture: Botch and Fetch at the rear window with the rails running away.

**What was lost since 26 December, and what to give back:** Taken: writing on the glass with your finger; a tap now wipes a small patch. The ride between two stops is 155 percent of the screen instead of 190. Given: china for the apps. Give the length back (site.css of 0c1b145d) once there is a train to walk through.

## The idea

**A second lit train draws level. For a few seconds you both go equally fast, and the whole world stands still between two windows. Somebody over there reads the name, breathes on her glass and writes back.**

- **First three seconds:** Black, and the wheels, for those who have the sound on. Then a train comes the other way: one long band of light runs across the wet pane from right to left, and in it the name appears, letter by letter, as a finger left it in the breath on the glass. The train is gone with a bang of air, the name stays. Your lamp clicks on.
- **On the way down:**
  - Stop 1: the window. Rest, and after three seconds a row of lit windows slides in, slower, slower, still. The noise drops away. Scroll, and you pull ahead of her
  - Between: through the door, over the shaking plates, cold and loud, into the next carriage
  - Stop 2: the corridor and the yard
  - Between: brakes, and you step down
  - Stop 3: the halt, talks on enamel signs
  - Between: the train pulls you along again
  - Stop 4: the bunk, posts, one lit window for each
  - Between: her train again, further off, its lights in the lake
  - Stop 5: the dining car
  - Stop 6: the last window, sunrise
- **A tap:** Your fingertip clears a patch, and a drop runs down from it. While the other train is beside you, she puts her finger on the same place from her side. The patches stay clear to the end.
- **Light:** Your lamp, her lamp. When she is level, her light comes in and lies on your side of the glass, on the seat and on the words.
- **Depth:** Drops, glass, a metre and a half of rushing dark, her window, her compartment, and behind her another window with the lake.
- **What makes it move:** Two trains against each other are over in a second; at the same speed all speed is gone. She drifts a hand's breadth ahead and back, because no two trains are quite alike. She writes HELLO, sees that it is backwards for you, wipes it off and writes it again the wrong way round.
- **The end:** At sunrise the lines part. Far out, on its own embankment, a small train blinks its lamp twice. Botch blinks ours. The breath goes off the glass, and the name with it, except where you touched it.

## The apps

- **fall** (Word Game Pop): Letters are set on the table like cups. LINE: a clink. Wait for LINEN, and Botch pulls the whole tablecloth out from under the china; everything stays standing, except one cup.
- **crowd** (Magnet Mob): Passengers hurry down the corridor and double at each door, +10 and x3. The magnet drags all spoons, trays and suitcase locks after it, and the owners with them.
- **rim** (AFTERARC): A pea runs round the rim of a china plate, the paddle is a croissant, the crystals are sugar lumps.
- **grains** (Drizzl): Salt, sugar and ground coffee pour on to the table, and every bend in the line tips the heap over.

## Levels

- **light**, build this one first: Three sheets: lights as soft discs, her train as one long strip with lit windows, the wet glass as one baked map of drops and breath, 512 dots wide, into which strokes are wiped. One shader, 0.4 million dots, all of it out of focus anyway. The other places are baked pictures in three layers. Yard: 200 wagons as one sliding strip. Real drops, reflection and shade go first. Two yellow windows standing still in the dark cost almost nothing.
- **full:** As now, with every place built in small pieces while you read the one before.
- **still:** The pane as a picture, the lights sliding behind it in CSS, her train sliding in once and stopping.

## Speed today, on an M2

Whoever scrolls straight down waits fourteen seconds in all, on the M2: a place is built when you arrive, unless you have rested before it. The window lays eight pictures over each other.

**Most expensive:** The yard with its ten thousand wagons and the halt, built at the moment you get there.

Numbers of 29 December, phone size: first picture 3306 ms; script 1.5 / 3.6 ms; gap 16.7 / 250; 21 draws, 14000 triangles at the first window; 136 shaders; frozen while loading 3192, longest 1412 ms; scrolling: script worst 5349 ms, frozen 13977, longest 5350, up to 3464000 triangles and 1506 draws; script plus graphics 19.4 ms; 72 files, 327 kB; 15 canvases, 5.8 million dots

## Building it

- **Drawn today with:** Its own optics on three.js: the lake, the lit compartment and the wet glass are separate pictures laid over each other; five more places are full 3D sets
- **Needs of its own:** Her: one drawn figure with four gestures (reads, breathes, writes, laughs), and handwriting that is right in the mirror.
- **Files that change first:** `window.js`, `land.js`, `train.js`, `tunnel.js`, `folk.js`, `hand.js`, `breath.js`, `corridor.js`, `yard.js`, `site.css`
- **Watch out:** She has to be warm and not a ghost: lit from the front, a little shy. She writes above or below the name, never across it.

## Done when

**Here, on any machine**

- [ ] The band of light starts within one second, passes once, and does not flicker; the name can be read before the fourth.
- [ ] The other train is level within eight seconds of rest at stop 1, on every visit.
- [ ] Her second HELLO reads correctly from your seat, the first one does not.
- [ ] Nothing is built or compiled while somebody scrolls.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check nighttrain` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] A straight scroll to the end in two seconds never stops for more than 100 ms on the M2.
- [ ] People smile when she wipes it away and starts again.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
