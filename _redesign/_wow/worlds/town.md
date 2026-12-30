<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# town

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 12. Shared parts: sheets, flight, swarm, toys, levels.

A toy town is always charming; it becomes unforgettable when you meet the one who is building it, inside it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 2 | 0 | 1 | 2 |

## Now

A small Indian town from above, where ten blocks of flats are the letters of the name, with buses, autorickshaws, cricket and washing on the roofs. It has your own hour of the day. Scrolling glides from district to district, each with a big board. Tap a building and its roof flies up: there is a furnished room inside.

**Weak:** On a phone the boards fill the picture and the town is a blurred border round a list. All stops look down from the same height, so the way between them is a slide over a map, and nothing ever comes near you. Between stops five percent of the picture moves, or less. The end is a road sign. The best secret, a room in which somebody is building this very town, sits behind one flat of an A, and nobody finds it.

**Keep:** The blocks that are letters, the lids that fly off, all the rooms, the cow you can drop on a lawn, the round field, the hour that is your hour, Fetch who used to be a scooter.

**What was lost since 26 December, and what to give back:** Taken: the clock slider, rain on a button, and one button that opened all roofs at once; the last was a real show. The way between stops is 150 percent of the screen instead of 190. Give back the opening of all roofs, now as the first thing that happens (touch.js and rooms.js of 0c1b145d).

## The idea

**You lift one more roof. In that room Botch sits at a table and builds this very town. He is holding a tiny roof in his tweezers, the one you have just lifted. He looks up at you, and you fall past his face into his town, where he sits again, smaller.**

- **First three seconds:** Evening, a dark town. One lid hops, then the next: ten letters open one after another, and the light of all the rooms stands up out of them, so that the name glows from inside. At three seconds the lids clap shut, and somewhere a dog barks.
- **On the way down:**
  - Stop 1: the name from above
  - Between: a crane puts one more floor on the building site
  - Stop 2: the field, and hello
  - Between: down to the ground this time, between bus wheels, along a wall, up again
  - Stop 3: the studio's roof
  - Between: along the letters, past open windows; in one of them an orange back, bent over a lamp
  - Stop 4: talks on the office block
  - Stop 5: posts over the bookshop
  - Between: Fetch runs across the street with a tiny bus in his mouth
  - Stop 6: roads out of town. Each one ends at the edge of a table
  - Between: the A, second floor. Its lid goes up
- **A tap:** The roof you tap flies up and stays off, and the light of the room falls into the street. On Botch's table the same tiny roof is missing.
- **Light:** One sun by your clock. In the fall it hands over to the lamp on Botch's table, which is the sun of the next town.
- **Depth:** First a town far below; then door height, with wheels rolling past; then a fall past a face as big as a house.
- **What makes it move:** Each town is forty times smaller than the one before, and small things move faster: cars buzz, flags whirr, until your eye has got used to it.
- **The end:** You land above the ten letters, and the page goes on: it has no bottom. The roofs you took off are off here, too, and the building site is one floor higher. He is still at work.

**Keep it apart from its neighbours:**

- You end inside a smaller copy: here, under the roof you lift Botch builds this town, and you fall past his face. Not to be mixed up with zoom, globes ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): The crane sets letters on the studio's roof. BUS: one hoots and drives off. Wait for BUSTLE, and every door in town opens and everybody is in the street at once.
- **crowd** (Magnet Mob): Everybody who walks here runs down one street, and the street gates marked +10 and x3 double them. The magnet hangs from the crane and pulls up buses, water tanks and tin roofs.
- **rim** (AFTERARC): The cricket ball bounces inside the boundary rope, the paddle is a curved stand full of people that slides round it, the crystals are window panes.
- **grains** (Drizzl): A lorry tips red earth, sand and cement on the building site. The scroll tilts the table under the town, and the heaps slide across the road.

## Levels

- **light**, build this one first: The town is baked at build time as one large picture with a height for every dot, by day and by night, and one shader moves the sun's shadows over it. On it 60 people and 20 vehicles, one swarm. A roof is a cut-out that flies up over a baked room. The fall is three pictures one inside the other, each growing, which costs no more than one. 0.45 million dots, one pass. The tilted blur is baked in. Traffic goes first. Falling into a picture is strong on any screen.
- **full:** As now; the town on the table is the same models drawn small, so it always agrees.
- **still:** The view from above, one lid that opens, and the three pictures growing in CSS.

## Speed today, on an M2

A very slow start: more than six seconds on the M2, because the whole town is built in your browser. Then people and traffic cost 6 ms of script a frame, and everything is drawn twice for the shadows.

**Most expensive:** Building the town at the start, and the shadow drawing of 600000 triangles in every frame.

Numbers of 29 December, phone size: first picture 6366 ms; script 0.1 / 18.4 ms; gap 16.7 / 283.4; 152 draws, 599000 triangles; 84 shaders; frozen while loading 3288, longest 1386 ms; scrolling: script 6.2, worst 56 ms, frozen 58, up to 610000 triangles and 159 draws; script plus graphics 18.3 ms; 68 files, 383 kB; 9 canvases, 4.1 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): a whole town as models with real shadows, seen through a tilted lens that makes it look like a toy
- **Needs of its own:** The step from one size to the next without a seam, and Botch at work: tweezers, eyes narrowed, caught.
- **Files that change first:** `scene.js`, `town/rooms.js`, `town/touch.js`, `town/odd.js`, `town/sights.js`, `town/crew.js`, `site.css`
- **Watch out:** The fall must land exactly on the first view or the trick breaks. The links must stay in reach in every round.

## Done when

**Here, on any machine**

- [ ] The last picture of the fall and the first picture of the page differ by less than two percent.
- [ ] A roof left off is off on Botch's table as well, and after the fall.
- [ ] On a phone every board leaves at least a third of the picture to the town.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check town` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Two people out of three scroll round a second time on purpose.
- [ ] First picture in under 2 seconds on the M2, 30 frames a second in the fall on the Redmi A7.

**After building:** new score, date, and what was not tested.
