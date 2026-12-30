<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# anamorph

**Is there, needs polish.** By Claude. Score today 14 of 20. Size M. Order: wave 5. Shared parts: flight, softname, toys, levels.

It has a true trick, light, and an ending; it must only let you see the trick.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 2 | 1 | 1 | 1 | 2 | 1 | 2 |

## Now

Hundreds of ladders, spoons, fish and chairs hang on threads in a sunny hall and spell the name. You walk round them and they become an eye in a magnifying glass, a talking mouth, a pencil. At the end they are a tangle, but their shadow on the wall still says PRANAV GARG.

**Weak:** On a phone the walk is hidden: the picture is always finished when you look, so it could be a flat collage. Half way between stops you still see complete pictures. The opening shows the finished name, no turn. One tap drops one spoon. The apps are the icon and a yellow sign with the app's name.

**Keep:** Everything: the hall, the light, the colours, the threads, the shadow at the end, which is one of the best closing ideas of the 147.

**What was lost since 26 December, and what to give back:** Clearly visible: the opening turn of the cloud, which explains the whole trick, was cut to a quarter (anamorph/assets/site/main.js: intro 1 to 0.28), and the camera follows 2.6 times as fast. Give both back. On a phone the links Plain page and All worlds slide over the bio text while you scroll.

## The idea

**Nothing moves but you. From the front the hanging things say PRANAV. Walk a quarter round, and the very same things, not one touched, say GARG.**

- **First three seconds:** You stand inside the cloud, a chair an arm's length away, a fish turning. You step back three steps, and the mess closes into PRANAV.
- **On the way down:**
  - Stop 1: PRANAV, still.
  - Between: a slow walk round; the letters come apart into depth, a ladder passes in front of your face.
  - Stop 2, job: GARG, from the side.
  - Between: only now the reels under the roof run and the things are hauled into a new cloud, and you walk straight through it.
  - Stop 3, studio.
  - Stop 4, talks: the mouth; seen from behind it is an ear.
  - Stop 5, posts: the pencil.
  - Stop 6, links: under the cloud, facing the wall.
- **A tap:** Cut the thread. The thing falls, swings its neighbours on the way, crashes, and stays on the floor. The hole stays in the letter, and in the shadow at the end.
- **Light:** The sun moves along the wall as you walk; its patches climb the cloud.
- **Depth:** Threads and objects pass close on both sides; that is the whole world.
- **What makes it move:** Each thing is a pendulum; a falling one gives its push to what it hits.
- **The end:** The sun stands low, and a tall mirror sends it in from the side as well. Two shadows fall on two walls that meet in a corner: PRANAV on one, GARG on the other, from one tangle. The pieces you cut are missing in both.

## The apps

- **fall** (Word Game Pop): Letters are hauled up on reels and hang as things. Take HALL; or wait, and HALLWAY makes every thread snap at once, and all is hauled back.
- **crowd** (Magnet Mob): Tin toys walk a tightrope through hoops, x2, x3. The magnet is the crane: spoons, pans and scissors fly out of the letters to it, and are let go.
- **rim** (AFTERARC): A hoop hangs in the middle; the ball bounces between hanging cymbals, a banana goes round as paddle, glasses shatter.
- **grains** (Drizzl): A cut sack pours coloured sand from the roof. The heap on the floor grows till it buries the lower row, and avalanches as you walk.

## Levels

- **light**, build this one first: Each thing as a simple shape of 40 to 80 triangles, one colour per face, 260 of them in one call: 20,000 triangles. The hall is one baked picture on a box. The shadow is the same things pressed flat on the wall in one grey. No blur, no reflection, no threads beyond 40. Bright toys, a slab of sun and the turn are enough. Resolution falls first.
- **full:** Same picture with 200,000 triangles; reflection every second frame.
- **still:** Front, half way and side as three baked pictures, slid in layers.

## Speed today, on an M2

Every small thing has thousands of triangles, drawn again for the shadow and for the floor, then blurred.

**Most expensive:** 700,000 triangles drawn three times.

Numbers of 29 December, phone size: never says it is ready; script 3/4.8 ms; load frozen 2668 ms (longest 1770); scroll script 4.1/20.6/49 ms, frozen 50 ms; 174 to 240 draws, 709,090 to 856,314 triangles; one frame 19.9 ms; 60 files, 402 kB; 5.1 million dots

## Building it

- **Drawn today with:** 3D (three.js): 640 to 800 thousand triangles of ladders, spoons and fish on threads in a sunlit hall, real shadows, floor reflection, lens blur
- **Needs of its own:** A solver that places things so that they fill both words at once; it exists for one word (anamorph/_src/solve.js).
- **Files that change first:** `anamorph/assets/site/main.js`, `anamorph/_src/solve.js`, `anamorph/assets/site/swarm.js`, `anamorph/assets/site/hang.js`
- **Watch out:** Two words from one cloud need care: PRANAV is wider than GARG, so spread both to the same height and let empty places be filled by thin things.

## Done when

**Here, on any machine**

- [ ] In the first 3 s the loose things close into PRANAV.
- [ ] From stop 1 to stop 2 not one object changes its place.
- [ ] A cut thing is missing in the shadow at the end.
- [ ] No link covers other words on a 390 wide phone.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check anamorph` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
