<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# redline

**Rebuild.** By Claude. Score today 10 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 11. Shared parts: softname, flight, toys, levels.

The thought behind it is one of the best here, but it is dressed as a device instead of as a thing that Botch and Fetch do.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 2 | 1 | 0 | 1 | 1 | 1 |

## Now

Black, and in it everything is red light made of small dots. Ten hollow letters come from behind your head and stop in front of you over a red floor of lines. You fly on through a hall of cards, three small planets, a row of hanging pages, Botch and Fetch on a platform. At the end the picture runs down until one red line is left.

**Weak:** It needs its own nature. The dark padded frame with a place for the nose, the picture seen as if through a viewer, the coarse dots in four strengths of red on black: all of that has to go. What stays is the only thing that belongs to this world, one line of light that draws everything. On a phone it is mostly a dim picture under a list. A tap changes 5 percent and leaves nothing. The best moment, one line, comes only if you wait at the end for half a minute.

**Keep:** One single line as the source of the whole picture, the letters that come from behind your head, real depth, the sea of short lines, the slow end in which it all becomes one line, and the care that nothing flickers.

**What was lost since 26 December, and what to give back:** The name lights up in half the time, the apps turn five times as fast, and the view no longer sways, which cost depth. Give back the slow light, and let a slow drift do the swaying: 0c1b145d, redline/scene.js and places/apps.js.

## The idea

**One glowing rope lies slack in the dark between Botch and Fetch. They begin to turn it, faster and faster, and in the space it sweeps the name hangs, metres deep.**

- **First three seconds:** Black. A single red cord lies across the screen, bent like a smile. At its left end Botch, at its right end Fetch, lit only by it. They swing it once, twice. From the third turn on the light stays in the air behind it, and before the third second is over PRANAV GARG stands inside the spinning rope, coming out towards you.
- **On the way down:**
  - Stop 1: the name, thick as a house, turning a little so that you see its sides
  - Between: you go in through the bow of the rope, it passes over your head, and the letters are around you
  - Stop 2: the job and the talks: three globes with their towns, each drawn by one strand
  - Between: the rope swings lower and combs the dark into a floor of lines
  - Stop 3: the posts, five sheets hanging one behind the other
  - Between: Botch hands his end to Fetch and runs across
  - Stop 4: the studio
  - Between: they get tired, the turns get slower, the picture thins out to separate strands
  - Stop 5: a sea of short glints, the name small and far
- **A tap:** You pluck the rope. A wave runs along it to both ends and everything it draws ripples with it. A bright knot stays in the rope where you touched it and writes a thin ring of light into every picture after that.
- **Light:** The rope is the only light, and its colour is its speed: dark red when it hangs, orange when it moves, almost white at the fastest place. Botch, Fetch and the edges of the words catch it as it passes.
- **Depth:** A turning rope sweeps a real barrel of space. Its near side passes close before you, the name stands in the middle, its far side runs behind the letters.
- **What makes it move:** Weight and speed: a slack rope hangs, a fast one stretches into a bow, a plucked one carries waves. What it has lit fades slowly.
- **The end:** They let it run out. Strand by strand the name goes, the rope swings, hangs and lies still, bent like a smile. Fetch pulls his end tight, and the straight red line lies exactly under the words Find me.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, a turning rope sweeps a space in which the name stands, metres deep. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, workshop, planisphere, caustic, culture, kintsugi ([IDEAS.md](../IDEAS.md)).
- Speed and spin make the picture: here, a rope swings, and light stays in the air behind it. Not to be mixed up with midway, kinegram, peloton, planisphere ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters fall into the turning rope and stay hanging in it. LED is a short flick; wait for LEDGER and the rope is pulled out as far as it goes and lets the long word crack like a whip, in light only.
- **crowd** (Magnet Mob): Small running figures of one strand each jump through the turning rope, through gates of +10 and x3. The magnet is Fetch pulling: every line in the picture bends towards him and springs back.
- **rim** (AFTERARC): A bright bead bounces inside the ring that the rope draws when you look at it from the end, a thicker piece of the rope is the paddle, glass drops burst into short lines.
- **grains** (Drizzl): Sparks drip from the rope, pour in a glowing stream, pile up by their own angle and slide, going dark from the bottom.

## Levels

- **light**, build this one first: The same strands as 300 thin ribbons in one draw on black, no blur over the whole picture: the glow is painted into the ribbon's own edge. Black costs nothing, so most dots are never touched. 0.4 million dots, 30 a second. Dropped first: afterglow, then the far side of the barrel. Bright lines on black are strong on any screen.
- **full:** About 1,500 strands with soft glow, long afterglow and real depth.
- **still:** One picture of the name in strands, and above it the rope as a line that bends with the scroll.

## Speed today, on an M2

Script does the drawing: 6 to 7 ms a frame on the M2, about 40 ms on the Redmi, before anything is shown. The graphics card has little to do.

**Most expensive:** Filling every face dot by dot in script, nearest wins, in every frame.

Numbers of 29 December, phone size: first picture 1450 ms; script 6 / 9.2 ms, while scrolling 7.2, worst 29; script plus graphics 3.3 ms a frame; 1 draws, up to 1; no triangles; 2 shaders; frozen while loading 112, longest 112 ms; none while scrolling; 1 drawing surfaces, 1.3 million dots; 46 files, 72 kB

## Building it

- **Drawn today with:** Its own small drawing machine in script: solid shapes worked out dot by dot into a picture 224 lines high, shown by one small WebGL pass
- **Needs of its own:** Turning a letter into strands that follow the way of the rope, and a rope with weight that drives all of them.
- **Files that change first:** `tube.js`, `mirror.js`, `visor.js`, `scene.js`, `places/name.js`, `places/end.js`, `places/apps.js`, `crew.js`, `site.css`
- **Watch out:** A fast turning light can flicker, which is dangerous for some people. Between three and thirty turns a second the light in the air must stay steady and only the rope itself may move.

## Done when

**Here, on any machine**

- [ ] No dark frame, no round corners, no dot pattern and no wording about looking into something is left on any page of this world.
- [ ] In a series of 60 frames of the opening the brightness of the whole picture never jumps up and down more than three times a second.
- [ ] The end shows exactly one line, and it stands under the heading.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check redline` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says that the two are turning a rope and that the name is in it.
- [ ] The light level holds 30 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
