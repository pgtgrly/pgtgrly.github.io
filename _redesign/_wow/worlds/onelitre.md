<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# onelitre

**Lift.** By Claude. Score today 13 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 9. Shared parts: grid, swarm, toys, levels.

It has the strictest and prettiest rule of all the worlds and only needs to show both sides of the bill at once.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 0 | 2 | 1 | 1 | 1 | 2 |

## Now

A white plaster wall with a small town cast in it. There is one litre each of red, yellow and blue, and no more. The colour runs off the roofs and the sea, over the sill, and fills the letters of the name. Further down it has to be shared by the next letters, the talks, the posts, and at the end it is counted in three jugs.

**Weak:** The rule is brilliant and hardly anybody will notice it, because the paint has left before you look and the place that lost it is off the screen. On a phone most stops are an empty wall with a list, and the pretty part has scrolled away. Everything lies at one depth. The end is three jugs that are still empty when you arrive. The apps are the outline of an icon filled with one colour.

**Keep:** The exact bookkeeping of every drop, the wet shine, the mixing, the plaster in morning light with the shadow of a window on it, the little town, the jugs with their marks.

**What was lost since 26 December, and what to give back:** Holding and brushing are gone, rightly; tapping does all of it. The moulds for the apps are new and are icons. Nothing to take back.

## The idea

**Nothing gets a colour unless something else loses it. The sea sinks to white plaster, boats and all, so that the name can be blue.**

- **First three seconds:** The town stands there in full colour, the name below it is an empty mould. The clock on the tower strikes once. The plug goes: the sea drops, its level falls behind the houses like a bath, the roofs run dry from the ridge down, and at the same time the name fills from the bottom, letter by letter, up to the brim.
- **On the way down:**
  - Stop 1: a white town above a bright name
  - Between: you scroll down beside the running paint and see the name behind you going pale
  - Stop 2: the studio; its sign pulls the red out of the last letters, you see it leave
  - Between: three streams race down grooves in the wall and pass over a small bridge that Fetch is standing on
  - Stop 3: the job and the talks, each dish filled out of the one before
  - Between: the streams get thin, the shared litre is spread over too many things
  - Stop 4: the posts, all three poured together into black ink
  - Between: the ink is split again, one thread of each colour
  - Stop 5: the three jugs, filling
- **A tap:** Whatever you tap empties, and its colour shoots to the thing nearest your eye, which you see fill. The pale rim it leaves on the plaster stays, so the wall keeps a record of what you took from whom.
- **Light:** Low morning sun through a window. It moves down the wall with you and throws the shadow of the frame over the words, which are ink black on warm white.
- **Depth:** The wall gets real layers: the sill and its gutter stand out towards you and pass faster than the wall, the hills lie further back.
- **What makes it move:** A drop is always in exactly one place. It falls, sticks, drags along the plaster and joins others. None is made, none is lost.
- **The end:** All of it is back in three jugs, one litre each, to the line, and the whole page above is white. Botch lifts them, and looks at the empty town. Tap them, and he pours all three out over the top edge of the screen. You are carried up with the paint, and the sea fills again.

## The apps

- **fall** (Word Game Pop): Letters of plaster fall and stack, white. RED takes just enough red out of the sign; wait for REDWOOD and every roof, every letter of the studio's name pales to pay for the bang.
- **crowd** (Magnet Mob): The crowd is drops. A gate marked +10 fetches ten from the wall, a gate marked x3 splits each into three smaller ones, because no colour can be made. The magnet is a sponge: everything runs to it, tap again and it is wrung out.
- **rim** (AFTERARC): One fat drop bounces round a plate, a crescent of wet clay slides along the rim to catch it, blue glass beads shatter and leave their colour.
- **grains** (Drizzl): Dry pigment pours from three little sacks, heaps up and slides in stripes. Where water touches it, it turns to paint and runs off.

## Levels

- **light**, build this one first: The lit wall is made once for each stop, in white and in full colour. A small picture of 180 by 400 dots says where colour is; one pass mixes the two and adds one bright line along the wet edge. 600 larger drops in one draw. Levels in the letters and in the sea are a simple height, no simulation. Only the patch with running paint is drawn again. Dropped first: the shadow of the window, then the threads of paint on the wall. Pure colour on white is loud without fine detail.
- **full:** As now, plus the sill in front and the sinking sea.
- **still:** Three finished pictures of the wall, before, during and after, faded with the scroll.

## Speed today, on an M2

Light on script, heavy on the graphics card: 8 ms a frame on the M2, about 0.3 seconds on the Redmi.

**Most expensive:** Wherever paint runs, the wall is lit from scratch, through six pictures one after another, plaster grain, wet shine and blur included.

Numbers of 29 December, phone size: first picture 1736 ms; script 1.2 / 4.8 ms, while scrolling 4.2, worst 20; script plus graphics 8.1 ms a frame; 7 draws, up to 9; 2,000 triangles, up to 5,000; 20 shaders; frozen while loading 641, longest 179 ms; none while scrolling; 8 drawing surfaces, 1.3 million dots; 37 files, 89 kB

## Building it

- **Drawn today with:** True 3D look from a height picture (WebGL): a white plaster relief as long as the page, with three thousand drops of paint moved one by one
- **Needs of its own:** Pairs of places that are on the screen together, so that you always see who pays; a level that sinks behind the houses.
- **Files that change first:** `ledger.js`, `step.js`, `places.js`, `stage.js`, `draw.js`, `light.js`, `site.css`
- **Watch out:** If giver and taker are not in view together the rule is lost again. Plan the phone first, where one screen holds little.

## Done when

**Here, on any machine**

- [ ] The count of red, yellow and blue is exactly 1,000 millilitres each after any number of taps and any scroll.
- [ ] At 390 by 844, at every stop, at least one emptied thing and one filled thing are on the screen.
- [ ] No frame is drawn when no drop is moving.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check onelitre` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new can say after one stop that colour has to be taken from somewhere.
- [ ] The sea sinks smoothly at 30 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
