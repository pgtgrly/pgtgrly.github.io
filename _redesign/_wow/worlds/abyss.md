<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# abyss

**Lift.** By Claude. Score today 15 of 20. Size M. Order: wave 11. Shared parts: swarm, sheets, flight, toys, levels.

It is already a real dive, and it needs one reason for going down and one thing waiting there.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 2 | 2 | 1 | 1 | 1 | 1 |

## Now

The name grown from glowing polyps, warm where a diver's lamp falls. Scrolling sinks you past jellies, shoals, squid, an orange octopus, a toothy anglerfish, a whale's ribs and red tube worms. A tap turns the lamp.

**Weak:** The opening is only the lamp swinging over a finished name. The app shoals are icon outlines made of dots. The words lie on the animals at Talks and Writing, so the angler is a brown smudge on a phone. Dates touch the underlined titles. The bottom is a pretty field, not an event. Botch and Fetch just float beside the mine.

**Keep:** The dive itself, one of the best journeys of all: something new comes out of the dark every half screen. The lamp, the polyps, the angler, the string of lights that winds all the way down.

**What was lost since 26 December, and what to give back:** Almost nothing was lost. The lamp follows taps instead of the hand, and the name is lit at once where Dec 26 showed plain letters first. Nothing to give back.

## The idea

**All the way down you follow one small warm light. At the bottom it swings round, and it is hanging from a mouth wider than the screen.**

- **First three seconds:** Black. One warm spark drifts in from the left, stops, looks at you, and each polyp it passes wakes: the name lights up letter by letter behind it, then keeps its own blue glow.
- **On the way down:**
  - Stop 1: the name, the spark resting in the G.
  - Between: the spark dives and you fall after it, through the shoal, which opens to let it pass.
  - Stop 2: it circles the mine; Botch and Fetch hang there on a rope. Apps.
  - Between: water goes from green to blue to nothing; only the spark and the string of lights are left.
  - Stop 3: Talks. The spark blinks a rhythm; far away a row of lamps as long as a ship blinks it back.
  - Between: a whale's ribs go past, very near, both sides.
  - Stop 4: Writing, read by the spark, between the ribs.
  - Between: the spark slows down. Teeth, out of focus, that you take for rock.
  - Stop 5: it stops and turns.
- **A tap:** The spark darts to your finger and everything it touches on the way wakes and stays awake: your path is still glowing when you scroll back.
- **Light:** The spark is the only warm light in the sea. It is close, small and moving, so shadows sweep round the whole picture.
- **Depth:** Specks and jellies brush the glass, the shoal is in the middle, the ship of lamps very far.
- **What makes it move:** The spark is on a soft spring ahead of your scroll and overshoots. Things wake when it is near and tire slowly.
- **The end:** The mouth opens, and instead of a bite there is the name again, far down its throat, lit by everything it has swallowed. It closes softly over the links' edge, the spark goes out, the taps you made still glow. Top of the page: one spark drifts in.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, the small warm light you followed hangs from a mouth. Not to be mixed up with beetles, petrichor, pour, torch, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The letters are yellow sea lanterns that Fizz drops. SEA is a small burst of bubbles; wait, and SEAL is a real seal who carries the letters off.
- **crowd** (Magnet Mob): The crowd is a shoal swimming through rings marked +10 and x3. The magnet is the spark: all the fish turn at once and fly to it.
- **rim** (AFTERARC): The ball is a glowing jelly inside the round mine, the paddle a crab walking the rim, the crystals glass sponges that chime.
- **grains** (Drizzl): The grains are marine snow in three glowing colours that settle on the sea bed and slide off the ribs.

## Levels

- **light**, build this one first: Half a million dots, one pass, no stepped light. Animals are painted cut-outs baked at start from the real models, bent by a few points. The spark is one soft round glow and one shader sum for near things. Polyps become about 6,000 points of light. Shadows go first. It still strikes, because most of this picture is black and black is free: a spark, points and teeth.
- **full:** All of today, plus the spark as the lamp and the mouth at the end.
- **still:** Three baked depths slide past each other, with a CSS glow that leads the scroll and one picture of the mouth.

## Speed today, on an M2

Script is cheap. The card is slow: half a million triangles in tiny animals, a second pass for the lamp's shadows, and light worked out along each line of sight, 18 steps.

**Most expensive:** The light in the water, stepped through for every dot of the picture.

Numbers of 29 December, phone size: first picture 1534 ms; script 1.5 / 6.1 ms; gap 16.7 / 33.3 ms; 27 draws, 563,209 triangles, 50 shaders; frozen loading 111 ms; scroll script 1.6 / 3.6 / 17 ms, never frozen, 581,839 triangles; whole frame 12 ms; 44 files, 144 kB; 1.4 million dots

## Building it

- **Drawn today with:** Our own WebGL 2 sea: thousands of small creatures drawn as solid shapes, one lamp with shadows, light in the water, several screen passes
- **Needs of its own:** The spark that leads the scroll, and the angler rebuilt four times larger with a jaw that moves.
- **Files that change first:** `scene.js`, `moves.js`, `cast.js`, `vista.js`, `stage.js`, `site.css`
- **Watch out:** A mouth at the end must be funny and grand, not a jump scare. No flash, no sudden cut.

## Done when

**Here, on any machine**

- [ ] The words stay readable with the spark away from them.
- [ ] Every tap can still be seen glowing on the way back up.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check abyss` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody who scrolls once says that the light belonged to something.
- [ ] The sweep from top to bottom has no gap over 50 ms between pictures on the Redmi A7.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
