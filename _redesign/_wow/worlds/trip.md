<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# trip

**Rebuild.** By Claude. Score today 7 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 6. Shared parts: sheets, toys, levels.

It copies the look of a strange state; a trick that really happens in the visitor's eye is stronger and costs almost nothing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 0 | 1 | 0 | 1 | 1 |

## Now

A sunny room with an armchair, a plant, an old television that is Botch and a footstool that is Fetch, the name in fat letters on the wall. Scrolling makes the room misbehave: the rug climbs, curtains get faces, colours run. At the end it is the same room again, slightly wrong. A tap makes the wallpaper ripple.

**Weak:** The first picture comes after seven seconds on a fast machine, which is the worst fault. Standing still, less than two percent of the picture moves, so a room that promises madness mostly just stands there. In the pictures of Dec 26 the way between stops is brown mush, and the cure has since taken most of the effect away. Half of a phone screen is a dark card with text. The walking footstool needs its own nature: let Fetch be the round bolster cushion of the armchair.

**Keep:** The room before anything happens, with its sun and its corduroy. The wallpaper whose lines run round the letters. Botch as the set. The last line, that it is the same room.

**What was lost since 26 December, and what to give back:** The trails are nine times weaker and fade five times faster. Don't bring them back: they hid the room instead of changing it. The new idea replaces them.

## The idea

**Everything in the room takes on the pattern of the wallpaper. You see the chair, the lamp, the dog only while you scroll. Stop, and they are gone.**

- **First three seconds:** An ordinary room in the sun. The lines of the wallpaper start to creep, over the shelf, the chair, the plant, the floor, until after three seconds the whole screen is one flat pattern. Only the name is still there, because it never quite holds still.
- **On the way down:**
  - Stop 1: nothing but pattern, the breathing name and a line of text.
  - Between: you scroll, and out of nothing a chair stands up, a table, a lamp, each sliding at its own speed. Take your finger off: wallpaper.
  - Stop 2: the job. You know the chair is there. You can't find it.
  - Stop 3: talks. Three faces in the curtain, only while it sways.
  - Stop 4: the studio. The set and the cushion walk across, and are swallowed when they stop.
  - Stop 5: the posts, the pattern at its biggest.
  - Between: the colours drain out of the lines, and the sun comes back.
  - Stop 6: the ordinary room.
- **A tap:** A ring runs over the pattern from your finger, and whatever it crosses shows for that moment. The thing you hit goes on trembling a little, so you can see it from now on.
- **Light:** The sun comes from your movement: while you scroll it draws shadows, when you stop it goes flat with everything else.
- **Depth:** Seven sheets at seven speeds, and only the speed tells them apart. A door frame passes right in front of you.
- **What makes it move:** Everything wears the same print, lined up with the wall whenever it rests. Nothing is hidden, you are simply not moving.
- **The end:** Same room, same sun, but the wall is empty: the name is missing. Move one finger's width and there it is, all across the wallpaper, where it has been all the time.

**Keep it apart from its neighbours:**

- What happens when the scroll stops: here, what you were looking at is gone, because only its movement showed it. Not to be mixed up with greetings, unseen ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are printed in the pattern and only show while they fall. CAR is a small shiver; wait for CARPET and the whole floor rolls.
- **crowd** (Magnet Mob): A crowd in wallpaper runs through two door frames, +10 and x3, and vanishes every time it halts. The magnet pulls the lines of the pattern themselves into a knot.
- **rim** (AFTERARC): A disc of pattern bounces inside a ring of the same pattern, you follow it by its movement alone, and the crystals show their colour when they break.
- **grains** (Drizzl): The print comes loose from the wall as dots, trickles down and heaps up on the floor in stripes.

## Levels

- **light**, build this one first: This is the full idea, not a smaller one: seven flat cut-outs with one small repeating pattern on them, each moved by its own amount, one pass, about 0.45 million dots, no light. When nothing moves, nothing is drawn, and that is the trick itself; only the name at the first stop and what you tapped go on trembling. Dropped first: shadows, then the ripple's second ring. The first picture can stand in under a second.
- **full:** Seven sheets with soft folds, shadows while you move, and the ordinary room at start and end as a picture made by the old code.
- **still:** The browser moves seven cut-outs that carry the same tile. It works even here.

## Speed today, on an M2

Slow to start: seven seconds to the first picture, 4.5 seconds of standstill, 76 shaders. One picture costs 14.5 ms on the M2.

**Most expensive:** Every surface runs the long calculation for bending, pattern and ink colours, for every dot, for 381 thousand triangles.

Numbers of 29 December, phone size: first picture 7045 ms; script 3 / 5.9 ms; frame gap 16.7 / 33.3 ms; 89 draws, 381 thousand triangles, up to 159 and 761 while scrolling; 76 shaders; frozen while loading 4459, longest 2163 ms; frozen while scrolling 260, longest 169 ms; script plus graphics 14.5 ms; 4 canvases, 1.5 million dots; 70 files, 316 kB

## Building it

- **Drawn today with:** True 3D (WebGL): a furnished room whose surfaces are bent and recoloured by one long calculation, then coloured trails on top
- **Needs of its own:** Edges of the cut-outs without any fringe, or the hidden things show; and a second suit of patterned poses for Botch and Fetch.
- **Files that change first:** `trip/assets/site/scene.js`, `trip/assets/site/stage.js`, `trip/assets/site/skin.js`, `trip/assets/site/moods.js`, `trip/assets/site/trail.js`, `trip/assets/site/crew/pouf.js`, `trip/index.html`
- **Watch out:** Some people feel sick from striped, moving pictures. Keep the lines wide and round, the contrast low, nothing flickering, and the button that calms it down, which prints every thing in its own plain colour.

## Done when

**Here, on any machine**

- [ ] A picture taken at rest at stops 2 to 5 shows no outline of any thing: the edge test finds only the pattern.
- [ ] Two pictures taken 20 scroll dots apart show them all.
- [ ] All text passes the contrast test at rest. The name shows in the difference between two pictures taken half a second apart at stop 1.
- [ ] With reduced motion everything stands in plain colours.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check trip` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new stops, goes back and scrolls again to find the chair.
- [ ] Nobody of five feels unwell after two minutes.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
