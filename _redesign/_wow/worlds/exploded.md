<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# exploded

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 11. Shared parts: flight, toys, levels.

It is the best made object on the site, but it shows you a watch and never lets you feel time.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

A wristwatch as wide as the screen shows your own local time, with the name in silver letters on a blue enamel dial. Scrolling pulls it apart into glass, ring, dial, wheels and springs, and puts it together again from behind. A tap lifts one part towards you and tells you its name. One part is a bomb: it blows the whole watch apart, and one screw is left over afterwards.

**Weak:** The first picture is still: under two percent of it moves. It comes apart seen from the side, as in a catalogue, and you are never in it. On a phone the way between two stops shows one steel plate on an empty white sheet. The apps are printed pictures on an enamel disc that turns over.

**Keep:** The real local time. The steel, the enamel, the white paper. The gears with true numbers of teeth. The names of the parts. The screw that is left over.

**What was lost since 26 December, and what to give back:** The disc with the apps turns over in 0.61 seconds instead of 1.5, and the watch comes apart over a shorter stretch of page (170 percent of the window instead of 230). Give back the length (0c1b145d, turntable.js, LASTS, and site.css). The printed dial that tells the time while the rest loads is a gain.

## The idea

**A tap stops the watch. Two hundred parts hang in the air, the sparks too, and Botch in the middle of a jump. Real time goes on without you. Tap again and everything flies home, and the hands race round to catch up with the second it really is.**

- **First three seconds:** The printed dial is there at once and shows your time. On the next full second the watch breathes: every part lifts off its neighbour by a finger, light falls through all the gaps, the ten letters float. On the second after that it snaps shut.
- **On the way down:**
  - Stop 1: the dial, your time
  - Between: no side view any more. The glass comes at you and passes over your face, then the steel ring, then you slip between the letters and through the hole in the dial
  - Stop 2: the day job, under the dial, plates as big as walls on both sides
  - Between: down the row of wheels, each one passes close and slower than the last
  - Stop 3: three talks on three wheels, one turns in a minute, one in an hour, one in half a day
  - Stop 4: the posts beside the balance, a coiled spring as wide as the phone that opens and closes five times a second
  - Stop 5: the studio, with the bomb
  - Between: you go out through the back and everything follows you home, from behind to in front
  - Stop 6: the back, closed
- **A tap:** Time stops. A closed watch jumps open and its parts hang; one that is already open freezes as it is. The part under your finger comes to you and says what it is. The second tap, or scrolling on, lets go. A fine red line stays on the rim of the dial at every second you stopped at.
- **Light:** One big lamp. While the parts hang still it goes on travelling round them, so edges flash one after another and nobody thinks that the page has crashed.
- **Depth:** The glass and the ring pass over you, the parts are in the middle, the shadow is far down on the paper.
- **What makes it move:** Each part has its place in line. It can only go home when the one under it is home. The hands get faster and slow down like a wheel with weight.
- **The end:** The view swings round to the front. The letters click in last, ten clicks, and the second hand falls on the true second. A small dial on the back has counted how long you were here, with the time you stopped cut out as gaps. The left-over screw rolls away and Fetch runs after it.

**Keep it apart from its neighbours:**

- Something hangs in the air: here, you stop it with a tap and start it again, and the hands race to catch up. Not to be mixed up with instant, kitchen, midway ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter tiles fall from a wheel, one with each tick, into the window at six. DROP is one click. Wait for DROPLET and the mainspring lets go: the whole case jumps open.
- **crowd** (Magnet Mob): Tiny screws run round the works through two jewelled gates, +10 and x3, until they pour. The magnet does what every watchmaker fears: all the steel leans over to it, the hands stick, the watch stops. Tap again and it is all flung back.
- **rim** (AFTERARC): A ruby bounces inside the steel ring. The paddle is the half-moon weight that winds the watch, and scroll swings it round. The hour marks are the crystals.
- **grains** (Drizzl): Gold filings and blue enamel powder pour in through the crown and pile up on the turning wheels, which carry them up and throw them off.

## Levels

- **light**, build this one first: About 60 parts joined into 25 draws and 50,000 triangles; the small screws are painted on the plates. The metal looks its light up in one small picture of the room, made beforehand, instead of working it out. The paper is a plain background with one soft shadow. 0.45 million dots, one pass. At rest only the square with the hands is drawn again, once per beat. Dropped first: stitches in the strap, reflection in the paper, small screws. Silver parts hanging over white paper stay striking at any size.
- **full:** All parts, the lamp that travels, the flight through the middle.
- **still:** Six printed pictures from the same code. The hands on the first are real and tell the time.

## Speed today, on an M2

The heaviest of the still pictures: 18 ms a frame on the M2, about three quarters of a second on the weak phone. Every part is drawn on its own, twice, because of the shadow, and every dot of metal works out five lamps.

**Most expensive:** The metal: the scratches and the five lamps are calculated for each dot, over 666 separate draws.

Numbers of 29 December, phone size: first picture 2879 ms; script 0 / 10.7 ms, 6.7 to 24 while scrolling; frame gap 16.7 / 33.3, worst while scrolling 783; 666 draws, up to 914; 472,000 triangles, up to 703,000; 82 shaders; frozen while loading 716, longest 365; frozen while scrolling 0; script plus graphics 18.2 ms; 67 files, 315 kB; 13 canvases, 1.3 million dots; moving by itself 1.6 percent of the picture, changed by a tap 60.4

## Building it

- **Drawn today with:** True 3D (WebGL): about 200 real watch parts, with steel, gold and enamel worked out for every dot
- **Needs of its own:** A small room picture for each kind of metal, and one switch that stops everything that moves except the lamp.
- **Files that change first:** `watch.js`, `place.js`, `poses.js`, `hand.js`, `stage.js`, `finish.js`, `turntable.js`
- **Watch out:** A page that stops can look broken. The lamp must visibly move, and one short line must say how to go on.

## Done when

**Here, on any machine**

- [ ] After stopping for ten seconds and letting go, the hands show the true local time within one second.
- [ ] At rest nothing is drawn except the hands and the balance, and a stopped watch still changes its light.
- [ ] Every heading and link stays readable while time is stopped, and scrolling lets time go on.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check exploded` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says "it stopped" and not "it hangs" after the first tap.
- [ ] On the Redmi A7 the flight through the dial holds 30 frames a second.

**After building:** new score, date, and what was not tested.
