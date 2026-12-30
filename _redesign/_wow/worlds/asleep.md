<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# asleep

**Lift.** By Claude. Score today 16 of 20. Size L. Order: wave 12. Shared parts: swarm, sheets, flight, toys, levels.

It is among the best already; the paw makes it the one people send to each other.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 1 | 2 | 2 | 1 | 2 |

## Now

The page is the side of an enormous sleeping cat. The name is combed into its fur, and you scroll from tail to face while afternoon turns to night and sunrise. Its dreams glow through the skin, sheep graze on its back, a normal house stands beside its paw. At the end the eye opens and looks at you.

**Weak:** Nothing happens in the first three seconds except breathing. On a phone the words need a dark veil over the lower half of every stop, so half the cat is always hidden. The apps are felt toys lying on the fur. After the eye has opened, the story stops one beat too early.

**Keep:** The fur, the dreams, the tail in the first picture, the house, the eye, the line that says it heard you.

**What was lost since 26 December, and what to give back:** Almost nothing visible is gone: the camera follows twice as fast, the app is now sewn into the fur. Tapping the fur (a rosette runs out from your finger) is as good as stroking was. One thing to fix, older than the edits: with seven copies running, about what a weak phone gets, slices of the cat were missing. You saw into a hollow body, and two eyeballs floated over the meadow.

## The idea

**The cat opens one eye, looks at you, and slowly, without looking away, pushes the page off the edge of the table.**

- **First three seconds:** Only fur, filling the whole screen, going slowly up and down, orange in the late sun. A shiver runs through it from left to right, and where it has passed the name stands combed in. An ear flicks in at the edge and is gone. You understand it at the second breath.
- **On the way down:**
  - Stop 1: the name in the fur, the tail over the lower edge
  - Between: along the flank like over hills, the sheep getting up out of your way
  - Stop 2: the studio in the dip of the back, Botch and Fetch very small and very quiet
  - Between: dusk, a purr you can see: the tufts tremble
  - Stop 3: talks among the dreams
  - Between: the house with its lamp on, under a paw as big as its garden
  - Stop 4: the day job
  - Between: night, a fish swims through the skin beside you
  - Stop 5: the posts by the ear, which turns towards every one you pass
  - Between: the first sun comes through the whiskers
  - Stop 6: the face
- **A tap:** The fur opens like a flower round your finger and the ring runs over the whole body. The spot stays ruffled. The skin twitches, and with the third tap an ear turns towards you.
- **Light:** One sun, low, through the tips of the hair; then the dreams; then sunrise from behind the ears.
- **Depth:** Whiskers right at your eye, the flank, the hills beyond.
- **What makes it move:** Every tuft is bent by breath, wind and your finger, and springs back with its neighbours.
- **The end:** The eye opens. The paw comes in from below, bigger than the house, feels the card with the links, and pushes. A little. It looks at you. Again. The card tips over the edge of the screen and falls for a long time, plop. A fresh card slides in. The eye closes, and you still see only fur, as at the start.

**Keep it apart from its neighbours:**

- A cat that looks at you: here, one real, furry, on the page, and she pushes it off the table. Not to be mixed up with doodles ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Felt letters drop on the back and the skin twitches them off. NAP lies still for one breath; wait for NAPKIN and the cat sneezes the whole page away.
- **crowd** (Magnet Mob): The sheep, of course: they jump a gate of +10 and one of x3 until the back is white with them. The magnet is a rubbed balloon: every sheep and every hair stands up and sticks to it.
- **rim** (AFTERARC): A ball of wool rolls round in the curl of the tail, a paw bats it back, little bells burst.
- **grains** (Drizzl): Dry food is poured into a bowl. It rattles, heaps up and slides. It is the only sound that makes the eye open at once.

## Levels

- **light**, build this one first: The cat's side is one long relief, painted beforehand into a strip 512 by 4096 with colour, height and hair direction, on a surface of 24 by 160 points that really breathes. In front of it stand only 1,500 tufts along the edge against the sky and round your last tap. No shadow map: the shade is in the strip, twice, for day and night. One pass, 0.45 million dots. Eye, paw and whiskers are cut-outs. Dropped first: sheep, then turf. An eye as wide as the screen needs no hair to look huge.
- **full:** As now, with all slices near the camera grown before you can get there, and the paw.
- **still:** The strip, slowly swelling and sinking, and the eye as two pictures.

## Speed today, on an M2

A long wait before the first picture, and two million triangles of fur each frame. On the Redmi that is half a second a picture.

**Most expensive:** The coat: every tuft is real geometry, drawn a second time for the shadow.

Numbers of 29 December, phone size: first picture 3441 ms; script 1.2 / 5.1 ms, up to 50 while scrolling; frame gap 16.7 / 100; 29 draws, up to 106; 2,102,000 triangles, up to 2,627,000; 18 shaders; frozen while loading 342 ms, 51 while scrolling; script plus graphics 12.5 ms; 65 files, 203 kB; 2 canvases, 0.9 million dots

## Building it

- **Drawn today with:** Real 3D: a body grown in slices by background workers, covered in combed tufts of fur, with soft shadows and dawn light
- **Needs of its own:** The baked strip of fur, a paw with weight that can push the real link card, the ear that listens.
- **Files that change first:** `scene.js`, `fur/coat.js`, `fur/beast.js`, `fur/place.js`, `fur/toys.js`, `site.css`, `index.html`
- **Watch out:** A card that is pushed away must never take a link from somebody who is about to tap it: only empty taps and stillness start the paw.

## Done when

**Here, on any machine**

- [ ] No hollow or missing part of the cat at any speed, with the processor slowed six times.
- [ ] All links work while and after the paw plays.
- [ ] The shiver has written the name within 3 seconds of the first picture.
- [ ] Without a finger on the screen the paw comes within 6 seconds of the last stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check asleep` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] Somebody new says in one sentence what happened, and it is the moment above.

**After building:** new score, date, and what was not tested.
