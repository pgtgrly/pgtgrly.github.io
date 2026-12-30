<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# blink

**Lift.** By Claude. Score today 9 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 3. Shared parts: levels, toys.

The rule is excellent and the eyelids are wasted: the dark is where the story should be told.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 2 |

## Now

A green papered room at night with the name torn out of the wallpaper, lit by one small lamp. Somebody in a hat and a long coat stands at the far end of the corridor. Scrolling shuts your eyes, and when they open the room has changed: covered chairs, toy letters, notes on pins, at last a red room that says HELLO.

**Weak:** A tap on the room does nothing at all; only the small word Blink in the menu works. The blink itself, the best thing here, is a third of a second of black. A glow of the last room on your eyelids exists already, but the lids open again before anybody can look at it. Botch is nowhere in the room, only the dog is. The figure in hat and long coat needs its own nature: it has to become a shape that belongs only to this site.

**Keep:** The rule that nothing moves while you look, the torn paper with its ragged edge, the lamp, the chairs under sheets, the red room, the joke that it was only a coat stand.

**What was lost since 26 December, and what to give back:** Holding a finger down to keep your eyes shut is gone, rightly. Nothing to take back.

## The idea

**Shut your eyes and the room still glows inside your lids, in the wrong colours, and there is one more figure in it than there was.**

- **First three seconds:** Two lids part. A lamp, a green wall, the name torn out of it. You look for two seconds. Then you blink, all by yourself, and in the dark the lamp hangs as a blue stain, the name burns violet, and somebody stands beside it. Eyes open: nobody.
- **On the way down:**
  - Stop 1: the name, and nobody there.
  - Between: your scroll closes the lids, slowly, and keeps them shut for a whole second. The last room floats there and fades from the edges, and the figure in it is one step nearer.
  - Stop 2: talks, over the covered chairs. One chair more than a moment ago.
  - Stop 3: the studio, the blocks have moved.
  - Stop 4: the posts on their pins, the door is now shut.
  - Between: the longest dark. The figure is so near that only buttons and a sleeve fit on your lids.
  - Stop 5: HELLO, in red. Nobody at all. Then the lamp comes on.
- **A tap:** You blink. Where your finger was, a bright spot stays on your lids and floats there in every later dark, like after a flash. The room uses each blink: one thing has moved.
- **Light:** One lamp. Eyes shut, it turns into its opposite colour, so the dark is lit by what you have just seen.
- **Depth:** The lids are the nearest thing, the glow lies on them, the room is behind.
- **What makes it move:** A stain of light fades slowly, slides a little with every movement of the eye, and is strongest where it was brightest.
- **The end:** In the lamplight stands the coat: Botch on top with his bent aerial through the hat, Fetch below, four short legs under the hem. They look caught. You blink once more, and on your lids is only the name.

## The apps

- **fall** (Word Game Pop): Letters are toy blocks that move one place with every blink. Take DOOR and it creaks; wait for DOORMAT and it bangs open.
- **crowd** (Magnet Mob): Every blink multiplies the little wind-up dogs on the floor: through a doorway marked +10, through one marked x3. The magnet draws all the pins, and every note falls.
- **rim** (AFTERARC): The pearl of the hanging watch bounces inside its rim, the hand is the paddle, the stones burst.
- **grains** (Drizzl): Plaster dust runs out of the torn letters and heaps up on the skirting board, a little more after every blink.

## Levels

- **light**, build this one first: A room in which nothing moves is a picture. Each of the six views is worked out once, behind closed lids, at 480 by 1040, in strips while the page is quiet. The lamp's flicker is one number for brightness. The glow is a copy of 96 by 64 dots, turned to its opposite colours and stretched, which blurs it for nothing. With eyes open there is no drawing at all. Dropped first: flicker, then grain. The weak phone shows the same film as the strong one.
- **full:** As now, plus long lids with the glow on them.
- **still:** The same six pictures and two black lids moved by the browser.

## Speed today, on an M2

The page stands still for 3.6 seconds in all while it loads, and for almost half a second when a new room is needed. One picture costs 14 ms on the M2.

**Most expensive:** Three lights with shadows on patterned surfaces that are worked out anew for every dot, although nothing in the room moves.

Numbers of 29 December, phone size: first picture 3294 ms; script 0.6 / 3.7 ms; frame gap 16.7 / 616.7 ms; 40 draws, 89 thousand triangles, up to 153 and 448 while scrolling; 76 shaders; frozen while loading 3603, longest 1387 ms; frozen while scrolling 827, longest 469 ms; script plus graphics 14 ms; 10 canvases, 1.8 million dots; 40 files, 339 kB

## Building it

- **Drawn today with:** True 3D (WebGL): one furnished room with three lights that throw shadows, a still camera, and black lids drawn over the page
- **Needs of its own:** A second drawing for the lids that holds the figure, and Botch and Fetch inside one coat.
- **Files that change first:** `blink/assets/site/scene.js`, `blink/assets/site/props.js`, `blink/assets/site/hand.js`, `blink/assets/site/site.css`, `blink/assets/site/watch.js`
- **Watch out:** From the first blink the figure has the shape it has at the end: a coat far too tall, a crooked hat, four short feet. Mild fright only: no scream, no jump, never more than two blinks in a second, and the words must be back at once for whoever wants to read.

## Done when

**Here, on any machine**

- [ ] Every new room is made while the lids are shut: no standstill with open eyes.
- [ ] The figure is in the glow and never in the open room before the end.
- [ ] A tap anywhere on the room gives a blink.
- [ ] Botch and Fetch are both in the last picture.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check blink` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] People notice the extra figure by the second blink without being told.
- [ ] At the end they laugh.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
