<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# ballpark

**Rebuild.** By Codex. Score today 4 of 20. Size L. Order: wave 6. Shared parts: sheets, flight, swarm, toys, levels.

The best second in this sport is the hit, and here it is a small joke on the third stop.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 0 | 1 | 0 | 0 | 0 | 1 | 1 | 1 | 0 |

## Now

A stadium at dusk with the name on a neon sign and a ball hovering under it. A tap throws the ball past your ear. Scrolling lowers you from the sky to the field, with a glove, Botch and Fetch at bat, a scoreboard and a PG shield over cream cards.

**Weak:** At rest one and a half percent of the first screen moves, so it is a sticker. The crowd of dots never stirs and the floodlights light nothing. Glove, scoreboard and shield float in front of the same stadium. The scoreboard changes only when tapped.

**Keep:** The ball with its true seam, the curved stands, the drop from sky to field, Botch who really hits the ball when tapped.

## The idea

**For a thousandth of a second the ball lies flat against the bat, name and all. Then you ride it over the roof, and a small dog starts to run.**

- **First three seconds:** White leather fills the screen. Red thread pulls itself through, hole by hole, and stitches PRANAV GARG. Then the lamps slam on, bank by bank, and you see that it is a ball.
- **On the way down:**
  - Stop 1: The ball so close that you see the grain, the name sewn into it.
  - Between: The pitch. The ball spins ahead of you, a bat grows out of the dark, and Botch is behind it. Crack. Time almost stops, the ball is half as thick as before, dust stands in a ring.
  - Stop 2: Straight up. The stadium is a bowl of light that shrinks under you. The talks stand in the night sky.
  - Between: Moths in the beams, then a cold thin cloud.
  - Stop 3: The top of the flight. Everything floats. A little airship drifts by with the apps on its lamp screen.
  - Between: It turns over, slowly, then the wind starts.
  - Stop 4: Falling. City roofs, then the grass, and one tiny Fetch running under you. The five posts pass like floors.
  - Between: The ground comes up, he looks up, he jumps.
  - Stop 5: Smack. Dark, warm leather all round.
- **A tap:** You hit it again. The ball dents where you touched, changes its spin, and keeps the mark.
- **Light:** The floodlights are the sun of this world. They light the ball from above, then from below when you are over them, and the edge of light rolls round it.
- **Depth:** The ball at your nose, moths and mist going past, the stadium and the town small below.
- **What makes it move:** A real flight: fast up, slow at the top, faster down, pulled sideways by its spin. The dent springs back.
- **The end:** The glove opens and there is the ball with its name, scuffed by every tap you made. Fetch carries it back to Botch across the whole field, and forty thousand people get up in a wave.

## The apps

- **fall** (Word Game Pop): Letters are plates that drop on the scoreboard. PITCH is one clack; wait for PITCHER and the whole board goes off in lamps.
- **crowd** (Magnet Mob): The crowd runs in through turnstiles marked +10 and x3 and fills the stand. The magnet pulls caps, bats and the lamps off the sign.
- **rim** (AFTERARC): The ball bounces round the stadium wall, the paddle is a curved glove running along it, the crystals are floodlights.
- **grains** (Drizzl): Red infield dirt and white chalk pour in layers, pile up on the mound and slide.

## Levels

- **light**, build this one first: The ball is one disc with its own small light sum, at most 0.2 million dots. Stadium, town and cloud are three painted sheets that shrink and grow, so the flight costs almost nothing. The crowd is one strip that brightens in a wave. Mist goes first. A huge white ball in the dark needs no detail.
- **full:** Shaded leather with holes and thread, a crowd that moves in waves, moths, mist, city lights.
- **still:** The stitched ball as a picture that slowly turns by CSS over a shrinking stadium picture.

## Speed today, on an M2

Light on the M2. The first picture is late because the whole stadium with every spectator is painted before anything shows.

**Most expensive:** Painting the stands dot by dot at the start.

Numbers of 29 December, phone size: first picture 1608 ms; script 0.7 / 2 ms; gap 16.7 ms; frozen while loading 303 ms; scrolling: 95th 5.4, worst 32 ms, never frozen; 5 canvases, 3.2 million dots; 28 files, 85 kB

## Building it

- **Drawn today with:** One flat 2D canvas over a stadium painted once, with the figures drawn anew each frame
- **Needs of its own:** A ball that dents, and the name turned into stitches.
- **Files that change first:** `scene.js`, `pitch.js`, `grounds.js`, `dugout.js`, `innings.js`
- **Watch out:** The marble world also rides behind a ball. This one must stay the hit, the height and the dog. Falling must not make people dizzy.

## Done when

**Here, on any machine**

- [ ] The name is stitched to the end within three seconds.
- [ ] At the end the ball shows a mark for each tap.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check ballpark` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Asked what happened, somebody says that they were the ball.
- [ ] The first picture is up in under one second on the M2 and under three on the Redmi A7.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
