<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# timessquare

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 8. Shared parts: sheets, swarm, toys, levels.

The letters are splendid; the square lacks the one thing that would make everybody in it look up.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 |

## Now

Night after rain. The name leans out of a giant screen in fat, shiny foil letters, and other screens with silk, soda, a diamond and a sunset light the wet street. Scrolling turns you round on the spot from screen to screen and at the end lifts you to a roof with a glass ball on a pole. A tap knocks a letter into the road.

**Weak:** You stand still and are shown boards. The screens play wallpaper: cloth, bubbles, clouds. On a phone, at the studio and the talks, words lie half out of the picture on a slanted board. Botch and Fetch are two small figures in the crowd. The ball falls only if you find its button. A letter in the road flies home after seven seconds as if nothing had happened.

**Keep:** The foil letters and the way they bounce into the traffic, the screens as the only light, the wet road, people holding up phones, the count for the ball, the paper rain.

**What was lost since 26 December, and what to give back:** Taken: the long exposure when you held still, and length: 154 percent of the screen between two signs instead of 230. Given: a neon sign for each app, clearer signs on small screens. Give the length back once something happens in it (site.css of 0c1b145d).

## The idea

**Something as tall as the towers is running round behind them. You see it only through the screens, as if they were windows: a leg, a tail, one eye. Then Fetch steps out of the biggest one and steals the glass ball.**

- **First three seconds:** Every screen is off. In the largest a dog's nose, wide as a bus, presses on the glass from inside, sniffs, and leaves a patch of fog. It pulls back, and out of the fog the ten letters blow up one by one with a squeak, and their light runs down the street.
- **On the way down:**
  - Stop 1: the name
  - Between: you turn. In four narrow screens in a row: leg, gap, leg, tail. The pigeons go up
  - Stop 2: the studio. Botch, small, down in the road, holds up a lead with nothing on it
  - Between: the puddles shake in rings, step by step
  - Stop 3: talks. The screen next to it is one glowing eye, and it blinks
  - Between: all lights on one side go out as he passes in front of them
  - Stop 4: posts, one corner chewed
  - Between: you are lifted, the roofs come down below you
  - Stop 5: the roof, the ball, the links
- **A tap:** Tap a screen and he comes to it, from whichever side he is on, looks out and leaves the print of his nose. The prints stay all evening. A tapped letter falls into the road and stays there.
- **Light:** Only screens. When he walks behind them their light goes off and on along the wet street, so you know where he is without seeing him.
- **Depth:** Heads and phones just below you, screens in the middle, him behind them, and the city behind him.
- **What makes it move:** A window shows you only what is in line with your eye. You never leave the spot, so every slice of him can be exactly right.
- **The end:** Ten, nine, eight. The ball comes down. It never lands: a jaw closes round it, the whole square goes dark, and then every screen is Fetch, with a ball. Paper falls. The letters you knocked down lie under it.

## The apps

- **fall** (Word Game Pop): Neon letters come down on ropes from Fizz on the roof. SIGN lights up one shop. Wait for SIGNAL: every traffic light turns green at once, and all of it drives off.
- **crowd** (Magnet Mob): The crowd crosses the wet road through gates of neon tube, +10 and x3. The magnet hangs from the studio's sign: every yellow taxi slides over and sticks to it, a second tap lets them roll home.
- **rim** (AFTERARC): A small glass ball in a ring of neon, the paddle a bent tube, the crystals three-cornered pieces of the ball on the roof.
- **grains** (Drizzl): Coloured paper pours off the roofs, lies in the street in layers, and slides off the awnings as you scroll.

## Levels

- **light**, build this one first: You never leave the spot, so the square is baked once, all the way round, as one long picture with holes where the screens are. Behind it he is five jointed cut-outs on a second strip that moves faster or slower than you turn. Screens are eight small baked loops. The wet road is the same picture turned over and shaken. One pass, 0.45 million dots, foil letters as ten pre-lit pictures with one moving shine. Crowd, steam and shade go first. Black screens with one huge eye work on anything.
- **full:** As now, with him as a real model behind the screens.
- **still:** The long picture slides sideways as you scroll, and he slides behind it at another speed. Plain CSS.

## Speed today, on an M2

Scrolling is smooth on the M2, loading is not. Four of the sixteen screen pictures are worked out anew in every frame, also those behind you, and the square is drawn twice for the wet road.

**Most expensive:** The second drawing of the square, a million triangles in all.

Numbers of 29 December, phone size: first picture 3597 ms; script 0 / 68.1 ms; gap 16.7 / 233.6; 88 shaders; frozen while loading 1883, longest 1040 ms; scrolling: script worst 32 ms, nothing frozen, up to 985000 triangles and 109 draws; script plus graphics 10.7 ms; 52 files, 502 kB; 10 canvases, 5.6 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): one square of towers as models, sixteen small moving pictures worked out by the graphics card for the screens, and a second drawing upside down for the wet road
- **Needs of its own:** A Fetch two hundred times his size: how something that heavy walks, turns and breathes, and what the street does under each step.
- **Files that change first:** `scene.js`, `square/show.js`, `square/ads.js`, `square/displays.js`, `square/touch.js`, `square/life.js`, `site.css`
- **Watch out:** He must stay Fetch, dull ivory and teal metal with visible joints, never a shiny animal made of foil like the letters. If he is seen whole before the end, the end is lost.

## Done when

**Here, on any machine**

- [ ] Before stop 5 no picture shows more than a third of him.
- [ ] At each screen the slice of him fits the slices beside it.
- [ ] A letter that was knocked down still lies there at the end, and so do the nose prints.
- [ ] Only pictures on screens in view are worked out.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check timessquare` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says 'is that the dog?' before the roof.
- [ ] 30 frames a second while turning on the Redmi A7.

**After building:** new score, date, and what was not tested.
