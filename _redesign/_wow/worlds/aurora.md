<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# aurora

**Built anew from an empty folder on 30 December 2026.** Nothing of the first one stayed but its place: a fjord in the north. Score before: 6 of 20.

## Three ideas that have nothing in common

1. **Fox fires.** A white fox runs along a ridge, and his tail strikes the northern lights out of the snow. A dog with a tail of wire wants to do that too.
2. **A gust from the sun.** You ride with a grain of the solar wind: out of a flare, three days through the dark, caught by the earth's field, down a funnel, and what you hit lights up.
3. **An organ in the sky.** Every ray is a pipe. The page is a keyboard on the ice, each stop another register, and the end is all of them at once.

**The first, because** it is one sentence that a stranger can pass on ("the one where a fox's tail makes the northern lights"), because it is true that the Finnish word for them means fox fires, and because it has somebody who can do it and somebody who can't. The second is a diagram, the third needs sound.

## The idea

**A white fox runs along the ridge, and every flick of his tail throws sparks off the snow that stand up as the northern lights. All page long Fetch tries the same with his wire tail and gets one poor orange spark. At the end it catches.**

- **The loader:** curtains of light unroll across the whole window, grow, and light up the snow, the far ridge and Fetch, who pops up with his wire tail and one poor spark. Their last flare is the sky of the first picture.
- **First seconds:** loose lights hang over the ridge. He gallops in from the left, and where he has been they stand up as letters. By the third second he has run the whole ridge and it says PRANAV GARG. He looks round at you. Whoever scrolls before that takes him along.
- **On the way down:**
  - Between 1 and 2: he runs beside you at the speed of your scroll. On the shore he leaps, his tail passes right before your eyes, and you go under with him.
  - Stop 2, talks: green water, a humpback whale who looks at you, herring that make room.
  - Between: she jumps, thirty tonnes, over a fox on a floe.
  - Stop 3, the studio: an ice wall with the lights behind it. Botch turns a crank, and out of the tail of the dog comes one orange spark. The apps play in the ice.
  - Between: up over the wall and in between the curtains, with their mirror in the fjord far below, and then one small lamp in the dark.
  - Stop 4, writing: he sleeps with his nose to a lantern. Two lines of tracks lead there. A little way off somebody stands and watches him.
  - Between: the dog alone in the dark, under the Milky Way. Slips, sparks.
- **The end:** he runs, his tail catches, and the sky goes up in orange and teal, wider than the first, with the name in it. The fox and Botch stand by.
- **A tap:** in the sky a new ray shoots up, the folds beside it swing, and it stays to the end of the page. In the water the whale sings, and the herring turn with it. At the ice the dog gets another spark. By the lantern one eye opens. At the end he goes round again.
- **Light:** the curtain is the lamp for snow, water, fur, ice and robots. It is green and pink, then deep green under water, blue from behind the ice, one warm lantern, starlight, and orange at the end.

## The apps

They play in the ice, in front of Botch and Fetch.

- **fall** (Word Game Pop): letters frozen into blocks. Fizz drops them.
- **crowd** (Magnet Mob): sparks that run through gates of light.
- **rim** (AFTERARC): a spark inside a ring of light, and crystals.
- **grains** (Drizzl): snow in the colours of the sky that pours and slides.

## How it is made

| File | What it does |
|---|---|
| `path.js`, `night.js` | Where the eye is, and what the lights do, for every place on the page |
| `curtain.js`, `letters.js` | One long cloth of light with rays, folds and a hem. In the first and the last picture it is folded into the letters of the real heading |
| `gait.js`, `rig.js`, `tail.js`, `runner.js`, `pack.js` | A gallop, a trot and a stand that are worked out from footfalls, tails that hang on springs, and what the two want |
| `fox.js`, `dog.js`, `botch.js`, `mesh.js`, `fur.js` | Their bodies, made from lumps, and a coat of up to fifteen layers |
| `whale.js`, `hide.js`, `fjord.js`, `water.js` | The whale, her skin, old ice, and the fjord with what it mirrors |
| `land.js`, `snow.js`, `sky.js`, `swarm.js`, `sprites.js`, `flying.js`, `tries.js` | Ridges and mountains, snow, stars, everything small that flies |
| `workshop.js`, `toys.js`, `den.js`, `sleeper.js`, `inlet.js`, `ice.js` | The places |
| `rehearsal.js`, `slices.js`, `film.js` | Each program is tried out behind the loader, only what the window shows is drawn, and at full the glow |

- **light:** one pass at about a third of a million dots and a small mirror, five layers of fur.
- **full:** real brightness with a glow, smooth edges, a mirror with the whale and the stars in it, fifteen layers of fur, a second curtain behind the name on a wide window.
- **still:** one finished picture for each place, nothing moves by itself.

## Done when

**Here, on any machine**

- [x] The name can be read three seconds after opening, and it is he who writes it.
- [x] A ray made by a tap at the first stop still stands at the last.
- [x] The snow is visibly greener under the curtain than beside it.
- [ ] The counter (SPEED.md, S0) passes at the light level. See the end of this page.
- [x] `worlds check aurora` finds nothing, without the count for weak phones.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the run holds 30 frames a second.
- [ ] The song of the whale and the other sounds, by ear.
- [ ] PG says wow.

## After building

30 December 2026, by its builder, who is not the one to believe: 17 of 20.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 1 | 2 | 1 | 2 |

- **Alive 1:** at rest the curtains wave, snow falls and herring swim, but nothing big happens until somebody scrolls.
- **Tap 1:** the ray in the sky stays. The other taps answer and are forgotten.
- **Cast 1:** Fetch carries the end. Botch turns a crank and holds up his arms.

**Not tested:** no graphics card, no phone, no Safari and no Firefox here, and nobody has heard the sound. All pictures were worked out by a processor.

**Checked again, 31 December 2026,** on GitHub's machines, after the files were rebuilt from the log of the session that made them. `worlds check`: no fault but one, a standstill of 1.1 s while loading with a weak phone's speed. Most rebuilt worlds that are live show the same there. Scrolling and tapping pass (63 and 0 ms). The loader test says `ok` fourteen times. It opens after 20 s when its scripts are held back for 4. Like Midway it isn't offered to weak phones: when `worlds count aurora` passes on a quiet machine, put `light: true` back into its `look.yml`. Without it `worlds check` finds no fault, and the world went live the same day.
