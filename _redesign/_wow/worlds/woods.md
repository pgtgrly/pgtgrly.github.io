<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# woods

**Lift.** By Claude. Score today 10 of 20. Size L. Order: wave 11. Shared parts: sheets, swarm, toys, levels.

The first picture is one of the richest here, and the best idea is a hidden joke that should be the whole ending.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

The name has grown in bright moss across fallen leaves in low sun. You sit in one place and scrolling turns your head through a day: a beech with eyes, Botch and Fetch by a puffball, talks on the rings of a log, stones in a brook, evening. A tap runs a strange change of colour through the wood.

**Weak:** Views that are not ready are a brown and green smear with black words floating in it; whoever scrolls quickly meets it at every stop. Between two stops you see the edges of the photographs. A few leaves fall, the rest is a still. The app is an icon on a black ball, and on the phone a dark box covers half the picture. The one joke, a leaf that falls upward, is hidden so well that nobody finds it.

**Keep:** The moss letters, the light through mist, the eyes in the bark, the talks on the tree rings, the leaf that falls up.

**What was lost since 26 December, and what to give back:** The day, the eyes in the bark and the puffball are as they were on strong machines, and you no longer arrive at an empty screen. Nothing to give back.

## The idea

**At dusk the wood lets go, upwards. One leaf rises, then ten, then every leaf on the ground flies back to its branch, turning from brown to gold to green, and under them the name is there in moss, in spring.**

- **First three seconds:** The whole screen is dry leaves, edge to edge, close enough to hear. Something runs under them from left to right, very fast, and throws them up behind it like a bow wave. It is Fetch, and where he has run, the name lies bare in green moss. Two seconds.
- **On the way down:**
  - Stop 1: the name in the first sun, leaves still coming down
  - Between: the head turns, a trunk goes by so near that you see the lichen
  - Stop 2: the old beech opens one eye; the day job
  - Between: a jay, a rush of wind, more leaves; they are ankle deep now
  - Stop 3: the clearing, the puffball and the studio
  - Between: the light turns to honey
  - Stop 4: the talks on the rings of the log
  - Between: you look straight up into the crowns while they empty
  - Stop 5: the posts on the stones in the brook, leaves floating by
  - Between: nothing falls any more; the floor has covered everything
  - End: evening, the name buried. Then the first leaf goes up
- **A tap:** The leaves under your finger jump as if kicked, whirl, and come down elsewhere. The bare patch stays bare and something grows in it: moss, then a mushroom, by the end a primrose.
- **Light:** One low sun between trunks. It moves through the day, and at the end it runs backwards with the leaves, from evening to a green morning.
- **Depth:** Leaves fall in three distances, the nearest as big as a hand and out of focus.
- **What makes it move:** A leaf does not drop, it slides from side to side on the air. At the end the same slide runs upwards.
- **The end:** You came into a wood in autumn and leave it in spring. Scroll back up and it is half a year earlier.

**Keep it apart from its neighbours:**

- It all runs backwards or back up: here, leaves rise to their branches and turn green. Not to be mixed up with powder, ebru, cola ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are cut in leaves that sail down and pile up. WOOD rustles; wait for WOODLAND and the whole pile goes up in the air.
- **crowd** (Magnet Mob): Ants carry crumbs of leaf through gaps in the bark marked +10 and x3 until the log is black with them. The magnet is a drop of honey Botch puts down.
- **rim** (AFTERARC): An acorn runs round inside the hollow log, a bracket mushroom on its rim is the paddle, dewdrops are the crystals.
- **grains** (Drizzl): Spores pour out of the puffball in bands of brown, gold and white, heap up on the log and slide off its round back.

## Levels

- **light**, build this one first: The Redmi cannot grow a wood. It gets the six views as finished pictures made beforehand by the world's own code, each in two versions, about 60 kB apiece, loaded when needed. On top 200 leaves in one draw, and a mask that wipes from autumn to spring. One pass. Dropped first: blur of the near leaves. Moving leaves over a still, deep picture look richer than a moving wood in few dots.
- **full:** As now, with leaves as real flying things on top of the finished views, and each view kept in an autumn and a spring version.
- **still:** The same pictures and twenty leaves moved by the page itself.

## Speed today, on an M2

The wood is grown by script, then each view is lit little by little like a long exposure. Afterwards the picture is still and cheap.

**Most expensive:** The seven seconds until the first view is good enough, on an M2.

Numbers of 29 December, phone size: first picture 7024 ms; script 0.7 / 5.3 ms, 2.2 to 23 while scrolling; frame gap 16.7 / 32.8; 4 draws; 42 shaders; frozen while loading 323, longest 214; script plus graphics 5.1 ms; 48 files, 137 kB; 5 canvases, 1.4 million dots

## Building it

- **Drawn today with:** A wood grown by script, photographed view by view in a slow exposure, then turned and coloured by a second pass
- **Needs of its own:** A tool that makes the views beforehand and stores them; the spring version of every view.
- **Files that change first:** `scene.js`, `live.js`, `mood.js`, `plates.js`, `plant.js`, `crew.js`
- **Watch out:** Thousands of leaves must not turn to noise: they have to rise in a wave that starts from one spot.

## Done when

**Here, on any machine**

- [ ] Two seconds after the first picture the name is bare and readable.
- [ ] The leaves can be followed one by one as they rise, and none jumps.
- [ ] Patches you kicked free are still there at the end, with a flower in them.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check woods` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture under two and a half seconds on the M2 and four on the Redmi.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
