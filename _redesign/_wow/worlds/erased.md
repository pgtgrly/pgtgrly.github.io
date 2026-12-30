<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# erased

**Rebuild.** By Claude. Score today 7 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 1. Shared parts: swarm, levels, toys.

The living paper is excellent, but it needs its own nature: other people on it, another second colour, and a story that belongs to this page.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 1 | 0 | 0 | 0 | 1 |

## Now

Black charcoal letters are dragged on to rough paper and somebody in a long coat walks through them with a blue lamp, smearing them. At each stop the sheet is wiped and a new picture is drawn over the ghosts of the old: a bomb, a night street, a speaker, a writing hand. The last stop is a grey smear with links.

**Weak:** The people in it are strangers, and Botch and Fetch only stand beside the bomb. The scroll moves nothing: it only chooses which picture is drawn next, by the clock. On a phone the lists lie on grey smears of the name, and the end is the emptiest picture of all. A tap does nothing at five of six stops.

**Keep:** The sheet that remembers, the grain of the paper, the drag of the rag, the letters as strokes, twelve drawings a second, and that the whole thing costs almost nothing.

**What was lost since 26 December, and what to give back:** Rubbing and drawing with your finger are gone, and nothing took their place. The studio picture is redrawn at nearly twice the speed and the stops are shorter (140 percent of the window instead of 175). Give back the slower studio (0c1b145d, assets/site/scene.js).

## The idea

**Botch, a charcoal drawing, rubs himself out from the feet up, and the last thing left on the black sheet is the glow of his face.**

- **First three seconds:** The sheet is black all over. A lump of bread lands in the dark with a soft thump, and wide strokes with it wipe PRANAV GARG out in white. Crumbs roll down. (Before there was rubber, charcoal was rubbed out with bread, and a small line says so.)
- **On the way down:**
  - Stop 1: the name is light, wiped out of black. Botch, drawn in thick strokes, leans on a loaf as tall as he is. Fetch, also charcoal, eats the crumbs.
  - Between: he pushes it like a broom, exactly as fast as you scroll, and the white lane behind him is where the words will stand.
  - Stop 2: Fetch digs the four games out of the black like bones, and light comes up with them.
  - Between: you cross your own older drawings, still there as grey ghosts.
  - Stop 3: one line about the job. He wipes windows into a black city, one by one, and light falls out of each.
  - Stop 4: the talks. He speaks with both arms and every gesture stays on the paper, a grey fan.
  - Stop 5: five clean strips, five posts.
  - Stop 6: nothing is left to rub out but himself. He looks at the last crust, bends down and starts with his feet.
- **A tap:** Your thumb wipes a hole of light with streaks where it pressed. Loose dust falls from it and lies at the bottom. The mark never goes away.
- **Light:** Paper is the only lamp: whatever is rubbed clean shines. No blue any more; the one colour is the warm glow of Botch's face.
- **Depth:** Ghosts far down in the paper, the drawing on it, and crumbs and dust that fall close to your eye, large and soft.
- **What makes it move:** Charcoal lies loose. A wipe takes most of it, leaves a tenth in the paper, and the rest falls and heaps up. Nothing is ever put back clean.
- **The end:** Legs, belly, arms, and at last the hand that holds the crust. Fetch takes the crust and goes. All the dust rubbed off on the way down slides in from both sides and closes over the white place where he stood. In the black two round eyes and their glow are left, and by that light you read the links. They blink. It is the black sheet you began with.

**Keep it apart from its neighbours:**

- A drawing comes true or comes alive: here, a drawing rubs himself out. Not to be mixed up with halflight, windhorse, banknote, cave, platformer, comic ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters stamp down in soot. RUB leaves a smudge. Wait for RUBBER and one huge stroke wipes the whole sheet white.
- **crowd** (Magnet Mob): A crowd of soot figures runs through two wiped gates, +10 and x3. The magnet pulls all loose dust on the page into one bristling ball, and a second tap blows it back over everything.
- **rim** (AFTERARC): A crumb bounces in a ring and leaves a thread of light, a bent crust catches it, black lumps burst.
- **grains** (Drizzl): Dust and crumbs trickle down, heap up on Botch's head and slide off his shoulders.

## Levels

- **light**, build this one first: A sheet of 0.4 million dots, ten beats a second, which is how this kind of drawing moves anyway, and only the part that changed is redone. Between beats nothing is drawn. The grain is worked out in slices. White torn out of solid black is as strong on a poor screen as on a good one. Dropped first: near crumbs, then ghosts older than one stop.
- **full:** A sheet of 1.6 million dots, crumbs that fall, dust close to you.
- **still:** Six finished sheets from the same code, laid over each other so the ghosts stay.

## Speed today, on an M2

The cheapest of its kind. Loading stands still once, while the paper's grain is worked out in script, about three seconds on the weak phone.

**Most expensive:** Wiping: every beat reads the whole sheet several times for the drag of the rag.

Numbers of 29 December, phone size: first picture 1660 ms; script 0.1 / 2 ms, 1.4 while scrolling, worst 13; gap 16.7 / 33.4; at most 3 draws; 6 shaders; frozen while loading 447; script plus graphics 0.9 ms; 27 files, 79 kB; 2 canvases, 1.6 million dots

## Building it

- **Drawn today with:** One sheet of paper kept in the graphics card's memory; every tenth of a second it is rubbed out a little and drawn on again.
- **Needs of its own:** A state of the sheet for each stop, so that jumping to a stop from a link gives the right ghosts at once.
- **Files that change first:** `scene.js`, `coal/figures.js`, `coal/sheet.js`, `coal/marks.js`, `coal/pastel.js`, `site.css`
- **Watch out:** The sheet cannot run backwards. Scrolling up must draw over what is there, and that has to look meant.

## Done when

**Here, on any machine**

- [ ] No person in coat and hat and no blue is left anywhere.
- [ ] At 390 by 844 every line of text stands on a wiped, even ground.
- [ ] With no touch and no scroll, at most ten drawings a second are made, and none once the picture is finished.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check erased` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new laughs or says 'oh no' when he starts on his feet.
- [ ] The walk with the loaf keeps up with a fast thumb on the Redmi A7.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
