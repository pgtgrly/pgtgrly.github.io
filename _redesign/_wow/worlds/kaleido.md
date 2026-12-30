<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kaleido

**Lift.** By Claude. Score today 13 of 20. Size M. Order: wave 9. Shared parts: swarm, toys, levels.

It is already rich and alive; it lacks the one moment that shows the trick.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 2 |

## Now

Your name in gold and cut glass among jewels, repeated in the mirrors of a real kaleidoscope. Scrolling gives the tube a turn; everything tumbles and falls into a new pattern around the next words. A third of the picture moves all the time.

**Weak:** It opens finished, so nobody sees what a mirror does. Every stop is the same thing: jewels round a black hole with a list in it. The turn between stops is short and the tube then stands still. At the end a bordered box covers the middle of the ring. Botch and Fetch are two gems among many. The apps are the icon in glass.

**Keep:** The real mirrors, the stones with weight, the gold name, the ring at the end, the ghost words in the glass.

**What was lost since 26 December, and what to give back:** Visible: the box over the final ring is new and hides the best closing picture. The turn between stops takes half the scroll (assets/site/time.js: 0.36 to 0.64, was 0.24 to 0.76), so you see less tumbling. The tray of stones is gone, rightly. Give back 0.24 to 0.76 and remove the box.

## The idea

**One single gem lies in the dark. Two mirrors swing shut round it like the covers of a book, and one becomes two, four, eight, a thousand, and the thousand are your name.**

- **First three seconds:** Black. One white gem drops, rings, lies there. The mirrors close in a second and a half; images fan out from the hinge like cards and lock into PRANAV GARG.
- **On the way down:**
  - Stop 1: the name, four mirrors.
  - Between: the hinge opens until only a wedge of real stones is left, they tumble, and it closes on a new angle.
  - Stop 2, job: three mirrors, triangles without end.
  - Stop 3, studio: two mirrors with a gap, where the apps lie as real toys.
  - Stop 4, talks: six points.
  - Stop 5, posts: eight, thin as lace.
  - Stop 6, links: the mirrors bend into a round tube and the name becomes a ring.
- **A tap:** The stone you hit rings and jumps, and all its images jump with it. It keeps a glow for the visit, so your stones can be found again in every later pattern.
- **Light:** One lamp behind the glass goes round once down the page; it turns the stones from cold to gold and shows each mirror's edge.
- **Depth:** The mirrors' own edges sweep past you close and dark each time the hinge moves.
- **What makes it move:** Stones fall and jam under gravity while the angle between the mirrors alone decides how many there are.
- **The end:** The mirrors open flat. All of it was one gem, one gear, Botch and Fetch, alone on black. Botch waves, once, where a thousand waved before.

## The apps

- **fall** (Word Game Pop): Ivory letter tiles drop into the wedge: GEM pops as six words round a star, GEMSTONE goes off as a rose of forty.
- **crowd** (Magnet Mob): One little Botch walks to the mirror's edge; each gate is another mirror, x2, x3, and his images are the crowd. Tap: a red glass magnet drags every stone of the page to it.
- **rim** (AFTERARC): The round tube is the ring, a pearl the ball, a crescent of violet glass the paddle; diamonds shatter in eight places at once.
- **grains** (Drizzl): Glass sand pours in the wedge, so the heap grows as a flower. Scroll fast and all petals slide together.

## Levels

- **light**, build this one first: No rays: seen straight, every reflection is a flipped copy of the same wedge. Draw 40 stones once into a 384 dot picture, then lay it out as 24 to 48 triangles side by side, each a little darker with its depth. That is one pass, no dot painted twice. Glow is baked into the stones. Ghost words and dust go first. It looks the same, because mirrors are only copies.
- **full:** As now, stones in one draw call, the hinge moving.
- **still:** Six patterns made beforehand; the hinge is two CSS wedges that fold.

## Speed today, on an M2

Script moves every stone and draws it with a call of its own; then every dot follows a ray through up to 15 mirrors, with glow on top.

**Most expensive:** Following the mirrors dot by dot.

Numbers of 29 December, phone size: first picture 2943 ms; script 7.9/51 ms; load frozen 1192 ms (longest 737); scroll script 9/28.8/57 ms, frozen 112 ms; 113 draws; one frame 10.9 ms; 52 files, 104 kB; 1.6 million dots

## Building it

- **Drawn today with:** Own WebGL: 113 cut stones are drawn into one picture, then a ray per dot is followed down real mirrors
- **Needs of its own:** A mirror layout that gives the list of flipped triangles for any angle.
- **Files that change first:** `kaleido/assets/site/time.js`, `kaleido/assets/site/draw.js`, `kaleido/assets/site/gl/shaders.js`, `kaleido/assets/site/tube/mirrors.js`
- **Watch out:** Odd angles leave a torn seam; only stop at 180, 120, 90, 60 and 45 degrees and hurry through the rest.

## Done when

**Here, on any machine**

- [ ] The name is made by the closing mirrors within 3 s.
- [ ] At the end exactly one copy of everything is left.
- [ ] A tapped stone still glows two stops later.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kaleido` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
