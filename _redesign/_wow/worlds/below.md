<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# below

**Lift.** By Claude. Score today 11 of 20. Size L. Order: wave 11. Shared parts: sheets, lamp, flight, toys, levels.

The place and the drawings are there; it needs one great event with weight that explains the ruined name at the bottom.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 1 | 2 | 1 | 1 | 1 | 1 | 1 |

## Now

A quiet town under a town, inked and painted, seven levels down a shaft, each in its own colour. Botch with a lantern and Fetch walk down with you, by bucket, tram and boat. At the bottom the name stands again, huge and ruined, in the mist.

**Weak:** It is a sad and pretty side-view world, and it looks like many others. Nothing is at stake: you go down, you arrive, links hang on a board. The name over the first stop is a shop sign. A tap makes Botch walk a few steps. The best thing in it, the bang that blows the mist away so that you see all the way down, hides behind a button.

**Keep:** The depth from far mist to near black leaves, the colours of the levels, the tram, the bucket, the water at the bottom, the bang.

**What was lost since 26 December, and what to give back:** The way down between stops is a third shorter, so the fall is over sooner, and the lens snaps to focus 2.6 times as fast. The shops now come one at a time, large and readable, where two used to stand side by side: better. Give back the longer way (0c1b145d, timeline.js: GO).

## The idea

**The iron name breaks its chain and falls through the whole town, and each hole it makes lets the daylight down.**

- **First three seconds:** The name hangs on its bridge and creaks. Fetch barks at a bird sitting on the G. One rivet pops, then the row. At two seconds the whole sign drops out of the picture, the bridge jumps up without its weight, dust, and far below the first crash. A shaft of daylight stands where the floor was. Botch looks into the hole. PRANAV GARG is still there as a bright gap in the soot on the wall.
- **On the way down:**
  - Stop 1: the empty bridge, the hole, the light in it
  - Between: down through the splintered floor, planks still swinging, the sign falling a level ahead of you
  - Stop 2: the lit windows of the day job, everybody at them looking up
  - Between: it takes the tram wire with it, blue sparks
  - Stop 3: the talks' platform, the crash comes up from below as you read
  - Between: it hits the big wheel, which starts to turn
  - Stop 4: the posts blow about in the draught
  - Between: through the stove pipe of the studio
  - Stop 5: shops, all awnings bent one way
  - Between: water, a bang, a wave that comes up the shaft past you
  - Stop 6: the name, half under water, in the sun
- **A tap:** A knock on iron. It rings down the shaft, dust falls through the light, and the window nearest your finger lights up and stays lit.
- **Light:** One shaft of daylight. It gets a hole deeper each time the name falls and it is the only thing that is not lamp yellow. Whoever steps into it has never seen it before.
- **Depth:** Broken boards pass right at your face, seven floors in the middle, the falling name small and far below.
- **What makes it move:** Weight. Everything it touches keeps swinging, and swings less each time.
- **The end:** Look up from the boat: seven holes in a line, and a coin of blue sky at the top. Moss on the letters opens its first flowers. The windows you lit stand all the way up the shaft.

## The apps

- **fall** (Word Game Pop): Letters come down the coal chute into the shop window. PI rings the till; wait for PIANO and one comes through the ceiling, all its strings at once.
- **crowd** (Magnet Mob): The night shift with lamps on their caps pours out of a lift, through turnstiles of +10 and x3. The magnet is the scrapyard crane: signs, lamp posts and the tram lean towards it.
- **rim** (AFTERARC): A steel ball knocks about inside a round porthole, the tram's bumper catches it, lamp glasses are the crystals.
- **grains** (Drizzl): Coal dust, brick dust and salt run from three hoppers, fill the window, burst it and pour down the hole to the next floor.

## Levels

- **light**, build this one first: Blur is baked: each cut-out exists sharp and soft, and only the two nearest leaves are soft. At most 60 cut-outs in view, one look-up each, 0.45 million dots. Mist is a colour per layer. The shaft of light is two long triangles that add light. The falling name is one sheet. Dropped first: dust, far layers. Black silhouettes and one white beam are the strongest picture this world has.
- **full:** As now, with floors that break and one real shaft of light.
- **still:** Seven painted floors with the beam as a separate layer that grows.

## Speed today, on an M2

Smooth on the M2 only just: 18.8 ms for one whole frame is among the slowest, and hopeless on the Redmi. 432 kB in 107 files is the heaviest.

**Most expensive:** The lens: big soft cut-outs lie over each other many times, and each looks up its picture again and again to be blurred.

Numbers of 29 December, phone size: first picture 2024 ms; script 3 / 6.1 ms, up to 18 while scrolling; frame gap 16.7 / 18.6; 1 draw; 2 shaders; frozen while loading 154 ms, none while scrolling; script plus graphics 18.8 ms; 107 files, 432 kB; 2 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Up to 2,400 painted cut-outs one behind another, sent to the graphics card in one draw, each blurred by a make-believe lens
- **Needs of its own:** Seven floors with a break in them, boards that hang and swing, and a name that falls in time with the scroll but never out of reach.
- **Files that change first:** `scene.js`, `timeline.js`, `stack.js`, `paint.js`, `places/shaft.js`, `mood.js`, `bang.js`, `walkers.js`
- **Watch out:** Scrolling fast must never overtake the falling name, and scrolling back must put the floors together again without looking silly.

## Done when

**Here, on any machine**

- [ ] The sign is gone from the bridge within 2.5 seconds.
- [ ] At every stop the beam is at least one hole deeper than at the last.
- [ ] From the last stop all seven holes and the sky can be seen on a 390 wide phone.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check below` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] A whole frame at the light level costs under 2.5 ms on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
