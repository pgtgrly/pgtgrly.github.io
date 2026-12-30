<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# bonbon

**Rebuild.** By Codex. Score today 3 of 20. Size L. Order: wave 6. Shared parts: swarm, sheets, lamp, flight, toys, levels.

It draws sweets very well and has not one thing that sugar does.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

A big wrapped sweet with the name on its red label, on mint green rays. A tap twists the ends. Below come a heart-shaped box of chocolates with Botch and Fetch, three lollipops, a sugar scale and a small carousel of jars, each on its own wallpaper.

**Weak:** Five shiny objects on five wallpapers with nothing between them. Nothing melts, sticks, stretches or breaks. The scale stop hardly moves. It also stutters at about seven pictures a second, even on the fast Mac.

**Keep:** The gloss of the drawings, the wallpapers, the lollipop spirals, the round friendly lettering, the lit night scene.

## The idea

**A fat log of hot sugar is pulled from as wide as a door to as thin as a pencil, and wherever you cut it the name is inside.**

- **First three seconds:** Bars of red and white sugar slide in from all sides, end on, and press together. In the third second they close into one round face as wide as the screen, and the face reads Pranav Garg.
- **On the way down:**
  - Stop 1: The cut end of the log, glowing from behind, soft enough to sag, so it is rolled all the time.
  - Between: It is pulled away from you. Its red and white walls stream past on all sides.
  - Stop 2: Botch rolls the log, Fetch has the other end in his teeth and runs. He is the machine. The apps play in the copper pan.
  - Between: The rope loops over a hook and folds, and with air in it the glassy red turns to silver satin.
  - Stop 3: Three finished sticks on marble, one for each talk.
  - Between: The knife starts, slow, then very fast.
  - Stop 4: Slices rain and heap up, every one with the name in it. Five big ones carry the posts.
  - Between: They pour into a jar in the shop window as it gets dark.
  - Stop 5: The jar, lit from behind like church glass.
- **A tap:** The knife comes down under your finger. Crack, and a slice with the name tips towards you and joins the heap for good.
- **Light:** One lamp stands behind the sugar. Thin sugar glows, thick sugar goes deep red, and the colour falls on the marble and on the paper with the words.
- **Depth:** Sugar walls and flying slices close to you, the bench in the middle, the shop shelves behind.
- **What makes it move:** What gets longer gets thinner. Warm sugar sags and swings, cold sugar cracks. Slices tumble, land and slide.
- **The end:** You move towards one slice in the jar until its face fills the screen with light coming through. It is the picture from the beginning, a thousand times smaller.

## The apps

- **fall** (Word Game Pop): Letters are wafers that drop into the box. SUGAR is one snap; wait for SUGARED and the whole box jumps.
- **crowd** (Magnet Mob): Jelly people run between liquorice gates marked +10 and x3. The magnet pulls tins, foil and moulds from the shelves.
- **rim** (AFTERARC): A peppermint bounces in the copper pan, the paddle is a bent scraper, the crystals are rock sugar.
- **grains** (Drizzl): Coloured sugar pours into a jar in stripes, heaps up and slides when the jar is tipped by the scroll.

## Levels

- **light**, build this one first: One picture of the name serves for the log face and every slice, so it is one small texture. Forty slices, a log wall made of the stretched edge of the same picture, about 0.4 million dots, one pass. The glow is painted in. Satin goes first. Red and white letters the size of the screen stay striking.
- **full:** Four hundred slices, soft light through sugar, satin that shifts, a log that really sags.
- **still:** The log face as a picture, with ten slices that drop in by CSS.

## Speed today, on an M2

Broken today: about seven pictures a second on an M2.

**Most expensive:** The wallpaper tile is kept in slow memory and copied over the whole screen in every frame. Taking one word out of the shared tile code should bring back full speed at once.

Numbers of 29 December, phone size: first picture 993 ms; script 0.5 / 41 ms; gap 166.6 / 216.6 ms; frozen while loading 1888, longest 191 ms; scrolling: 95th 49, worst 163 ms, gap 183, frozen 15148, longest 340 ms; 82 canvases, 4.6 million dots; 31 files, 108 kB

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 80 cut-outs, over patterned papers
- **Needs of its own:** The log: one face pulled along a path that can sag, thin out and be cut.
- **Files that change first:** `_base/assets/site/paintbox.js`, `scene.js`, `wrapper.js`, `glaze.js`, `patissiers.js`
- **Watch out:** Letters in real candy are rough. Here they must stay readable down to a slice of 40 dots across.

## Done when

**Here, on any machine**

- [ ] The name closes up within three seconds.
- [ ] Each slice on the page shows the whole name, also after ten taps.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check bonbon` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The page runs at 60 frames a second on the M2 before anything else is added.
- [ ] On the Redmi A7 the rain of slices holds 30 frames a second.

**After building:** new score, date, and what was not tested.
