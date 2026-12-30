<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# murmur

**Is there, needs polish.** By Claude. Score today 17 of 20. Size M. Order: wave 10. Shared parts: swarm, softname, toys, levels.

It has a story, real weight and a joke, and the scroll tells it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 2 | 2 | 1 | 2 | 2 |

## Now

Thousands of starlings write the name over still water, with a low sun as its full stop. They copy whatever they see on the jetty: a giant dog made of birds hunts the sun, takes it in his mouth, sleeps on it as the moon and pushes it up again in the morning. A tap sends a falcon through them.

**Weak:** On a phone the words sit right on top of the big dog: 'Talks' hides his legs, the posts hide the sleeping one. The leap at the sun happens between two stops and is easily scrolled past. The apps are icons standing in the sun. The end is three buttons and a list, the quietest picture of the six.

**Keep:** All of the story. The seven neighbours with their thin lines, the reflection in the water, the birds on the wires, the letters carried by birds, the falcon.

**What was lost since 26 December, and what to give back:** The words of an app used to take off letter by letter like birds; that is gone. The flock now changes shape two to three times as fast. The falcon no longer comes by himself. Give back the letters (0c1b145d, studio/letters.js) and slow the shapes a third (murmur.js, most).

## The idea

**The page is there as plain black print. A dog barks, and the print turns out to be twenty thousand birds that were sitting still.**

- **First three seconds:** The browser's own letters stand on the painted sky from the first moment, sun as full stop. At 0.7 seconds Fetch barks. The nearest letter bursts, the fright runs through the rest, the whole flock swings once over the water and comes back down into the name by three seconds, a little less tidy than the print was.
- **On the way down:**
  - Stop 1: the name of birds
  - Between: you are inside the flock, a wing passes your eye
  - Stop 2: one bird and its seven
  - Between: they pour into the disc of the sun
  - Stop 3: the studio
  - Between: Botch throws the ball, the giant dog runs, leaps and bites the sun; this way is the longest, so that nobody scrolls past it, and it gets dark outward from his mouth
  - Stop 4: talks on the wires at dusk
  - Between: he turns round three times and lies down
  - Stop 5: the posts, beside the sleeper, not on him
  - Between: first light, one eye opens
  - Stop 6: he pushes the sun up
- **A tap:** The falcon dives where you tap and the flock tears open. When it closes again, a few birds have not gone back: they sit on that line of words and stay there.
- **Light:** The sun, wherever the dog has it. In his mouth it lights his chest and the water below; the words change from dark to light as it goes.
- **Depth:** Three sizes of bird: dust far off, the flock, and now and then one as wide as the phone.
- **What makes it move:** Each bird watches its seven nearest and keeps clear, lines up, stays close. A fright travels through them faster than any of them can fly.
- **The end:** With the sun back up the birds land on the page and fold their wings, and it is print again. The dog looks at you. He may bark.

**Keep it apart from its neighbours:**

- A flock, and what it leaves: here, the printed words were birds. Not to be mixed up with pointers, library, kolam ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Birds let letters drop on the jetty. BIRD is a chirp; wait for BIRDSONG and every bird on the page takes off singing.
- **crowd** (Magnet Mob): A small flock flies through gates of reeds, +10 and x3, and darkens the sky. The magnet is the falcon turned round: they all cling to it like filings.
- **rim** (AFTERARC): The sun bounces inside a ring of circling birds, a crescent of them slides round to catch it, puffs of white feathers are the crystals.
- **grains** (Drizzl): Birds pour out of the sky like sand, land in a heap on the jetty, slip off the sides and drop into the water.

## Levels

- **light**, build this one first: 2,000 larger birds in one draw, each steered every third frame and carried on in a straight line between. Birds that hold a shape do not look for neighbours at all, they follow a slow swirl. Sky, trees and jetty are one baked picture, the water is the lower half of it upside down with a wobble. Two thousand black marks on an orange sun are as good a silhouette as twenty thousand. Dropped first: wing beats of far birds, then the reflection of the flock.
- **full:** As now, with the opening.
- **still:** Six prints made by the same code, faded into each other.

## Speed today, on an M2

Light for the graphics card. The time goes into steering 11,000 birds one by one in script on the phone.

**Most expensive:** Finding neighbours and steering for every bird, every frame: 5 ms on the M2, over 30 on the Redmi.

Numbers of 29 December, phone size: first picture 1372 ms; script 5.3 / 9.2 ms, 7.4 to 38 while scrolling; frame gap 16.7 / 18.6; 7 draws, up to 17; 143,009 triangles; 12 shaders; frozen while loading 369; script plus graphics 4.5 ms; 54 files, 125 kB; 20 canvases, 4.2 million dots

## Building it

- **Drawn today with:** Up to 20,000 small birds steered by script and drawn in one go, over a painted sky, water and jetty
- **Needs of its own:** Birds that start exactly where the printed letters stand; places on lines of words where a bird can sit.
- **Files that change first:** `murmur.js`, `flock/flock.js`, `flock/words.js`, `story.js`, `layout.js`, `studio/letters.js`, `site.css`
- **Watch out:** The change from print to birds must not show: same typeface, same place, same black, even after a slow load.

## Done when

**Here, on any machine**

- [ ] At 390 by 844 no heading covers the giant dog's head, mouth or the sun.
- [ ] At one screen a second the bite is on the screen for at least one second.
- [ ] After a tap at least five birds sit on the words and are there half a minute later.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check murmur` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Nobody can say which frame the print became birds.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
