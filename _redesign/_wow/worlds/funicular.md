<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# funicular

**Rebuilt on 30 December 2026.** It was by Codex, with 7 of 20; now 17, see the end. Size M. Order: wave 1. Shared parts: sheets, lamp, flight, swarm, toys, levels.

A mountain railway has the best machine in the world inside it, two cars on one rope, and the page leaves it out.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 | 0 |

## Before

A travel poster of a snowy peak with the name as cream letters on a wire and a red cable car swaying below. Scrolling brings a station with a clock, Botch and Fetch in a cabin, a mail plane, and an observatory under stars, with the mountain always behind. A tap startles birds, rings a bell, drops letters or makes shooting stars.

**Weak:** The first picture has no beginning: the car hangs and rocks a little. It is called a mountain railway, but nothing pulls anything and you never climb. The name is bunting that leaves after one screen. Every stop is a new vehicle above a ticket; on a phone the ticket hides the mountain. The small text is set in a typeface that Android phones do not have, so there it falls back to a plain one.

**Keep:** The mountain and its cut shadows, the colours from morning to violet to night, the red car, the viaduct, Botch and Fetch in uniform, the enamel letters.

## Three ideas, and the one we took

1. **Two cars hang on one rope, the name is cut in two, and the halves can only meet half way.**
2. The page is the cable and you are the brakeman: every swipe is a lever, and the mountain turns round you.
3. A mountain for the pocket, that folds open at every stop, with tin cars that are wound up.

We took the first. It is the only one that is about the name, a stranger can say it in one sentence, and it gives the page a middle that everything runs to. The second is about scrolling and not about Pranav Garg, the third is a pretty object in which nothing has to happen.

**The second in which somebody turns the phone round:** half way down the page, when Botch and Fetch clap hands, the rays of an old travel poster shoot over the whole sky, and PRANAV GARG stands in one line.

## The idea

**PRANAV and GARG are the two cars of one railway, on the two ends of one rope. One climbs only because the other falls. Half way they brush past each other, and for that second the name stands in one line.**

- **First three seconds:** Night. Four bright eyes in two dark cars. Botch pulls the lever, the lamps come on in one car after the other, water drums into the upper tank, the rope goes tight, Fetch jumps, a bang, the snow falls off both roofs, and the sun reaches PRANAV.
- **On the way down:**
  - Stop 1: the two cars far apart, the name from top to bottom, the first line on an enamel sign.
  - Between: down out of the sky to GARG, past lamps and firs, until Fetch fills the window.
  - Stop 2: the viaduct over the gorge. The talks hang from a beam as a board of departures.
  - Between: a tunnel, and in its bright end a small red car that comes towards you.
  - Stop 3: the passing place, a whole window without a word. Botch and Fetch lean out and clap hands, again and again as long as you stay. Then PRANAV brushes past, and the studio is a ticket. The apps come down in a goods lift.
  - Between: up through the clouds. Fetch climbs on the roof to look over them.
  - Stop 4: above the clouds. The words lie on them, and the plane brings a letter for each.
  - Between: at the top GARG gets its water, and falls back through the evening.
  - Stop 5: they stand side by side, the rope is level, the whole name is lit, and the ways out are the arrows of a signpost. Whoever stays sees it get dark.
- **A tap:** Someone gets in. A goat, a snowman, a woman with a cheese, a cow: whoever you call jumps on the nearer car and it dips, and the other one goes up. They stay on board to the end.
- **Light:** One sun. It comes up behind us, reaches the upper car first, slides down the line, reaches both where they meet, and goes down on the other side.
- **Depth:** Lamps, firs and the arch of the tunnel pass close to you, the cars are in the middle, the peak hardly moves.
- **What makes it move:** One number for how far the rope has run. It moves both cars, the wheel, the light and the view.
- **The end:** The first picture again, but level: nobody has to climb any more.

## The apps

All four come down in the same goods lift, an open crate on ropes.

- **fall** (Word Game Pop): A penguin drops letters of ice. Take MOUNT now, or wait for MOUNTAIN.
- **crowd** (Magnet Mob): Skiers pour down a run and through gates marked with numbers.
- **rim** (AFTERARC): A ball of light runs round inside a red wheel. The brass shoe throws it back, and the crystals in the middle break.
- **grains** (Drizzl): Snow of several colours falls into the crate, piles up and slides.

## Levels

- **light**, built first: the whole mountain in true perspective, one pass of 0.45 million dots, fewer firs, no smoothed edges. When six pictures running take more than 48 ms, it goes on with 0.3 million.
- **full:** the same place with more firs, finer cars and sharp edges.
- **still:** nine pictures at rest, two of them for the tall stop, and it is dark for a moment between two.

## Speed before, on an M2

The lightest of the flat ones: no freezes, 1.4 ms of script, but nearly 300 paint calls a frame and a full-screen poster drawn again each time.

**Most expensive:** Redrawing the full-screen mountain and sky, although only the cars have moved.

Numbers of 29 December, phone size: first picture 433 ms; script 1.4 / 2.1 ms; gap 16.7 / 18.4 ms; 285 paint calls a frame; frozen while loading 247, longest 175 ms; scrolling: script 2.6, worst 47 ms, gap 95th 18.5 ms, frozen 0, longest 0 ms; 22 canvases, 6.0 million dots; 32 files, 79 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): one mountain poster that is redrawn from dawn to night, jointed cars, plane and birds on top
- **Needs of its own:** The rope: one number for how far it has run moves both cars, the wheel, the light and the view.
- **Drawn now with:** WebGL2, one net for the mountain, one program for cars, people and stations, letters cut out of the typeface as solid pieces
- **Where to look first:** `rail.js` (where the line runs), `path.js` (where the eye is), `ride.js` (what the cars do), `aboard.js` (who is on them), `light.js` (the day)
- **Watch out:** On a phone the line must be steep and the letters on the cars big enough to read at the start, when they are far apart.

## Done when

**Here, on any machine**

- [x] Whenever one car moves up by any amount the other moves down by the same.
- [x] Both halves can be read in the first picture on a phone, and in one line at the passing place.
- [x] A passenger called by a tap is on board at the end.
- [x] The small text is in this world's own typeface, which comes with the page (Rambla; the big one is Big Shoulders).
- [x] The counter (SPEED.md, S0) passes at the light level.
- [x] `worlds check funicular` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The same on a real Android phone.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

## After building, 30 December 2026

**17 of 20**, by the one who built it, from still pictures and rows of pictures in time. Nobody else has scored it yet.

| Test | Before | Now | Why |
|---|---|---|---|
| Opening | 0 | 2 | Four eyes in the dark, a lever, lamps, water, a jump, and the snow falls off both roofs as the sun comes. The name is the two things it happens to |
| Name | 1 | 2 | It is cut in two, weighs something, and only one place on the page puts it together. A strict eye says: it is still letters on a sign |
| Journey | 1 | 2 | One line, one camera, no cut. The window full of Fetch, the tunnel and the climb through the clouds are between the stops |
| Light | 1 | 1 | One sun goes over the mountain and the cars, and their lamps answer it. But the boards with the words keep their colours all day |
| Depth | 1 | 2 | Lamps, firs, the arch of the tunnel and a whole car pass close to the eye, and the peak hardly moves |
| Alive | 1 | 1 | Snow, guests, toys and the plane go by rules. With the hand off, the cars themselves only rock, and the clap comes round every 2.3 seconds |
| Tap | 1 | 2 | Somebody jumps on, that car dips and the other one goes up, and they are still there at the end |
| Payoff | 0 | 1 | The whole name, level, at dusk, answers the first picture. But the biggest moment is the meeting half way, and the end is quieter |
| Cast | 1 | 2 | Botch pulls the lever, Fetch is the weight, and the page turns on the two of them meeting |
| Retell | 0 | 2 | "The one where his name is two cable cars, and they high-five when they pass" |

**Counted here at the light level** (360 by 820, processor slowed 6 times, two runs): words after 0.3 to 0.4 s, first picture 4.7 s, longest standstill 157 to 177 ms while loading, 110 to 125 while scrolling, 88 to 100 on the way back; 7 programs, none late; 0.3 million dots, nothing sent. The first picture is slow: the mountain is made on the spot, and until then the words stand on the plain page. Nearly all of each standstill is waiting for a picture that is drawn without a graphics card, and the page's own work in it is about 10 ms. Before the canvas could get smaller by itself, `worlds check` failed twice with other browsers beside it, at 158 to 180 ms.

**Not tested:** real graphics cards, phones, Safari, and the sound by ear. There is no graphics card here, so the full level was only looked at in still pictures, and the time it needs for one is not known.
