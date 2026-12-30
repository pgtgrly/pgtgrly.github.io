<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# taper

**Is there, needs polish.** By Claude. Score today 15 of 20. Size M. Order: wave 7. Shared parts: sheets, lamp, flight, toys, levels.

The idea, the look and the ending are already one thing; it needs its big breath, its time back and a phone that can carry it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 1 | 1 | 2 | 2 | 1 | 2 |

## Now

Ten beeswax letters burn on a dark table and really melt as you scroll. You fall with a drop of wax from table to table: sealed letters, a glowing honeycomb, a pile of posts, Botch and Fetch as candles. At the bottom the stubs are left, and the wax that ran down has set into the name again.

**Weak:** Nothing happens by itself in the first seconds: the letters are simply burning, and hardly move (the picture is almost still once you are there). One tap puts out one flame of twelve, a nice small thing. Half the last screen on a phone is links in the dark. The apps come out of one mould, each as its sign.

**Keep:** Everything about the wax: it glows from inside, burns down as you scroll and grows back when you scroll up. The drop you follow from table to table, the seals, and the end, where the wax that ran off has set into the name again.

**What was lost since 26 December, and what to give back:** Casting an app takes 0.74 seconds instead of 2.55, so you never see the wax go in. Tables are 0.8 screens apart instead of 1.8, and the way home is short. Give back the mould (0c1b145d, taper/assets/site/places/apps.js, SHUT, POUR, SET, OPEN) and about 1.3 screens (timeline.js, GO and HOME).

**Given back on 30 December, on the branch `claude/give-back`:** The mould has its time again, 2.4 seconds (`places/apps.js`): the lid hides the old candle, wax runs in, the lid opens and the new candle lights. The words change at once. Another choice on the way takes over from wherever the lid is, and wax that is still running goes into the new picture. Tables are 1.3 screens apart, and the way home is 2, past all the tables (`timeline.js`). Whoever stops on a way is carried on to the next table more slowly, so there are always words to read (`scene.js`). **Left out:** the view leaning with the pointer. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**One breath puts out every letter at once. For a second there is only moonlight and ten ribbons of smoke. Then a flame drops down the first ribbon onto its wick, leaps to the next, and the name lights itself again.**

- **First three seconds:** Black. Botch strikes a match, his face appears behind it, the flame leans to the first wick, and the name catches letter by letter down the table. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name, tall and new
  - Between: scrolling is burning. The letters sink, wax runs over the table's edge, and you fall with one bead of it
  - Stop 2, talks: the bead becomes the red seal on the first letter
  - Stop 3, the day job: the honeycomb the wax came from, lit from behind
  - Stop 4, writing: wax runs round the titles
  - Stop 5, the studio: Botch and Fetch are candles too, and they are getting shorter
  - Stop 6, the apps cast in the mould, with time to see the wax go in and the mould open
  - Stop 7: the window blows open. All out. Only smoke
- **A tap:** A tap is a breath from that side: the flames nearest bend flat, one goes out, and its smoke hangs there. Tap the smoke and the fire runs down it. Every relit letter burns lower, so the name keeps the shape of your visit.
- **Light:** The flames are the only lights. Ten at the start, one at the end, and grey morning in the window.
- **Depth:** The bead of wax falls close to the eye while the tables pass far behind it.
- **What makes it move:** Wax volume is kept: what the letters lose on the way down is what lies on the last table.
- **The end:** Botch holds one more match into the smoke. The flame drops down the thread onto a fresh wick, and the new name, made of the old name's wax, lights from end to end. It is the opening again, one night later.

**Keep it apart from its neighbours:**

- One light in a dark room: here, ten flames go out in one breath, and one runs down the smoke. Not to be mixed up with channels, varnish, glass, cave, shadow, lanterns ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz drops hot letters on a tray, and they stand. WICK burns through with a small spit. For WICKET the flame runs along all six wicks to the round black candle, and the bang throws soft wax over the glass in front of you.
- **crowd** (Magnet Mob): The crowd are birthday candles, each with its flame. The gates are dipping racks: +10, x3. The magnet is a draught: every flame in the room lies down towards it, and the name's as well.
- **rim** (AFTERARC): A bead of hot wax races round a brass saucer, the paddle is a curved snuffer on the rim, the crystals are lumps of coloured sugar glass that melt where they are hit.
- **grains** (Drizzl): Coloured wax beads pour from a ladle and heap up. The nearest flame melts the heap from below, it slumps, and the colours set in stripes round Botch's feet.

## Levels

- **light**, build this one first: The ten letters are baked behind the first picture as cut-outs, eight stages of burning each, with how thick the wax is in the fourth channel, so a flame can still glow through them. One pass at 0.45 million dots, four flames as lights, a flame is two crossed cards. The table shows the same cut-outs upside down and faded. Smoke is one bending ribbon each. The true mirror goes first, then the soft focus. Ten lights in the dark still carry it.
- **full:** As now, with the mould's 2.5 seconds back and 1.3 screens between tables.
- **still:** The name burning, the name out with smoke, the new name.

## Speed today, on an M2

The first picture is late, nearly 3 seconds on the M2, because every letter is cast before anything shows. A frame costs 19.5 ms: over a million triangles of wax are drawn once for the eye and once for the table's mirror.

**Most expensive:** Wax drawn as a million small triangles, twice for each picture.

Numbers of 29 December, phone size: first picture 2807 ms; script 0.1 / 77 ms, scrolling 1.4 / 21, longest 42; frame gap 17.2 / 399 loading, 16.7 / 33.4 scrolling; up to 1,309,063 triangles, 138 draws; 60 shaders; frozen 1351 (419) loading, 0 scrolling; script plus graphics 19.5 ms; 81 files, 439 kB; 1 canvas, 1 million dots

## Building it

- **Drawn today with:** 3D candles whose wax is really worked out: letters cast as solids that melt, sag and run, with flames as the lights and a table that mirrors them
- **Needs of its own:** A baker that turns the existing wax solids into cut-outs for the light level. The draught that all flames share.
- **Files that change first:** `breath.js`, `smoke.js`, `timeline.js`, `places/end.js`, `places/apps.js`, `wax/foundry.js`, `world.js`
- **Watch out:** Dark for a second must not look broken: moonlight on the smoke has to be visible on a cheap screen in daylight.

## Done when

**Here, on any machine**

- [ ] A tap puts out the nearest flame only; the wind at the last stop puts out all ten at once, and they burn again within 3 seconds
- [ ] The mould can be seen shutting, filling and opening for each app
- [ ] The word on the last table is readable in under 2 seconds
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check taper` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The Redmi A7 holds 30 pictures a second with ten flames lit

**After building:** new score, date, and what was not tested.
