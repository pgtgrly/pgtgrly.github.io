<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cyanotype

**Rebuild.** By Codex. Score today 3 of 20. Size L. Order: wave 6. Shared parts: lamp, sheets, grid, swarm, toys, levels.

A sunprint is made by time and light, and here it is already finished when you come in.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

The name in tall white letters on deep blue paper between pale ferns. A tap sends a pale ring of water over it. Below come a pinned print with Botch and Fetch, a lens over a seed pod, a flower and a dandelion that loses its seeds, each with a taped card.

**Weak:** Untouched, the first screen does not move at all. No sun, no shadow and no change from green to blue: it is a blue poster of a process that is all about waiting and watching. The lens, the orange robot and the flower are clip art laid on the paper, not printed in it.

**Keep:** The blue, the torn brushed edge of the paper, the drawn ferns, silver pods and dandelions, the tall letters, the quiet.

## The idea

**Whatever throws a shadow on this page prints itself. At the end the sheet is rinsed, and the leaves you dropped with your taps are there in blue and white.**

- **First three seconds:** A pale green sheet lies in cloud shade with ferns and ten cut letters on it. The sun comes out. Everything around them darkens before your eyes, the wind takes the letters, and their white shapes stay. A sheet of water runs across and it all turns deep blue.
- **On the way down:**
  - Stop 1: The name in white on fresh blue, still wet.
  - Between: The sheet runs on, pale again. The sun climbs, shadows shorten, a bird crosses and leaves a streak.
  - Stop 2: Botch holds things up to the sun and their shadows print the apps. Fetch runs across, and nine half-white Fetches stay in a row.
  - Between: Tall grass bends over the page and leaves it soft and doubled.
  - Stop 3: Three glass flasks. Glass prints as light, with bright curls inside the shadow. Three talks.
  - Between: Clouds pass and the printing stops and starts.
  - Stop 4: Five plants, five posts, long evening shadows.
  - Between: The sun touches the edge of the sheet.
  - Stop 5: The whole long sheet goes into the water.
- **A tap:** A leaf falls where you tap. While it lies there it prints, then the wind takes it and its white shape stays. The longer you read, the sharper it gets.
- **Light:** The sun is the pencil. It moves from left to right with your scroll and swings every shadow with it.
- **Depth:** Things float at different heights over the paper: near the paper they are sharp, high up they are large, soft and quick.
- **What makes it move:** Darkness adds up with time in the sun. What rests prints white and hard, what moves prints as a ghost.
- **The end:** Botch lifts the sheet out by two corners and hangs it on a line, and you step back. There it all is on one blue cloth: the name, nine Fetches, the bird, and every leaf you dropped, in the order you came by.

## The apps

- **fall** (Word Game Pop): Letters are paper cut-outs that fall in the sun. FERN is a quick grey print; wait for FERNERY and it comes out white and sharp with a splash.
- **crowd** (Magnet Mob): Seeds blow through wire loops marked +10 and x3. The magnet lies on the paper and pulls iron filings, and their pattern prints.
- **rim** (AFTERARC): A glass marble rolls inside a ring of fern, the paddle is a bent leaf, the crystals are lenses that burn white stars.
- **grains** (Drizzl): Dry blue salts pour out and pile up. Water turns them deep blue from the bottom.

## Levels

- **light**, build this one first: The exposure is a grey picture of 256 by 512 that gets a little darker ten times a second. Twelve shadows are soft sheets drawn into it. One pass of about 0.4 million dots turns grey into green or blue. Grain is painted in. Far shadows go first. Two colours and hard white shapes look as good on a cheap screen.
- **full:** Forty plants at three heights with true soft shadows, exposure kept at 512 by 1024, wet edge with drops and light in it.
- **still:** The finished blue print, with a pale green sheet over it that is wiped away from left to right.

## Speed today, on an M2

Broken today: about seven pictures a second on an M2, and next to nothing moves while it does that.

**Most expensive:** The blue sheet and its grain are kept in slow memory and copied over the whole screen in every frame. Taking one word out of that code should bring back full speed at once.

Numbers of 29 December, phone size: first picture 1447 ms; script 0.5 / 5.8 ms; gap 116.7 / 166.6 ms; frozen while loading 2444, longest 342 ms; scrolling: 95th 65.7, worst 141 ms, gap 167, frozen 15284, longest 302 ms; 26 canvases, 8.1 million dots; 30 files, 61 kB

## Building it

- **Drawn today with:** One flat 2D canvas: painted plants and letters over a grainy blue sheet that is copied out whole in every frame
- **Needs of its own:** The exposure picture that adds up shadows, and the change of colour when water passes.
- **Files that change first:** `stock.js`, `_base/assets/site/paintbox.js`, `scene.js`, `cover.js`, `herbarium.js`, `water.js`
- **Watch out:** Pale green paper and blue paper need different ink for the words. The words always stand on parts that are already rinsed, and the water runs ahead of them.

## Done when

**Here, on any machine**

- [ ] A leaf that lies for five seconds prints sharper than one that lies for one.
- [ ] Everything tapped on the way shows up on the sheet at the end.
- [ ] The words keep 4.5 to 1 before, during and after the water.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cyanotype` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 60 frames a second on the M2, 30 on the Redmi A7.

**After building:** new score, date, and what was not tested.
