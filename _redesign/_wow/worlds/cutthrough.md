<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cutthrough

**Lift.** By Claude. Score today 9 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 10. Shared parts: sheets, flight, toys, levels.

The pictures are among the finest, and the one thing everybody wants to do, step through, is missing.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 0 | 1 | 1 | 1 | 0 | 1 | 1 | 1 |

## Now

Cream paper with the name cut out of it, and through the letters one mountain valley at first light. Below come coloured sheets with other holes: a bomb with the edge of a sun in it, a walker full of snow, two heads with a reef and a desert, a teapot with a storm. At the end a door opens on clouds. Botch and Fetch are holes too, full of poppies.

**Weak:** After the name it is a stack of flat coloured bands, each with a list and a picture in it, and you never go through anything, although that is what a hole is for. A tap changes two dots in a hundred. The big gestures are hidden behind five buttons. The walker and the two heads are strangers here.

**Keep:** The places, which are beautiful, the crisp edge and shadow of the cut paper, the falling scraps, the dog of poppies, the storm in the teapot, the door.

**What was lost since 26 December, and what to give back:** The letters are already open on the first picture, so you miss them being cut. The places no longer shift when a phone is tilted. Give back the cutting, faster (0c1b145d, assets/site/scene.js, name.t). A dog now sits beside the bomb; keep him.

## The idea

**You go through the door, turn round, and the page is a sheet standing in the grass with the name's holes in it.**

- **First three seconds:** The name is printed black on cream. Botch's scissors run round it, and the printed letters fall out one after another, big, towards you, turning. Behind each one there is morning.
- **On the way down:**
  - Stop 1: the name, a valley in it.
  - Between: the hole of the last A grows until its edge passes your face. You are in the valley, wind, grass, and a green sheet is standing there.
  - Stop 2: the studio on the green sheet, a sun in the round hole.
  - Between: through the round hole, along the fire, to a red sheet.
  - Stop 3: one line about the job, Botch himself cut out, full of a night with snow.
  - Between: through him, snow close to your eyes.
  - Stop 4: talks on yellow, Fetch with the reef in him.
  - Stop 5: posts on pink, the teapot with the storm.
  - Stop 6: the blue sheet and the door. It opens, you go through, and slowly turn round.
- **A tap:** Your finger punches a round hole. The disc drops out and rolls away, and through the hole you see the place behind. The holes stay; from the other side they are your holes in the sky.
- **Light:** Each place has its own sun. It shines out through its hole on to the thickness of the paper and a little way over the words.
- **Depth:** The paper's edge passes close, scraps fall in the middle, the places are far.
- **What makes it move:** Cut paper has weight and air under it: a scrap falls, rocks, turns over and settles.
- **The end:** You stand in long grass. All six sheets stand behind each other in one row, coloured, a little bent by the wind, and through door, teapot, dog, robot, sun and name you see right back to the white room where you sit. The name is the wrong way round from here, and links lie in the grass on cut paper.

**Keep it apart from its neighbours:**

- Seen from the other side of the page: here, you go through the letters and find the page as a sheet in the grass. Not to be mixed up with backstage ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are sawn out of the sheet and drop. SAW leaves a neat slit. Wait for SAWDUST and a whole circle is cut out round it, the piece falls and daylight comes in.
- **crowd** (Magnet Mob): A folded strip is cut once and pulled open: a chain of paper people. Each gate, +10 and x3, unfolds it again, across the page and round the edge. The magnet drags every scrap from the floor back up to its hole.
- **rim** (AFTERARC): The ball is a round hole that travels, a crescent offcut catches it, crystals drop out as cut gems.
- **grains** (Drizzl): Punched dots in every colour of the sheets pour into the hole, pile up in it and close it.

## Levels

- **light**, build this one first: Each place is worked out once into three cut-outs, far, middle and near, tile by tile while you read, never while you scroll. Then a frame is the paper, the hole and three pictures that slide against each other: about 0.45 million dots, two layers at most. Bright places in flat paper lose nothing. Dropped first: near grass, then the shadow of the edge.
- **full:** Places worked out live only at the moment you pass through; otherwise from sheets.
- **still:** Paper with real holes made by the page itself, one picture behind each, moved slower than the page.

## Speed today, on an M2

Places stutter in when you reach them, a third of a second on the M2. On the weak phone walking a landscape for every dot takes far more than a second a frame.

**Most expensive:** The valley: up to 110 steps for each dot, and again for its mirror image in the lake.

Numbers of 29 December, phone size: first picture 1496 ms; script 4.4 / 128 ms, 3.3 while scrolling, worst 327; gap 16.7 / 150, worst 317; 20 draws, up to 117; 20 shaders; frozen while loading 622, frozen while scrolling 571, longest 328; script plus graphics 4.5 ms; 29 files, 98 kB; 1 canvas, 1.3 million dots

## Building it

- **Drawn today with:** Flat paper drawn with holes in it; behind each hole a whole landscape is worked out dot by dot
- **Needs of its own:** Baking a landscape into three layers in small tiles; one meadow big enough for six sheets.
- **Files that change first:** `scene.js`, `cut/paper.js`, `cut/worlds.js`, `cut/shapes.js`, `cut/crew.js`, `site.css`
- **Watch out:** Lists must stay on the paper and out of the passage; long lists make a sheet taller than the window.

## Done when

**Here, on any machine**

- [ ] The name is readable in every frame of the first three seconds, first as print, then as holes.
- [ ] No landscape is worked out while the page is being scrolled.
- [ ] The number of punched holes in the last picture equals the number of taps.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cutthrough` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says 'I went through'.
- [ ] Each passage holds 30 frames a second on the Redmi A7.
- [ ] The turn at the end makes nobody dizzy: one slow half turn.

**After building:** new score, date, and what was not tested.
