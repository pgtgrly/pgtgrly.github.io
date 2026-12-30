<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# popup

**Lift.** By Claude. Score today 9 of 20. Size M. Order: wave 1. Shared parts: sheets, lamp, toys, levels.

A pop-up book is about something flat jumping up at you, and on a phone nothing jumps.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 0 | 1 | 0 | 1 | 1 |

## Now

A pop-up book lies open on a dark desk under a lamp: the name, the studio on ice, a stage, a typewriter, a night city. Scrolling turns the page, one scene folds flat and the next stands up.

**Weak:** On a phone the pop-ups are a strip at the top of a long flat page, seen from above, with jagged edges; the green page under the name is mostly empty. The printed words are small, blurred and squeezed at the studio stop. A turn is over in a blink. The last page is just another page with links.

**Keep:** The desktop picture: letters thick as card in front of the pleated sun. The accordion dog, the folding that is true to real paper, the lamp that can be switched off.

**What was lost since 26 December, and what to give back:** Visible: fewer shadows on the phone, so the paper lies flatter. The new print now flips in 0.24 seconds instead of running over the page slat by slat in 1.1 (0c1b145d, turning.js). Give that back, and one good moving lamp instead of four still ones.

**Given back on 30 December, on the branch `claude/give-back`:** A new app takes over the page in 1.1 seconds again, slat by slat (`turning.js`). The paper folds with it: ice, letters, sun and bomb sink through their slits, then the app's wheel comes up (`studio.js`, `standing.js`, `blast.js`). In between, the sun just vanished and the wheel jumped up. Another choice on the way takes over the slats that have changed, and old print never shows on the next spread. **Left out:** a third shadow lamp on the phone. With smaller maps, the same dots in all, the pictures looked no different, and it draws the book once more. The moving lamp comes with the new idea. **Also mended:** the studio's name reached under the link beside it on a phone. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**On the last page the book does not stop at flat. It goes on opening until its covers meet back to back, and all five scenes stand at once as a star round one lamp, turning, with the name as a giant shadow on the wall.**

- **First three seconds:** A closed book in the dark, one lamp above it. The cover flies open, the name springs up, too tall, and hits the lampshade. The lamp swings, and for five seconds every shadow on the desk swings with it.
- **On the way down:**
  - Stop 1: the name, seen from low in front, so that it towers over a phone
  - Between: the page comes over your head; you look up through its slits, the old scene folds flat behind, the new one unfolds in front
  - Stop 2: the ice, Botch and the accordion dog
  - Stop 3: the stage, curtains part by themselves
  - Stop 4: the typewriter types the newest title
  - Stop 5: the night city, lamp off, only its windows lit
  - Last: past flat, the covers meet, the book stands up as a star and scroll turns it round
- **A tap:** A knock on the lamp, from the side you tapped. It swings and slowly comes to rest, and every tap leaves a paper snippet on the desk that stays through the book.
- **Light:** One lamp that really hangs and swings. Its shadows are the second show: long, hard and moving.
- **Depth:** Pages pass over the lens, pencils and snippets lie big and soft in front.
- **What makes it move:** One angle, the angle of the page, folds every piece at once, as in a real book, with a spring at the end.
- **The end:** The star turns, each scene passes the lamp and throws its shadow on the wall, the name last and largest. Close the book, and it lies in the dark as at the start.

**Keep it apart from its neighbours:**

- Something as big as the page tips over: here, a book opens past flat until its covers meet. Not to be mixed up with dominoes, flaps, regatta, backstage ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Card letters drop into a slot. PAGE pops up a flag. Wait for PAGEANT and a whole paper parade unfolds across both pages.
- **crowd** (Magnet Mob): The crowd is a paper chain of men. Each gate is one more fold: open it and there are two, four, eight, sixty-four. The magnet lies under the page and drags every paper clip on the desk to it.
- **rim** (AFTERARC): A paper wheel turns behind a round hole, its crescent catches a split pin that bounces, the crystals are pop-up gems that fold flat when hit.
- **grains** (Drizzl): A hole punch pours its dots into the gutter of the book; the page tilts with your scroll and they slide in stripes of colour.

## Levels

- **light**, build this one first: About 300 flat pieces in one draw, print baked once, no shadow pictures: each piece throws one dark flat shape on the page, worked out from the lamp. One pass at 0.45 million dots, 30 a second, still when the lamp hangs still. Dropped first: soft focus, wood grain, thickness of far pieces. The jump at the start and the hard swinging shadows stay, and they are the show.
- **full:** As now with one swinging lamp, one crisp shadow picture and the star at the end.
- **still:** Five painted spreads that unfold as CSS cards along the gutter, with the lamp glow sliding over them.

## Speed today, on an M2

It stands still for two seconds at the start while 62 small programs for the graphics card are made. Then each lamp draws the whole book again for its shadow, although paper is the simplest thing there is to draw.

**Most expensive:** Up to four shadow pictures and a soft focus for flat pieces of card.

Numbers of 29 December, phone size: first picture 4123 ms; script 4.7 / 12.7 ms, scrolling 4 / 36.9, longest 115; frame gap 16.7 / 150; 202 draws, 42,708 triangles, scrolling 419 and 105,554; 62 shaders; frozen 3072 (2325) loading, 474 (215) scrolling; script plus graphics 20.4 ms; 74 files, 274 kB; 9 canvases, 6.3 million dots

## Building it

- **Drawn today with:** Real 3D paper: flat cut pieces that fold with the page, printed words, and up to four lamps with soft shadows
- **Needs of its own:** The star: the book's angle has to run on to a full circle, and the shadow on the wall.
- **Files that change first:** `turning.js`, `lamp.js`, `view.js`, `pop.js`, `print.js`
- **Watch out:** Words printed on a page seen from low in front get hard to read. Keep them on a flap that stands towards the reader.

## Done when

**Here, on any machine**

- [ ] On a 390 by 844 phone the name fills more than a third of the window
- [ ] Every line on the pages is at least 13.5 px and sharp
- [ ] The book opens past flat and all five scenes can be seen together
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check popup` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture under 1.5 seconds on the M2, no standstill over 200 ms
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
