<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# workshop

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 8. Shared parts: swarm, sheets, toys, levels.

It is charming everywhere and overwhelming nowhere, and it already owns the one switch that could change the whole sky.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 2 | 1 |

## Now

A village of ten small houses at night, on islands that float in the sky, and the houses are the letters of the name. The windows go on one after another. Scrolling walks along rope bridges to a workshop with a giant old screen, a lighthouse, a stage, a tree with lanterns and a jetty by the moon. If you put a window out, Botch or Fetch walks over and lights it again.

**Weak:** On a phone the lighthouse, the stage and the tree stand above the words and leave the picture as you read, so three stops are a list on dark cloud. Only one twentieth of the picture moves, and a tap changes no more than that. The moon stands beside everything and does nothing. The walk is sideways and even, no stop is bigger than another.

**Keep:** All the drawing. The houses with somebody living behind each hole in a letter. The two who go and light the window again. Fetch as the projector. The lighthouse that looks for what Fetch thinks of. The crystals in the rock.

**What was lost since 26 December, and what to give back:** Nothing of weight was taken. The second moon made of glowing dots that shows each app is a gain, and so is the quick drawing that stands there while the rest loads.

## The idea

**Every window you put out lights a star. The darker the village gets, the more sky there is, until the last lamp goes out and the name stands over the black roofs, written in stars.**

- **First three seconds:** Evening, all ten houses lit, hardly a star in the sky. Botch blows out one lantern. A spark rises straight up from it, slowly, and stays in the sky. A second house sees it and does the same. By three seconds there are ten stars, each one exactly above its window.
- **On the way down:**
  - Stop 1: the village of the name
  - Between: the bridge sways, people carry their lanterns home
  - Stop 2: the workshop. Its big screen is the brightest thing in the night
  - Between: it is switched off, and its last bright dot floats up and becomes a planet
  - Stop 3: the lighthouse and the day job. The keeper turns the lamp down, and the sky takes one great leap
  - Between: the band of the Milky Way comes out behind the islands
  - Stop 4: the talks. The projector goes off, and the whole audience looks up instead
  - Between: shooting stars, one for every row you pass
  - Stop 5: the tree, five lanterns for five posts, stars between the branches
  - Between: the moon goes down behind the clouds, and the colour drains out of the grass
  - Stop 6: the jetty. Two faces still glow: Botch and Fetch
- **A tap:** The window under your finger goes out and its star goes up with a thin thread of light. Tap the open sky and a star falls back into a house and the light goes on again. The stars you sent up have a warmer colour, and you can find them at the end.
- **Light:** First a hundred small warm lamps, then starlight, cold and blue. The sum stays the same: what the village loses, the sky gets.
- **Depth:** Roofs close by, islands, a sea of cloud, and three depths of stars that move against each other.
- **What makes it move:** The sky gets darker with every lamp that goes out, and stars come out in the order of their brightness, as they really do outside a town.
- **The end:** Botch closes his eyes and his screen goes dark, then Fetch’s. The view goes back to the village, black roofs, everybody asleep. Above it, in a thousand stars, PRANAV GARG. Then one window goes on again, because somebody has to finish the chapter, and one star goes out.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, one star for each window you put out, one by one. Not to be mixed up with sunbeam, firefly, safari, patang, heliostat, joust, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters drift down on tiny islands and dock. ISLE lands with a bump. Wait for ISLET and a whole new island bursts up out of the clouds with a lit house on it.
- **crowd** (Magnet Mob): Villagers with lanterns run over the rope bridge through gates marked +10 and x3 and light up the night like a river. The magnet is the dish on the roof: every kettle, weathercock and aerial in the village flies to it.
- **rim** (AFTERARC): The bright ball from the pillar bounces inside the ring round the moon. The crescent moon is the paddle. The crystals are the ones that grow under the islands.
- **grains** (Drizzl): The waterfall turns to sand in the colours of the windows. It heaps up to the doorsteps on the lower island and slides over the edge into the clouds.

## Levels

- **light**, build this one first: Very nearly the same. One painted dot is as large as four on the screen, so all the light is worked out on 180 by 390 dots and only the last step fills the screen, one lookup for each dot. Sky, islands and houses are three sheets with a dark and a lit colour each. 700 stars are one draw. People move ten times a second, as in old games. Dropped first: smoke from the chimneys, reflections in the water. It is one of the few worlds that may look the same on every phone.
- **full:** As now, with some thousand stars and the band of the Milky Way.
- **still:** Two pictures, the lit village and the starry one, faded into each other by scroll.

## Speed today, on an M2

The lightest world of its kind: 4 draws, no triangles to speak of, 1.1 seconds to the first picture. What it costs is four passes over the full picture.

**Most expensive:** Every moving thing is painted dot by dot in script and sent over again in each frame.

Numbers of 29 December, phone size: first picture 1134 ms; script 2.2 / 3.3 ms, 4 to 29 while scrolling; frame gap 16.7 / 32.6, worst while scrolling 33; 4 draws, up to 4; no triangles to speak of; 6 shaders; frozen while loading 196, longest 196; frozen while scrolling 0; script plus graphics 3.8 ms; 65 files, 122 kB; 2 canvases, 1.3 million dots; moving by itself 5.9 percent of the picture, changed by a tap 4.8

## Building it

- **Drawn today with:** Pixel picture painted by script, then lit in a few passes on the graphics card
- **Needs of its own:** A place in the sky for each window, once for wide and once for tall screens, so that the ten houses give the ten letters.
- **Files that change first:** `run/scene.js`, `run/gl.js`, `place/sky.js`, `place/lanterns.js`, `place/tower.js`, `run/road.js`, `main.js`, `site.css`
- **Watch out:** A dark page can feel empty. The words need their own quiet light, and the last stop needs the sleepers’ breath and one lit window.

## Done when

**Here, on any machine**

- [ ] The number of stars grows with every window put out and shrinks with every one lit again.
- [ ] At 390 by 844 the place that belongs to each stop is in the picture together with its words.
- [ ] The name in stars can be read in a picture 390 dots wide, on a tall and on a wide screen.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check workshop` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new puts out a second window without being told, to see it again.
- [ ] On the Redmi A7 it holds 30 pictures a second.

**After building:** new score, date, and what was not tested.
