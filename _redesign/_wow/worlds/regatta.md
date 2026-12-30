<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# regatta

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 5. Shared parts: sheets, swarm, flight, toys, levels.

The strongest graphic style Codex made here, spent on a sport without wind, lean or danger.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |

## Now

Two racing boats tow the name across turquoise water, seen from above, like a summer poster. Then a lighthouse pier, Botch and Fetch under a big sail, a sea chart with a compass, and a harbour at sunset. A tap sends rings and a small swing of the boats, rings a bell, turns the sail, moves the compass, lights a few stars.

**Weak:** Five framed pictures with a striped border, each above a list. The water runs, but no boat gets anywhere and none leans into the wind. The big sail is stiff. The red name starts at the very edge of the phone. The sunset is the best picture and nothing happens in it.

**Keep:** The poster colours, the thick ink line, the striped borders, the sunset, the caps, the chart, the buoys that carry the name.

## The idea

**The boat with the name on its sail goes over and takes the page with it. You hang upside down in green silence, until Botch climbs on the keel, leans back, and hauls sail, sun and page up again.**

- **First three seconds:** A wet rope of red cloth is pulled up a mast against the sky. For a moment it hangs there like washing. Then the wind gets into it, and with one bang it is a balloon wider than the screen with PRANAV GARG on its belly. The boat jumps forward.
- **On the way down:**
  - Stop 1: the full sail, sun through the cloth.
  - Between: scrolling is wind; the boat leans, spray crosses the screen; stop, and the sail sags.
  - Stop 2: round the lighthouse, so close that you hear it. Talks on its flags.
  - Between: another boat crosses under your bow and steals your wind for a second.
  - Stop 3: on deck, Botch steers, Fetch hangs out over the side as ballast. Studio.
  - Between: dark clouds, the lean grows.
  - Stop 4: the chart table, tilted; pencil, compass and mug begin to slide. Writing.
  - Between: the horizon stands upright, the sea comes in from the right edge, over; silence; the great sail hangs down below you like a lamp in green light, the name on it upside down and glowing.
  - Stop 5: Botch on the keel.
- **A tap:** A dark patch of wind runs over the water from your finger, reaches the sail and shoves it. Three quick ones lean her until the rail is under water, and she gets up again. Every tap leaves a small buoy that you see from there on.
- **Light:** The sun, always through cloth or water: red through the sail, green from below, orange at the end.
- **Depth:** Spray on the glass, rail and rope, the sail, the other boats, the coast. The horizon tips behind it all.
- **What makes it move:** One number, how far she leans. Wind pushes it up, keel and Fetch pull it back, past a point nothing helps. Cloth fills, flaps and drips.
- **The end:** Fetch takes the rope in his teeth and jumps. The keel dips, the mast tears out of the sea with a ton of water running off it, and the sail fills with the same bang as at the start, the sunset now shining through the wet name.

**Keep it apart from its neighbours:**

- Something as big as the page tips over: here, the whole page capsizes while the words stay upright, and Botch rights it. Not to be mixed up with dominoes, flaps, popup, backstage ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Signal flags with letters run up the line. SAIL flutters; wait for SAILOR and the whole string snaps tight and pulls the boat forward.
- **crowd** (Magnet Mob): Dinghies stream through pairs of buoys, +10 and x3, until the bay is white with sails. The magnet pulls every compass, buoy and boat to one side, and yours leans.
- **rim** (AFTERARC): A ball bounces inside a life ring, the paddle is a banana fender, crystals are blocks of salt.
- **grains** (Drizzl): Sand ballast pours into the hull, heaps up and slides to the low side; the boat really heels under it.

## Levels

- **light**, build this one first: Flat poster art helps: sky, coast and sea are three baked sheets turned together, about 0.45 million dots. The sail is a cloth of 12 by 12 points with a painted picture and one shade. Water running off is a sheet with a moving edge, spray 80 dots. Goes first: grain, then the second wave layer. A red balloon against turquoise carries it.
- **full:** Cloth of 30 by 30 points with light through it, falling water, spray, a sea that rolls as one with the horizon.
- **still:** Three pictures: full sail, upside down in green, up again; the turn is one cheap rotation of the whole picture.

## Speed today, on an M2

Smooth on the M2. More than half of the screen changes in every frame, so the Redmi has to paint everything all the time.

**Most expensive:** The sea: two wave tiles are laid over the whole screen side by side in every frame, with a paper grain on top of it all, and the boats come from slow memory.

Numbers of 29 December, phone size: first picture 1409 ms; script 1.9 / 4.2 ms; gap 16.7 / 18.6 ms; 527 drawing calls a frame, no 3D; frozen while loading 316, longest 316 ms; scrolling: script 3.1, worst 71 ms, 95th gap 18.4 ms, frozen 137 ms; 41 canvases, 7.0 million dots; 36 files, 90 kB; moving by itself 55/55/47/49/5 percent by stop, changed by a tap 63/56/52/54/9

## Building it

- **Drawn today with:** A flat 2D painting in the style of a printed poster, redrawn every frame
- **Needs of its own:** A sail cloth that can fold, fill with a bang, hang upside down and drip.
- **Files that change first:** `scene.js`, `yachts.js`, `silk.js`, `turn.js`, `broadside.js`, `lagoon.js`, `coast.js`
- **Watch out:** A turning horizon can make people sick. Only the picture turns, once over and once back, two seconds each, and words never lean more than four degrees.

## Done when

**Here, on any machine**

- [ ] Words can be read at every moment of the capsize.
- [ ] Who asks for less motion gets the pictures without the turn.
- [ ] The bang of the sail comes within three seconds on a slow line.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check regatta` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] People describe it as the one that tips over.
- [ ] On the Redmi A7 the turn holds 30 frames.

**After building:** new score, date, and what was not tested.
