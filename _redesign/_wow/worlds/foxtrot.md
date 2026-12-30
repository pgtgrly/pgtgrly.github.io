<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# foxtrot

**Is there, needs polish.** By Claude. Score today 16 of 20. Size M. Order: wave 9. Shared parts: sheets, levels, toys.

One of the few worlds with a beginning, a middle and a joke at the end; it needs the beginning back and one bigger laugh.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 1 |

## Now

The ten letters of the name have eyes, gloves and shoes and dance in the street of a crooked miniature town. Scrolling turns the town past you: sleeping letters in a wall, a nervous microphone, a clock with a face, a cinema, a newspaper on legs. At the end you see Botch turning it all with a crank.

**Weak:** You arrive in the middle of the dance and never see letters turn into people. The studio clock has nothing to do with the apps. Text cards cover half of a phone.

**Keep:** Nearly everything: the turning town, the chorus line, the microphone, the iris that Botch holds open, the letter that hangs upside down.

**What was lost since 26 December, and what to give back:** The worst loss of all: ten letters on a painted board opened their eyes, grew hands and feet, jumped down, and the board flew up to show the town. All deleted. Give it back (0c1b145d, foxtrot/acts/title.js) in three seconds, ended by the first scroll.

## The idea

**You think the camera is moving. Then the houses lift their porches, show striped socks and walk past you in step: the street itself is dancing by.**

- **First three seconds:** A painted board, ten flat letters, readable at once. Beat one they blink, beat two they grow gloves and shoes, beat three they jump down one by one and the board shoots up.
- **On the way down:**
  - Stop 1: the chorus line
  - Between, every time: near houses stroll by on hose legs, far ones tiptoe behind the hill, on the beat of your scroll
  - Stop 2: the lens wakes one sleeping letter, and it leads the way
  - Stop 3: the microphone sings, each talk is a number
  - Stop 4: the studio: the clock opens its belly and the apps' letters, runners, ball and sand come out
  - Stop 5: the cinema, where they play, one app at a time
  - Stop 6: a new front page is slapped up for every post
  - Stop 7: the crank and the iris
- **A tap:** The nearest thing with a face jumps, and the jump runs down the whole street. It keeps its hat back to front until the end.
- **Light:** One theatre lamp. Its round spot lands on the soloist half a beat before he moves.
- **Depth:** As now, plus a lamp post that sweeps close past the eye in every walk.
- **What makes it move:** Everything squashes, follows late and lands on the beat; scroll speed sets the tempo.
- **The end:** The letters climb back on their board, one upside down. The iris shuts, and the whole cast squeezes out through the last small hole on to the black and bows.

## The apps

- **fall** (Word Game Pop): Letters drop as dancers and stand on each other's shoulders. Tap: FOX bows. Wait: FOXTROT builds a pyramid that crashes through the screen into the street.
- **crowd** (Magnet Mob): A line of shoes and gloves multiplies in revolving doors marked +10 and x3. The magnet drags off the name's own gloves.
- **rim** (AFTERARC): The bouncing ball that hops over song words, in a tambourine; a curved glove is the paddle, glass lamps the crystals.
- **grains** (Drizzl): Popcorn and sugar pour out of the cinema in layers and bury the newspaper up to its eyes.

## Levels

- **light**, build this one first: Old cartoons ran at twelve pictures a second, so the weak phone may too. The town is baked into six wide cut-outs, and the two houses nearest to you are cut-outs of their own on two jointed legs. Dancers become parts drawn once: body, gloves, shoes, eyes, about 120 rectangles in one pass with the grain. Soft focus goes first, then the far legs.
- **full:** As now in 3D, with every near house walking.
- **still:** The street as one picture, ten letters bobbing on the beat with CSS.

## Speed today, on an M2

The town takes 1.4 seconds to build. Each new drawing costs 30 to 40 ms of script on the M2, about a quarter of a second on the weak phone.

**Most expensive:** All figures are drawn again as paths on a full-size 2D sheet and sent to the graphics card for every picture.

Numbers of 29 December, phone size: first picture 2952 ms; script 0.1 / 30.1 ms; frame gap 16.7 / 33.4; 14 shaders; frozen while loading 1658, longest 1445 ms; scrolling: script 1 / 41.5, worst 49 ms, frozen 53; up to 127,744 triangles and 26 draws; script plus graphics 8.4 ms; 69 files, 330 kB; 2 canvases, 2.6 million dots

## Building it

- **Drawn today with:** ink drawings on a glass sheet in front of a miniature town in three.js, eight to twelve pictures a second
- **Needs of its own:** Legs for houses; a cast made of parts instead of paths.
- **Files that change first:** `foxtrot/assets/site/acts/title.js`, `foxtrot/assets/site/town/houses.js`, `foxtrot/assets/site/draw/ink.js`, `foxtrot/assets/site/acts/end.js`
- **Watch out:** Every figure stays invented.

## Done when

**Here, on any machine**

- [ ] The letters come alive within three seconds, and one scroll ends the opening at once.
- [ ] Between any two stops at least two houses are walking.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check foxtrot` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Twelve pictures a second hold on the Redmi A7 for five minutes.

**After building:** new score, date, and what was not tested.
