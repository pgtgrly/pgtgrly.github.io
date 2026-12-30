<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# varnish

**Lift.** By Claude. Score today 10 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 11. Shared parts: lamp, sheets, toys, levels.

The craft is rare, but it hangs in a dead room; the picture itself has to be the lamp.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |

## Now

A dark green wall and a carved gold frame. In it an old still life is painted in front of you: laptop, pear, Fetch, a bomb, the name cut into the stone ledge. Then years go by in a second and it turns brown and cracks. A cotton swab wipes the brown off as you scroll past more pictures, a church and a letter rack, and at the end you see the back of the first one.

**Weak:** Between the pictures you look at an almost empty dark wall, on a phone sometimes a whole window of it. The room is equally dark whether a picture is brown or clean, so the cleaning changes little. The words are small yellow type on black. The name is doubled for a while, printed over carved.

**Keep:** The picture that paints itself, the cracks, the brown that comes off in ragged islands, the fly, the used swabs on their shelf, the church in morning light, the back of the picture.

**What was lost since 26 December, and what to give back:** You no longer clean by hand; a hand does it as you scroll. That suits a page of scroll and tap. The way between pictures is shorter (170 percent of the window instead of 245), which suits it. The enamel clock for each app is new and good; keep it. Nothing needs to go back.

## The idea

**The old picture is the only lamp in the room: as the brown comes off, its painted daylight lights the wall and the words.**

- **First three seconds:** Black room. You just make out a frame. A swab comes in from the side and wipes once across: behind it real morning breaks out of the picture, the gold flares up along the stroke, a patch of light jumps on to the wall. The stroke goes down over the ledge, and there, in stone, is the name.
- **On the way down:**
  - Stop 1: the name on the ledge, half the picture still brown. The page is as bright as the picture is clean.
  - Between: you go close over the paint, ridges as high as furniture, light coming off them.
  - Stop 2: one corner of the table, and the sentence about tinkering lies in its light.
  - Between: the light swings over the wall and catches the next frame.
  - Stop 3: the studio; under the brown beside the tiles something was painted out.
  - Stop 4: the church. The windows come clean one after another, and each throws a stripe of sun out of the picture, across the wall and over a talk.
  - Stop 5: the letter rack, warm evening light, five letters, five posts.
  - Stop 6: the first picture is turned round.
- **A tap:** The swab dabs where you tapped, with a squeak, and a beam comes out of that spot at once. The spot stays clean. The brown swab lands on the shelf with the others.
- **Light:** Only the paintings shine. Colour and strength on the wall are simply what is clean in them: a blue corner makes the wall blue.
- **Depth:** Swab and fly close to you, thick paint, frame, wall, and in the church a deep room behind the canvas.
- **What makes it move:** Varnish is a skin of uneven thickness; it goes first on the ridges and stays in the cracks. Light on the wall is the average of what is clean. Nothing in a painting moves, except once.
- **The end:** The picture hangs with its face to the wall, and the room should be dark. But its morning leaks out all round the frame, four bright lines, and a thin beam stands in every spot you dabbed. The links are paper labels in that light. Then a shadow crosses the linen from inside: Fetch, who sat painted beside the pear, gets up, shakes himself and trots off. Back at the top he is sitting somewhere else.

**Keep it apart from its neighbours:**

- One light in a dark room: here, a painting is the lamp and gets brighter as it is cleaned. Not to be mixed up with channels, glass, taper, cave, shadow, lanterns ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letter blocks drop on the ledge in the painting. STUD shakes off a flake. Wait for STUDIO: the two missing blocks were painted out long ago, and the bang blows the cover off them.
- **crowd** (Magnet Mob): Small painted figures run out of the background of the church through two arches, +10 and x3. The magnet pulls the nails out of the frame, it hangs crooked, and all light on the wall tips with it.
- **rim** (AFTERARC): The enamel clock: a gold ball bounces inside the ring of hours, the hand with the crescent catches it, grapes burst.
- **grains** (Drizzl): Dry pigments run out of the picture over the edge of the frame, heap up in colours on its lower rail and slide down the wall.

## Levels

- **light**, build this one first: The world's own code works out the strokes once, when the site is built, and ships them as a list, about 8,000 for each picture. The phone only lays them down, 300 a frame, on a sheet of 768 dots: the first picture in the dark before the swab comes, about a second, the others ahead of the scroll. No 3D scene, five shaders. Then a frame is wall, frame, picture, brown skin and one very small blurred copy of the clean picture as the light on the wall: one pass, 0.4 million dots, drawn only when something moves. Dark room, one bright window: made for a cheap screen. Dropped first: ridges in the paint, then the fly.
- **full:** The strokes as thick as now, worked out beforehand, and laid down before the swab comes.
- **still:** Each picture brown and clean, laid over each other, with a light patch on the wall that fades in with the clean one.

## Speed today, on an M2

Among the slowest of all to start: three and a half seconds of standing still on the M2, more than twenty on the weak phone, and every further picture is painted while you scroll.

**Most expensive:** Setting up each still life in full 3D with soft shadows only to look at it once, with 148 shaders for it.

Numbers of 29 December, phone size: first picture 3027 ms; script 0 / 37 ms, 1.5 while scrolling; gap 17.6 / 733, worst while scrolling 416; 23 draws, up to 343; 240,000 triangles, up to 2,943,000; 148 shaders; frozen while loading 3556, longest 1193; frozen while scrolling 1243, longest 428; script plus graphics 16.6 ms; 55 files, 320 kB; 26 canvases, 6.8 million dots

## Building it

- **Drawn today with:** True 3D (WebGL) used as a painter: a scene is set up, looked at once and laid down again as thousands of thick strokes; the wall is 3D as well
- **Needs of its own:** A list of strokes made when the site is built; words whose brightness follows the picture, but never below good contrast.
- **Files that change first:** `scene.js`, `easel.js`, `panel.js`, `wall.js`, `hand.js`, `still.js`, `church.js`, `site.css`
- **Watch out:** A page lit only by a picture can be unreadable while the picture is brown. Words must have their own lowest brightness.

## Done when

**Here, on any machine**

- [ ] No text is ever below a contrast of 4.5 to 1, also before anything is clean.
- [ ] At most eight shaders are made, none of them while scrolling.
- [ ] The mean brightness of the wall rises with the share of the picture that is clean.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check varnish` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says that the painting lights the room.
- [ ] On the Redmi A7 the first wipe starts within three seconds of opening the page.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
