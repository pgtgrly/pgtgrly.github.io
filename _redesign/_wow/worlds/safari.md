<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# safari

**Rebuilt on 30 December 2026.** It was by Codex, with 3 of 20; now 17, see the end. Size M. Order: wave 1. Shared parts: flight, lamp, ahead, toys, levels.

The subject is all light, heat and waiting in the dark, and the page showed postcards of it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 0 |

## Before

The name stood in dark red letters in front of a huge setting sun. Then four round pictures on a plain dark page: a giraffe, a jeep with Botch and Fetch, a sleeping lion, elephants under the moon. A tap made the giraffe drink, the lion roar or a star fall.

**Weak:** nothing moved, the four discs were icons above lists, and there was nothing between them.

**Kept:** the giant sun, the lion who wakes up, the jeep in the river, the colours from orange to blue. Of the drawings nothing is left.

## Three ideas, and the one we took

1. **From a balloon, four hundred running animals are the name. After dark a searchlight finds the same herd, and their eyes write it again.**
2. A photo trap: the whole page is one night through one lens on a tree, and one animal after the other comes to look into it.
3. The shadows of a camp fire on the cloth of a tent, and in the end the cloth goes up.

We took the first. It is the only one in which the animals themselves are the name, a stranger can say it in one sentence, and it gives the page a day: it begins in the last sun and ends in the dark, with the same herd in the same place. In the second every stop is a picture again. The third is about cloth, and there are worlds of cloth.

**The two seconds in which somebody turns the phone round:** when the page opens, you rise from the grass into the air in a second and a half, and the herd below you runs together and is a name. And at the very end, when the lamp goes along the dark plain and the eyes come on behind it, letter by letter.

## The idea

- **While it loads:** the sun comes up behind the running herd, and the whole plain turns from red to gold with it. A young giraffe is late, with Fetch at its heels. Botch overtakes everybody. Half way the birds go up. The outlines are the world's own animals, seen from the side at eight moments of a leap.
- **It opens:** nothing changes, except that the animals have bodies now. `leaders.js` has the same ones at the same places before the same sun. Then you rise out of the grass into the air, the two jump into the basket, and the herd comes in from the left and runs into the name.
- **On the way down:**
  - Stop 1: the name on the golden plain. Botch and Fetch look down at it from the basket, and the first words are woven into its side.
  - Between: the balloon comes down. The letters come apart into single animals until you run in the middle of them, with their backs beside you.
  - Stop 2: the water. A giraffe puts her head into the picture and drinks above the talks.
  - Between: Botch and Fetch want to cross. What they drive over are hippos, and one of them yawns.
  - Stop 3: the studio. The jeep stops in front of you, and the four games are played in the grass, by whoever lives there.
  - Between: the jeep overtakes you with its red lights on. In the tree lies a leopard. A photo flash finds her, and she looks at you.
  - Stop 4: night. What stood in the grass were eyes. The lion walks into the headlamps, and the posts stand below him.
  - Between: an elephant goes past so close that there is only skin. Behind him the balloon is up again, and below lies the herd, standing in its letters in the dark.
  - Stop 5: the lamp goes on.
- **A tap:** by day the herd parts under the finger, as wide in the window near or far. The giraffe drinks, the hippo complains, the games go on. The lion comes up to you and roars, and the lamps go out for a moment. By night a tap swings the searchlight.
- **Light:** the sun, then the red after it, then headlamps and the moon, then one searchlight. An eye shines because it throws your own light back.
- **What makes it move:** every animal of the herd has its own place and a spring that pulls it there, and it gets out of the way of a finger. By night they blink, look away and look back, so the name breathes.

**Keep it apart from its neighbours:** eyes that send your own lamp back, and a herd that is the letters. Not to be mixed up with sunbeam, firefly, lanterns, heliostat, murmur ([IDEAS.md](../IDEAS.md)).

## The apps

They are played in the grass above the log with the words.

- **fall** (Word Game Pop): egrets carry letters of red earth and drop them on a log. LION, or wait for LIONESS.
- **crowd** (Magnet Mob): a stampede runs between gates with numbers on them and comes out larger.
- **rim** (AFTERARC): a dung beetle’s ball in a ring of thorns, with a pair of horns for a bat and termite towers for the crystals.
- **grains** (Drizzl): an elephant pours sand in four colours out of his trunk, and it heaps up between two posts.

## Levels

- **light**, built first: the same place, the same animals and the same two endings, with coarser models, less grass, one softness of shadow and 0.2 to 0.45 million dots. A weak card gets fewer dots before it gets still pictures.
- **full:** finer models with fur, more grass, sharper shadows, 2.6 million dots.
- **still:** nine lit pictures with everybody in their places.

## Building it

- **Drawn with:** its own small WebGL2 renderer. All animals are shaped in code out of round forms that melt into each other (`sculpt.js`), and hang on the same sixteen bones (`rig.js`, `wild/walk.js`).
- **Where to look:** `way.js` is the path of the camera, `hours.js` one table with the light of every place, `flock.js` the herd that is the name, `night.js` the eyes, the lion and the lamp. `leaders.js` has the numbers that the scene shares with the loader: change both or neither.
- **Watch out:** eyes in the dark can frighten. They are round, they blink, and some are very low down.
- **All of it is made before the page opens.** Whoever scrolls never waits for a lion. Up to three helpers in the background shape the animals (`helpers.js`), and a browser without them does it in the page.

## After building, 30 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 1 | 2 |

17 of 20, scored by its builder from pictures and from rows of pictures in time. Nobody else has scored it.

**What was counted:** at the light level, on a phone slowed to a sixth: words after 0.4 s, the first picture after 4.7 s, no standstill over 209 ms while loading, 109 ms while scrolling and 108 ms on a tap, 6.4 ms of script for each picture, 7 programs, 0.22 million dots, 42 pictures a second at rest.

- [x] The name can be read in the first and in the last picture, on a phone, on a tablet and in a wide window.
- [x] The counter passes at the light level.
- [x] The loader passes its fourteen tests.
- [ ] `worlds check safari` finds nothing. On the day it was built up to a dozen programs ran beside it, and then one or two standstills on the weak phone went over their limits, most of them while loading. It found nothing else. Run it again on a quiet machine.
- [ ] Somebody new reads the eyes as a name within two seconds.
- [ ] The last stop holds 30 pictures a second on the Redmi A7.

**What nobody has tested**

- A real phone, the Redmi above all, a real graphics card, and Safari. Everything here was seen in Chromium that paints by software.
- How it sounds. Hooves, the roar and the splashes are written, and nobody has listened to them.

**Where it still falls short:** the herd between the gates of Magnet Mob is tiny on a phone. For a moment after the giraffe the bank lies in deep red shadow. What a finger does heals again and leaves no trace.
