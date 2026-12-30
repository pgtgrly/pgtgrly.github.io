<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# groove

**Lift.** By Claude. Score today 13 of 20. Size L. Order: wave 12. Shared parts: flight, lamp, swarm, toys, levels.

Nobody has stood inside a groove before; but the giant should come at you, not drive ahead.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 2 | 2 | 1 | 1 | 1 | 1 | 2 |

## Now

A record turns on its deck at night with the name on the red label. Scroll and you fall into a single groove, where the walls are cut from the tune and a diamond the size of a tower rides ahead of you, shining. You come out on Fetch, who runs round the label as a scratched film.

**Weak:** The record looks asleep: after five seconds nothing has moved that you would notice. The name is a label. The great fall is over in one swipe. On a phone the posts cover the whole picture with a bare tan sheet, and at the studio the lower half is empty brown wood. On a wide screen the app's words lie on its own sleeve and cannot be read.

**Keep:** The needle's light, the blue bass valley, the hair across the groove, dust as big as rocks, the new sleeves for the apps, the dogs scratched round the label.

**What was lost since 26 December, and what to give back:** A clear loss. The fall was 370 percent of a screen long and is now 78, and the needle's tip, the grooves widening and the first look down between them go by in a blink. Give back at least 200 (0c1b145d, site.css, .front .fall), and the slower pull of a sleeve (crate.js, MOVE). Better: each app now has its own printed sleeve that shows it well.

**Given back on 30 December, on the branch `claude/give-back`:** The long fall (`site.css`). It is 220 percent of a screen long, and from the first scroll to the bottom of the groove it is now 2.7 screens instead of 1.6. The first line stays a little longer, the note about the walls comes when there are walls. A sleeve takes 1.15 seconds again (`crate.js`): one goes back, the next is lifted out. **Left out:** the last screen of the old length, because two neighbouring places on a phone would have no words; with less movement asked for, the way stays short. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**You stand at the bottom of one groove, in the dark, and the needle, big as a cathedral, comes down the canyon and passes over you.**

- **First three seconds:** Black. A warm crackle you can see: specks of dust lit from one side. The arm comes over the edge of the screen and sets down. Thump, the whole picture jumps, and the red label starts to turn, with the name going round under the lamp.
- **On the way down:**
  - Stop 1: the turning name
  - Between: down, two and a half screens of it: lines become ditches, ditches become valleys, your ears go shut
  - Stop 2: the job, on the floor. Black walls to the sky, a hair lying across them like a fallen tree. Quiet
  - Between: a light far away. Grains of dust start to hop. It grows, the walls bend away from it, and the diamond goes over your head with the whole chord inside it, sparks raining down
  - Stop 3: behind it now, in its wake, the talks cut into the walls
  - Between: the grooves get wide and shallow, the music is over, only click, click
  - Stop 4: the posts, a sleeve that stands in the landscape like a house
  - Stop 5: the crate, the studio
  - Between: strange deep trenches, criss-cross, not cut by any tune
  - Stop 6: up
- **A tap:** You scratch it. A white scar runs along the wall from your finger, and each time the record comes round you hear and see it again: tick.
- **Light:** The needle is the only lamp down there, warm, moving, and it is where the sound is.
- **Depth:** Dust at your eye, walls on both sides, the light coming from the far end.
- **What makes it move:** The walls push the needle, as they do in truth. Where they swing wide it is thrown, and that is the bass.
- **The end:** Pressing plants scratch messages by hand in the smooth ring at the end of a record. You rise out of the trenches you have just walked through, and they are letters: PRANAV GARG. The arm lifts. The record runs down, and your scratches are still in it.

**Keep it apart from its neighbours:**

- Seen from above, the place was the name: here, the last smooth ring of a record, seen as you rise out of its groove. Not to be mixed up with daemons, gantry, badlands, atlas, overworld, outbreak ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters drop into the groove. HORN makes the needle honk; wait for HORNET and something buzzes round the groove, and every line on the page shakes.
- **crowd** (Magnet Mob): A crowd of dust grains runs down the groove through gates of +10 and x3. The magnet is the real one in the cartridge: the arm bows, everything iron slides up the record, the tune howls.
- **rim** (AFTERARC): A steel ball runs round on the turning record, the crescent brush turns it back, lamp glasses burst.
- **grains** (Drizzl): Sand poured on a turning record. It winds into a spiral, piles against the arm and slides off the edge when you scroll.

## Levels

- **light**, build this one first: No rays. The groove is two real walls, a mesh of 2 by 96 by 24 points pushed in and out by the tune, vinyl colour and shine painted beforehand. The needle is a cut-out with four strips of added light. Its glow on the walls is one lamp worked out per point, not per dot. Dust is 150 specks in one draw. One pass, 0.45 million dots. Dropped first: dust, hair, second reflection. A black V with a light coming towards you is as simple as a picture can be.
- **full:** As now with the needle coming towards you.
- **still:** Four pictures; the needle's light slides over them.

## Speed today, on an M2

The 0.8 ms were measured while it stood still; it paints only what moves. In motion it drops frames on the M2 and lowers its sharpness to cope: right after a tap, with six copies running, the picture went soft.

**Most expensive:** The canyon: up to 100 steps along a ray for every dot, then 13 more for shadow.

Numbers of 29 December, phone size: first picture 1547 ms; script 0.9 / 1.3 ms; frame gap 16.7 / 33; while scrolling gap 95th 50, worst 683 ms, frozen 314, longest 110; 12 draws; 20 shaders; frozen while loading 352, longest 235 ms; script plus graphics 0.8 ms; 60 files, 114 kB; 7 canvases, 3 million dots

## Building it

- **Drawn today with:** One picture worked out dot by dot by marching rays: a record player, then the inside of its groove cut from the real tune
- **Needs of its own:** Groove walls as a mesh cut from the tune; the letters in the smooth ring that you first walk through and then see.
- **Files that change first:** `ride.js`, `scene.js`, `look/canyon.js`, `look/scene.js`, `page.js`, `site.css`, `crate.js`, `letters.js`
- **Watch out:** Without sound the passing loses half its force, so the picture itself has to shake, bend and glow in time, never brighter and darker more than twice a second. Daemons also rises out of a maze that is the name: here the rise is short, and the letters turn with the record.

## Done when

**Here, on any machine**

- [ ] The record is seen to turn within 1.5 seconds.
- [ ] The fall lasts at least two screens and the needle is over your head for at least a second at normal scrolling.
- [ ] No app words lie on its sleeve at 1280 by 800.
- [ ] At 390 by 844 the name in the smooth ring can be read at the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check groove` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new looks up when the needle goes over.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
