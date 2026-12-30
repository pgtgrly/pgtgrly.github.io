<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# soap

**Lift.** By Claude. Score today 10 of 20. Size M. Order: wave 5. Shared parts: sheets, flight, toys, levels.

The physics is true and beautiful, and it never uses the one thing everybody knows about bubbles: they burst.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

Today a visitor sees words on black: no name and no picture. With it switched on: letters bent from wire over a copper tub, each holding a film of moving rainbow, then rings, a cube and a spiral of film in an old wash house, and links in a raft of bubbles.

**Weak:** First the fault: the scene is switched off for everybody. Beyond that, films shimmer but nothing happens: the name hangs in grey light, half way places are an empty dark room, the app is a small sign in a film above the words, and the hint promises a bubble that is easy to miss.

**Keep:** The real film colours, the raft of bubbles as links, copper Botch and enamel Fetch in the tub, the shutters opening on a garden.

**What was lost since 26 December, and what to give back:** No picture at all since 29 December: commit e3a0d83b, a tidy-up of 28 style files, cut a rule in half, so `.world` is hidden with `!important` (SINCE.md, part 1, has the lines to put back). Otherwise little changed since 26 December: a tap blows the bubble that a held finger used to blow.

## The idea

**You float through the house inside one bubble. Its colours thin out as you scroll, pink and green, then straw, then silver, and when the black patch comes, everybody knows what happens next.**

- **First three seconds:** A bent wire word goes down into grey water and comes up with the light in it: film after film catches the window and the name flares into colour, dripping.
- **On the way down:**
  - Stop 1: the name. Botch blows, the film of the A bellies out towards you and closes round you.
  - Between: a soft jolt, and the room bends round you.
  - Stop 2: hello, with the rings outside bowing away. Thick film, pink and green.
  - Between: over the black and white floor, past towels that move in your wind.
  - Stop 3: the studio in the copper tub.
  - Between: Fetch leaps and just misses you.
  - Stop 4: the talks. Gold now.
  - Between: steam, a cold draught, the bubble wobbles.
  - Stop 5: the posts. Silver, nearly clear, black at the very top.
  - Between: the shutters open.
  - Stop 6: outside, in the sun.
- **A tap:** Your finger pushes the skin of the bubble: a dent, a ring of colour that runs right round and back, and swirls that go on for a minute.
- **Light:** The tall windows, bent into bright curves on the skin. The sun gets stronger from room to room.
- **Depth:** The skin with its colours close in front, the room behind it, other bubbles drifting past, the garden at the end.
- **What makes it move:** Water runs down inside a film, so the top gets thin first. Thickness alone decides colour, and just before the end it is too thin to have any.
- **The end:** Pop. The hole races round in slow motion, the skin becomes a ring of small bright drops, and for the first time the picture is perfectly sharp: a garden in the morning, the drops hanging on the grass as the name.

## The apps

- **fall** (Word Game Pop): The letters are bubbles that Fizz blows. TUB bursts with a tick; wait, and TUBA plays one note and blows a bubble with a penguin in it.
- **crowd** (Magnet Mob): The crowd is small bubbles climbing through wire hoops marked +10 and x3. The magnet is a wet sponge: all the foam in the room comes to it.
- **rim** (AFTERARC): A glass ball rolls round the plug hole, the paddle is a bar of soap on the rim, the crystals bath salts that fizz.
- **grains** (Drizzl): Bath salts in pink, blue and white pour into the tub, pile up, slide and colour the water.

## Levels

- **light**, build this one first: The rooms are baked pictures, wide enough to turn in. The bubble is one shader: a lookup of colour by thickness, one slow swirl, the room bent by a single sum. Half a million dots, one pass. The name is ten films with one shared flow. Steam and mirrors go first. Rainbow on dark is strong on any screen.
- **full:** Films with flow, the house in 3D, lens and steam.
- **still:** One bubble picture whose colours turn by CSS over the baked rooms.

## Speed today, on an M2

A very slow first picture, on a strong Mac. The whole house and every shader are ready before anything shows. Then each letter has its own flow, mirror and lens passes.

**Most expensive:** Building house, foam and shaders before the first picture.

Numbers of 29 December, phone size: first picture 5498 ms; script 3.6 / 7.9 ms; gap 16.7 / 33.6 ms; 58 draws, 245,480 triangles, 44 shaders; frozen loading 2899 ms, longest 1533; scroll script 6.6 / 27.1 / 116 ms, frozen 118 ms; whole frame 14.8 ms; 60 files, 536 kB; 1.4 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js) with its own film physics: colour worked out from the thickness of each film, a small flow in every letter, lens and steam passes
- **Needs of its own:** The bubble round the camera, and the burst.
- **Files that change first:** `site.css`, `scene.js`, `soap/shots.js`, `soap/optics.js`, `soap/letters.js`
- **Watch out:** Seen through the skin, words could get hard to read. Keep the area behind them calm and dark. Make the style fix first, as a commit of its own.

## Done when

**Here, on any machine**

- [ ] With the cut rule put back the name is visible in soap, with a script and at rest.
- [ ] Text contrast holds at each of the six colours.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check soap` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture under two seconds on the M2.
- [ ] People guess that it is about to burst before it does.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
