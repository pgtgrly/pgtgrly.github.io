<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ascii

**Is there, needs polish.** By Claude. Score today 15 of 20. Size M. Order: wave 7. Shared parts: swarm, softname, flight, toys, levels.

Nothing else on the web looks like this, and the scroll is a real walk; it only lacks one thing you would phone somebody about.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 1 | 1 | 1 | 2 | 2 |

## Now

A meadow by the sea typed out in letters on pink paper, with the name standing in it as tall red blocks filled with the words of his blog. Botch types, Fetch runs ahead with a gold letter in his mouth. Scrolling walks you past houses whose walls are posts, to a harbour at night, up a hill with a bomb, and down to a red sunrise.

**Weak:** On a phone the picture is cut off at a hard line under the top third, and below it is plain pink with a list. Standing still, only 2 to 6 percent of the picture moves. A tap hops a letter or starts a few gulls and leaves nothing behind. The end is the quietest picture: a sun, a small whale, seven links. Between the hill and the morning there is a long empty stretch.

**Keep:** All of it: the walk, the walls you can read, night arriving letter by letter, Botch at the typewriter, the two inks, the red name.

**What was lost since 26 December, and what to give back:** The walk between stops is a third shorter and the marks in the sky are typed in 0.4 seconds instead of 1.5. Give both back (0c1b145d, walk/hill.js and the stop heights in site.css).

## The idea

**Fetch bites the A off the typewriter, and every single a on the page lets go. They rain out of the sky, the sea, the house walls and the name, and lie in a drift on the grass. PR N V G RG.**

- **First three seconds:** The place types itself in from the left, line by line, with the bell at each line end. At 1.8 seconds Fetch puts his paws on the desk, snaps, and runs. Half a second of silence. Then the rain of letters, nearest first, and they stay down.
- **On the way down:**
  - Stop 1: the name with three holes, Botch looking at the empty key
  - Between: you follow the dog, the A in his mouth, through a drift of letters that he kicks up
  - Stop 2: the street; the walls have holes, Botch climbs the ladder and tries an o
  - Between: dusk, letters blow along the path past your knees
  - Stop 3: the harbour, the moon has holes too
  - Stop 4: the hill; the block reads RT until Fetch comes
  - Between: he turns back and brings it home
  - Stop 5: he puts it on the desk, Botch screws it in
- **A tap:** Your finger types: a small a is struck where you touch, and ripples run out through all the signs round it. It stays there for the whole walk.
- **Light:** The sun behind the name, then the moon, then the sun coming out of the sea, each throwing a long shadow made of darker signs.
- **Depth:** As now, plus loose letters as big as your hand that tumble past close by.
- **What makes it move:** Each letter falls with its own weight, turns, bounces once, slides downhill and lies on the ones before it.
- **The end:** One key, one bell. Every a in the world jumps back to its place at once, the three in the name last, and the sun comes up behind them.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he bites one letter off, and every letter of that kind on the page falls. Not to be mixed up with bricks, fossil, origami, overworld, wok, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The blocks read RT until Fetch brings the A. ART is one ding. Wait for ARTIST and the bang throws the whole drift of letters into the air.
- **crowd** (Magnet Mob): A crowd of little i's runs up the path through gates typed +10 and x3 and becomes a paragraph. The magnet pulls every loose a off the ground.
- **rim** (AFTERARC): A full stop bounces inside a ring of brackets, one bracket slides round as the paddle, asterisks burst.
- **grains** (Drizzl): The drift itself: tap and more letters pour from the sky; scroll fast and the heap slides down the hill in layers of red, blue and purple.

## Levels

- **light**, build this one first: Fewer, bigger letters: 60 across instead of 84, so the hidden picture is 240 by about 400 dots, a tenth of a million. Everything that stands still is joined into eight draws of 40,000 triangles. 600 falling letters in one draw. Which letter stands where is picked again 20 times a second, which suits a typewriter. Dropped first: gulls, sheep, ripples. It stays striking because big type is stronger, not weaker.
- **full:** As now, with up to 3,000 falling letters.
- **still:** Five typed pages made by the same code; the a's as a second sheet that slides down with plain CSS.

## Speed today, on an M2

Good for what it is. The time goes into sending 227 separate things to the graphics card.

**Most expensive:** 227 draws and 323,000 triangles for a picture only a few hundred dots wide.

Numbers of 29 December, phone size: first picture 1776 ms; script 4.2 / 7 ms; frame gap 16.7 / 33.4; 227 draws, 323k triangles; 16 shaders; frozen while loading 745, longest 396; script plus graphics 7.6 ms; 62 files, 281 kB; 2 canvases, 1.4 million dots

## Building it

- **Drawn today with:** A real 3D place drawn very small and never shown; every cell of the page looks at its bit of it and picks a letter
- **Needs of its own:** A falling letter that knows which cell it came from: the cell stays empty while it is away.
- **Files that change first:** `letters/shaders.js`, `letters/type.js`, `walk/typeset.js`, `crew/crew.js`, `walk/touch.js`, `walk/hill.js`, `site.css`
- **Watch out:** With holes in it the name must still read at once; the words below the picture must never lose a letter.

## Done when

**Here, on any machine**

- [ ] In the second after the bite no a is left anywhere in the typed picture.
- [ ] After the last keystroke every a is back, and a tapped one from the top is still there.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ascii` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Five people out of five read the name with its three holes.
- [ ] 30 pictures a second on the Redmi A7 while the letters fall.

**After building:** new score, date, and what was not tested.
