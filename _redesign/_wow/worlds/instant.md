<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# instant

**Is there, needs polish.** By Claude. Score today 13 of 20. Size M. Order: wave 2. Shared parts: sheets, swarm, toys, levels.

It is one of the strongest worlds of all; it needs its first second, an answer to a tap, and a cheap way to draw it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 1 | 0 | 1 | 1 | 2 |

## Now

A breakfast table caught by a flash: a cat in the air, milk standing up, and drops of water, milk and juice that spell your name. Scroll and the whole accident runs back into its glasses, then forward again: balloon, milk, bulb, explosion. A clock counts one second.

**Weak:** It opens already frozen, so you don't know you are looking at an accident. A tap does almost nothing; no answer can be seen at any of seven stops. Three buttons and a clock sit on every phone picture. The last stop is calm but small. The apps are small tiles in front of the fire.

**Keep:** The idea, all of it: time under your thumb, the name that is only there at 0.43 seconds and from one side, the balloon, the milk, the cat.

**What was lost since 26 December, and what to give back:** Small and visible: the picture is less sharp (2.65 instead of 5.2 million dots), the words scatter half as far. Leave the dots and give back the words (scene.js: 190, 330, 420).

## The idea

**Two seconds of darkness in which something goes wrong too fast to see: a ball, a pop, glass, a cat. Then a flash, and everything hangs in the air, and it is your name.**

- **First three seconds:** Black, the clock at 0.000, a faint ball drifting in. After a second and a half the clock runs, at real speed: a shape crosses, something bursts, too fast to read (you hear it too if the sound is on). Flash at 0.434. Everything stands. The camera slides a little to the side, the name falls apart into drops at all depths, slides back, and it reads again.
- **On the way down:**
  - Stop 1: the name at 0.434.
  - Between: time runs back, drops fly past your face into the glasses.
  - Stop 2, bio: 0.000, a ball in the air.
  - Stop 3, job: the balloon, half skin, half gone.
  - Stop 4, talks: the crown of milk.
  - Between: up through the name, from inside its letters.
  - Stop 5, posts: the bulb and the cat.
  - Stop 6, studio: the blast front, words bent by it.
  - Stop 7, links: 1.000.
- **A tap:** A tap fires a flash from where you touched: hard new shadows, and that moment burns into the picture. The cat hangs there twice, then five times, as in an old strobe photograph. The ghosts stay.
- **Light:** Nothing but flashes: each one comes from another side and leaves its colour.
- **Depth:** Drops at arm's length in and out of focus, objects, the dark wall.
- **What makes it move:** Plain throwing curves. Any moment can be worked out forwards and backwards.
- **The end:** At 1.000 the hand lets go of time: everything plays once at real speed. The cat lands on her feet, the ball drops into the last glass, and all your ghosts show at once along the table, like a contact strip.

**Keep it apart from its neighbours:**

- Something hangs in the air: here, a flash has stopped it, and it stays stopped. Not to be mixed up with exploded, kitchen, midway ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The tiles are blown up in the blast; take BOWL out of the air, or wait and BOWLER knocks the whole table over.
- **crowd** (Magnet Mob): Cereal rings fly through each other as through gates and come out doubled. A fridge magnet drags spoon, toaster and bulb after it.
- **rim** (AFTERARC): Seen from straight above: the bowl's blue rim is the ring, a milk wave the paddle, the pill sized ball bounces, sugar cubes shatter.
- **grains** (Drizzl): The sugar jar tips. A white hill grows at its true angle, and each bit of scroll lets one more slide go.

## Levels

- **light**, build this one first: Time only goes along one known path, so the world's own code bakes each object as 12 to 24 cut-outs with their surface direction, once, at build time. One flash lights them. 1,200 drops as round dots with a bright rim in one call. Half resolution, no lens blur, no glow. Ghosts are the same cut-outs again. Hard flash on black needs no more. The reflection in the table goes first.
- **full:** As now with half the blur steps and the shaders compiled behind the dark opening.
- **still:** Seven baked moments, cut into three layers that slide apart.

## Speed today, on an M2

Fur, glass and fire are searched for dot by dot in long loops, then the lens blur reads 44 more dots each. 22.5 ms misses 60 pictures a second even on the M2.

**Most expensive:** Those object formulas, and compiling them: over two seconds of standstill.

Numbers of 29 December, phone size: first picture 4055 ms; script 1.3/2.5 ms; load frozen 2215 ms in one piece; scroll script 1.7/10.4/17 ms, gaps up to 283 ms; 29 draws, 62,851 triangles, 42 shader parts; one frame 22.5 ms; 34 files, 85 kB; 1.4 million dots

## Building it

- **Drawn today with:** Own WebGL: cat, bowl, balloon, toast and fire are formulas followed dot by dot, thousands of drops as one swarm, lens blur on top
- **Needs of its own:** A build step that photographs the objects along their paths.
- **Files that change first:** `instant/assets/site/scene.js`, `instant/assets/site/instant/light.js`, `instant/assets/site/instant/things.js`, `instant/assets/site/instant/drops.js`
- **Watch out:** A flash can hurt people with epilepsy: one flash per tap, never more than two in a second, and dim ones with reduced motion on.

## Done when

**Here, on any machine**

- [ ] Something moves within 1 s of opening and the name stands at 2 s.
- [ ] A tapped ghost is still there at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check instant` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No standstill over 200 ms while loading.
- [ ] One frame under 8 ms on the Mac at full level.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
