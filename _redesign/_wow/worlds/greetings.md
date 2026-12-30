<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# greetings

**Lift.** By Claude. Score today 10 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 8. Shared parts: sheets, swarm, flight, toys, levels.

The best joke on the site is told so softly that it needs a crowd to say it aloud.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 1 | 1 | 0 | 1 | 1 | 1 | 2 |

## Now

A sunny old postcard on a wire rack says "Greetings from PRANAV GARG" in fat letters, and each letter is a window on a corner of a lakeside town. Scrolling flies into a letter: a lookout, a bandstand, a drive-in, a motel. Everybody smiles, and at some stops the heads turn to you. A giant concrete trout with a bow tie waves from the hill, and each time you look he stands nearer.

**Weak:** Almost nothing moves: at the stops about one percent of the picture or less. The heads already turn, but nobody in this town ever walked, so nobody notices that they have stopped. The trout who gets nearer is just as easy to miss. The first picture takes more than five seconds, and the letters fill in one after another. On a phone the town is a small painting above a sheet of words. The flight into a letter is over in a blink.

**Keep:** The printed look with its dots and its linen, the letters as windows, the family of five on every card, the heads that turn as far as a neck goes, the trout who is never seen to move, Botch and Fetch, the only two who look at him, the waltz that sags from card to card.

**What was lost since 26 December, and what to give back:** The slides on the big screen change in 0.39 seconds instead of 1.5, and the way between stops is 150 percent of the window instead of 230, so the flight into the letters is short. Give the length back (0c1b145d, film.js, LONG, and site.css).

## The idea

**The town is happy and busy as long as you scroll. The moment you stop, everybody stops too, and every face turns round and looks at you. Smiling.**

- **First three seconds:** The card is there at once, flat and printed. Inside the ten letters tiny people stroll and boats sail. At two seconds they all stand still, and in every letter every head turns to you. One of them waves.
- **On the way down:**
  - Stop 1: the card on its rack
  - Between: you fly into the P and scroll makes them walk, the faster the busier
  - Stop 2: the lookout over the lake, seen from behind. You stop. They turn round
  - Between: over the water, the boats sail only while you move
  - Stop 3: the bandstand. The tune hangs on its last note as long as you read
  - Between: down Main Street, hats are lifted to you
  - Stop 4: the drive-in and the studio. The heads in the cars turn, not to the screen
  - Between: the card turns over
  - Stop 5: the back of the card, five posts, five stamps, and even the faces on the stamps look at you
  - Between: evening, a long shadow with a bow tie falls over the lawn from behind you
  - Stop 6: the motel. There is a room for one more
  - Between: they all walk to the same place
- **A tap:** A postmark thumps down where you tapped, with today’s date. All heads jerk to it, then back to you. The mark stays, and all your marks are on the last card.
- **Light:** One hard sun that sinks from noon to evening. The trout’s shadow tells you where he is before you see him.
- **Depth:** Shoulders and hats close to you, the town, the hills, and the rim of the letter sliding past as you go through.
- **What makes it move:** Scrolling is the town’s clock: it turns the people like the handle of an old film camera. Those with their backs to you have to look over their shoulder.
- **The end:** The whole town has lined up for a group photograph, the trout in the back row. In the middle there is a gap, just as wide as one person. Botch and Fetch pat the empty chair. A flash, and it is a printed card that drops into the rack: "Wish you were here". Now you know why they looked.

**Keep it apart from its neighbours:**

- What happens when the scroll stops: here, everybody freezes and looks at you. Not to be mixed up with unseen, trip ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters come out of the popcorn machine. POP is one piece. Wait for POPCORN and it bursts, fills the stand, the cars, and climbs up the screen.
- **crowd** (Magnet Mob): The family of five walks through a turnstile marked +10 and x3 and comes out as a parade of the same family. The magnet is a souvenir trout for the fridge: it sticks to the rack and pulls over hubcaps, trumpets and at last whole cars.
- **rim** (AFTERARC): A beach ball bounces inside the round rail of the bandstand, a slice of parasol is the paddle, blocks of ice are the crystals.
- **grains** (Drizzl): Coloured sand pours into a souvenir bottle, stripe on stripe, until lake, hill and sun appear. Scrolling tilts the bottle and the picture slides.

## Levels

- **light**, build this one first: It is a printed card, so print it: the ten views are painted beforehand by the same code on one sheet, dots and linen included, which hides that the pictures are small. The people are 60 cut-outs in one draw, each with five heads from "away" to "at you"; turning is changing the picture. Three sheets for each view give the depth of the flight. While you read nothing is drawn at all, and that is the joke. Dropped first: boats, clouds, the paper’s shine.
- **full:** The town as now, with people who walk and turn.
- **still:** Two printed pictures for each stop, looking away and looking at you.

## Speed today, on an M2

5.3 seconds to the first picture, 4 of them frozen, and it freezes again for half a second on the way down. While scrolling it draws up to 929 things in a frame.

**Most expensive:** Painting the whole town ten times over for the ten letters, each with its own sun shadows, before the card is ready.

Numbers of 29 December, phone size: first picture 5325 ms; script 7.6 / 65.4 ms, 8.2 to 120 while scrolling; frame gap 16.7 / 249.5, worst while scrolling 116; 185 draws, up to 929; 166,000 triangles, up to 645,000; 60 shaders; frozen while loading 4071, longest 2855; frozen while scrolling 527; script plus graphics 7.1 ms; 66 files, 453 kB; 6 canvases, 3.8 million dots; moving by itself 4.5 percent of the picture, changed by a tap 5.6

## Building it

- **Drawn today with:** True 3D (WebGL) town, painted like a poster and printed in five inks on a linen postcard
- **Needs of its own:** Heads painted from five sides, paths that people walk only as far as you scroll, and the group photograph.
- **Files that change first:** `scene.js`, `heads.js`, `town/crowd.js`, `town/folk.js`, `paintings.js`, `card.js`, `walk.js`, `cast.js`, `film.js`, `site.css`
- **Watch out:** It must be funny, not horror. Friendly eyes, one person who waves, and they never look angry or come closer while you read.

## Done when

**Here, on any machine**

- [ ] Half a second after the last scroll every visible face points at the reader, and nothing more is drawn until the next scroll or tap.
- [ ] The flat card with all ten filled letters is there before any 3D has loaded.
- [ ] The gap in the last picture is in the middle and nobody covers it, on a tall and on a wide screen.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check greetings` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new scrolls back up to see it happen again.
- [ ] On the Redmi A7 the first picture stands within two seconds.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
