<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pneumatic

**Rebuild.** By Codex. Score today 4 of 20. Size M. Order: next four. Shared parts: sheets, flight, softname, toys, levels.

The best drawn building of the Codex worlds, and nothing travels through it that you would want to follow.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 1 | 0 | 1 | 0 | 1 | 1 | 0 | 0 |

## Now

A teal and brass post office with the name as raised gold letters, between two glass tubes that run up the whole page past a hazy city. Each floor carries one machine over one card: horns, a sorting office with Botch and Fetch, a pen that draws, a heron on a weather vane. Little capsules climb the tubes.

**Weak:** Less than two percent of the first picture moves. The capsules are thumbnail size, so the one thing the world is about can hardly be seen. The name is a shop sign with nothing to do. The dark strip behind the first sentence cuts through the drawing when you scroll.

**Keep:** The colours, the brass, the heron, the pen that really draws a card, the two tubes that join all floors into one building, the city behind.

## The idea

**A brass pipe sucks the name off the wall, and each letter runs through the building as a fat bulge, with Fetch galloping after it.**

- **First three seconds:** The board over the door is empty, ten pale marks. Something knocks far off. The pipe swells, ten bulges come running one behind the other, and at the mouth each one pops out as a gold letter, plop, plop, plop, and jumps to its place. Name complete at two and a half seconds.
- **On the way down:**
  - Stop 1: The board.
  - Between: The first bit of scroll opens the flap. The P stretches, gets thin and is gone, then the rest. They run beside your scroll.
  - Stop 2: The bulges go through the horn machine. Three horns, three talks, and each letter leaves as a deep toot.
  - Between: The brass turns to glass. You are inside, rings rush past, an A as wide as the phone squeezes by.
  - Stop 3: The sorting office. Botch pumps the pedal, his pressure is your scroll. Four pigeon holes, four apps.
  - Between: Fetch runs along the outside of the pipe, nose on the bulge.
  - Stop 4: The pen writes five cards, the pipe spits them out.
  - Between: The letters jam in the last bend. The gauge climbs into the red.
  - Stop 5: The roof, the heron, one big horn pointing up.
- **A tap:** The pipe is pinched shut under your finger. Everything behind piles up, the brass blows up like a balloon, and after half a second it bursts through with a pop. The dent stays in the pipe.
- **Light:** The low sun on the brass: one long highlight that slides over every bulge as it passes.
- **Depth:** The pipe in front, close enough to fill half the phone at the bends, the floors behind it, the city far off.
- **What makes it move:** Air pressure pushes the letters. They are soft: thin in the straights, fat and slow in the bends, and they queue.
- **The end:** The jam lets go. The horn throws the whole name over the city, and each letter lands on another roof and lights up there. What was one shop sign is now the skyline.

## Three ideas, and the one that was built

Written down on 30 December, late, when the pipe was already being built. They have nothing in common.

1. **The name goes through the pipe.** Ten letters full of air are swallowed at the front door and carried down through a bright house, and you go with them.
2. **The vacuum cleaner.** The page is a carpet with the words on it. A nozzle follows the finger and sucks them up, and the bag at the end is thrown at the sky.
3. **The night post.** One letter, one city, no pipe at all: a card that is folded into a bird, flies over the roofs until morning, and unfolds with the name on it.

The first one, because a stranger can say it in one sentence, because it is the only one in which the name itself makes the journey, and because a lump racing through shining brass is funny before anybody has read a word. Of the old world only the heron, the pen and the brass are left.

## The apps

- **fall** (Word Game Pop): Capsules with letters drop into a rack. POST gets a stamp and goes; wait for POSTCARD and the tube chokes and coughs a whole pile of cards over the page.
- **crowd** (Magnet Mob): Small postmen run through number gates, +10 and x3. The magnet is a copper coil round the pipe: it stops the gold letters inside and pulls the brass buttons off everybody.
- **rim** (AFTERARC): A steel ball bounces in a round porthole of the pipe, a flap on its rim catches it, the crystals are wax seals.
- **grains** (Drizzl): Blotting sand in three colours, which clerks used to dry ink, pours from a shaker over the cards and slides off.

## Levels

- **light**, build this one first: Every floor is one baked picture that only slides. The pipe is one long ribbon of about 120 slices; a bulge makes slices wider, which costs nothing. One highlight, about 0.4 million dots, one pass, nothing drawn when nothing runs. Inside the glass it is six rings growing past you. City haze goes first. A lump racing through shining brass is funny at any size.
- **full:** Pipe with a real bulge, reflections, a ride inside the glass, letters that squash.
- **still:** The building as a picture, ten bulges painted in, one that slides.

## Speed today, on an M2

Light on the M2 and even in scrolling. On the weak phone the full repaint of sky, city and floors in every frame is too much.

**Most expensive:** Repainting the whole picture although two percent of it moved.

Numbers of 29 December, phone size: first picture 1249 ms; script 0.8 / 1.5 ms, up to 62 while scrolling; gap 16.7 / 18.6; frozen while loading 350; scrolling frozen 64 ms; 78 drawing steps; 50 canvases, 7.2 million dots; 38 files, 105 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** The pipe that bulges, drawn as one ribbon along the path that duct.js already works out.
- **Files that change first:** `duct.js`, `rise.js`, `exchange.js`, `dispatch.js`, `city.js`, `vane.js`, `scene.js`
- **Watch out:** The bulge must be recognised as a letter. Let its outline press through the brass, and show it naked in the glass parts.

## Done when

**Here, on any machine**

- [x] The name can be read at two and a half seconds and again on the roofs at the end.
- [ ] Fetch reaches every floor at the same time as the first bulge. (Changed: he runs on top of the pipe behind the last letter, and in the glass he is between the two words.)
- [x] At the light level the page draws nothing while no letter moves.
- [x] The counter (SPEED.md, S0) passes at the light level.
- [x] `worlds check pneumatic` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says without help that the letters are in the pipe.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 30 December 2026

**17 of 20**, by the one who built it, from still pictures and rows of pictures in time. Nobody else has scored it yet.

| Test | Before | Now | Why |
|---|---|---|---|
| Opening | 0 | 2 | While the house is being built Botch pumps, and ten slack skins on the sign swell into brass one after another. When the last one is tight the house is there in the same place. The bell swallows the name, Botch lands on the bellows, and the pipe spits it back onto its marks |
| Name | 0 | 2 | It is ten balloons of brass. They press their outline through the pipe, tumble behind glass, jam in the last bend and end as lamps |
| Journey | 1 | 2 | One pipe from the sign to the roofs, and the letters go as fast as the page. Between the talks and the studio they fall eight storeys in a glass tube, past small rooms |
| Light | 0 | 1 | One sun, with leaves and window frames in its way, and every room in its own colour, down to the cellar and out into the evening. But it stands still |
| Depth | 1 | 2 | The pipe comes from the wall to right before your eyes and back. In the drop there are rings and glass in front, letters in it and rooms behind |
| Alive | 0 | 1 | The letters queue, push and wobble by rules, and the machines play by themselves. But the letters stand still when nobody scrolls, and at the light level everything rests after a few seconds |
| Tap | 1 | 1 | The pipe is pinched shut, blows up and bursts open, and the red patch stays. Horns, cards and the heron answer too. None of it is found again at the end |
| Payoff | 1 | 2 | The jam lets go, the big bell throws the name over the city letter by letter, and each one lights up on its own roof, lamp by lamp |
| Cast | 0 | 2 | Botch is the pump at both ends: without him nothing goes in and nothing comes out. Fetch chases the last letter and keeps the two words apart in the glass |
| Retell | 0 | 2 | The one where the name gets sucked into a pipe and ends up on the roofs |

**The counter at the light level:** nothing over a limit. Words after 0.3 s, the longest standstill 180 ms while loading, 141 ms while scrolling and 145 ms at taps, 7 programs, 0.4 million dots. That is on a quiet machine, where `worlds check` finds nothing either. While other work ran beside it the same page went over: up to 541, 331 and 263 ms. How much of that a real weak phone feels nobody knows yet.

**The loader** (`_includes/loader.html`) is the first picture of the house, drawn with CSS and SVG where `front.js` and `layout.js` put things: the sign with its letters, the bell, the pipe, the bellows, Botch and Fetch. Fetch comes at a quarter, a joint leaks steam from a half on, the gauge glows from three quarters on, and the dial flies off when the page opens.

**What it is made of:** an engine of its own (`engine.js`, `finish.js`): one lit look for everything, with shadows from one sun, and 7 programs. `clay.js` builds the rooms while loading, floor by floor, and only what is in the window is drawn. The pipe is one ribbon of slices, and a letter in it makes the slices wider and presses its outline through the brass. The letters outside are skins on `softname`, which is now a shared part.

**Different from the plan, and why**

- The pipe only ever goes down, because the page does. The roof at the end is a terrace over the city, below the cellar. Nobody has asked yet how that can be.
- The ride inside the glass was built first and thrown away: from within one saw rings and no letters. Now the glass stands in front of you and the house races past behind it.
- While the page flies past, the light level draws a smaller picture (0.72 of the width and the height) and nobody sees it.
- On a short screen Botch stands to the right of the words and is smaller, so that he never covers them.
- No baked pictures at the light level. Every floor is drawn, but with fewer dots, two or three looks at the shadow instead of eight, and soft edges rubbed in afterwards.
- The four apps work in one cabinet with four pigeon holes. The postmen, the wax seals and the blotting sand are as planned, the copper coil is not.
- The letters wait in the bend of the cellar until Botch has pumped, however fast you scroll.

**Not tested:** the time on any graphics card, the M2 and the weak phone included, so the last two boxes stay open. Safari. A real phone. The sounds by ear. How the opening feels when somebody sees it for the first time.
