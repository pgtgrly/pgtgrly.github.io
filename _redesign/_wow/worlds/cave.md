<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cave

**Lift.** By Claude. Score today 13 of 20. Size M. Order: wave 2. Shared parts: lamp, sheets, flight, toys, levels.

The running horse is a world of its own and today it is a small picture at the first stop that you leave behind.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 2 | 1 | 1 | 2 | 0 | 1 | 2 |

## Now

A rock wall in the light of one small lamp. The name is blown on in red earth with hands left out of it, a red horse gallops where it stands, and the lamp is carried past Botch and Fetch, herds, hand shadows over a camp fire, finger marks in clay, a wall of hands. Tap and your own hand is blown onto the rock.

**Weak:** The horse runs on the spot and stays behind at the first stop. Stops are a picture above a list on a phone, and the wall between two stops is empty rock. The end is a dark patch with nine links; one of the pictures showed it almost black. The apps are signs in ochre beside Botch.

**Keep:** The rock, the best stone on the site, the red blown name with a hand in every letter, the horse whose legs move because the lamp does, the finger marks in wet clay.

**What was lost since 26 December, and what to give back:** The lamp comes up in 0.8 seconds instead of 2.4, and rock and paint are coarser for everybody. Give back the slow lamp (0c1b145d, cave/assets/site/scene.js, arrive) and the finer rock on strong machines (stage.js, fine, skin, cap). The hand at every stop is a gain: on Dec 26 only the last stop had it.

## The idea

**The horse on the wall runs beside your scroll through the entire page. At the end the rock stops, daylight comes in, and she runs off the edge of the stone and out onto a real plain.**

- **First three seconds:** Black. A lamp is lit low down and the rock jumps out of the dark. Somebody blows red earth twice, hands lift off the wall, and the name is there with their shapes left clean in it. The horse beside it twitches an ear. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name and the horse, standing
  - Between: she starts with your first scroll. Her legs are the drawings under each other that the old painters really left, and the lamp in your hand flicks from one to the next. Scroll faster and she gallops; stop, and she stands, breathes and looks round
  - Stop 2, the studio: she jumps over Botch and Fetch, who are painting
  - Stop 3, the day job: bison and ibex fall in beside her
  - Stop 4, the talks: past the camp fire, where she is only a shadow as high as the wall
  - Stop 5, writing: her hooves leave prints in the wet clay between the lines
  - Between: cold blue light on the rock ahead
  - Stop 6: the mouth of the cave
- **A tap:** Red earth is blown round your fingers and your own hand stays on the rock, wherever you tapped. The animals shy away from it. The lamp shows it again when you come back.
- **Light:** One small flame that you carry, warm and unsteady; at the end the cold white of outside wipes it out.
- **Depth:** Pillars of stone pass close in front and hide the herd for a moment. The wall itself bulges towards you.
- **What makes it move:** One stride for every so much of scroll, never a loop by the clock. The herd keeps its distances.
- **The end:** She leaves the rock as a red drawing and lands outside as a dark, steaming horse in the frost, and the herd with her. Behind you the wall is empty where she stood, except for the hands, and one of them is yours.

**Keep it apart from its neighbours:**

- One light in a dark room: here, a lamp in the hand; the horse runs beside it. Not to be mixed up with channels, varnish, glass, taper, shadow, lanterns ([IDEAS.md](../IDEAS.md)).
- A drawing comes true or comes alive: here, a painted horse runs beside your scroll. Not to be mixed up with halflight, windhorse, banknote, erased, platformer, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz pushes painted stones off a ledge. CAVE makes a small puff of red. For CAVERN the wall behind it falls in, and there is a room full of drawings nobody had seen.
- **crowd** (Magnet Mob): A line of little painted hunters runs through gates drawn in charcoal and comes out as three lines. The magnet is a lodestone: the red of the paintings is iron, so it leaves the wall as dust, streams to the stone, and is blown back.
- **rim** (AFTERARC): A glowing ember bounces in a ring of hearth stones, the paddle is a curved ibex horn, the crystals are white drip stones that ring and break.
- **grains** (Drizzl): Red, yellow and black earth pour out of three shells, heap up on the ledge and slide down in stripes over Fetch's tail.

## Levels

- **light**, build this one first: The wall is baked once into one long strip of slope and colour, 512 dots high. One pass at 0.45 million dots, one lamp, no soft glow, no smoothed edges. Each animal is a sheet of 12 poses multiplied onto the rock and bent by its slope; five animals at most. The columns in front are flat cut-outs. The camp fire is one card. The lamp's pool on black and a galloping red horse are enough.
- **full:** As now, with paintings prepared ahead and away from the page, and the horse running along the whole wall.
- **still:** The name with the horse in three poses that change as you scroll, and the last picture of the open plain.

## Speed today, on an M2

A frame is cheap, making the paintings is not. Each kind of animal is painted when you come near: eight positions of the legs, red and black apart, plus four sheets for the body, with some 80,000 dabs and many blurred shapes. The browser puts that off until the picture is read back, and then does all of it at once: one job stood still for 7.9 seconds, 7.8 of them in 25 readings (beasts/herd.js, sheets; beasts/beast.js, pose; hand/sheet.js, grey). The same work makes the first picture come after 4 seconds.

**Most expensive:** Painting one kind of animal on the page's own thread and reading it back. It belongs in a worker, as the app signs already are, or in a saved picture.

Numbers of 29 December, phone size: first picture 3933 ms; script 1.7 / 7.1 ms, scrolling 2.7 / 19.7, longest 968; frame gap 16.7 / 1117 loading, longest 6866 scrolling; 20 draws, 50 at most; up to 267,756 triangles; 46 shaders; frozen 3186 (1373) loading, 8081 (6871) scrolling; script plus graphics 8.7 ms; 83 files, 349 kB; 130 canvases, 24.3 million dots

## Building it

- **Drawn today with:** one long 3D rock wall with real hollows, lit by one lamp of fat; the animals are paint on it, with legs that move as the lamp passes
- **Needs of its own:** A horse in 12 poses that runs the whole wall and jumps; the plain outside, with the same horse as a dark living animal.
- **Files that change first:** `scene.js`, `beasts/horse.js`, `beasts/herd.js`, `beasts/gait.js`, `tour.js`, `stops/end.js`, `hand/sheet.js`, `people/mine.js`
- **Watch out:** The horse must never cover the words. She runs in her own lane above them on a phone.

## Done when

**Here, on any machine**

- [ ] Stop scrolling and her legs stop within one step
- [ ] A hand made at the first stop is still on the wall when you scroll back
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cave` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Nobody loses sight of the horse from the first stop to the last
- [ ] Scrolling straight down never stands still for more than 100 ms, where it was 7 seconds
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
