<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# doodles

**Is there, needs polish.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 4. Shared parts: levels, toys, flight.

The end is one of the best surprises of all the worlds; the cat only has to be alive, and the beginning has to come back.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 0 | 1 | 1 | 1 | 2 | 1 | 2 |

## Now

A sheet of squared paper covered in ballpoint doodles, and the thick blue and red letters of the name are made of them. Scrolling flies over the sheet, across dark and red ground you cannot explain, and at the end you see that it was a cat, looking at you, and that the name was the glint in her eye. A tap flies you to one doodle and gives it its number.

**Weak:** The first picture stands still: nothing moved in the first seconds when measured, because the pull back from one doodle was taken out. The nose, mouth and whisker stops are close views of flat red or grey, a list lies on them, and nothing tells you that you are on something alive. The cat herself is a still picture. A tap carries you away from what you were reading and leaves nothing behind.

**Keep:** The whole trick and the surprise at the end. The drawings, that no two are the same, the count, the glint, the little ones that get up and walk, the speech bubbles at the mouth.

**What was lost since 26 December, and what to give back:** The opening is gone: it began close on one doodle and pulled back for two and a half seconds. Give it back in one and a half (0c1b145d, assets/site/scene.js, function opening). Zooming with two fingers and the search went too; leave them out.

**Given back on 30 December, on the branch `claude/give-back`:** The opening (`scene.js`, function opening). The page shows one doodle in the ink of a letter, holds it for 0.3 seconds and goes back for 1.65 until the doodles are the name. The words are there from the start. The rest of the doodles are drawn meanwhile, so a slow phone gets the name after two seconds, too. Whoever scrolls lands at the right place within 0.4 seconds; a tap on a doodle takes over at once. No opening for a page reopened half way down, for less movement or for pictures. **Left out:** zooming with two fingers and the search. **Also mended:** on a phone held sideways the buttons lay on the posts and the links. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**Four million doodles swap seats so that the cat they make can blink. Then she looks at the spot you tapped.**

- **First three seconds:** One doodle of Botch, as wide as the phone, waves. The view shoots back, thousands of doodles are running to their seats, and by two seconds they sit down as the name.
- **On the way down:**
  - Stop 1: the name on white paper.
  - Between: a flight over solid black doodles.
  - Stop 2: the studio, again on white. Suddenly the light goes: from the top down every doodle changes seats with a darker one, all is black for a blink, and it opens again. No explanation.
  - Between: the ground rises and sinks slowly under you, as if it breathed.
  - Stop 3: the job on the red hill, which twitches once.
  - Stop 4: the talks beside a long black line that opens as each bubble comes out.
  - Stop 5: the posts at the end of a whisker, among doodles as big as your thumb.
  - Stop 6: back, back, back: the cat. She blinks, and now you know what the dark was.
- **A tap:** The doodle under your finger hops, and the ones round it hop in a ring. It keeps a red party hat. At the end the cat has a freckle for each of your taps, and her eyes go to your finger.
- **Light:** Ballpoint has no lamp. The dark that sweeps over the sheet at the blink does that work.
- **Depth:** Only size: one doodle fills the phone, four million make a face. A few loose ones walk past close to you.
- **What makes it move:** Nothing is ever redrawn. A drawing may only change seats with its neighbour, dark for light, in a small hop, so every change runs over the sheet as a wave.
- **The end:** The two white fields where you read the name and the studio were the glints in her eyes. She blinks, looks at you, and the name is still there in her left eye.

**Keep it apart from its neighbours:**

- The view pulls back: here, short, only the opening; then the doodles swap places. Not to be mixed up with zoom, culture, yarn, outbreak ([IDEAS.md](../IDEAS.md)).
- A cat that looks at you: here, made of four million drawings that swap places so that she can blink. Not to be mixed up with asleep ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz drops letters drawn in thick biro. PEN gives a small splash of ink. Wait for PENGUIN and every doodle in sight turns into a penguin for a second.
- **crowd** (Magnet Mob): Doodled stick men climb out of their squares and run through two ruled gates, +10 and x3. The magnet pulls every red doodle on the sheet to your finger, and the name loses its red shadow until you let go.
- **rim** (AFTERARC): A ball of scribble bounces in a circle drawn with a compass, a crescent moon goes round the rim, doodled gems break into loose strokes.
- **grains** (Drizzl): The smallest doodles, hearts, dots and stars, pour out sorted by ink and heap up on the line of text below.

## Levels

- **light**, build this one first: The same sum over 0.45 million dots at 30 frames a second, without the second pen frame and without hatching when the doodles are smaller than six dots. The cat and the doodle sheet are painted in small slices while the first doodle waves. At rest the picture is drawn twelve times a second, like a flick book, or not at all. The blink is one line that travels, so it costs nothing extra. Dropped first: walkers, then the hop of far doodles.
- **full:** As now with seats that change, two doodles looked up where one is looked up today.
- **still:** Six sheets printed by the same code, faded, and two of the cat with eyes open and shut.

## Speed today, on an M2

One of the lightest. The load is the slow part: hundreds of doodles and the cat are painted in one go, about two seconds of standing still on the weak phone.

**Most expensive:** The long sum for every dot, which asks up to three pictures of different size what is there.

Numbers of 29 December, phone size: first picture 1701 ms; script 0.1 / 0.8 ms, 1.6 while scrolling, worst 17; gap 16.7 / 33.6; 1 draw; 8 shaders; frozen while loading 422, longest 369; script plus graphics 1 ms; 12 canvases, 3.0 million dots; 36 files, 159 kB

## Building it

- **Drawn today with:** One flat picture worked out dot by dot: each dot finds out which of the millions of ballpoint drawings it belongs to. Nothing is repainted by script.
- **Needs of its own:** Two portraits of the cat, eyes open and shut, and two with the eyes turned, left and right, with the seats that differ between them paired beforehand.
- **Files that change first:** `scene.js`, `doodles/shade.js`, `doodles/cat.js`, `doodles/sheet.js`, `doodles/pictures.js`
- **Watch out:** If the blink at the studio lasts longer than a third of a second people will think the page is broken.

## Done when

**Here, on any machine**

- [ ] The first picture shows one doodle, and at two seconds the name is readable at 390 by 844.
- [ ] The dark at stop 2 is over within 0.35 seconds and the words stay readable through it.
- [ ] The number of taps equals the number of freckles on the last picture.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check doodles` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says 'it blinked' or 'that was the eye' at the end without help.
- [ ] The blink and the pull back hold 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
