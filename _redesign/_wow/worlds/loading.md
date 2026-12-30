<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# loading

**Lift.** By Claude. Score today 12 of 20. Size M. Order: wave 8. Shared parts: swarm, grid, flight, toys, levels.

The idea is one of the best in the collection, and its great moment is there, only a hundred times too small.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 1 | 1 | 1 | 1 | 0 | 2 |

## Now

The name is one glass tube, and it is the loading bar, stuck at 97 percent. Scrolling fills it from the start: each letter is an age, from fish in the P to a city at night in the V, with tiny people living on shelves inside. You follow the filling end from letter to letter. At 100 percent the cork comes out and people climb down on to the links.

**Weak:** On a phone the whole name is only a hand's width at the start and at the end, on a lot of white. The people are so small that you see dots. The way out is a handful of dark figures below the last G: the biggest promise of the page, and the smallest picture. Botch and Fetch are hidden in the G. The apps are an icon one centimetre wide in the bar of the G.

**Keep:** The joke of 97 percent, the glass, the ten colours, the filling end that you follow, the camera, the ledges people can sit on, the white.

**What was lost since 26 December, and what to give back:** The joke was taken out. 'Loading 97%' now says 'Glass 97%', which means nothing; the lines 'Somebody lives in here', 'It was only meant to be a loading bar', 'They have seen the number' and 'That's all of it' are gone, and the bar no longer creeps on and slips back. All in commit c6cb2294: give every one of them back (index.html and scene.js).

**Given back on 30 December, on the branch `claude/give-back`:** Every line of the joke, as notes of the scene (`index.html`), and `Loading` in the bar at the foot. The bar rushes from 0 to 97 in one second when the page opens, sticks, creeps on to 98 every nine seconds and slips back (`scene.js`). The stop where people have seen the number is there again, at the R of GARG (`places.js`, `loading.js`), so the page is 1.5 screens longer. It also carries `t.work`, because the phone check wants the owner's words at every second place. **Left out:** the hints for holding a finger down. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**A hundred percent. The cork flies past your head, and two thousand years of people run out over the white page, fish and elephants and kings and all, more and more, and settle on the words until every line is full.**

- **First three seconds:** 'Loading 97%.' The bar creeps to 98, somebody inside looks up, it slips back to 97. Everybody inside throws up their arms.
- **On the way down:**
  - Stop 1: stuck at 97
  - Between: it rushes back to nothing, and you go in through the glass, as small as they are
  - Stop 2: the R, trees and first huts, somebody waves
  - Stop 3: the first A, fires, a storyteller for the talks
  - Stop 4: the second A, towns, monks copying the posts
  - Between: the V at night, only lit windows
  - Stop 5: the G, now, the studio
  - Between: the last two letters; everybody runs along with you towards the cork, carrying what they own
  - Stop 6: 100 percent
- **A tap:** You knock on the glass. It rings, all of them look up, and the ages after that one have painted your finger on their walls. The dent in the crowd stays.
- **Light:** The glass glows in the colour of the age inside it and throws that colour on the white; at the end the colour runs out over the page with the people.
- **Depth:** Page, glass, shelves, people; then for one second a face as big as the screen, close to the glass.
- **What makes it move:** People move like water through a neck: they push, jam at the cork, burst out, spread, and keep a little room between each other. They climb what is there: your links.
- **The end:** The tube is empty and clear, the page is alive. Last out are Botch and Fetch. Botch reads the number, 100, and pushes the cork back in from outside. It says 0.

## The apps

- **fall** (Word Game Pop): A lift drops letters on the roof of the G. WAIT gets a clap; wait for WAITER and every table in the street is laid at once.
- **crowd** (Magnet Mob): Real people here: they run through gates +10 and x3 and the street overflows. The magnet hangs from a crane and lifts them all by their hats.
- **rim** (AFTERARC): A glass bead bounces in the bend of the G, a curved tram goes round the rim to catch it, chandeliers are the crystals.
- **grains** (Drizzl): Flour from a burst sack piles up on the shelf, slides, and people come with brooms.

## Levels

- **light**, build this one first: Each letter's inside is painted once by its own code into one picture of 512 dots, one letter at a time while you read. Glass is one ring of highlights over it. People are flat stamps with four leg positions: 300 outside, all in one draw, moved by a coarse map of where there is room. 0.4 million dots, one pass. White paper costs nothing, and a dark crowd on white is the clearest picture a cheap screen can show.
- **full:** 1,500 people outside, the landscapes in 3D only in the letter you are at.
- **still:** The filled name as one picture uncovered from left to right, and the crowd already sitting on the links.

## Speed today, on an M2

Everything is drawn as if seen from close by, also when the whole name is a hand's width.

**Most expensive:** 666,000 triangles and 7.5 ms of script for people two dots high.

Numbers of 29 December, phone size: first picture 1831 ms; script 7.5 / 12.2 ms; gap 16.7 / 83.3; 84 draws, 666k triangles; 24 shaders; frozen while loading 480, longest 334; script plus graphics 11 ms; 40 files, 108 kB; 2 canvases, 1.3 million dots

## Building it

- **Drawn today with:** A bent glass tube drawn in 3D on white, with ten small landscapes and hundreds of tiny people inside
- **Needs of its own:** A crowd map that knows the lines of words as ledges; painting one letter at a time without a standstill.
- **Files that change first:** `out.js`, `folk.js`, `glass.js`, `scene.js`, `places.js`, `show.js`, `index.html`, `site.css`
- **Watch out:** People sitting on every line can make the links hard to read or to press: they sit on top of the letters, never in front of them.

## Done when

**Here, on any machine**

- [ ] At 390 by 844 at least 200 people are outside within three seconds of 100 percent.
- [ ] Every link can be read and pressed while they sit on it.
- [ ] The text says Loading, and at the top it moves from 97 to 98 and back.
- [ ] A knock on the R can be found as a painting in a later letter.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check loading` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
