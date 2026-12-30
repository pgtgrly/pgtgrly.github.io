<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# walkers

**Lift.** By Claude. Score today 13 of 20. Size M. Order: wave 9. Shared parts: sheets, flight, toys, levels.

Everybody has seen somebody learn to walk, so this could move people; today it is a very good laboratory.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 0 | 2 | 1 | 1 | 1 | 2 |

## Now

The letters of the name are clear jelly bodies with red muscles, each on its own treadmill in a sunny hall, and they are really learning to walk: they flop, kick, fall over, and a chart on the wall climbs. Scrolling moves along the hall to more classes: one letter with its ghosts, a W that writes, a race.

**Weak:** You never see anybody succeed: every stop is again letters falling over, and at the end the name just stands on belts. On a phone the letters are thumb-high, and half way through the studio a card covers the word WALKER completely. Paper cards scroll up while the hall slides sideways, so half way you see two cards on an empty wall. The other apps are jelly icons that bounce. Everything is one flat strip, nothing comes near.

**Keep:** The learning (it is real), the bodies, the counter 'tried to walk 792 times', the 24 ghosts, the sun through the leaves, the shine on the floor.

**What was lost since 26 December, and what to give back:** The cards used to travel sideways with the hall, together with their letters; now they scroll past it, and hide the studio's letters on a phone. Give that back (0c1b145d, scene.js place() and the transform in site.css). 'This is what learning looks like: 24 ways to walk, all tried at once' was a better line than today's.

## The idea

**The A cannot do it. It falls over all the way down the page. At the end Botch kneels at the far side of the hall and opens his arms, the others go quiet, and it walks: one step, two, nearly down, three, into his arms.**

- **First three seconds:** Ten lumps of jelly lie on the floor. They twitch. One after another they get their feet under them and stand up as the name, shaking; at two and a half seconds the first A falls flat on its face.
- **On the way down:**
  - Stop 1: the name, on its feet, more or less
  - Between: you walk beside the A at its own height; it crawls, rolls, tries again, thigh-high furniture passes close
  - Stop 2: the studio class
  - Stop 3: the A alone with its 24 ghosts, all falling differently
  - Stop 4: ice, steps, moon: the A falls in three new ways
  - Stop 5: it draws a wobbly line on the paper with one foot
  - Between: late sun, empty hall, long shadows
  - Stop 6: Botch on his knees, Fetch behind the A to push
- **A tap:** You poke. The one you touch wobbles and goes down, looks up, and gets up a little better than before; the counter goes up by one, and a small plaster stays on it.
- **Light:** One late sun through the windows, low by the end, shining through the jelly and laying its colour on the floor in front of it.
- **Depth:** From flat strip to floor: you are down there with them, big legs in front, the wall far off.
- **What makes it move:** Bodies of springs and muscles on a floor with grip. Nothing is played back that has not been learned.
- **The end:** It started with a fall and ends with an embrace. Then all of them run, and the A is third.

## The apps

- **fall** (Word Game Pop): Letters fall out of a hatch and land on their feet, or not. WALK does one step; wait for WALKER and they march off through the bomb's hole in the wall.
- **crowd** (Magnet Mob): A small crowd of legs runs through gates chalked +10 and x3. The magnet pulls the red muscles, so everybody leans, slides and sticks to it.
- **rim** (AFTERARC): A jelly ball in a hoop, the C on the rim catches it with its belly, glass jars break.
- **grains** (Drizzl): Tap and jelly beans pour out of a sack, heap up round their knees and slide when the belt tips.

## Levels

- **light**, build this one first: Hall and sun are baked once. Each letter is a mesh of about 60 triangles with its jelly picture painted beforehand; the springs bend the mesh, one highlight and one coloured shadow move with it. Six bodies at once, no learning on the phone: it plays habits learned beforehand, one per age, which the world already keeps in a file. One pass, 0.4 million dots. Falling over is funny at any sharpness.
- **full:** As now, seen from the floor.
- **still:** Five drawings of the A, each one a little more upright.

## Speed today, on an M2

Script is fine, loading is fine. The graphics card is busy: each dot of a jelly asks how far it is from up to 44 pieces of its letter.

**Most expensive:** That search per dot, for every letter, and leaves and plaster worked out anew for the whole wall every frame.

Numbers of 29 December, phone size: first picture 1386 ms; script 1.8 / 3.2 ms; gap 16.7 / 33.3; 33 draws, almost no triangles; 14 shaders; nothing frozen; script plus graphics 11.3 ms; 39 files, 120 kB; 2 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Soft bodies with muscles simulated in script, learning in a background thread; jelly and hall drawn flat by the graphics card
- **Needs of its own:** A chosen set of learned habits from hopeless to good for the A; a Botch who kneels; a last walk that always arrives, though it looks unsure.
- **Files that change first:** `scene.js`, `walk/hall.js`, `walk/runner.js`, `walk/school.js`, `walk/crew.js`, `walk/body.js`, `site.css`
- **Watch out:** The last walk must be real enough to fail: it needs a hidden helping hand that nobody notices.

## Done when

**Here, on any machine**

- [ ] In twenty runs the A arrives twenty times and never by the same steps.
- [ ] At 390 by 844 no card covers a letter at any stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check walkers` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody who sees it for the first time makes a sound when it nearly falls.
- [ ] At the light level a frame costs under 1.5 ms of script on the M2 with six bodies.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
