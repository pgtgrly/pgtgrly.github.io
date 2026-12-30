<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# goldleaf

**Is there, needs polish.** By Claude. Score today 14 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 5. Shared parts: lamp, sheets, toys, levels.

It has a rule of its own, a real walk and an end that people will tell others about; the beginning only has to show the rule.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 2 | 1 | 2 | 1 | 1 | 2 | 1 | 2 |

## Now

A page from a painted book. The name stands on a road in red, blue and gold capitals, rabbits with lances and snails around it. Scrolling walks you in, and here the further away a thing is the bigger it grows, so towers and a mouse loom at the back. At the end a hand holds the whole country you crossed. Along the bottom small animals live their own life.

**Weak:** Nothing tells you the rule in the first seconds: the name simply stands there, and the note about it is a line of small print. On a phone the picture fills just over half the window, and the painted talks and books carry writing too small to read. The gold hardly changes by itself; the flame comes only with a tap.

**Keep:** The turned-round perspective, the gold on its raised ground, the snail that always wins, the goose that reads, the masons who never finish, the hand.

**What was lost since 26 December, and what to give back:** Better than before: each app has a coat of arms in raised gold, and the animals in the studio go with it. The page no longer tilts its gold to a passing hand. Nothing to take back; let the flame walk along instead.

## The idea

**The further off a thing is the bigger it grows, until the whole country you crossed stands in one hand.**

- **First three seconds:** Dull gold, the name. From the bottom edge, where your thumb is, a mouse no bigger than a full stop runs up the road, away from you, and with every step it is bigger. It passes between the letters as large as a dog, and in three seconds it stands behind the hills as large as the sky and looks back at you.
- **On the way down:**
  - Stop 1: the name, and behind it the ears of the mouse.
  - Between: things come out of the ground at your feet as small as crumbs, pass, and swell.
  - Stop 2: the job: a castle nobody finishes, its tallest tower the furthest.
  - Stop 3: the studio, a long room, four painters.
  - Between: river, mill, a snail with a tower on its back, and now and then a stem of flowers right across your eye.
  - Stop 4: the talks on three great cloths, a joust before them.
  - Stop 5: the shelves, the goose reads.
  - Between: the road ends. You keep walking backwards, the land draws together.
  - Stop 6: the hand.
- **A tap:** The flame jumps to your finger, gold blazes round it and the nearest animal starts. It leaves a small gilded star on the page, and at the end those stars are in the sky over the hand.
- **Light:** One candle that walks with you, low and from the side: the gold ahead goes from brown to blinding as you come, and dies behind you. The paint stays calm.
- **Depth:** The reverse of everywhere else: near is tiny and quick, far is huge and slow.
- **What makes it move:** All lines of sight meet behind the scene, not in your eye, so walking away is growing.
- **The end:** A hand comes up from the bottom edge and holds it all: shelves on top, castle under them, and at the very tip, smaller than a seed, the name. Then the mouse, who ran the furthest and is now bigger than the page, bends down over it and sniffs at it as if it were a crumb.

## The apps

- **fall** (Word Game Pop): Fizz paints letters on gold tiles that fall and stack. GOLD rings like a coin. Wait for GOLDFISH and a fish as big as the castle jumps out of the river and wets the page.
- **crowd** (Magnet Mob): Rabbits run away from you through two city gates, +10 and x3, and grow as they go, so the crowd becomes an army of giants. The magnet pulls lances, helmets and nails out of the whole picture; a second tap gives them back, mostly to the wrong owners.
- **rim** (AFTERARC): A gold sun bounces inside a painted ring of the heavens, the crescent moon goes round and catches it, jewels of the frame shatter.
- **grains** (Drizzl): Ground blue, red and green pour out of the painters' shells, pile up on the turf and slide over the snail.

## Levels

- **light**, build this one first: Paint has its light painted in; only gold is lit, by one bright spot that slides over a gold sheet. One pass, about 0.45 million dots. At most 60 painted pieces on the screen; the twelve nearest animals move their limbs, twelve drawings a second, the others only hop. Pieces are painted a few at a time, those near the name first. Red, blue and one moving glint of gold carry it. Dropped first: flowers, then the leaves of the margin.
- **full:** As now, with the walking candle.
- **still:** Six pages from the same code, and a bright spot that slides over the gold by plain page motion.

## Speed today, on an M2

On the weak phone the script alone, 3 to 6 ms here, takes over 30, and painting the figures at the start stands still for about six seconds.

**Most expensive:** Three pictures of the whole window for every frame, colour, slope and height, and one long light over them.

Numbers of 29 December, phone size: first picture 2152 ms; script 2.9 / 43 ms, 5.6 while scrolling, worst 39; gap 16.7 / 166; 10 draws; 31,000 triangles, up to 41,000; 16 shaders; frozen while loading 1033, longest 750; frozen while scrolling 52; script plus graphics 10.9 ms; 48 files, 182 kB; 1 canvas, 1.3 million dots

## Building it

- **Drawn today with:** Painted cut-outs on a road, seen in turned-round perspective, then one light over the whole page for the gold; hand-written graphics code
- **Needs of its own:** The run of the mouse through the name, and its last bow over the hand; the rabbits need clothes of their own, no plain blue tunic.
- **Files that change first:** `acts.js`, `scene.js`, `step.js`, `press.js`, `stage.js`, `goldleaf.js`, `beasts.js`
- **Watch out:** Painted writing on cloths and books is too small for a phone. The real lists have to stay readable below.

## Done when

**Here, on any machine**

- [ ] At three seconds the mouse is taller than the name.
- [ ] At 390 by 844 every talk and post is readable at 14 points or more.
- [ ] The name can still be found in the hand at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check goldleaf` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says the rule without reading the note.
- [ ] The walk holds 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
