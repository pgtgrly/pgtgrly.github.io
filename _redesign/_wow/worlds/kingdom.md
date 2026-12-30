<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# kingdom

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 12. Shared parts: sheets, swarm, lamp, toys, levels.

Its first three seconds are among the best on the site, and it owns a finished dragon that nobody meets.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 1 | 1 | 2 | 0 | 1 | 1 | 1 |

## Now

A bare rock in the sea builds itself into a town while you watch, and the town wall is the name in stone letters. Scrolling takes you from island to island and through one day: a workshop, a harbour with three ships, a library in the snow, and a night with lanterns. People, carts, boats and a small dragon move about. By day a tap does almost nothing.

**Weak:** The tap. By day land and sea do not answer, only the king, the bomb and the two do. On a phone the clouds that carry the words cover half of each island and sometimes all of it. The dragon is as small as a bird and nothing depends on him. An app is a sign made of blocks with a small machine beside it. The lanterns that rise over the town at the end need their own nature.

**Keep:** The rock that becomes a town, the letters as a wall with people in it, the hours from morning to night, the three ships for the three talks, the king, the sheep, the dragon, Botch as a gatehouse that walks.

**What was lost since 26 December, and what to give back:** The buttons for the storm and the dragon are gone, and nothing in the page starts them now. A tap on the land used to build a house. Give the dragon back as the main character instead of a button (0c1b145d, index.html and scene.js; dragon.js is unchanged).

**Given back on 30 December, on the branch `claude/give-back`:** The dragon (`kingdom/dragon.js`, `scene.js`). The first time you travel to another island he comes by himself for six seconds, turns, breathes fire and goes by so close that he fills a phone; he keeps up while you scroll. A tap on the sea, a wall or a tower calls him: he is there within a second, burns the place, also the name, circles and leaves; the soot fades by itself. A tap on open ground builds a house, more taps a tower, never in front of a word (`kingdom/mine.js`). The app blocks fly 0.8 seconds again. **Left out:** storm, buttons, islands raised from the sea. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**All day a huge winged shadow glides over the islands under you, and everybody runs from it. At night it is pitch dark, and the dragon it belongs to lands on the wall, breathes once, and every lamp in the kingdom is lit.**

- **First three seconds:** The rock builds itself as now, letter by letter. The moment the last flag goes up, the light goes: a shadow as wide as the town crosses the name. People run under the arches of the letters, the sheep lie down flat. Then it is gone, and one after another they come out.
- **On the way down:**
  - Stop 1: morning, the town of the name
  - Between: you follow the shadow over the water, fish scatter in front of it
  - Stop 2: the studio, a workshop at noon. The shadow stops over it. In the shade only the eyes in Botch’s screen glow
  - Between: a cloud goes past close to you
  - Stop 3: the job and the talks, the harbour, late. The low sun makes the wings three islands long, and their wind fills the slack sails of the three ships
  - Between: the sun sets, and the shadow gets paler until it is simply dusk
  - Stop 4: the posts, the library in the snow. Not one lamp burns. People stand outside with dark lanterns and look up
  - Between: black. A wing passes right in front of you. He was above you all the time, that is why you never saw him
  - Stop 5: he sits on the wall of the name
- **A tap:** By day the shadow swoops to your finger and everybody there ducks. A golden scale falls and stays stuck in the nearest roof. At night all the scales you made fall catch the fire and shine.
- **Light:** By day the sun, and the only thing that matters about it is his shadow. Then no light at all. Then his fire, which runs from lamp to lamp.
- **Depth:** The shadow on the ground, the towers, the clouds in between, his wing at your face.
- **What makes it move:** A crowd runs from the edge of the shadow to the nearest arch and comes out when it has passed. His wing beats make wind: trees bend, the mill spins, sails fill.
- **The end:** Everybody holds their breath. Fetch trots up to the huge head and holds out a lantern. One breath, and the fire runs along the letters, over the bridges, up the masts. The lamps stay where they hang. The thing they ran from in the morning was the lamplighter.

**Keep it apart from its neighbours:**

- Light runs through a city: here, all lamps at once, from the breath of the dragon everybody feared. Not to be mixed up with ruins, stepwell, fireworks ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): A crane sets down blocks with letters. KING and the king bows. Wait for KINGDOM and seven towers shoot out of the ground at once.
- **crowd** (Magnet Mob): Townspeople march through two city gates, +10 and x3, and come out as a crowd that fills the bridge. The magnet is a black rock in the sea: helmets, anchors and the nails of the ships fly to it, and the ships fall apart. Tap again and they are whole.
- **rim** (AFTERARC): A cannonball bounces inside the round harbour wall, a curved ferry slides round the moat as the paddle, and the crystals are towers of glass.
- **grains** (Drizzl): The mill pours wheat, sand and snow over the terraces. It heaps up on the market stalls and slides down the steps into the sea.

## Levels

- **light**, build this one first: The angle never changes, so each island is drawn once by the same code: one picture by day, one by night, one that says how high each dot is. Then they are only moved, about 0.45 million dots in one pass. The town grows by letting the picture appear from the ground up. The dragon’s shadow is one dark shape bent over the heights. The fire is the night picture let through as the light spreads. 200 people are cut-outs in one draw. Dropped first: foam, smoke, carts. The dark wings are the cheapest thing in it and the strongest.
- **full:** As now, with the shadow, the wind and the fire.
- **still:** The town in its five hours, with the shadow as one soft shape that slides across.

## Speed today, on an M2

Even and quick on the M2, but the whole kingdom is drawn twice in every frame, once as the sun sees it for the shadows.

**Most expensive:** 463,000 triangles, drawn twice, for a view whose angle never changes.

Numbers of 29 December, phone size: first picture 1866 ms; script 3.2 / 6.1 ms, 4.5 to 17 while scrolling; frame gap 16.7 / 18.6, worst while scrolling 19; 72 draws, up to 74; 463,000 triangles, up to 491,000; 8 shaders; frozen while loading 565, longest 342; frozen while scrolling 0; script plus graphics 7.7 ms; 54 files, 320 kB; 1 canvases, 1.3 million dots; moving by itself 31.1 percent of the picture, changed by a tap 24.5

## Building it

- **Drawn today with:** True 3D (WebGL) seen from above at an angle, flat colours in three tones, one moving sun with shadows
- **Needs of its own:** A crowd that runs from an edge and hides under arches, and a fire that spreads from lamp to lamp by distance.
- **Files that change first:** `scene.js`, `kingdom/dragon.js`, `kingdom/folk.js`, `kingdom/engine.js`, `kingdom/sky.js`, `kingdom/life.js`, `site.css`
- **Watch out:** A shadow without an owner can look like a fault. It needs a clear outline with wings and tail, and the people must run first.

## Done when

**Here, on any machine**

- [ ] Before his breath no window and no lantern in the picture is lit; two seconds after it all of them are.
- [ ] A tap by day changes the people around it within a tenth of a second and leaves one scale that is still there at the end.
- [ ] At 390 by 844 the clouds with words leave at least the upper half of each island free.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check kingdom` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Three people out of three say "dragon" or "something is flying over us" at the first stop.
- [ ] On the Redmi A7 the shadow glides at 30 frames a second.

**After building:** new score, date, and what was not tested.
