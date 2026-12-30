<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# safari

**Rebuild.** By Codex. Score today 3 of 20. Size M. Order: wave 1. Shared parts: swarm, lamp, flight, toys, levels.

The subject is all light, heat and waiting in the dark, and the page shows postcards of it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 0 |

## Now

The name stands in dark red letters in front of a huge setting sun, with an elephant and two calves at the water below. Then four round pictures on a plain dark page: a giraffe, a jeep with Botch and Fetch, a sleeping lion, elephants under the moon. A tap makes the giraffe drink, the lion roar or a star fall.

**Weak:** Half a second and three seconds after opening the first picture is the same picture; under one percent of it moves. The four discs are icons above lists, all the same size, on an empty dark page with nothing between them. The herd of an elephant and two calves shuffles on the spot. It is slow to appear: two seconds on a fast Mac.

**Keep:** The giant sun, the letters with the land in them, the lion waking up, the jeep in the river, the colours from orange to blue-green.

## The idea

**The sun goes down behind the black name. Total dark. Then the jeep's lamps go on, and three hundred pairs of eyes in the grass shine back at you, standing as PRANAV GARG.**

- **First three seconds:** Black. The black moves: it is the wrinkled side of an elephant going past your face. Behind his tail the sun comes out, filling the phone, and the name stands in front of it in black, with the herd walking between the letters.
- **On the way down:**
  - Stop 1: name and sun. The shadows of the letters lie across the grass towards you.
  - Between: scroll is the hour. The sun sinks, the shadows run at you, a giraffe's legs pass like pillars.
  - Stop 2: the water hole. Her head comes down into the picture from above and drinks; three rings for three talks.
  - Between: the jeep goes into the river up to its lamps, and a log beside you has teeth.
  - Stop 3: the far bank. Botch drives, Fetch has his nose in the wind. The studio.
  - Between: the last red rim goes out. One green flash. Only the words are left.
  - Stop 4: the posts in the dark, and two eyes. They come nearer as you scroll, until the moon finds the lion around them, and he yawns.
  - Between: crickets. A pair of eyes opens, two, nine, forty.
  - Stop 5: Botch throws the switch and they all shine back at once, as the name. The links lie in the light of the lamps.
- **A tap:** By day every head in the herd turns to your finger, and one animal comes out of the grass and stays with you. By night a lamp swings there and whatever is looking flashes green and gold. Everyone you called by day is among the eyes at the end.
- **Light:** First only the sun, then only the lamps. An eye shines because it throws your own light back.
- **Depth:** Grass blades at your nose, animals at three distances, dust in front of the sun.
- **What makes it move:** The herd keeps together and keeps clear of each other. An eye burns only while its head faces the lamp: heads turn, blink and look away, so the name breathes.
- **The end:** It began as black letters in front of light and ends as light letters in the black. Fetch's two teal eyes blink last.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, eyes that send your own lamps back; steady, and there at once when the lamps go on. Not to be mixed up with sunbeam, firefly, patang, heliostat, joust, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Egrets carry letters and set them down on the elephant's back. LION and he twitches an ear; wait for LIONESS and she stands up in the grass, and the whole herd bolts through the page.
- **crowd** (Magnet Mob): Wildebeest cross the river between trees marked +10 and x3 and leave it as a flood. The magnet is a rain cloud: everything runs to it, and away again when it thunders.
- **rim** (AFTERARC): A dung beetle's ball bounces inside a ring of thorn fence, a pair of buffalo horns is the paddle, the crystals are termite towers.
- **grains** (Drizzl): The elephant pours red dust, sand and ash from his trunk. It heaps up, slides, and he takes a bath in it.

## Levels

- **light**, build this one first: Day is three baked strips and 40 flat animals in one draw. The end is a black screen with 600 bright dots, the cheapest frame of the whole site and its strongest. About 0.4 million dots. Dust goes first. Loading hides behind the elephant: the page starts black and is meant to.
- **full:** 300 animals with bodies you can just make out, dust in the sun, long soft shadows.
- **still:** The name in front of the sun as one picture; at the end the sheet of eyes fades in over black.

## Speed today, on an M2

Cheap to run. But the first picture takes 2 seconds on the M2, because the whole landscape is painted before anything shows. On the weak phone that is ten seconds or more of nothing.

**Most expensive:** Painting the first landscape in full before the first frame.

Numbers of 29 December, phone size: first picture 1999 ms; script 1 / 1.9 ms; gap 16.7 / 18.6 ms; 123 paint calls a frame; frozen while loading 312, longest 312 ms; scrolling: script 2.1, worst 101 ms, gap 95th 18.6 ms, frozen 289, longest 103 ms; 11 canvases, 3.2 million dots; 30 files, 105 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): one wide picture and four round vignettes, printed once, with a few jointed animals on top
- **Needs of its own:** A place for each pair of eyes, once for wide and once for tall screens, that reads as the name but looks like a herd that happens to stand there.
- **Files that change first:** `scene.js`, `sun.js`, `herd.js`, `water.js`, `rover.js`, `lion.js`, `stars.js`
- **Watch out:** Eyes in the dark can frighten. They must look curious: round, blinking, some very low down and some much too high.

## Done when

**Here, on any machine**

- [ ] At 0.5 seconds the screen is dark and moving, at 3 seconds the name can be read against the sun.
- [ ] An animal called by a tap can be found again among the eyes.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check safari` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] With the lamps off nothing of the name can be seen; with them on somebody new reads it in two seconds.
- [ ] The last stop holds 30 pictures a second on the Redmi A7 with all 600 eyes lit.

**After building:** new score, date, and what was not tested.
