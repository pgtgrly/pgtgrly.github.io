<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# locks

**Rebuild.** By Codex. Score today 3 of 20. Size M. Order: wave 1. Shared parts: sheets, lamp, toys, levels.

The drawing is rich, but the one satisfying thing about a lock, that everything lines up and it gives, never happens.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

A blue steel door with the name in engraved brass over a big keyhole, then a bell, a cut-open lock with Botch and Fetch, an enamel bird and a small double door. A tap turns the keyhole, lifts the pins, makes the bird sing, or opens the small doors, and a cat lies there in a moonlit garden.

**Weak:** Nothing in the first picture moves by itself. Five jewels hang on one wallpaper, each over a parchment card, and the lock never locks or opens anything. The old book lettering has a g that reads as an s or a z: people see PRANAV GARS and damazedCronJob.

**Keep:** The engraved brass and blue steel, the pins that ride over the teeth of a key, the bird, and the joke that such a door guards a cat.

## Three ideas

Made on 30 December, after the first rebuild (the page as the barrel of one lock, dark, a quarter turn for each stop). That one had good brass and a good garden, but the middle was the same picture three times and nobody felt inside anything. So, three ideas that have nothing in common:

1. **You are the key.** The eye rides down a keyway, giant pins slam up and down on both sides, and the words are engraved in the warding.
2. **The dog wants out.** A row of doors, one behind the other, each with a lock of its own and a light of its own. You scroll, the lock works, the door opens, and Fetch is through it first.
3. **The word that opens it.** One tall column of letter rings, as big as a tower. Each place is a word on the rings, and turning them spells the next one.

**Number two.** It is the only one that a stranger tells in one sentence, "the one with all the locks, because the dog wants out", and the only one with somebody who wants something. Each way between two places is a thing that everybody likes to watch: a lock that gives. It has five colours instead of one dark one. And the end was there already: behind the last door is a garden, and in it lies one cat.

## The idea

**The dog wants out. Behind every door is another door, with another lock, from morning to night.**

- **First three seconds:** The name is the key. It shoots in from the right, thirteen jewelled pins fly up on its teeth, and it slams home. Then one after the other hops onto the line with a spark, a hair of light runs along it, the morning comes on, and all thirteen leap.
- **On the way down:**
  - Stop 1, morning, turquoise: the pin lock with the name in it. The plug turns, shoots back like a bolt, and the housing parts above and below. Fetch and Botch jump up on its edge.
  - Stop 2, noon, red: a portcullis behind bars as thick as a leg, one for each talk, with the talk on it. They shoot out left and right, and the door goes up on its wheels.
  - Stop 3, afternoon, green: a safe whose door is a flower. The apps run in the window of the dial. Right, left, right, then the dial rolls away over your shoulder and the petals open.
  - Stop 4, dusk, violet: a letter lock as big as the window, with the posts on it. Botch has tried his own name. The rings turn to the other one, the shackle jumps, the lock falls with its chain, and the leaves slide apart.
  - Stop 5, night, blue: the first lock again, as thick as a house. It splits down the middle, through the name.
- **A tap:** On the first door you pick the lock. Everywhere a star is punched into the enamel, its blow runs through the metal as a ring, and it is found again over the garden. The wheel winds the bars back until they slip and slam home, the dial spins, the rings turn, and the cat opens one eye.
- **Light:** Each door has its own sun. What stands behind a door shines through the gap before you see it, and the bow tie of light on the engraved enamel turns as you go.
- **Depth:** The next door is really farther back, with a floor in front of it. Bars, dial, lock and door halves come past you.
- **What makes it move:** Springs under the pins, a wheel that winds and slips, rings that count their clicks, and in the window whatever the app is made of.
- **The end:** A garden under the moon, an arch of roses with the name on it in lamps, and Fetch, who lies down by the cat, gets up again, and wants out.

## While it loads

A strong-room door with its works behind glass, and somebody looks out through the keyhole. The toothed bar at the foot is drawn to the left and turns every wheel; their teeth meet, because the places and the first turn of each are worked out. At each quarter one of the four pins lets go of the lock with a jolt, the light behind the wheels grows, and the eyes look where the pin was. Under the door two paws scratch. When all four pins are out the ring turns, the bolts drop, and the door swings open towards you. The key comes in behind it. (`_includes/loader.html`, 6.5 KB packed; no script.)

## The look

Glass over engine-turned metal, as on an old jewelled egg: rays that are cut into the ground and shine through the colour. Gold round it, rubies at the joints, and white enamel for everything that is to be read, so that the words lie on something that belongs to the door.

## The apps

- **fall** (Word Game Pop): letters fall under a shackle. LOCK clicks shut, LOCKET springs it open.
- **crowd** (Magnet Mob): clockwork men run through keyhole gates, +10 and x3.
- **rim** (AFTERARC): a ball bounces in a round keyhole ring, and a curved bolt catches it.
- **grains** (Drizzl): gold filings pour between the pins.

## Levels

- **light**, built first: one dot for each px of the window, every piece one flat plate or sheet that is lit by itself. Only what can be seen is painted: not what a plate covers, and of the next door only what shows through the gap.
- **full:** the same with more dots, finer sheets and more shafts of light.
- **still:** doors that are shut, and doors that stand half open. Nothing moves by itself.

## Speed before, on an M2

Cheap to show, because hardly anything moves. Each new jewel is engraved when you get near, and the page stands still for it.

**Most expensive:** Engraving the next picture in the middle of a scroll.

Numbers of 29 December, phone size: first picture 993 ms; script 0.4 / 2.1 ms, up to 180 while scrolling; gap 16.7 / 18.4; frozen while loading 275; scrolling frozen 377, longest 181 ms; 11 drawing steps; 36 canvases, 6 million dots; 29 files, 112 kB

## Building it

- **Drawn with:** one WebGL2 program for metal, glass and enamel (`metal.js`), sheets with a relief made by code (`forge.js`).
- **Files:** `first.js`, `bars.js`, `dial.js`, `rings.js` are the four doors, `door.js` and `garden.js` the end, `trim.js` what they share, `scene.js` the way through them.
- **Watch out:** the words of the next door are lines until nothing stands in front of them. Fetch and Botch never cross words that can be read.

- **Also:** all doors are painted behind the loader, so nothing is left to do on the way down. Whoever opens the page sooner sees each piece as soon as it is there. While the sheets are being painted the canvas is hidden, or the browser hands each of them on to the screen and waits for it.

## Done when

**Here, on any machine**

- [x] Thirteen pins move over the letters and their splits stand in one straight line.
- [x] The last door is the first lock again, and the garden says the name once more.
- [x] No two of the five doors open in the same way or have the same colour.
- [x] Somebody who swipes through in eight seconds finds every place painted.
- [x] The counter (SPEED.md, S0) passes at the light level: still for 236 ms while loading, 122 while scrolling, 136 while tapping.
- [ ] `worlds check locks` finds nothing. On 30 December it found only those three times over their limits, on a computer that was busy with other work (327, 166 and 182 ms). Run it again on a quiet one.

**On a Mac, a phone, or with a person**

- [ ] Ten people out of ten read GARG, not GARS.
- [ ] Fetch can be heard, with sound on, at least twice before the garden.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** 17 of 20, on 30 December 2026.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 1 | 2 | 1 | 2 | 2 | 1 | 2 |

Light: every room has its own sun, but no single light drives them all. Alive: with the hand off the screen the pins, the wheel and the app move, and the rest waits. Cast: Fetch leads and Botch works the locks, but it is the scroll that opens them.

Not tested: a real graphics card, a real phone, Safari, the sound by ear, and whether strangers read the name.
