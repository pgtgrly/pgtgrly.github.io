<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# rivals

**Rebuild.** By Claude. Score today 8 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 10. Shared parts: toys, levels.

Half black and half white is a wonderful stage, but the story on it must become its own.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 0 | 0 | 1 | 1 | 1 | 0 | 1 |

## Now

A page of pure black and white, cut by one line, with every letter changing colour where it crosses. A black cat stands on the line in the middle of the name, a white cat hangs under it upside down, and they pass a bomb. Below they play tricks on each other with doors, a fish, an anvil and a long fuse. At the end they sit side by side on a roof.

**Weak:** It needs its own nature. Two pointed enemies in black and white who set traps for each other with bombs, ropes and anvils is a well worn thing: the plotting, the sharp noses and the score of points have to go. From the second stop on it is a list with a cartoon under it, and only 3 percent of the picture moves. There is no light and no depth. Botch and Fetch just watch.

**Keep:** The line that turns every letter over, everything falling towards the line from both sides, the bold tall name, the brush drawing with 24 pictures a second, the seesaw with the fish, the four seconds in which they sit together.

**What was lost since 26 December, and what to give back:** The cats no longer watch the pointer, which nobody on a phone misses. The apps are now carved on blocks and thrown about, and they are icons. Nothing to take back.

## The idea

**In a page of pure black and white the bomb goes off once, and it is orange. As long as the orange lasts nobody can tell which cat is which, the cats included.**

- **First three seconds:** Half the page is black paper. Four claws come through it and cut: a cat falls out of the sheet, stands up and shakes itself. The hole it left opens two eyes. That is the white cat. They are one cat, cut once. Both reach for the same edge, pull, and the line snaps tight through the name.
- **On the way down:**
  - Stop 1: the name cut by the line, the piece above, the hole below
  - Between: the piece jumps down the page, and each time it crosses the line it turns into the other colour
  - Stop 2: the studio: Botch gives them a round black thing to look after
  - Between: the line tilts and everything on the page slides, letters too
  - Stop 3: the talks: what is a door on one side is a wall with a door shaped hole on the other
  - Between: the paper folds over once, black over white
  - Stop 4: the posts: both sit reading the same sheet from its two sides
  - Between: night, one roof
  - Stop 5: both hold the bomb, because neither wants the other to be alone with it
- **A tap:** You pluck the line and it twangs. Whoever stands on it is thrown to the other side and lands in the other colour. Your finger leaves a claw mark cut clean through the paper.
- **Light:** None at all until the end, and then the orange is the light. It is a flat disc with a hard edge that runs out over everything, and black and white both become orange for as long as it burns.
- **Depth:** Paper layers: the cut piece lies a finger above the sheet and throws a hard shadow of the other colour, buildings and doors stand in front as cut-outs and pass faster.
- **What makes it move:** One sheet: whatever is cut out here is missing there. Both sides fall towards the line, which is a tight string and swings.
- **The end:** The bang makes no sound and is orange. Two cats of the same colour look at each other, and at their paws. The orange runs out through every claw mark you made and stays in them. When black and white come back, each of them stands on the wrong side, looks round, shrugs and stays.

## The apps

- **fall** (Word Game Pop): Letters are cut out of the black half and fall into the white one, leaving holes. CAT falls over; wait for CATER and all the holes together turn out to be the longer word.
- **crowd** (Magnet Mob): Kittens, black going down and white going up, through paper arches of +10 and x3, turning over each time they cross. The magnet is a ball of wool: all of them jump on it.
- **rim** (AFTERARC): The round black thing bounces in a white ring, a curled tail is the paddle, paper stars tear in half.
- **grains** (Drizzl): Black grains pour on the white side and white grains on the black one, towards each other. They heap up on both sides of the same line.

## Levels

- **light**, build this one first: The same picture as the full level. Two colours, flat shapes, one surface at 720 dots wide, only the part around the cats drawn again. Stages are made when the one before is on the screen. The orange disc is a plain coloured circle that grows, which costs nothing. Dropped first: the hard shadows, then the far roofs. This world can look the same on every phone.
- **full:** One surface of the size of the screen, cats at 24 pictures a second, paper shadows, the orange disc with torn edges.
- **still:** The poster, cut and split, and at the end the page turning orange as a plain change of colour.

## Speed today, on an M2

Little work while it stands, but loading holds the page up again and again for ten seconds in all on the M2. There are nine drawing surfaces with eight million dots, and it never says that it is ready.

**Most expensive:** Drawing all stages at full sharpness before anybody has scrolled.

Numbers of 29 December, phone size: never says that it is ready; script 2.6 / 67.9 ms, while scrolling 4.5, worst 117; script plus graphics not measured, it has no 3D; 0 draws, up to 0; no triangles; 0 shaders; frozen while loading 10562, longest 1267 ms; frozen while scrolling 127, longest 127 ms; 9 drawing surfaces, 8.1 million dots; 39 files, 115 kB

## Building it

- **Drawn today with:** Flat drawings (2D canvas): two cats with joints, drawn by hand at 24 pictures a second on a page split in black and white
- **Needs of its own:** One outline for both cats, with the marks of the piece and of the hole worked out from each other; claw marks that are remembered over the whole page.
- **Files that change first:** `main.js`, `hero.js`, `cat.js`, `poses.js`, `studio.js`, `talks.js`, `writing.js`, `end.js`, `scene.js`, `site.css`
- **Watch out:** If any other colour shows up before the end, the orange is worth nothing. That includes links, the marks of focus and the studio's sign.

## Done when

**Here, on any machine**

- [ ] Every dot on every stop before the end is black, white or a grey between them on an edge.
- [ ] No trap that one cat sets for the other is left, and no score.
- [ ] One drawing surface, never larger than the screen, and no long stop while loading.
- [ ] Every claw mark made on the way is orange at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check rivals` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says that it is one cat and its hole.
- [ ] Two people out of three laugh, or gasp, at the orange.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
