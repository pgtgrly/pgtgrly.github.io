<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# glass

**Lift.** By Claude. Score today 7 of 20. Size M. Order: wave 1. Shared parts: lamp, sheets, flight, toys, levels.

It has the best light on the site and lets it lie still; scrolling only pushes the view from one little pane to another.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 0 | 1 | 1 | 0 | 1 | 0 | 1 | 1 |

## Now

A great window in a dark stone hall, his name leaded in blue and red glass, its colours lying on the floor and hanging in the air. Scrolling carries you up to one pane after another, each a pale sheet with words in it. Botch and Fetch are little glass figures that walk about in the name.

**Weak:** It is a still picture: with your hand off the screen 0 to 5 percent of it moves, and a tap changes 3 percent. The sun, the best thing here, only moves when you press a button on the glazier's bench. Between stops there is nothing, the view snaps from pane to pane. On a phone five of six stops are the same pale page with a coloured rim, and the light on the floor is out of the picture. The apps are signs in a medallion.

**Keep:** The light on the floor, which is truly the window's own. The leaded name, the pane you can lift out, the sparrow that comes in through the hole, Botch and Fetch made of glass.

**What was lost since 26 December, and what to give back:** It used to be one picture with buttons and a slider; now it scrolls from pane to pane, rightly, and the sun has four buttons. Nothing to give back, but the sun lost its movement with the slider, and the scroll should get it.

## The idea

**Your scroll is the sun. The name crosses the floor as coloured light, climbs the wall and turns red. Then it is night, the lamps inside are lit, and you stand outside in the snow with the name burning in the dark.**

- **First three seconds:** A black hall. The sun comes over the sill, and a spot of blue, then red, then every colour slides across the floor towards you until it reaches the toes of the pews. Only then does the view lift to the window it came from. 2.5 seconds.
- **On the way down:**
  - Stop 1, morning: the name in the glass, and its light far down the hall
  - Between: the light travels. It goes over the pews, over the pillars, over Botch, who turns blue and then red
  - Stop 2, hello, then stop 3, the day job at noon, when the colours are strongest and lie close under the window
  - Stop 4, the studio: the light is on the wall now, tall and thin
  - Stop 5, writing, at sunset: everything is red and gold and climbs into the vault
  - Between: it goes out. The window is black. Fetch has left one pane out, and you go through the hole
  - Stop 6, the links: outside, night, snow
- **A tap:** Tap a pane and it lifts out. A white shaft falls through the gap, dust and all, and the pane leans on the step for good. At night the gap is the brightest place on the snow.
- **Light:** One sun that goes round with your thumb, then, turned inside out, four lamps in the hall.
- **Depth:** Pews and pillars pass near the eye, the beams hang in the air between, the window is far.
- **What makes it move:** Nothing is made up: each spot of colour is the pane that lies on the line to the sun.
- **The end:** From inside, the name on the floor is always the wrong way round. Thrown out onto the snow by the lamps, and seen from above as you rise, it is the right way round for the first time, as big as the churchyard.

**Keep it apart from its neighbours:**

- One light in a dark room: here, the window's own colours wander over floor and wall with the sun. Not to be mixed up with channels, varnish, taper, cave, shadow, lanterns ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz drops panes with one letter each into the lead. JAR lights three. When JARGON is complete the whole picture bursts out of its lead and comes down again as another one.
- **crowd** (Magnet Mob): A row of small glass saints walks through arches in the tracery, and each arch splits them like a prism into three colours. The magnet draws the lead lines of the whole window into a knot, and lets them spring back.
- **rim** (AFTERARC): The rose window is the ring, a drop of light bounces in it, the paddle is one curved petal going round, and the pieces it breaks let in real sun, so new spots land on the floor.
- **grains** (Drizzl): Coloured glass sand is poured between two panes and heaps up, and its layers colour the floor of the hall as they slide.

## Levels

- **light**, build this one first: The hall is one picture with its depth, made once by the page. The window is a picture of 512 dots with softer copies. One pass at 0.45 million dots: for every dot, one look back through the window along the sun, and one softer look for the air. No walking through the dust in 22 steps, no shadow picture; the pews' shadow is one stored shape. The colours still travel over the floor, and that is the whole thing.
- **full:** As now, with the sun tied to the scroll and the outside added.
- **still:** Four hours of the day and the snow, one fading into the next.

## Speed today, on an M2

Slow to start: 3.6 seconds, 1.7 of them standing still, over 54 shader programs and drawing the window at full size. Then every picture costs 16 ms, although nearly nothing moves, because the light in the air is walked through in 22 to 28 steps for each dot, and each step looks at the window and at the shadows.

**Most expensive:** The beams in the air, up to 28 steps for every dot of the screen, drawn again when nothing has changed.

Numbers of 29 December, phone size: first picture 3587 ms; script 2.5 / 6.9 ms, scrolling 3.9 / 6.8, longest 18; frame gap 16.7 / 83.3; 25 draws; 92,412 triangles; 54 shaders; frozen 2220 (1722) loading, 0 scrolling; script plus graphics 16 ms; 73 files, 292 kB; 5 canvases, 4.5 million dots

## Building it

- **Drawn today with:** a dark stone hall in real 3D; every beam of sun is traced back through the drawn window, so the glass really colours the floor, the air and the pews
- **Needs of its own:** The outside of the hall at night, and the flight through the open pane and up.
- **Files that change first:** `glass.js`, `hands.js`, `sky/hours.js`, `sky/daylight.js`, `view/camera.js`, `hall/light.js`, `window/loose.js`
- **Watch out:** The words lie in pale panes and lose their backing at sunset and at night; they need lamplight behind them.

## Done when

**Here, on any machine**

- [ ] Scrolling slowly moves the colours on the floor at every point of the page
- [ ] At noon and at sunset all words pass 4.5 to 1
- [ ] The name on the snow can be read without turning your head
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check glass` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] First picture of the hall in under 2 seconds on the M2
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
