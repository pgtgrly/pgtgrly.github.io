<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# flaps

**Is there, needs polish.** By Claude. Score today 15 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 7. Shared parts: swarm, sheets, toys, levels.

One idea carried through to the machine room; it lacks only a last act as big as its first.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 1 | 2 | 1 | 1 | 2 | 2 |

## Now

A wall of split-flap cards in low sun. The letters of the name stand out of it, the wall swells and rattles, a dog made of cards runs through the letters. Every page is the same wall turning over. At the studio Botch blows a hole in it, and you go through and see Fetch in a wheel, turning every drum. A tap sends a wave through the cards.

**Weak:** All page turns are alike, thousands of small cards at once, so by the third one you have seen it. Half way, a phone shows two pages mixed into noise. The apps are pictures in cards. The end says hello, and it is quieter than the hole before it. A tap leaves nothing.

**Keep:** Nearly everything: the bounce of each card, the hall behind, the dog in the wheel as the reason for all of it, the long shadows of people who walk past the windows, the clock, the sound.

**What was lost since 26 December, and what to give back:** Nothing visible was lost. Links are easier to hit, and lines turn together.

## The idea

**The wall is itself one card. Its whole upper half lets go, tips out over you with thousands of cards hanging from it and clattering, and slams down. The wind of it blows every small card on the new page flat.**

- **First three seconds:** A blank wall in the sun. Behind it something starts to run. Cards ripple from left to right, faster and faster, through signs, numbers and letters, and out of the noise the name stops, row by row, and pushes itself forward. A little dust trickles from a seam that runs straight across the wall, right through the letters.
- **On the way down:**
  - Stop 1: the name
  - Between: small cards, one page into the next, with your scroll
  - Stop 2: talks
  - Stop 3: writing. The seam is a finger wide now
  - Stop 4: the studio, the fuse, the hole
  - Between: through it, past turning drums. You see what the wall hangs on: one axle, as thick as a house, right across the middle
  - Stop 5: behind the wall. Fetch has run all day, and all of it has wound up a spring. Botch has his hand on a lever. You know now
  - Between: round the side and back to the front, under the edge. Clack. The sun goes out
  - Stop 6: the last page, twice as large as any before
- **A tap:** A wave runs out from your finger. The card you touched jams half open and stays jammed on every page after that. The great fall shakes them all loose, and they sail down past you.
- **Light:** Low sun through tall windows. When the upper half tips out, its shadow comes down the wall like a blind, it is dark for half a second, and then the light is back on new colours.
- **Depth:** A wall at an angle, a hall behind it, and once, a ceiling of cards right over your head.
- **What makes it move:** Each small card hangs on its pin. As the big one leans, they all swing and show their backs, so in mid air the wall changes its colour from pink to blue.
- **The end:** It began with small cards making a word. It ends with one card making the wall. HELLO is on it, forty feet high, and through the open seam you see Fetch lie down in his wheel at last, asleep.

**Keep it apart from its neighbours:**

- Something as big as the page tips over: here, the wall itself is one card and slams down on the next page, fast and loud. Not to be mixed up with dominoes, popup, regatta, backstage ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Cards with letters drop out of the wall and stack on the ledge. GATE: a small door swings open in the cards. Wait for GATEAU: a cake three storeys high grows out of the wall and collapses in cream-coloured cards.
- **crowd** (Magnet Mob): A crowd of card people runs across the wall and doubles at each printed gate. The magnet plucks the cards themselves off their pins, so you see the bare drums and the hall behind; let go, and they slap back.
- **rim** (AFTERARC): One white card is the ball and flips from place to place inside a ring of cards, the paddle a dark arc on it, the crystals blocks of glass-blue cards that burst.
- **grains** (Drizzl): Every grain is a loose coloured card. They pour off the top row, pile up on the ledge in stripes, and slip when you scroll hard.

## Levels

- **light**, build this one first: Cards at rest are one baked picture of the page. Only cards that are falling are drawn on their own, at most 400 at a time, as one swarm whose fall is worked out by the graphics card from its starting time. The big fall is one picture in 24 strips that lean by themselves. One light, no second drawing for shadows, but the window's bright shape slides over the wall. 0.45 million dots at 30 frames. The hall is three cut-outs and one dog. The swell goes first. A falling wall needs one rectangle.
- **full:** As now, with the big fall in true perspective.
- **still:** The name in cards as a picture. CSS turns its upper half down over the lower one at each page.

## Speed today, on an M2

Well built: 14 programs, 9 draws. But the script goes through all 3500 cards on a phone (6600 on a wide screen) two to four times a frame, and the wall is drawn again for its shadows.

**Most expensive:** The script for the cards: 3 to 4 ms on the M2 are about 20 on the weak phone.

Numbers of 29 December, phone size: first picture 2440 ms; script 3.2 / 7 ms; gap 16.7 / 33.4; 9 draws, 190000 triangles; 14 shaders; frozen while loading 688, longest 688 ms; scrolling: script 4.4, worst 113 ms, frozen 370, longest 114, up to 476000 triangles and 12 draws; script plus graphics 10.6 ms; 76 files, 160 kB; 23 canvases, 1.2 million dots

## Building it

- **Drawn today with:** Its own small WebGL engine: thousands of real cards on drums, each falling and bouncing, and a hall with a treadmill behind them
- **Needs of its own:** The leaning wall: how thousands of hanging cards swing, clatter and settle, and the one very low sound when it lands.
- **Files that change first:** `wall/cards.js`, `wall/glsl/cards.js`, `hall/route.js`, `hall/hall.js`, `crew/wheel.js`, `pages/end.js`, `stage.js`, `flaps.js`
- **Watch out:** It comes down past the visitor, not on to the visitor; the hole at the studio has been mended by then. No flashing: one slow darkening, one return of light.

## Done when

**Here, on any machine**

- [ ] The seam can be seen at stop 1 and is wider at stop 3.
- [ ] A card jammed at stop 1 is still jammed at stop 4 and gone after the fall.
- [ ] At rest no script runs for cards that do not move.
- [ ] The links of the last page can be tapped within one second of the slam.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check flaps` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Three people out of three move their head back.
- [ ] 30 frames a second during a page turn on the Redmi A7.

**After building:** new score, date, and what was not tested.
