<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# air

**Lift.** By Claude. Score today 10 of 20. Size M. Order: wave 4. Shared parts: grid, flight, toys, levels.

A great trick that is told once and then left hanging.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 0 | 0 | 0 | 1 | 2 | 1 | 0 | 2 |

## Now

A dark page of air. The name is only warmth: neon edges with hot air curling up from every letter. Below, a laptop, a mug, a talking head, dice and a candle are drawn the same way. A tap sends a ring of sound through it all.

**Weak:** The name hangs in the same place behind every stop, half faded, with the words printed over it. On a phone the objects have mostly scrolled away before you read, so four stops look the same. After the first seconds the air almost stops: under eight percent moves. The apps sit above the words, out of view.

**Keep:** The first four seconds, when the heat rises off the letters in curls. The sound ring, which really runs through the warm air. The look, which nobody else has.

**What was lost since 26 December, and what to give back:** The hand that warmed the air is gone, and with it a large, strange, human thing at every stop. A tap could bring back its print. The studio, the hot apps and the round filter button are fine.

## The idea

**Fetch runs after his ball, faster at every stop, until he breaks the sound barrier, and the bang tears the heat of the whole name off the page.**

- **First three seconds:** Black, silent, nothing. A small click: a match. One warm thread climbs, touches the first letter, and the name lights up in rising curls.
- **On the way down:**
  - Stop 1: the name breathing. Botch throws a ball straight down the page. Fetch looks after it, then goes.
  - Between: his warm paw prints and a wobbling trail.
  - Stop 2: the studio, seen by the heat of its machines. He trots through.
  - Between: soft rings of sound begin to bunch up in front of his nose.
  - Stop 3: a laptop and a mug; he runs, the steam is cut in two.
  - Between: the rings are packed so tight that they make a wall.
  - Stop 4: the talker's breath, blown sideways by him.
  - Between: all is still for a blink. The posts can be read in calm air.
  - Stop 5: the posts; the ball is just ahead.
  - Between: he touches the wall of sound.
  - Stop 6: the cone.
- **A tap:** Your finger leaves a warm print, and a ring of sound runs out from it and bends round everything in its way. The print rises slowly as a plume and keeps its shape for some seconds.
- **Light:** Cold light through a filter. Turning the filter turns all colours: it goes round slowly with the scroll, from ice blue to fire at the bang.
- **Depth:** Big soft plumes near you, the runner in the middle, fine threads far behind.
- **What makes it move:** Warm air is lighter, rises and curls. Sound cannot get away from something as fast as itself, so its waves pile up into a cone.
- **The end:** The name hangs there once more, hotter than at the start. A sharp white V crosses the screen from top to bottom, every plume on the page is ripped away behind it, and there is a double thud. Then quiet. Fetch slides to a stop in front of a birthday candle, the ball in his mouth, and sneezes it out. The smoke writes the links.

## The apps

- **fall** (Word Game Pop): The letters are hot bricks that hiss down. FAN is a puff; wait, and FANCY pops into a storm of warm feathers.
- **crowd** (Magnet Mob): The crowd is little warm walkers seen from above, each with a plume, going through rings marked +10 and x3. The magnet pulls all the heat in the room into one flame.
- **rim** (AFTERARC): The ball is a spark inside a ring of cold air, the paddle a fan that pushes it back, the crystals ice that sends out rings when it breaks.
- **grains** (Drizzl): Cold air is the sand: it pours over an edge like water, piles up on the floor and slides.

## Levels

- **light**, build this one first: Air on a grid 96 wide with six pressure steps, thirty times a second, warmth at 192, shown in one pass over half a million dots. The filter is one lookup. The cone is a drawn shape that pushes the air, not a wave that is worked out. Fine curls go first. Neon edges on black are made for cheap phones.
- **full:** As now, more pressure steps, sound worked out at full size.
- **still:** The baked name with two layers of curls that rise by CSS, and the V sweeping through.

## Speed today, on an M2

Among the lightest for script and the smoothest to scroll. The card does about fifty small passes a frame, most of them to keep the pressure of the air right.

**Most expensive:** The pressure steps, one pass each.

Numbers of 29 December, phone size: first picture 1570 ms; script 0.4 / 0.8 ms; gap 16.7 / 18.6 ms; 59 draws, 20 shaders; frozen loading 336 ms, longest 247; scroll script 1.1 / 1.6 / 12 ms, never frozen, 89 draws; whole frame 6.9 ms; 29 files, 94 kB; 22 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: air speed, warmth and sound on three grids on the graphics card, shown as bent light through a colour filter
- **Needs of its own:** Fetch as a run of warm drawings, sound rings that bunch up, and the cone.
- **Files that change first:** `scene.js`, `air/flow.js`, `air/things.js`, `air/lens.js`, `site.css`
- **Watch out:** The white V must be one soft sweep, no flash, and must be a still line for people who ask for less movement.

## Done when

**Here, on any machine**

- [ ] The name is gone from behind the words after the first stop and comes back only for the bang.
- [ ] On a phone each stop shows its own thing next to its words.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check air` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody says that the dog went too fast.
- [ ] The run also works when somebody scrolls slowly.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
