<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# slalom

**Rebuild.** By Codex. Score today 2 of 20. Size L. Order: wave 4. Shared parts: swarm, sheets, lamp, flight, toys, levels.

A downhill race that stands still is the opposite of its subject.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |

## Now

A skier in red leans from side to side under the name, with a big orange sun and blue peaks behind. A tap makes him carve the next turn. Below that come four eight-sided badges on white paper: a cable car, a snowmobile, a folded map, a stopwatch.

**Weak:** Only the first screen is a place. The other four are badges above a list, with blank paper between them. Left alone, the cable car and map stops change by two percent or less. The skier never travels anywhere, and nothing about this page is fast.

**Keep:** The skier with his real lean, the blue shadows and orange sun, the folding map, the white ground that makes the words easy to read.

## The idea

**The name is the snow on the ridge. It cracks, lets go, and chases your scroll down the mountain.**

- **First three seconds:** Dawn. The edge of a ridge is cut into ten white letters as tall as houses, sun behind them. A thin crack runs under the whole name like a pencil line. The letters sink by a hand and hold.
- **On the way down:**
  - Stop 1: The cracked name above, a tiny skier under it, the slope in blue shade.
  - Between: He pushes off. The letters break into blocks, the blocks into cloud, and it comes.
  - Stop 2: A wide field of snow with the talks on it. The cloud fills the top of the screen and its shadow races over the snow.
  - Between: Trees, gates and the cable car whip past close on both sides.
  - Stop 3: Botch at full throttle on the snowmobile, Fetch leaning out with the tow rope in his teeth, you on the end of it.
  - Between: The cloud catches up. White.
  - Stop 4: Inside the white it is calm. Only the five posts and the glow of the gate lamps.
  - Between: It thins, blue comes through.
  - Stop 5: Sun, silence, a smooth new field with a few lumps in it.
- **A tap:** The snow gives way under your finger. A crack shoots out and a slab slides off. The scar stays, and from the bottom you can see every one you made.
- **Light:** The sun climbs behind the ridge from pink to white. The cloud glows at the rim and throws a moving blue shadow over the field, words included.
- **Depth:** Snow hits the glass in front of you, trees and gates pass close, the wall of cloud stands behind, the peaks do not move.
- **What makes it move:** Speed is distance: scroll and you pull ahead, rest and the cloud creeps closer, but it never covers a word. It boils in puffs that rise and roll over the front.
- **The end:** Fetch is an avalanche dog. He digs, and letter by letter the name comes up out of the snow. The last thing he pulls out, by the antenna, is Botch.

## The apps

- **fall** (Word Game Pop): Letters are blocks of snow that drop off the ledge. SKI is a puff; wait for SKIER and the whole ledge comes down.
- **crowd** (Magnet Mob): Skiers pour through slalom gates marked +10 and x3 until the slope is full. The magnet pulls every ski off its owner.
- **rim** (AFTERARC): A snowball circles in an ice bend, the paddle is a bent ski, the crystals are icicles.
- **grains** (Drizzl): Coloured powder piles up on the slope and slides at its true angle: a small avalanche you can hear.

## Levels

- **light**, build this one first: The front is three painted strips of cloud that roll at different speeds, with 24 big puffs in front, kept to the top third, about 0.35 million dots. Letters are ten sheets that sink and fade into the strips. Glass snow goes first. White against dark blue, with a blue shadow crossing the page, is strong anywhere.
- **full:** Nine hundred shaded puffs, blocks that tumble, snow on the glass, long moving shadow.
- **still:** The cracked ridge as a picture, with two cloud strips that slide down behind the words.

## Speed today, on an M2

Light for a 2D world. The next badge is painted as it arrives.

**Most expensive:** Painting mountains for the next badge while the finger moves.

Numbers of 29 December, phone size: first picture 949 ms; script 0.9 / 2 ms; gap 16.7 ms; frozen while loading 150 ms; scrolling: 95th 8.2, worst 79 ms, frozen 212, longest 81 ms; 13 canvases, 2 million dots; 30 files, 108 kB

## Building it

- **Drawn today with:** One flat 2D canvas over background plates painted once, figures drawn anew each frame
- **Needs of its own:** The rolling front, and a small height map for the snow that Fetch digs away.
- **Files that change first:** `scene.js`, `piste.js`, `racer.js`, `relay.js`, `ridge.js`
- **Watch out:** White cloud behind white page: the shadow and the glowing rim must keep the shape clear. The cloud must never cover a line that is being read.

## Done when

**Here, on any machine**

- [ ] Within three seconds the crack crosses the whole name without a touch.
- [ ] Stop scrolling and the cloud is nearer after two seconds, and still covers no word.
- [ ] At the end the name can be read again after Fetch has dug for four seconds.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check slalom` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] On the Redmi A7 the chase holds 30 frames a second.

**After building:** new score, date, and what was not tested.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** The plan in code, never run. New: `scene.js`, the path, the snow, the ground, the slopes, the crew, the words and the page. All that Codex made is gone from its folder.

**What is left**

- **It stops before the first picture:** `Cannot access 'breath' before initialization`. `scene.js` calls `start()` above the lines that define `breath` and `along`. Move the call down, and see what comes next: nobody has seen this world yet.
- Everything after that: looking, the loader, the icon, the share picture, the score.

**What `worlds check` said:** nothing to check yet, because it doesn't start.
