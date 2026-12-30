<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# shadow

**Lift.** By Claude. Score today 10 of 20. Size M. Order: wave 5. Shared parts: lamp, sheets, flight, toys, levels.

The light is right already; the page never uses the one thing it can do, which is to make a monster out of something small.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 2 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

A cotton cloth lit from behind by an oil lamp, with pierced leather puppets on it and the dark heads of an audience in front. The name is a big leather board that a man hammers while a peacock opens its tail. Each stop has its own little act: a demon who is also a bomb, a hero who brings a mountain, an elephant with a palm leaf, a last bow.

**Weak:** Scrolling only chooses which act is on; it moves nothing. Half-way on a phone there is an empty cloth with two text boards sliding over it. On a phone the words take the upper two thirds and the puppets dance in a strip under them, small. The apps are the same round shield with another sign on it. The end repeats the cast in a row.

**Keep:** The light. A puppet that swings away from the cloth grows and goes soft exactly as a real one does. The pierced leather name, the demon, the heads of the audience, Botch and Fetch as jointed puppets.

**What was lost since 26 December, and what to give back:** Acts change in 0.46 seconds instead of 1.5, so puppets jump in and out instead of being carried off, and acts are shorter. Gained: a pierced shield for every app. Give back the slow change (0c1b145d, shadow/assets/site/play.js, CHANGE). The phone is better than on Dec 26, when some stops had no puppets.

**Given back on 30 December, on the branch `claude/give-back`:** The slow change of acts (`play.js`), about a second and a half. The company is lifted off the cloth, so its shadows grow, go soft and slide out to the side; the next one comes in from the other side and gets sharp as it touches. Every act remembers how far on it is, so turning back or scrolling fast takes over from where everybody stands: acts in between never come on, and there is no queue. On low power it takes 0.6 seconds. **Left out:** the longer acts, because the change fits into today's length. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound. **For the new idea:** `company()` is the one place where size, blur and side follow from how far an act is on.

## The idea

**A demon as tall as the cloth rises and roars. You keep scrolling, the view slips round the edge of the cloth, and he is a scrap of leather no bigger than a leaf, held up to a little flame by Botch.**

- **First three seconds:** A dark hall, the backs of ten heads. A flame is lit behind the cloth, two vast grey blurs rush in from both sides, shrink, and at the instant they touch the cloth they turn sharp and full of colour: PRANAV, GARG. One drum beat each. 2.5 seconds.
- **On the way down:**
  - Stop 1: the name on the cloth, with the maker and the peacock
  - Between: a hand's shadow, then a horned head, comes up until its open mouth is the whole screen, and it goes dark
  - Stop 2, the studio: the company dances under him, still seen from the front
  - Between: the view goes round the edge of the cloth. The cloth glows from the wrong side, and the giant is a scrap in Botch's pincer
  - Stop 3, the day job and the talks: the small lit room behind. Botch works four puppets with his hands, a foot and his antenna, while Fetch carries the lamp
  - Stop 4, writing: the puppets not in use hang on a line; each post is the label on one
  - Between: back round to the front
  - Stop 5: the bow, with the links on a board
- **A tap:** The lamp jumps to your finger, so every shadow swings away from it and grows. A small second flame stays where you tapped, and from then on everything has one more shadow: at most three flames in all, two at the light level.
- **Light:** One oil flame. Behind the cloth it is the only light in the room; on the cloth it is a warm pool that the puppets cut into.
- **Depth:** The audience's heads pass close in front, soft and dark. Behind the cloth the rods cross right in front of the eye.
- **What makes it move:** Size and blur follow one rule: how far the puppet is from the flame and from the cloth. The puppets hang from rods and swing late.
- **The end:** Botch and Fetch step out in front of the cloth, solid, and hold the lamp up to the hall. One of the ten heads has two horns. The demon was sitting in the front row from the first second.

**Keep it apart from its neighbours:**

- One light in a dark room: here, the lamp makes a giant out of a scrap of leather. Not to be mixed up with channels, varnish, glass, taper, cave, lanterns ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz pushes pierced leather letters against the cloth, blurred until they land. PUP is a paper bag popping. For PUPPET six letters are held right at the flame and burst as high as the hall.
- **crowd** (Magnet Mob): A comb of ten small soldiers runs along the ground stick. The x3 gate is an arch that lights two more lamps, so the same ten throw three armies of shadows. The magnet is an iron ring on a rod: every puppet rod in the room swings to it.
- **rim** (AFTERARC): The ball is the flame, swinging in a ring of leather. The paddle is a crescent cut from hide, the crystals are pierced beads that throw coloured stars over the whole cloth when they burst.
- **grains** (Drizzl): Coloured sand between two panes of glass in front of the lamp, thrown on the cloth as high as a house. Each layer that slides changes the colour of the whole hall.

## Levels

- **light**, build this one first: Every puppet is kept as three pictures, sharp, soft and very soft, made once; two are mixed, so a blurred shadow costs two looks instead of sixteen. The cloth is one pass at 0.45 million dots with the weave as a small tile. 12 cut-outs, 30 pictures a second, one lamp plus the tapped flame. The glow and the grain go first. It still strikes because it is black shapes on one pool of orange, and because of the size jump.
- **full:** As now, plus the view round the cloth: the same cut-outs seen from the lamp side, three lamps at most.
- **still:** Three pictures: the name, the demon, behind the cloth. The demon grows with a plain zoom.

## Speed today, on an M2

Light on script and it never freezes. The cost is dots: every soft shadow looks 16 times into its picture for each dot of screen, puppets lie on top of each other, and then the whole picture is copied twice with smaller copies of itself for the glow.

**Most expensive:** Sixteen looks per dot for each blurred puppet, at the full size of the screen.

Numbers of 29 December, phone size: first picture 1744 ms; script 0.8 / 4 ms, scrolling 1.8 / 9.8, longest 75; frame gap 16.7 / 49.9; 52 draws, 166 at most; 8 shaders; frozen 329 (182) loading, 135 (76) scrolling; script plus graphics 10.3 ms; 61 files, 131 kB; 143 canvases, 2.2 million dots

## Building it

- **Drawn today with:** flat leather puppets drawn once into pictures, then thrown on a cloth by a real lamp sum: size and blur come from how far each piece hangs from the cloth
- **Needs of its own:** The room behind the cloth: six new drawings and one camera path round the edge. The demon as a puppet that can be moved between cloth and flame.
- **Files that change first:** `play.js`, `light.js`, `acts.js`, `acts/studio.js`, `acts/herb.js`, `acts/bow.js`, `lamp.js`
- **Watch out:** The turn round the cloth must be one move with no cut, or the joke is lost. Behind the cloth the words need a dark board of their own. The roar is theatre, not a shock: he rises slowly, and nothing sudden is heard.

## Done when

**Here, on any machine**

- [ ] The names snap from grey to colour within 2.5 seconds of the first picture
- [ ] Scrolling fast through the page never shows an empty cloth
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check shadow` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody who has not been told says aloud that the demon was tiny
- [ ] 30 pictures a second on the Redmi A7 with both flames lit

**After building:** new score, date, and what was not tested.
