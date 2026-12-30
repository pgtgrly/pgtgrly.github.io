<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# backstage

**Lift.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 2. Shared parts: sheets, flight, toys, levels.

A page that is really a door is unforgettable, but a door has to be shut again.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 2 |

## Now

A plain white page with the name in black. Then the V slips, a hand pulls it back, and as you scroll the page swings round like a door: behind it are plywood, ropes and a crew of small wooden people who hold the letters up. They carry the studio in, haul up the talks, stack the posts and take a bow. One lamp stays on.

**Weak:** The trick is told at the first scroll and never used again: the page you came from does not come back. On a phone the plain page is almost empty for a long time, with the name small at the bottom, and the turned page is cut off at both sides. The later stops are white boards before the same brick wall. The end is lamps going out one after another, which is pretty and leaves you with buttons.

**Keep:** The white that is exactly the browser's white, the letters sawn to fit their holes, the crew and their jobs, the talks as counterweights, the clock with your own time, the one lamp left on.

**What was lost since 26 December, and what to give back:** Only dragging went. The stops stand still longer, and painted scenery for each app is hauled up now, again in the shape of icons. Nothing to take back.

## The idea

**The white page swings open on the crew that holds its letters up. At the end they slam it shut, and a small wooden hand sneaks out to turn the one letter that is upside down.**

- **First three seconds:** The dullest page in the world: white, black name, two links. For a second nothing. Then something knocks from behind. The V tips over, a small hand feels round the edge of its hole and sets it back, not quite straight. The whole page shakes, a crack of warm light runs down its left side, and somebody on the other side says ssh.
- **On the way down:**
  - Stop 1: a page
  - Between: its edge swings past your face, as thick as a plank, and warm light and noise come out
  - Stop 2: the back of the name, everybody at work, and they all stop and look at you
  - Between: they decide that you are staff, and somebody presses a rope into the picture
  - Stop 3: the studio rolls in, Botch and Fetch on the swing
  - Between: scenery flies up and down in front of you
  - Stop 4: the talks on their ropes, one person as the weight of each
  - Between: planks are carried past close to your eye
  - Stop 5: the posts, held over their heads
  - Between: a bell. They look at the clock and run
- **A tap:** A knock. On the page, the letter you hit drops a little and is put back crooked. Behind it, whoever stands there jumps and lets go. What you knocked crooked stays crooked.
- **Light:** In front the flat white of a screen without any light. Behind it one warm lamp that swings on a wire and throws the crew's shadows, large, onto the back of the page.
- **Depth:** The page itself is the nearest thing there is, it brushes past you. Ropes and planks come next, the brick wall is far.
- **What makes it move:** The door is heavy: it starts slowly, runs on, and stops with a thud that everything loose feels. Hands hold weights, and when a hand lets go the thing falls.
- **The end:** Everyone runs, props fly, the door comes at you and slams. White, silence, the plain page with the links, exactly as at the beginning. Only the last G is upside down. A small hand comes out, feels, turns it round, straightens the letters you knocked, pats the page and is gone.

**Keep it apart from its neighbours:**

- Something as big as the page tips over: here, the page is a door, opened at the start and slammed at the end. Not to be mixed up with dominoes, flaps, popup, regatta ([IDEAS.md](../IDEAS.md)).
- Seen from the other side of the page: here, a crew holds the letters up behind it, and they shut it in the end. Not to be mixed up with cutthrough ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The crew runs in with letters that are late and drop. PROP stands and wobbles; wait for PROPEL and the wind machine starts and blows the crew off the stage.
- **crowd** (Magnet Mob): The crew itself runs at you through stage doors marked +10 and x3, and more come out than went in. The magnet hangs from a rope: nails, lamps, hinges and buckets fly to it, and the scenery that they held falls over.
- **rim** (AFTERARC): A ball in a wooden hoop, one of the crew pushes a curved bench round its rim, bottles of sugar glass shatter.
- **grains** (Drizzl): Someone cuts a sandbag. It pours, heaps up on the boards, slides, and the thing that it held up comes down.

## Levels

- **light**, build this one first: The page is one flat board that turns on its edge, real perspective, two painted sides. The crew are eight people of six painted cut-outs each, moved by the same springs, 50 pieces in one draw. Wood, bricks and their light are painted once. Shadows are flat dark shapes on the back of the page. Dropped first: ropes that swing, then people at the back. White page, warm crack, black figures: that contrast costs nothing.
- **full:** The theatre as it is, built while you read, with the slam at the end.
- **still:** The door is a plain turned layer of the page itself, with one picture behind it. The knock, the slam and the hand still work.

## Speed today, on an M2

17 ms a frame on the M2. The worst fault is scrolling: ten seconds stuck in all on the way down, three and a half at a stretch, on the M2. On the Redmi that would be about a minute.

**Most expensive:** Something is prepared the first time each later stop is drawn, although the page tries to do it beforehand; where exactly still has to be traced. In use it draws up to 1.2 million triangles.

Numbers of 29 December, phone size: never says that it is ready; script 5.2 / 6.2 ms, while scrolling 6.2, worst 3554; script plus graphics 17.3 ms a frame; 183 draws, up to 287; 830,000 triangles, up to 1210,000; 84 shaders; frozen while loading 4293, longest 2981 ms; frozen while scrolling 10342, longest 3554 ms; 16 drawing surfaces, 2.6 million dots; 50 files, 339 kB

## Building it

- **Drawn today with:** True 3D (WebGL, three.js) behind an ordinary white web page: a wooden stage with some twenty small jointed people moved by springs
- **Needs of its own:** A front that is the real text of the page until the door moves and again after the slam, so that every link in it works.
- **Files that change first:** `main.js`, `hero.js`, `board.js`, `studio.js`, `talks.js`, `tower.js`, `bow.js`, `crew.js`, `house.js`, `site.css`
- **Watch out:** The cutthrough world lets you walk through a door and look back at the page from behind. Here it must stay about the people holding it up. And the dull first second must not last three, or visitors leave.

## Done when

**Here, on any machine**

- [ ] The first and the last picture are the same, dot for dot, once the hand is gone, apart from the links at the end.
- [ ] Nothing is built and no drawing program is prepared while scrolling.
- [ ] At 390 by 844 the name fills the width of the page in the first picture.
- [ ] Links work before the door opens and after it is shut.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check backstage` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new laughs at the hand.
- [ ] Scrolling straight down never stands still for more than a tenth of a second on the Redmi A7.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
