<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# midway

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 3. Shared parts: sheets, swarm, flight, lamp, toys, levels.

It is a very good sticker sheet, and a fair should take you off your feet.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 1 | 0 | 1 | 1 | 1 | 1 | 0 | 0 |

## Now

A carousel at dusk with the name on its canopy and carved horses going round. Scrolling walks you past a steam organ, a float with Botch and Fetch, a ticket press and a big wheel, each with a paper ticket of words under it.

**Weak:** The rides all stand square to you at one distance, like stickers on one sunset. The lamps light nothing and the hour never changes. The carousel turns at a walking pace and a tap barely quickens it. Nobody is at the fair.

**Keep:** The horses, the organ, the big wheel with swinging cabins, the sunset colours, the walk sideways from ride to ride, the ticket paper.

## The idea

**Ten letters hang bunched round the pole of the chair ride like a shut umbrella. It starts to turn, the chains fly out, and the name opens over your head and sweeps round the whole fair. The empty chair is yours.**

- **First three seconds:** The fair is dark. A lever drops, a string of lamps comes on, and under the roof of the chair ride hangs a dark bundle nobody can read. It turns. The bundle loosens, ten letters swing out and up on their chains, and in the third second they fly past the front in order: PRANAV GARG.
- **On the way down:**
  - Stop 1: you stand below, and the letters go over you with the wind of each one.
  - Between: the empty chair comes round and picks you up. The boards fall away, the fair streaks by under your feet.
  - Stop 2: on the carousel, next to the organ. One puff of steam to each note, and the talks are its programme.
  - Between: out over the crowd on your chain, the horses rising and falling below.
  - Stop 3: Botch at the big lever, Fetch running in a drum. They drive the whole fair, and the apps are its stalls.
  - Between: down through ropes of lamps and tent tops.
  - Stop 4: the press runs out one long strip of five tickets, the posts.
  - Between: the strip lifts you into a cabin.
  - Stop 5: the top of the big wheel, the fair small below you, wind, almost quiet.
- **A tap:** You pull the brake. The chains fall in, the letters bump shoulders and swing back out as it winds up again. Each pull leaves one ring of lamps in a new colour.
- **Light:** Dusk goes out as you scroll. From the middle on the lamps are the only light, and they sweep over horses, chairs and tickets.
- **Depth:** Chairs and horse heads pass close in front of you, rides stand in between, the town turns slowly behind.
- **What makes it move:** Every chair hangs at the same angle, whatever sits in it, a letter, a robot or a dog: the angle comes from the speed of the turn and nothing else. A slow ride hangs, a fast one flies.
- **The end:** From the top of the big wheel you look straight down on the chair ride. It is open like a flower, the name running round its rim. Botch throws the lever, it closes, letter by letter, and the last lamp goes out.

**Three ideas that were weighed before anything was drawn:**

1. The chair ride: ten letters hang shut round its pole, the turn throws them out into the name, and the visitor sits in the empty chair.
2. The hall of mirrors: the name stands in pieces in nine crooked mirrors, and only from one place do they agree.
3. The last night: the fair is taken down behind the visitor, ride by ride, until one lorry with ten lamps drives off.

The first won. It is the only one that is felt in the stomach, its best moment comes in the first three seconds without a touch, and the same thing seen from above is a new picture for the end. The mirrors are a riddle, and a riddle needs patience. The last night is sad and has its best moment at the bottom, where few people get to.

**Keep it apart from its neighbours:**

- Something hangs in the air: here, nothing hangs still here: the turn holds the letters up. Not to be mixed up with instant, exploded, kitchen ([IDEAS.md](../IDEAS.md)).
- Speed and spin make the picture: here, the chains fly out, and ten letters open like an umbrella. Not to be mixed up with kinegram, redline, peloton, planisphere ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Letters are coconuts that fall on a shelf. FAIR rings the small bell; wait for FAIRY and every lamp goes out and slowly comes back.
- **crowd** (Magnet Mob): Visitors run in through striped gates marked +10 and x3. The magnet is a carousel horseshoe and pulls lamps off the rides.
- **rim** (AFTERARC): The ball is a hot lamp inside the big wheel, the paddle a cabin on the rim, the crystals glass prizes.
- **grains** (Drizzl): Coloured sugar pours into a paper cone, heaps up and slides when the page moves.

## How it is made

Everything is built from numbers when the page opens: no pictures, no models.

| File | What it does |
|---|---|
| `ride.js` | The chair ride: one number for the speed, one angle from it for every chain, a brake, and an evening that closes letter by letter |
| `name.js`, `carve.js` | Boxes of enamel and gold, cut from the outline of a typeface, with lamps along every stroke, on both sides. Any name can hang there |
| `path.js`, `hours.js` | Where the eye is, first in the ride, then in the chair, then alone, and what the light does, for every place on the page |
| `fair.js`, `rides.js`, `booths.js`, `horse.js`, `yard.js` | The plan of the fair, and all that stands on it |
| `folk.js`, `cast.js`, `pair.js` | The visitors and where they stroll, and Botch and Fetch |
| `lamps.js`, `lines.js` | Four thousand lamps, the glow that they throw on everything near them, ropes and chains |
| `stuff.js`, `ground.js`, `paint.js` | Wood, brass, canvas, enamel, a wet meadow with puddles, and the painted boards |
| `puffs.js`, `flakes.js`, `tune.js` | Steam, tickets and confetti, and the tune of the organ |
| `boards.js`, `playing.js` | What the words are lettered on, and the toys on the counter |
| `film.js` | The mirror picture for the puddles, glow, a lens, grain |

- **light:** one pass at 0.34 million dots and 186,000 triangles. No mirror picture (lamps are drawn into the puddles instead), no film, 160 visitors. A board and the sky cost only the part of the window that they cover.
- **full:** 340 visitors, puddles that mirror the whole fair, glow, a lens. 540,000 triangles.
- **still:** one picture for each place. The ride is open from the start, and nothing moves by itself.

## Done when

**Here, on any machine**

- [x] With the ride at rest the letters overlap and cannot be read; at three seconds they pass the front in the right order.
- [x] All chairs hang at the same angle in every picture, whatever they carry.
- [x] Pulled in by a tap, the name is open again within two seconds.
- [ ] The counter (SPEED.md, S0) passes at the light level. It has not yet: no single run was under every limit, see below.
- [ ] `worlds check midway` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] The opening holds 30 frames a second on the Redmi A7.
- [ ] Somebody new says that they are in the chair before the second stop.
- [ ] The tune and the noises, by ear.
- [ ] Safari and Firefox.

## After building, 30 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 1 | 2 |

18 of 20, scored by its builder from pictures and from rows of pictures in time. Nobody else has scored it.

**What came out differently from the plan**

- The fair is not dark at the start. It is the last quarter of an hour of the dusk, and the lamps of the ride come on one after the other. A dark bundle on a dark fair was a picture of nothing.
- The first picture stands on the boards of the ride and looks up. Botch and Fetch are beside the lever, and the visitor sees who starts it.
- The engine house has a red front and a stage of its own, and everybody can look in: Fetch runs in the drum, Botch holds the lever, and a tap lets every lamp of the fair sink.
- The posts are a strip of tickets that hangs from its chains before a ticket office with an onion roof. There is no press.
- The apps are toys on one painted board, and not a row of stalls. Four stalls would have been four walks.
- The evening ends by itself: six quiet seconds at the top of the wheel, and the letters go out from the last to the first, then the lamps of the crown. A tap opens the ride again.
- The G of the typeface has no bar and read as a C from afar. This world has a G of its own, one letter in a file of half a kilobyte.

**What was counted**

The light level draws 0.35 to 0.65 million dots a picture, depending on how fast the machine is (the limit is 0.7), in 0.41 million dots of canvas, with 13 programs and none of them late.

The standstills have never all been under their limits in one run. The run on the quietest machine had 245 ms while loading (limit 300), 159 ms while scrolling and 124 ms at the taps (limit 150 each). So one number was over, by 9 ms. On a busy machine they went up to 557, 426 and 567 ms. With the processor slowed six times, no piece of the world's own script takes longer than 46 ms at the taps. The rest is the browser drawing without a graphics card.

The full `worlds check` ran once to its end. It found that without a script the name stood one letter to a line, over the menu and the first line, and it found a standstill at the taps. The name is mended and was read again at five sizes. It also warns that two of twelve places on a phone show no whole line of words. Those are the ways between the stops.

**What nobody has tested**

- A real phone, the Redmi above all, a real graphics card, and Safari. Everything here was seen in Chromium without a card, so the full level has never been seen to run at its speed.
- How it sounds.
- Somebody new. Whether the chair is felt in the stomach is a guess.
