<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# funicular

**Rebuild.** By Codex. Score today 7 of 20. Size M. Order: wave 1. Shared parts: sheets, lamp, flight, swarm, toys, levels.

A mountain railway has the best machine in the world inside it, two cars on one rope, and the page leaves it out.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 | 0 |

## Now

A travel poster of a snowy peak with the name as cream letters on a wire and a red cable car swaying below. Scrolling brings a station with a clock, Botch and Fetch in a cabin, a mail plane, and an observatory under stars, with the mountain always behind. A tap startles birds, rings a bell, drops letters or makes shooting stars.

**Weak:** The first picture has no beginning: the car hangs and rocks a little. It is called a mountain railway, but nothing pulls anything and you never climb. The name is bunting that leaves after one screen. Every stop is a new vehicle above a ticket; on a phone the ticket hides the mountain. The small text is set in a typeface that Android phones do not have, so there it falls back to a plain one.

**Keep:** The mountain and its cut shadows, the colours from morning to violet to night, the red car, the viaduct, Botch and Fetch in uniform, the enamel letters.

## The idea

**PRANAV and GARG are the two cars of one railway, on the two ends of one rope. One climbs only because the other falls. Half way they brush past each other, and for that second the name stands in one line.**

- **First three seconds:** PRANAV hangs at the top, GARG at the bottom of the steep line. Botch opens a tap, water drums into the upper car's tank, its springs go down, the rope tightens like a string, a bang, and both cars move.
- **On the way down:**
  - Stop 1: the two cars far apart, the rope between them up the whole screen. Scroll is the brake.
  - Between: you ride with GARG, sleepers and tree trunks whip past, the rope hums.
  - Stop 2: the viaduct. Three station boards for three talks, valley under your feet.
  - Between: far above a small red dot comes towards you and grows.
  - Stop 3: the passing place. PRANAV GARG, window to window, close enough to shake hands. Fetch jumps across. The studio.
  - Between: you break out of the mountain's shadow, and snow and words turn gold.
  - Stop 4: the mail plane passes under you and throws up five letters.
  - Between: the last sun climbs the peak ahead of you and goes out.
  - Stop 5: summit and stars. Far down one lit window: the other half of the name.
- **A tap:** Someone gets in. A goat, a skier, a woman with a cheese: whoever you call jumps on the nearer car and it dips. On the falling car the whole line runs faster; on the climbing one it hangs back for a moment, then pulls on. They stay on board to the end.
- **Light:** The sun behind the peak. The edge of the mountain's shadow moves down over cars and words as you climb.
- **Depth:** Trunks and masts flash past close to you, the cars in the middle, the valley below, the peak that hardly moves.
- **What makes it move:** Two weights, one rope over one wheel, and friction. The heavier car wins. The rope sags and swings when the pull changes.
- **The end:** At the top Botch fills GARG's tank. By itself the whole line runs back, a string of lights down the dark mountain, until PRANAV stands above GARG again, as in the morning.

## The apps

- **fall** (Word Game Pop): Letters are blocks of snow that drop into the open wagon. MOUNT is a snowball; wait for MOUNTAIN and the avalanche takes the trees with it and buries the ticket's edge.
- **crowd** (Magnet Mob): Skiers pour through slalom gates marked +10 and x3. The magnet at the summit pulls up both cars at once, and the rope hangs slack between them.
- **rim** (AFTERARC): A steel ball runs round inside the great rope wheel. The paddle is the brake shoe, the crystals are the ice on the spokes.
- **grains** (Drizzl): New snow, old snow and red dust from the south fall on the station roof, pile up, and slide off when you scroll fast.

## Levels

- **light**, build this one first: Mountain, forest and valley are four baked sheets that move past each other; two cars, a rope of 40 points, 30 trees in one draw. About 0.45 million dots, one pass. The moving edge of shadow is one straight line in the light calculation. Snow goes first. Two red cars on a steep diagonal are strong at any quality.
- **full:** Whole mountain in true perspective, both cars with passengers, falling snow, rope with weight.
- **still:** Four prints from morning to night with the two cars as separate sheets that pass each other.

## Speed today, on an M2

The lightest of the flat ones: no freezes, 1.4 ms of script, but nearly 300 paint calls a frame and a full-screen poster drawn again each time.

**Most expensive:** Redrawing the full-screen mountain and sky, although only the cars have moved.

Numbers of 29 December, phone size: first picture 433 ms; script 1.4 / 2.1 ms; gap 16.7 / 18.4 ms; 285 paint calls a frame; frozen while loading 247, longest 175 ms; scrolling: script 2.6, worst 47 ms, gap 95th 18.5 ms, frozen 0, longest 0 ms; 22 canvases, 6.0 million dots; 32 files, 79 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): one mountain poster that is redrawn from dawn to night, jointed cars, plane and birds on top
- **Needs of its own:** The rope: one number for how far it has run moves both cars, the wheel, the light and the view.
- **Files that change first:** `scene.js`, `tram.js`, `letters.js`, `incline.js`, `mountain.js`, `coach.js`, `summit.js`
- **Watch out:** On a phone the line must be steep and the letters on the cars big enough to read at the start, when they are far apart.

## Done when

**Here, on any machine**

- [ ] Whenever one car moves up by any amount the other moves down by the same.
- [ ] Both halves can be read in the first picture on a phone, and in one line at the passing place.
- [ ] A passenger called by a tap is on board at the end.
- [ ] The small text is in this world's own typeface on Android.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check funicular` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
