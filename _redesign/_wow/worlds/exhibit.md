<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# exhibit

**Lift.** By Claude. Score today 13 of 20. Size M. Order: wave 9. Shared parts: sheets, grid, lamp, toys, levels.

The best point of view of all the worlds; it needs its punch line.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 2 | 1 | 2 | 1 | 1 | 2 |

## Now

You are the thing in the glass case. Soft strange creatures in good coats press their hands to the glass and stare at you, with your name in gold leaf on it. Scrolling wheels your case through the museum, past a dinosaur with a computer for a head, a wall of moths and a bomb on a plinth, until you are nailed into a crate.

**Weak:** It took 4 s to appear with small copies and 20.9 s at full sharpness. On a phone the words cover the lower two thirds, so after the first stop the creatures are dim shapes behind text. The studio shows Botch and Fetch as statues, and the app is the icon in enamel in the same round frame. The end is a wooden wall.

**Keep:** Everything about the first picture: the faces, the eyes, the gold, the red velvet. The knock. The crate with eyes in the gap.

**What was lost since 26 December, and what to give back:** Small and visible: the walk between rooms is much shorter (132 instead of 210 percent of the window, site.css .part), so the halls rush past. Visitors gather only when you knock. Give back the height.

## The idea

**At closing time the hall goes dark, the glass turns into a mirror, and for the first time you see what they have all been staring at: a small orange robot. You are Botch.**

- **First three seconds:** Breath on dark glass. A paw wipes it clear in two strokes and a huge wet nose squashes flat against it. It pulls back: five faces, then the gold name lights up.
- **On the way down:**
  - Stop 1: the crowd.
  - Between: the trolley jolts, a coat brushes past, dust in a beam.
  - Stop 2, talks: the skeleton hall. Outside the glass a small dog looks for somebody.
  - Stop 3, posts: the moths beat against the lamps; a poster on the wall: LOST, ONE ROBOT.
  - Stop 4, studio: the apps as exhibits that work. Fetch sniffs at your glass and is chased off.
  - Between: lamps go out one after another, away from you.
  - Stop 5, links: dark, and the mirror.
- **A tap:** A knock. Every eye in the room turns to that point at once, ears go up, and your print stays on the glass until somebody wipes it.
- **Light:** The hall lamps outside. As they die, the reflection in the glass comes up, exactly as in a window at night.
- **Depth:** Prints and breath on the glass, noses, faces, the hall.
- **What makes it move:** Curiosity: each visitor walks to the last thing that moved and loses interest after a while.
- **The end:** Botch in the mirror lifts his hand as you tap. Behind him Fetch has the key. The door opens, no glass any more, and he runs at you.

## The apps

- **fall** (Word Game Pop): A small creature stacks ivory letters on your plinth. ODD gets a giggle; ODDITY brings the whole room running.
- **crowd** (Magnet Mob): A school class pours through the turnstiles x2, x3. The great red magnet pulls off their buttons, medals, keys and monocles.
- **rim** (AFTERARC): The brass star clock: a pearl bounces in its ring, a crescent moon goes round with your scroll, crystal stars break.
- **grains** (Drizzl): The hourglass exhibit is broken and runs into your case: coloured sand climbs up the glass to the words and slides when the trolley jolts.

## Levels

- **light**, build this one first: The creatures are baked by the world's own code as painted cut-outs: body, two arms, head in five directions, each with the filter already on. Eyes are separate discs that turn, lids that close. Four layers and the glass, one warm light. Breath is a 64 by 64 grid. Eyes that follow your tap do the work, and they cost nothing.
- **full:** Half the hairs, the filter at half size, rooms made while you read.
- **still:** First picture and mirror picture baked; the eyes move in CSS.

## Speed today, on an M2

1.3 million triangles of body and fur, a shadow of all that, then dust, blur and a filter that reads 44 to 60 dots for every dot.

**Most expensive:** The painter's filter, closely followed by the fur.

Numbers of 29 December, phone size: first picture 20,858 ms; script 4/21.5 ms; gaps 33.3/483 ms; load frozen 819 ms (longest 421); scroll script 3.1/9.5/182 ms, frozen 293 ms; 203 draws, 1,276,968 triangles; one frame 21.3 ms; 75 files, 410 kB; 1.3 million dots

## Building it

- **Drawn today with:** Own WebGL: modelled furry creatures with bones, sunlit halls, dust in the light, lens blur, then a painter's filter over it all
- **Needs of its own:** Baking creatures into jointed cut-outs; the mirror with Botch.
- **Files that change first:** `exhibit/assets/site/scene.js`, `exhibit/assets/site/exhibit/company.js`, `exhibit/assets/site/exhibit/paint.js`, `exhibit/assets/site/exhibit/rooms.js`, `exhibit/assets/site/site.css`
- **Watch out:** If Botch is seen earlier the ending is lost: take him out of the studio room and off the first picture.

## Done when

**Here, on any machine**

- [ ] Botch is not seen anywhere before the mirror.
- [ ] All eyes look at the tapped point within 0.1 s.
- [ ] On a phone at least one face is unobstructed at every stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check exhibit` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Faces are on screen within 3 s on the Mac at full sharpness.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
