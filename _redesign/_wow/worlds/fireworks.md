<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# fireworks

**Is there, needs polish.** By Claude. Score today 15 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 7. Shared parts: swarm, sheets, flight, lamp, toys, levels.

The light is superb and the physics honest; it needs one place where nobody has ever stood.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 2 | 1 | 2 | 1 | 2 | 1 | 1 |

## Now

A river city at night. The name burns in golden tubes of fire on a frame over the water, and shells open behind it. Scrolling flies you over the river to a raft with Botch and Fetch, up among the bursts, high over the streets, down on to the barge with the mortars, and into the crowd on the bank for the finale. A tap on the sky sends up a shell, a tap on the river a splash.

**Weak:** By the time the picture appears the name has already burnt for a second, so you miss how it catches fire. After that every stop is more shells in the same sky with a list below, and on a phone the list takes the lower half. A tapped shell needs half a second to get up, and then it is gone. Everybody has seen fireworks from outside.

**Keep:** The light: each shell is a real lamp on smoke, faces, water and stone. The bang that comes late because it is far away. The gold that cools to red. The flight between the stops. The giant golden willow over the raised arms.

**What was lost since 26 December, and what to give back:** Nothing to take back. Each app is now traced in stars, with an encore.

## The idea

**You are inside the shell. Botch shuts the lid, the fuse hisses, a kick. The city drops away, slower, slower, silence. And then it bursts round you, and you are in the middle of the name.**

- **First three seconds:** A black river. One match: Botch's face, orange. He lights the fuse, the spark runs out of the picture, and nothing happens. He looks at Fetch. Fetch puts his paws over his ears. All thousand tubes go up at once with a roar, and the river turns to gold.
- **On the way down:**
  - Stop 1: the name in fire
  - Stop 2: the raft and the studio
  - Stop 3: the day job and the talks, up among the bursts, with stars going by on both sides
  - Stop 4: posts, from high above the streets
  - Stop 5: the barge, the mortars, your turn. An open shell as big as a door stands there. You look in: grey pellets, glued in rows. They are the letters of the name, as long as your hand
  - Between: Botch waves you in, and the lid goes on. Black. By the light of the fuse you see the pellets round you. Thump. Through a crack in the paper the crowd shrinks, the bridge, the whole city. Then no weight and no sound
  - Stop 6: the burst
- **A tap:** Your shell opens where you tapped, and its smoke stays there, a grey ball that every later shell lights up in its own colour. By the end your sky is full of them.
- **Light:** Fire only. In the shell one spark; at the end one flash that shows the whole city as if it were day, and all smoke balls you made.
- **Depth:** Pellets at your nose, then the night with nothing near you, then stars that fly past on every side.
- **What makes it move:** Every pellet flies straight out at the same speed, so a name as long as a hand turns into the same name three hundred metres wide. That is how shells with pictures really work.
- **The end:** The frame on the river has burnt out and is black. The name is up here now, and you are in it. It opens, slows, hangs, turns from white to gold to red, and sinks to the people, and all arms go up.

**Keep it apart from its neighbours:**

- Light runs through a city: here, none of that: you are inside the shell when it bursts. Not to be mixed up with ruins, kingdom, stepwell ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are stars that hang and burn beside each other. STAR: one small pop. Wait for STARTLE: the whole crate goes off by mistake, Botch ducks, and the pigeons leave the bridge.
- **crowd** (Magnet Mob): People with sparklers run along the quay through burning gates, +10 and x3. The magnet bends the golden waterfall off the bridge and the trail of every shell towards it; let go, and it all swings back.
- **rim** (AFTERARC): A jumping cracker inside a spinning fire wheel, the paddle a crescent of sparks on its rim, the crystals glass lamps on the frame.
- **grains** (Drizzl): Embers in gold, red and blue pour off the bridge on to the barge, lie there in glowing layers, and slide into the river with a hiss when it rocks.

## Levels

- **light**, build this one first: City and crowd are baked black shapes with lit windows, seen from the six places, in three layers. A shell is 220 stars as short streaks in one draw, three shells at once, on black, where most dots cost nothing. The river is the same swarm turned over. Two lamps instead of ten, as a coloured rim on the shapes. In the shell: 120 pellets and one light, almost free. 0.45 million dots, 30 frames. Smoke balls are eight soft discs. Black with a few bright lines suits a weak phone.
- **full:** As now, ten lamps, smoke in layers, and the ride drawn with the same stars.
- **still:** The burst that is the name, drawn once; it grows and reddens in CSS over the black city.

## Speed today, on an M2

Smooth on the M2, and nothing is compiled on the way. But the city is drawn twice, once upside down for the river, and each piece of quay, crowd and bridge is a draw of its own.

**Most expensive:** The second drawing for the river, and long bright trails lying over each other, which a weak card pays for dot by dot.

Numbers of 29 December, phone size: first picture 2613 ms; script 2.1 / 4.4 ms; gap 16.7 / 150; 339 draws, 543000 triangles; 18 shaders; frozen while loading 1444, longest 1444 ms; scrolling: script 5.4, worst 39 ms, nothing frozen, up to 677000 triangles and 581 draws; script plus graphics 10.3 ms; 78 files, 180 kB; 1 canvas, 1.3 million dots

## Building it

- **Drawn today with:** Its own WebGL engine: a river city as models, and stars worked out from their number by real throw, wind and cooling, drawn like a long exposure
- **Needs of its own:** The pattern of pellets, which reads as the name from the inside as well: the letters stand in a ring round you and turn once. The feeling of no weight at the top.
- **Files that change first:** `programme.js`, `places.js`, `show.js`, `stars.js`, `moment.js`, `hands.js`, `lances.js`, `plan.js`, `acting.js`, `scene.js`
- **Watch out:** The last flash must be one soft rise and not a flicker. The dark in the shell must be shorter than one thumb's scroll, or people think it is broken.

## Done when

**Here, on any machine**

- [ ] The match can be seen in the first second and the name burns before the fourth.
- [ ] The pellets at stop 5 have the same outline as the burst at stop 6.
- [ ] Every shell sent up by a tap has left its smoke, and all of them are lit at the end.
- [ ] No more than one bright flash a second anywhere.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check fireworks` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says 'I am inside it'.
- [ ] 30 frames a second with three shells open on the Redmi A7.

**After building:** new score, date, and what was not tested.
