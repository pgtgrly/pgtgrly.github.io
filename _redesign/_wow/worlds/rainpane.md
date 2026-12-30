<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# rainpane

**Lift.** By Claude. Score today 13 of 20. Size M. Order: wave 9. Shared parts: grid, sheets, swarm, toys, levels.

Everybody has written on a window, so this one can move people, but it forgets the best thing about it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 1 | 2 | 1 | 1 | 2 | 1 | 2 | 1 |

## Now

You sit behind a wet, misted window at night. The name is wiped into the mist, and a sharp neon city shows through the strokes. Scrolling turns the hours: one huge drop with the street upside down in it, two window cleaners, lightning, a race of drops, and morning in an old window frame.

**Weak:** The name is already written at the first picture; only its drips run. On a phone the name is muddled: thin strokes, busy city, and the drips cut through GARG. Large dark blue blocks lie over the lower half of every stop. The app is a small sign across the street. The morning has three panes and no event.

**Keep:** The big drop: tap it and it runs down and opens the whole street. Botch in a yellow raincoat with Fetch on the cradle, one of the best scenes with the two. The lightning behind the talks.

**What was lost since 26 December, and what to give back:** A finger used to write the name in 2.3 seconds; now it is there. Give back long and speed from written.js at 0c1b145d. The view also follows the scroll almost four times as fast (scene.js), so hours jump. The dark blocks are new.

## The idea

**Morning. The glass is dry and empty, all the words are gone. One breath on it, and everything that was written in the night comes back.**

- **First three seconds:** A blur of coloured lights. A breath makes the pane go white from the middle. A fingertip squeaks down it, and with each stroke a slice of sharp, bright city appears, until twelve strokes have written the name.
- **On the way down:**
  - Stop 1: the name; the drips start to run.
  - Between: hours go by outside, shop signs go out one by one.
  - Stop 2: the drop, with the day job.
  - Between: it lets go, and the wet path it leaves is the way down.
  - Stop 3: a sleeve wipes a hole from the other side: Botch, Fetch, the studio.
  - Between: the wind swings their cradle away.
  - Stop 4: rain so hard that all the mist is gone; talks, each on a patch of breath, lightning.
  - Between: it eases to single drops.
  - Stop 5: five drops race for the posts.
  - Between: grey, then pink; the glass clears; every word fades.
  - Stop 6: a clean window and a quiet street.
- **A tap:** A breath where you touch: a soft white patch, and in it a small drawing somebody left there. Your fingertip stays in the middle of it, and it is remembered.
- **Light:** The street is the light. It colours the mist from outside, goes down shop by shop, flashes once, and turns into one low sun.
- **Depth:** Drops on the pane at your nose, the cradle just behind, the street running away for half a mile.
- **What makes it move:** Drops hold on until they are too heavy, then run and drink the ones in their way. Grease from a finger keeps mist off, so old writing really does come back when you breathe on it.
- **The end:** Fetch, on the sill outside, puts his nose to the glass and breathes. The mist spreads over the whole window, and there it all is, laid over each other: the name, the hours, the drawings, each of your own taps, with the morning city shining through. Then it fades from the edges.

## The apps

- **fall** (Word Game Pop): The letters are written on breath patches that slide down. RAIN runs; wait, and RAINBOW goes up over the street.
- **crowd** (Magnet Mob): The crowd is umbrellas seen from above, crossing at lights marked +10 and x3. The magnet is Botch's squeegee: every drop on the pane rushes to it.
- **rim** (AFTERARC): The ball is a drop in the round neon sign, the paddle a broken piece of its tube, the crystals bulbs that burst and go dark.
- **grains** (Drizzl): Coloured rain runs down and piles up on the sill in glowing layers, which slide when the wind leans on it.

## Levels

- **light**, build this one first: The street is baked per hour as two pictures, sharp and soft, six hours in all, loaded one ahead. One pass over half a million dots mixes them by a mist grid 128 wide. 60 running drops, each a small upside down piece of the picture; 300 still ones are baked. Lamps blink as a dozen points. Wide view and lens rings go first. Neon in mist is pure colour, ideal for a weak card.
- **full:** As now, with hours that run slowly.
- **still:** Soft picture, sharp picture under a CSS mask that writes the name, three drops sliding.

## Speed today, on an M2

The street is drawn three times a frame, sharp, wide and out of focus, before the glass. One new stop is prepared only when you get there, which costs the third of a second.

**Most expensive:** The out of focus street, made of large round lights over each other.

Numbers of 29 December, phone size: first picture 1907 ms; script 1.6 / 2.4 ms; gap 16.7 / 18.5 ms; 16 draws, 2,918 triangles, 34 shaders; frozen loading 526 ms, longest 451; scroll script 2.1 / 11.2 / 322 ms, frozen 324 ms, all in one piece; whole frame 10.7 ms; 62 files, 159 kB; 5 canvases, 3.9 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: a neon street drawn sharp, wide and out of focus, then a pane of glass with mist, drops and finger writing over it
- **Needs of its own:** A memory of everything written on the pane, kept as one small picture.
- **Files that change first:** `written.js`, `scene.js`, `mist.js`, `hello.js`, `sill.js`, `sign.js`, `site.css`
- **Watch out:** Many lines on top of each other at the end can look like a mess: show them in the order of the night, half a second apart, the name last and strongest.

## Done when

**Here, on any machine**

- [ ] The name is written within three seconds and readable on a phone.
- [ ] The last breath shows a tap made at stop 1 in the same place.
- [ ] No dark block covers more than the words need.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check rainpane` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No stop over 50 ms while scrolling on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
