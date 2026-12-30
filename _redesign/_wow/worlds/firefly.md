<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# firefly

**Built** on 30 December 2026, see the end of this page. Before that by Codex, 4 of 20. Size M. Order: wave 1. Shared parts: swarm, grid, lamp, toys, levels.

The real thing is one of the great sights on earth, and the page leaves out the part that makes it so.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 | 0 |

## Now

Rice terraces under a moon, the name in fat yellow green letters, two big beetles and a few dozen glowing dots that blink each to itself. Then a tree frog, Botch and Fetch at a jar, a white flower, a moon moth, each on a leaf over a card. A tap scatters the dots, tips the jar, opens the flower a little.

**Weak:** The lights are decoration on lettering that shines by itself, so the dark has no power. Below the first stop there are no fireflies to speak of, only a drawing and a card on dark blue. The frog hardly moves when tapped. Fault: the typeface has its accents the wrong way round, the menu reads Rèsumè.

**Keep:** The terraces and village lamps, the frog, the jar, the moth, the calm and the low cost.

## Three ideas, and why this one

1. Night photography: the page is a film in the developer, the fireflies draw long lines on it, and the name comes up in the dish.
2. A stadium of beetles: two choirs of fireflies on two banks answer each other, and the visitor conducts.
3. A thousand clocks: each firefly blinks as it likes until all of them blink at once, and then they learn your beat.

The third was taken. It is the only one that is true, one sees it without being told, and a finger can join in. **The second at which somebody stops scrolling:** two seconds after the page opens. The hill has just gone quite dark, and then it is all of them, and it is the name.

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

- [x] Stepped through with a fake clock: the hill never flashes more than once a second, however fast you tap.
- [x] Tap four times evenly: within five seconds the hill keeps that time.
- [x] With one frame frozen between flashes the name cannot be read; on the flash it can.
- [x] The menu reads Résumé with the accents the right way.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check firefly` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

## After building, 30 December 2026

**18 of 20**, by the one who built it, from still pictures and rows of pictures in time. Nobody else has scored it yet.

| Test | Before | Now | Why |
|---|---|---|---|
| Opening | 0 | 2 | Fetch tips the lid off a jar, some hundred fireflies pour out over the water and settle on the hill. It goes dark. Then all of them flash at once, and it is the name, two seconds after the page opened |
| Name | 1 | 2 | It is made of nothing but fireflies that sit in the trees. Between two flashes it is gone |
| Journey | 0 | 2 | One camera through one night: hill, rice fields, a tree with lights in it, wet leaves, frog, wood, jar, reeds, lily, a river between mangroves, over the last ridge. The way is as full as the stops |
| Light | 1 | 2 | There is no lamp. Everything is lit by the flash and falls back to blue a second later. Fetch's lantern is warm, the lily shines from inside, and at the end the stars do it. The weak place: the colours are the same green and blue all the way down |
| Depth | 0 | 1 | Leaves pass right before the eye, the hill is far and the ridges are farther. But it is all painted sheets standing in space, and from the side one could tell |
| Alive | 1 | 2 | Every firefly has a clock and is nudged by those that flash near it. The frog hunts, Botch misses with his net, leaves sway, the moth comes to the lily |
| Tap | 1 | 2 | A light goes on under the finger, a ring of flashes runs over the hill, and the beat that was tapped stays, on every stop below |
| Payoff | 0 | 2 | Over the ridge, the whole valley flashes the name in the visitor's beat and the lake doubles it. On the third beat it is dark down there and the stars write it |
| Cast | 0 | 1 | Botch catches them, Fetch carries the lantern to the water and tips the lid at the start, and they row the boat together. But the hill would fall into step without them |
| Retell | 0 | 2 | The one where the dog lets the fireflies out of a jar and they flash the name in the beat that you tap. Whoever never taps misses half of it |

**The counter at the light level**, on a machine that was busy with other builds all the time: words after 0.2 to 0.7 s, longest standstill 133 ms while scrolling and 104 ms after a tap in the best of the last runs and 187 and 93 in the one before, 257 to 406 ms while loading (the limit is 300), script 9.5 to 14 ms with the processor slowed six times, 5 programs, none linked late, 0.47 million dots, nothing sent or copied while running, 0.41 million dots of canvas. Heliostat, measured in the same runs, had 87 ms while scrolling and 409 while loading. With three times as much going on beside it, both were far over, this one further (943 ms while loading and 665 while scrolling, against 319 and 243). So it is near the limits and not safely inside them, and the two boxes above stay open until it has been counted on a quiet machine. `worlds check` finds nothing else.

**What it is made of:** `cut.js` keeps everything painted in one stack of pictures on the card and draws it as cut-outs in space, what is near first, so that what is hidden costs nothing. Two programs: one for leaves, with a rounded form in every leaf, so that a flash from the left lights its left side, and one for water. `light.js` drops the glow of every firefly into a small field over the window, made with the shared `grid.js`, and the leaves look up there how bright it is and from which side: a thousand lamps cost no more than one. `flies.js` has the clocks. Each minds the ones next to it, hurries when they are ahead and waits when they are behind. 1,140 fireflies on the first hill at the full level, 360 at the light one. Everything is painted by the visitor's own device behind the loader, 99 sheets.

**The loader:** the same night from the other bank. Fireflies come from outside and squeeze through the holes in the lid of a jar. The more there are in it, the more one sees: moss, stones, trees, Fetch. What stands behind her is what stands in the first picture. When the hill is there she tips the lid off. No script, 9 KB.

**Different from the plan, and why**

- It doesn't begin with one spark in the wrong place. Since the page waits for the scene, the jar tells the beginning, and the first picture has to answer it at once.
- The hill shows about twice as many lights as the plan had, and the landscape is not two baked pictures. Every leaf is lit by the flies near it, so a tap lights the place where it was.
- The frog doesn't come closer with every flash. It eats what is tapped into being, and its belly shines.
- Fetch carries the light to the lily, and there is a boat on a river. Neither was in the plan. The way to the last stop needed a place of its own.
- The stars don't only blink. They write the name.

**Not tested:** any graphics card, the M2 and a weak phone included. Safari. A real phone. The sounds by ear, and whether the hill is felt to follow a beat that somebody taps with a real finger. How the opening feels to somebody who sees it for the first time.
