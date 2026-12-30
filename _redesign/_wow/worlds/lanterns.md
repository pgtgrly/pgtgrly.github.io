<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# lanterns

**Rebuilt on 30 December 2026.** Score before 5 of 20, now 17. Size M. Order: next four. Shared parts: lamp, sheets, swarm, toys, levels.

Everybody has seen lanterns from outside; nobody has been in one.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## Now

A river festival at dusk. A paper dragon waves over ten lanterns that spell the name. Scrolling fades from one lit figure to the next over the same town: a barge with Botch and Fetch, a tiger on a bridge, a phoenix, a lotus. A tap makes the dragon breathe fire, the tiger hop, the tail fan open, a sky lantern rise.

**Weak:** Five beautiful stickers over one backdrop; half way between two stops both are pale ghosts. The lamps look lit but throw no light: town, water and words stay the same. Every tap plays one short move and all is as before. The name hangs under the dragon like a price tag. Small text falls back to the plain typeface of the phone.

**Keep:** The dragon, tiger and phoenix with their paper ribs, the red and gold on violet, the barge, the soft mirror in the river.

## The idea

**You are inside a paper lantern. The flame in the middle turns a paper wheel with its own hot air, and dragon, tiger and phoenix gallop round you as shadows on the glowing wall. Such lamps are a thousand years old.**

- **First three seconds:** Black. A match. The wick takes, and the round paper wall comes up gold with the name brushed on it in red. Something creaks. The hot air has found the wheel, and the shadow of a dragon slides across the name and on round behind you.
- **On the way down:**
  - Stop 1: the flame, the name on the wall.
  - Between: scrolling fans the flame; it roars, the wheel spins, the animals gallop until legs really run, and slow again when you stop.
  - Stop 2: Botch and Fetch stand by the wick, shadows as tall as the room. Studio.
  - Between: the tiger's shadow leaps over you.
  - Stop 3: the tiger, breathing, one eye a hole of light. Talks.
  - Between: the phoenix crosses, every feather a cut.
  - Stop 4: her tail opens round the whole wall. Five feathers, five posts.
  - Between: the air is hot now; the floor tugs, there is wind below, the lantern has let go of the ground.
  - Stop 5: up and out through one of the holes, into the night.
- **A tap:** Your finger goes through the paper. A small torn hole, black night in it with one star, cold air comes in, the flame leans away and every shadow lurches. The hole stays.
- **Light:** One flame. It makes the wall, the shadows and the colour of the words, and it leans, sinks and jumps.
- **Depth:** Flame and wick in front, the turning figures, the wall behind, and the night behind the holes.
- **What makes it move:** Heat lifts and turns the wheel, a wheel has weight and runs on. Shadows grow and blur as a figure comes near the flame. More heat, and the whole lamp rises.
- **The end:** Outside there are ten thousand lanterns, and in each one other shadows turn: a ship, a fish, a snow globe, all the other worlds. You find yours at once: it is the one with your holes in it. The line below says All worlds.

**Keep it apart from its neighbours:**

- One light in a dark room: here, you sit inside the lamp. Not to be mixed up with channels, varnish, glass, taper, cave, shadow ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters cut from black paper drop onto the wheel's rim. GLOW gives a flicker; wait for GLOWWORM and the flame jumps and the word stands across the whole wall.
- **crowd** (Magnet Mob): Paper runners on the wheel pass two gates cut in the wall, +10 and x3, and their shadows fill the room. The magnet drags every shadow to one side.
- **rim** (AFTERARC): A spark bounces inside the ring of the wheel, a paper crescent catches it, bits of mica burst.
- **grains** (Drizzl): Ash and coloured powder pour past the flame and their shadow is a dune that slides along the wall.

## Levels

- **light**, build this one first: One pass over 0.4 million dots: a baked strip of paper wall, four baked shadow masks that slide over it, and one number for the flame. The flame is a small painted loop, the holes are 20 dots. Outside: 400 lanterns in one draw. Goes first: the fibres, then the second blur. It is black on gold with one light, made for a weak phone.
- **full:** Paper with ribs and fibres, soft shadows that depend on distance, warm glow on Botch and Fetch, a sky of ten thousand lights.
- **still:** The lit wall as one picture, two shadow sheets sliding sideways, the flame fading in and out.

## Speed today, on an M2

The lightest script of the painted worlds, yet the largest pile of pictures: 51, 6.9 million dots, all pasted by script at full size. The Redmi fills its memory before it draws.

**Most expensive:** The river: thirty times a second the finished screen is copied into a small mirror picture, which is drawn back upside down in slices.

Numbers of 29 December, phone size: first picture 305 ms; script 1.9 / 3.1 ms; gap 16.7 / 18.4 ms; 232 drawing calls a frame, no 3D; frozen while loading 229, longest 229 ms; scrolling: script 2.8, worst 66 ms, 95th gap 18.6 ms, frozen 198 ms; 51 canvases, 6.9 million dots; 35 files, 69 kB; moving by itself 24/28/23/29/22 percent by stop, changed by a tap 32/39/34/43/34

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame from baked pictures
- **Needs of its own:** The animals redrawn as cut paper with joints in the legs, seen only as shadow and thin coloured windows.
- **Files that change first:** `scene.js`, `procession.js`, `tiger.js`, `phoenix.js`, `village.js`, `name.js`, `sky.js`
- **Watch out:** However fast the thumb, at most two animals a second cross the words: more would flicker. Shadows alone may look poor. Keep coloured paper windows in them: eyes, scales, feathers. Every drawing its own.

## Done when

**Here, on any machine**

- [x] Holes made at any stop are in the lantern at the end, in the same places.
- [x] Words stand on plain paper and can be read when the shadow of the tiger crosses them.
- [x] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check lanterns` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] In the first three seconds you know that you are inside: the wall bends round both sides of the screen.
- [ ] On the Redmi A7 it holds 30 frames and draws at most one full-screen layer.

## After building, 30 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 1 | 2 |

17 of 20, scored by its builder from pictures and from rows of pictures in time. Nobody else has scored it.

**What came out differently from the plan**

- The name isn't brushed on the wall: it is scorched first and then burns through, so that the night shows in its letters. At the end the light that falls through them writes it on the clouds.
- The tiger passes on this side of the flame as well, as crisp paper before your nose, and is a shadow as large as the wall a moment later.
- The phoenix flies in front of the wall. Her five long feathers hang beside the posts, one eye at each.
- Between the last two stops the bottom falls out and the whole lamp is seen from outside. That stretch has no words but three, so that it can be watched.
- What is said on the way stands on strips cut out of the same paper. In a wide window the light words have a plate of lacquer.
- The weak level draws 0.37 million dots, and its shadows are smoothed only up and down and keep one softness.

**What was counted:** within every limit of the light level, three times in a row, with the processor slowed six times and the picture painted by software.

**What nobody has tested**

- A real phone, the Redmi above all, and Safari. Everything here was seen in Chromium without a graphics card.
- How it sounds. The noises of the match, the paper and the flame are written, and nobody has listened to them.
- Whether a stranger knows within three seconds that this is the inside of a lamp.

**Where it still falls short:** the wire turns at one speed until a finger or the scroll drives it, a tap is a hole and a gust but nothing larger comes of it, and Botch lights the wick and fans the flame while Fetch mostly looks on. Who scrolls very fast misses the line about the ground.
