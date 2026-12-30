<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# firefly

**Rebuild.** By Codex. Score today 4 of 20. Size M. Order: wave 1. Shared parts: swarm, grid, lamp, toys, levels.

The real thing is one of the great sights on earth, and the page leaves out the part that makes it so.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## Now

Rice terraces under a moon, the name in fat yellow green letters, two big beetles and a few dozen glowing dots that blink each to itself. Then a tree frog, Botch and Fetch at a jar, a white flower, a moon moth, each on a leaf over a card. A tap scatters the dots, tips the jar, opens the flower a little.

**Weak:** The lights are decoration on lettering that shines by itself, so the dark has no power. Below the first stop there are no fireflies to speak of, only a drawing and a card on dark blue. The frog hardly moves when tapped. Fault: the typeface has its accents the wrong way round, the menu reads Rèsumè.

**Keep:** The terraces and village lamps, the frog, the jar, the moth, the calm and the low cost.

## The idea

**A thousand fireflies blink as they like. Then two agree, then ten, then the hill, and in full darkness the whole valley flashes the name at once. It does it in your rhythm: tap a beat and the hill learns it.**

- **First three seconds:** Black. One spark, wrong place. Another. Dozens, all out of step, a rain of blinks with no shape in it. Over three seconds they fall into step like clapping in a hall, and on one beat it stands there, PRANAV GARG, and is gone. Dark. Again.
- **On the way down:**
  - Stop 1: on the beat the name, off the beat the hill around it.
  - Between: down through wet leaves; you see the way only in flashes.
  - Stop 2: a flash shows a frog. The next one shows it closer. Talks.
  - Between: a lone firefly passes your eye, big and warm.
  - Stop 3: the jar, caught ones, out of time with the hill; Botch opens the lid and they join in. Studio.
  - Between: the terraces, water full of stars.
  - Stop 4: a flower that opens one step on every flash. Writing.
  - Between: up over the ridge.
  - Stop 5: the whole valley to the horizon, dark, waiting.
- **A tap:** You are one more firefly. A light goes on under your finger, those near it stumble, a ring of flashes runs outward over the hill, and when it settles the hill keeps your beat, on every stop from there on.
- **Light:** Only theirs. Each flash paints leaves, water and faces green for a quarter of a second. Words have a steady quiet glow.
- **Depth:** Soft, thumb-sized lights that drift past close, the hill, and far slopes where thousands are a haze.
- **What makes it move:** Every one has a clock and nudges it a little when a neighbour flashes. Nothing else is told to them; the order comes by itself.
- **The end:** One beat, the valley flashes as far as you can see, in your rhythm. The water doubles it. Next beat, darker, and the stars do it too, once. Then one spark, wrong place.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, a thousand clocks fall into step; the name is there only on the flash. Not to be mixed up with sunbeam, safari, patang, heliostat, joust, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Lights land in the jar and form letters. FIRE is a glow; wait for FIREFLY and the jar goes off like a flash lamp and shows the whole valley.
- **crowd** (Magnet Mob): A thin line of lights passes two bent grass arches, +10 and x3, and comes out as a glowing river. The magnet is Botch's antenna: they all settle on him.
- **rim** (AFTERARC): One light bounces inside a ring of dew, a blade of grass catches it, drops burst.
- **grains** (Drizzl): Glowing pollen pours, heaps up and slides, dark where it lies still and bright where it moves.

## Levels

- **light**, build this one first: 350 lights in one draw, each looking only at its own cell of a coarse grid, clocks counted ten times a second. The landscape is two baked pictures, dark and lit, and a flash fades one into the other: one pass, 0.4 million dots, and nothing to draw in the dark between. Goes first: haze, then reflections. Darkness is the picture, so the weak phone loses nothing.
- **full:** 1,500 lights with clocks, their light on leaves and water, three depths.
- **still:** The dark and the lit picture, faded slowly by the browser alone.

## Speed today, on an M2

One of the leanest: 1.8 ms of script, 2.9 million dots, no freeze while scrolling. It can afford much more life than it shows.

**Most expensive:** Two large beetles and a frog redrawn stroke by stroke in every frame.

Numbers of 29 December, phone size: first picture 1096 ms; script 1.8 / 2.6 ms; gap 16.7 / 18.3 ms; 385 drawing calls a frame, no 3D; frozen while loading 325, longest 325 ms; scrolling: script 2.6, worst 37 ms, 95th gap 18.4 ms, frozen 0 ms; 25 canvases, 2.9 million dots; 29 files, 85 kB; moving by itself 7/4/4/2/8 percent by stop, changed by a tap 17/3/10/8/11

## Building it

- **Drawn today with:** A flat 2D painting, redrawn every frame; up to 320 pasted light dots, 117 on weak phones
- **Needs of its own:** The rule that lets clocks fall into step within three seconds every time, and takes over a tapped beat.
- **Files that change first:** `pulse.js`, `terraces.js`, `scene.js`, `jar.js`, `frog.js`, `bloom.js`, `moon.js`, `type/laila-600.woff2`
- **Watch out:** Flashing can harm people. Never more than one flash a second, slow to rise, small dots and no white screen; faster taps count as half the beat; none for those who ask for less motion.

## Done when

**Here, on any machine**

- [ ] Stepped through with a fake clock: the hill never flashes more than once a second, however fast you tap.
- [ ] Tap four times evenly: within five seconds the hill keeps that time.
- [ ] With one frame frozen between flashes the name cannot be read; on the flash it can.
- [ ] The menu reads Résumé with the accents the right way.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check firefly` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
