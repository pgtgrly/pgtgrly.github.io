<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# fossil

**Lift.** By Claude. Score today 11 of 20. Size L. Order: wave 8. Shared parts: grid, softname, sheets, toys, levels.

It has some of the best letters of all and an animal that can walk, but it never lets the two meet.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 0 | 1 | 1 | 0 | 2 | 1 |

## Now

A dig in low sun, seen from above. Wind blows the sand off and the name lies there in bones, ribs and shells. Scrolling goes down through coloured layers of earth: a rusty bomb, a small dinosaur, ferns and a fish, a sea floor. Paper tags carry the words.

**Weak:** It is a page that scrolls: flat ground, tag below tag. On a phone the paper covers most of what was dug up, and a tap in the middle hits a tag, so almost nothing happens. The dinosaur that can get up waits behind a button. The end is a list of shells, and since there are now more links than kinds, the same shells lie there twice. The apps are thin plates in the shape of the icon.

**Keep:** The bone letters, every one from another animal; the sand that slides; Fetch made of bones, the layers and their colours, the walking skeleton.

**What was lost since 26 December, and what to give back:** The wind now clears each layer before you get there, so the uncovering, which is what digging is about, only happens at the very top. Give it back: 0c1b145d, fossil/frame.js, 0.74 instead of 1.12. The row with 'Clear it all' is now only at the first stop, which is right. Brush, trowel and blowing are gone, rightly.

## The idea

**Fetch pulls one bone out of the name. The letters get up as one skeleton, shake off the sand, and chase him down the ages.**

- **First three seconds:** Wind strips the sand off PRANAV GARG. Fetch trots in, sniffs, takes the long bone out of the last A and runs. A second of silence. The ribs of the P take a breath. Then the letters roll together, a spine clicks through them, and it stands, and because we look from straight above you see it by its shadow: it shoots across the whole screen in the low sun, longer than the page is wide.
- **On the way down:**
  - Stop 1: the empty hollows, still shaped like the name
  - Between: it runs beside your scroll, every step throws sand, Fetch just ahead
  - Stop 2: Fetch hides in the studio's old drum, the shadow of a jaw passes over the tag
  - Between: it digs with both hands and the sand flies over the layer below
  - Stop 3: red earth, the job and the talks. One of its own kind lies there. It stops, puts its head down beside it, and for a moment nothing moves
  - Between: footprints go in beside yours
  - Stop 4: grey mud, the posts; the fern prints stir as it goes by
  - Between: it slides, the ground gets wet
  - Stop 5: the sea floor, the end of the ground
- **A tap:** Your tap blows a hole in the sand down to the rock, and something is always in it: a claw, a coin, a tooth of the thing that is running. It stays dug.
- **Light:** One evening sun, very low. You look straight down, so height is only ever seen by its shadow. The lower the layer, the redder the light.
- **Depth:** The hat, the bucket and string pass close above you; the skeleton stands between you and the ground.
- **What makes it move:** Sand slides off when it is too steep, bones are joints that swing and clack.
- **The end:** It has him. It opens its jaw, and lays its own tail bone down in front of you, and wags. It wanted to play. Tap, and Botch throws the bone. Then it turns round, lies down, and the way it lies is PRANAV GARG, deeper and older, and the wind begins to cover it.

**Keep it apart from its neighbours:**

- Fetch takes hold of something: here, he pulls out one bone, the skeleton gets up and chases him. Not to be mixed up with ascii, bricks, origami, overworld, wok, autoroute, kabuto ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Clay letters fall and sink in. DIG makes Fetch dig; wait for DIGIT and a finger bone as long as the screen comes up.
- **crowd** (Magnet Mob): Trilobites swarm out of the rock, through string gates of +10 and x3. The magnet is a lodestone that pulls nails, trowels, the bucket and the iron out of the red sand.
- **rim** (AFTERARC): The beetle's ball rolls inside an ammonite's ring, a jawbone swings round to catch it, quartz shatters.
- **grains** (Drizzl): The sand itself. Tap and it pours over the edge of the layer, buries the tag, piles up and slides, one colour of the ages over the other.

## Levels

- **light**, build this one first: Bones and tags are sculpted once when the site is built and shipped as one strip of heights and colours, about 200 kB. The sand is a grid of 96 by 200 cells for the screen only. The skeleton is 26 flat bones with joints and one long dark shadow shape; the shadow is the show. One pass, 0.45 million dots. Dropped first: beetles, small stones, then the sand's fine grain.
- **full:** Real bones that stand up, true long shadows on the live sand.
- **still:** Hollows, skeleton and shadow as three pictures for each layer.

## Speed today, on an M2

The page stands still for two and a half seconds on the M2 while the bones are sculpted. That is fifteen to twenty on the Redmi.

**Most expensive:** Sculpting every bone in the visitor's browser, on each visit.

Numbers of 29 December, phone size: first picture 3702 ms; script 2.7 / 6.2 ms; frame gap 16.7 / 100; 69 draws, up to 105; 403,000 triangles, up to 533,000; 32 shaders; frozen while loading 3129, longest 2560 ms, none while scrolling; script plus graphics 8.8 ms; 60 files, 402 kB; 6 canvases, 1.6 million dots

## Building it

- **Drawn today with:** A height map of loose sand over earth over rock, as long as the page, seen straight from above, with sculpted bones lit in one go
- **Needs of its own:** Letters that can join into one animal and lie down again as letters; a walk that keeps pace with the scroll.
- **Files that change first:** `fossil/beasts.js`, `fossil/walker.js`, `fossil/name.js`, `fossil/letters.js`, `fossil/bones.js`, `fossil/frame.js`, `fossil/plan.js`, `site.css`
- **Watch out:** Loose letters that become an animal can look like a heap. The spine has to be right first, everything else hangs on it.

## Done when

**Here, on any machine**

- [ ] The animal is on its feet within 4 seconds and its shadow crosses the whole width.
- [ ] At stop 3 it stands still beside the other one for at least a second at normal scrolling.
- [ ] No shell kind appears twice at the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check fossil` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No freeze over 200 ms while loading on the M2.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
