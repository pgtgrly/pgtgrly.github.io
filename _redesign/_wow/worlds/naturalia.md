<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# naturalia

**Lift.** By Claude. Score today 9 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 10. Shared parts: swarm, sheets, toys, levels.

One newt has escaped from the first plate; all ten should, and that turns a museum into a chase.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 0 | 1 | 1 | 1 | 1 |

## Now

An old folio. On a black plate ten animals stand so that they spell the name: a coiled shell, a mantis, a beetle, a snake, a moth, a tern, an octopus, a squid, a toucan, a prawn. The sheet rolls up and the copper it was printed from lies under it. Then come plates with plants, a fruit like a bomb, and a marbled endpaper. A newt has escaped from the first plate and turns up on every page.

**Weak:** The ten animals are the best thing here and never move: one picture dot in a hundred changed by itself at the opening. After the copper it is an ordinary long page of brown plates with a list under each, on a phone mostly empty paper. The marbled end is pretty but has nothing to do with the animals.

**Keep:** The ten animals and their fine lines, the lens, the copper plate, the escaped newt and the white outline he left, the tissue paper that lifts, the marbling.

**What was lost since 26 December, and what to give back:** You could once turn each animal round, which was the idea of the page; that was a drag, and nothing replaced it. Shells now change in 0.6 seconds instead of 2.1, and the copper has half the way it had. Give back the turn, on a tap (0c1b145d, assets/site/hands.js, turn), and the slow shells (plates/shells.js, LONG).

## The idea

**The ten animals that spell the name climb out of the plate, hide all through the book, and come home in colour.**

- **First three seconds:** The black plate, ten animals in fine white and black line, no colour. One second of stillness. The snake blinks. The beetle lifts its wing cases, the moth shakes, and one after another they step over the edge of the plate and run off the screen. Ten white outlines are left, and they still spell PRANAV GARG.
- **On the way down:**
  - Stop 1: the empty outlines. The last leg of the mantis is just going round the corner.
  - Between: the sheet rolls up; in the raking light on the copper, wet footprints.
  - Stop 2: the job. The octopus holds on to the long colony and tries to look like it.
  - Between: the tern flies over the page, close, as wide as the phone.
  - Stop 3: talks on the twig. The mantis is one of the shoots. The moth sits there as a leaf.
  - Stop 4: five plants, five posts. The snake has wound itself through all five.
  - Stop 5: the studio. The toucan has a seed of the fruit in his beak, the prawn curls among the shells.
  - Between: they all break cover and run down the page beside your thumb.
  - Stop 6: the endpaper is wet. They have to go through it.
- **A tap:** Tap an animal and it whips round, shows you its other side, and scuttles to its next hiding place. Its inked footprints stay on the page and dry brown.
- **Light:** A lamp low over the paper: lines throw no shadow, but animals do, and copper flares as it passes.
- **Depth:** Paper far, plates on it, animals above it with their own shadow, and wings that sweep past your eye.
- **What makes it move:** Each animal walks by its own legs: a wave along the belly for the snake, three and three for the beetle, arms that pull for the octopus. Close to your finger they freeze first and run then.
- **The end:** The marbling is where the colours are. Each animal wades through, comes out red, green or blue and drips. The pages flick back to the first plate, they climb in, one after the other, and settle in their outlines: the name again, alive and coloured by hand. The newt is last.

## The apps

- **fall** (Word Game Pop): Letters are shells that drop on the sand of the plate. SEA is a small splash. Wait for SEASHELL and a wave runs over the page and leaves shells on every line.
- **crowd** (Magnet Mob): Small beetles march through two gates of fern, +10 and x3, and the paper turns black with them. The magnet pulls the engraved lines out of all plates until they stand round it like fur; a second tap lets them snap back.
- **rim** (AFTERARC): A pearl bounces in the ring of a cut shell, the paddle is a claw, the crystals are barnacles that crack open.
- **grains** (Drizzl): Seeds and pollen in layers of colour pour out of the ripe fruit, heap up at the foot of the plate and slide.

## Levels

- **light**, build this one first: Each animal is engraved once into a strip of 12 poses, during the first quiet second and then one at a time; plates likewise, two pages ahead. Afterwards an animal is one flat piece with a soft shadow, moved and swapped twelve times a second, and only the area round it is redrawn. Paper is one picture that the page scrolls. Black line on old paper needs no graphics power at all. Dropped first: shadows, then footprints.
- **full:** Live animals with shadows, plates cut one page ahead of you.
- **still:** The same poses as pictures; animals move from hiding place to hiding place by a plain slide.

## Speed today, on an M2

Every plate is cut at the moment you reach it, so scrolling stutters down the whole page, on the M2 already.

**Most expensive:** Cutting a plate: up to two million triangles, made of lines three dots apart.

Numbers of 29 December, phone size: first picture 1281 ms; script 2 / 44 ms, 3.1 while scrolling, worst 144; gap 16.7 / 68, 95th while scrolling 100; 24 draws, up to 54; 727,000 triangles, up to 1,964,000; 16 shaders; frozen while loading 378, frozen while scrolling 1355, longest 146; script plus graphics 10.5 ms; 64 files, 207 kB; 17 canvases, 1.9 million dots

## Building it

- **Drawn today with:** Solid animals in true 3D, engraved line by line by the graphics card on to a page that scrolls normally
- **Needs of its own:** A walk for each of the ten bodies; hiding places that know where the lines of text are.
- **Files that change first:** `plates/name.js`, `runaway.js`, `hands.js`, `book.js`, `folio/press.js`, `plates/lost.js`, `folio/letters/land.js`, `folio/letters/sea.js`
- **Watch out:** Animals on the page must never sit on words or catch a tap that was meant for a link.

## Done when

**Here, on any machine**

- [ ] The ten outlines alone read as the name at 390 by 844.
- [ ] No animal's box overlaps a line of text at any stop.
- [ ] No plate is cut within one window height of the reader.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check naturalia` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new finds at least three hidden animals without being told.
- [ ] The homecoming holds 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
