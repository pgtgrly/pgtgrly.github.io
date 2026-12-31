<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# koi

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 3. Shared parts: sheets, swarm, flight, toys, levels.

The fish are lovely, and nothing is asked of them.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 0 |

## Now

A pond from above. The name is made of pink petals, four koi drift between lily pads, a tap brings the two nearest to your finger. Below: a bamboo fountain, Botch and Fetch in a boat, paper boats, then night with floating lamps.

**Weak:** From the second stop on, a paper scroll covers two thirds of the phone and the pond is a strip above it. Fish and water do not know that you scroll. The fish pass under the pictures, not through a place. Botch and Fetch sit in a boat and nothing depends on them. The petals of the name never move.

**Keep:** The coats of the koi and their late, soft fins, the view straight down, the petals, the bamboo pipe, the change to night.

## Three ideas, and one of them

1. **The scroll is the river, and one small fish swims against it.** It is held in the middle of the window all the way down, gets up the last fall, and what comes back is a dragon whose one body is the name.
2. **A pond as a scroll painting.** The ink is still wet, the fish are strokes that swim off the paper, and every stop is another season of the same pond.
3. **Under the ice.** One looks up from below: the name is scratched into the ice by somebody who skates over it, the fish follow the blades, and at the end the ice breaks.

The first was chosen. It is the only one in which the visitor's own thumb is a force in the story, it is one shot from beginning to end, everybody can say it in one sentence, and it is an old story that is true to the fish. The second would have looked like the world of ink on water that is already there. The third has no fish as its hero, and little colour.

## The idea

**Your scroll is the river. One small koi swims against it, held in the middle of the screen, all the way down the page, and at the last fall it leaps up at you and turns into a dragon.**

- **While it loads:** A pond at night. Far down in it something pale moves. It comes up while the page loads: its red spot at a quarter, its fins at half way, its scales at three quarters, and a lotus opens beside it. Hundreds of petals drift about above it, and only in the last tenth do they turn out to be the name.
- **First three seconds:** Black water, a moon that lies on it whole, and PRANAV GARG in petals. The koi comes up between the two words, its nose makes a ring, and the petals make room and find their way back.
- **On the way down:**
  - Stop 1: the still pool, the name in petals, the moon.
  - Between: Botch cranks a sluice gate and Fetch howls. Behind the gate it is day. Water comes up the screen, clear, over a bed of painted stones, and the koi turns against it.
  - Stop 2: the studio on a raft of dark planks. What the apps play with floats beside it, and Botch plays along.
  - Between: a green gorge with bamboo and white water, and those two hang over a red bridge.
  - Stop 3: the talks on a slab of slate. A bamboo pipe fills, tips, pours and knocks on its stone.
  - Between: hundreds of gold and red koi come the other way, and part for the white one.
  - Stop 4: the writing. Five posts are five folded paper boats at dusk, and little lights drift down with them.
  - Between: the last fall. The water is only threads now, and then there is an edge.
  - Stop 5: night again, and the still water above the fall.
- **A tap:** A petal falls in and makes a ring. The koi darts to it. The petal stays on its back, and lies on the dragon at the end.
- **Light:** One day from moon to moon: blue, turquoise, green, gold, red, black. The sun glitters only on broken water.
- **Depth:** Wet leaves close to the glass, petals and boats on the water, the fish and its shadow under it, the bed under that. At the leap the fish leaves all of it and comes past you.
- **What makes it move:** Water runs as fast as your thumb. The faster it is, the harder the koi beats and the further it slips back.
- **The end:** It leaps up at you, and its body does not end: two seconds of scales as wide as the window go by, white first and then gold. Then a dragon comes down out of the dark and lies down along the letters, all of them with one body, and lifts its head.

## The apps

- **fall** (Word Game Pop): Wooden blocks with letters fall in with a splash, bob up and spell. PAD goes off; wait for PADDLE and the whole river goes up with it.
- **crowd** (Magnet Mob): Ducklings paddle through little red shrine gates with +10 and x3 on them, until the river is yellow, and a red magnet lifts them all out of the water.
- **rim** (AFTERARC): A pearl bounces about in a ring of rope that floats, the paddle is a lily leaf, and lotus buds go to pieces.
- **grains** (Drizzl): A gourd pours sand into a lacquered frame that stands in the river. It leans, and the sand slides.

## Levels

- **light**, built first: the same river in real depth, in one pass of 0.35 million dots. The water is no layer of its own: whatever lies in it says itself how it looks from above, so nothing is painted twice. Fewer petals, fish, blossoms and stones, and a smaller map for shadows.
- **full:** 2.6 million dots with soft edges, real light with a glow round lamps and glitter, 300 fish in the shoal, 2300 petals, softer shadows.
- **still:** Every place as one lit picture, with the koi and the dragon where they belong.

## Speed today, on an M2

About 5 to 7 pictures a second, even on the M2 (SPEED.md, S1). The page stood still for 15 of the seconds spent scrolling.

**Most expensive:** The shimmer on the water: a pattern tile kept in slow memory (made with willReadFrequently in the shared paint box) is spread over the whole screen twice in every frame. Without that word it ran at 60.

Numbers of 29 December, phone size: first picture 1146 ms; script 5.1 / 189.3 ms; gap 183.4 / 466.7 ms; 622 drawing calls a frame, no 3D; frozen while loading 2801, longest 423 ms; scrolling: script 3.9, worst 201 ms, 95th gap 249.9 ms, frozen 15359 ms; 54 canvases, 6.7 million dots; 28 files, 105 kB; moving by itself 17/14/19/19/15 percent by stop, changed by a tap 15/11/15/18/13

## Building it

- **Drawn with:** One river in 3D on the graphics card, in plain WebGL. A table made from the page says how the river runs, how deep it is, how wild and which hour it is, so a longer list only makes a longer river.
- **The water:** No layer of its own. Whatever lies in it works out how it looks through the surface: how far the light has to go, where the net of light falls, what is mirrored, where it is broken and white. Stones part the stream, and rings and wakes live in a small picture that drifts with it.
- **The body:** One program draws everything with scales. The koi is a line of 30 joints that a script lets swim. The dragon is a line of 512 joints along the letters. A shoal needs no line: each fish bends by itself.
- **Files:** `course.js` (the river and its day), `glsl.js` (water and light), `ground.js`, `fish.js`, `swim.js`, `petals.js`, `dragon.js`, `places.js`, `boards.js`, `games.js`, `extras.js`, `film.js`.
- **Watch out:** People who only flick down fast see a blur. The koi slips back, but never out of the window. The dragon does not wait for anybody: once the leap has begun it runs by the clock.

## Done when

**Here, on any machine**

- [x] The koi stays inside the middle half of the screen at any scroll speed. (Between two stops. Beside a raft or a slab it keeps to the open lane.)
- [x] When scrolling stops, the water calms within a second and the koi rests.
- [ ] The counter (SPEED.md, S0) passes at the light level. (Only its times do not: see below.)
- [CHECK] `worlds check koi` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] No frame is slower than 17 ms on the M2, and 33 ms on the Redmi A7.
- [ ] Somebody new says fish first and dragon at the end.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 31 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 1 | 2 |

17 of 20, scored by its builder from pictures and from rows of pictures in time. Nobody else has scored it. The petals that the koi eats stay on it until the end, but how soon a tap is answered on a real phone was not measured, so Tap stays at 1.

**What came out differently from the plan**

- It is no flat painting any more. The view is straight down only where words lie, and in between the camera leans forward and looks up the river.
- The whole page is one day: it begins and ends in the same moonlight, and the moon lies whole on the water because the water stands still.
- The dragon stays. After the last letter it lifts its head out of the last G, looks at whoever is there, and comes for what is thrown in.
- The petals that the koi has eaten its way through stick to it, and later to the dragon.
- It is the koi itself, with its face, until it is past the glass. Only then do the scales begin.
- Each board is built as large as its words: a longer list makes a longer raft, a longer slab, more boats.

**What was counted:** three times, on a machine on which many others were building, slowed six times and with the picture painted by software. Everything that is counted in dots, pictures and memory is within the light level: 0.19 million dots in passes that fill the window (0.7 are allowed), nothing sent to the card while it runs, no program made late, words after 0.2 seconds. Only the times are over. In the best of the three the page stood still for 727 ms while loading (300 are allowed), 411 ms while scrolling and 397 ms while going back up and tapping (150 are allowed). The first run stood still for 12 seconds while loading. Since then the card gets its work in small pieces. So look.yml does not say `light: true`, and it has to be counted once more in peace.

**What nobody has tested**

- A real graphics card, a real phone, Safari. Everything here was seen in Chromium with the picture painted by software.
- The sounds by ear.
- Whether a stranger takes the scales for the body of the fish that just leapt at him.

**Where it still falls short:** Botch opens the gate, but after that those two mostly watch. The talks are the calmest place. In a wide window the koi is small. On a phone the raft and the slab leave the koi only a narrow lane beside the words.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** Complete from the first stop to the last, with a loader, an icon, a share picture and its builder's score of 17.

**What is left**

- **Six lines at the studio stop are a little too faint on a computer:** 4.2 to 4.4, and it has to be 4.5. The board under them is too light there. Its builder was at that when it stopped.
- On a phone there are two short stretches without a whole line of text on the screen (warnings).

**What `worlds check` said:** those six faults and two warnings. It opens after 20 s when its scripts are held back for 4. Loader test: `ok` fourteen times.
