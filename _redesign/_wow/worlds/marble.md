<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# marble

**Lift.** By Claude. Score today 15 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 12. Shared parts: flight, sheets, swarm, toys, levels.

It moves better than almost anything here. What is missing is one marble that is yours.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 2 | 1 | 2 | 2 | 1 | 1 | 1 | 2 |

## Now

On a dark green workshop wall the name is bent out of rails, and glass marbles race through the letters without end. Scrolling leaves the wall and rides along with a marble: round a wooden post, past Botch and Fetch at their shelf, over ringing brass tubes, onto a wheel, down five beams and round a funnel to a lift. A tap spills a handful of marbles that bounce down the wall.

**Weak:** It opens on an empty green page with plain letters for two and a half seconds. At each stop the ride ends, and you look at an enamel plate with a list on it. On a phone the lines on the plates were cut off at the right while the view was still arriving; check that this is mended. The marbles you spill fall out of the picture and are gone.

**Keep:** Rails that write the name. The knocking of loose marbles. The view from right beside the rail, with the wall out of focus. Botch as a small marble run with a funnel for a hat. The tubes that ring because marbles really cross them.

**What was lost since 26 December, and what to give back:** "Ride a marble" is gone: one tap used to put you on a marble that carried you through the whole page. The way between stops is 155 percent of the window instead of 260. Give the ride back as the way scrolling works, with no button (0c1b145d, play.js, ride and follow), and the longer way (site.css).

**Given back on 30 December, on the branch `claude/give-back`:** The ride, as the way scrolling works. Between two plates the view goes over to one marble and stays beside it for 1.1 to 1.4 screens, closer than before (`view/camera.js`, `run/marbles.js`). Between two flicks the view rolls on with it for a moment, then the marble runs ahead, and the next flick catches it. The view changes from plate to ride by the clock, so nobody stops in front of a plate that is cut off, and the words fade meanwhile. A link goes straight to its plate. **Left out:** the button, the tap that rides by itself, leaning in the bends. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound. Whether the ride makes anybody feel sick is for a person to say.

## The idea

**You ride a hand’s breadth behind one big glass marble. Everything that is coming is already in it, upside down: the next bend, the wheel, Botch’s hat. You see it in the ball before it is there.**

- **First three seconds:** The name in plain letters on green, at once. At one second something round rolls in from the left, as big as the phone, and the letters turn upside down inside it. Glass. It rolls on, gets smaller, and behind it the letters are rails with a hundred marbles on them. Yours waits at the gate. Botch pulls the lever.
- **On the way down:**
  - Stop 1: the name; your marble runs through it, letter after letter
  - Between: down the wire, the whole room hanging from the ceiling inside the ball
  - Stop 2: the post. The marble climbs the outer rail in the bends, and the picture leans with it. The day job
  - Between: it grows in the ball, a hat, upside down, and then you fall into it
  - Stop 3: out through Botch’s side, onto the shelf. The studio
  - Between: over the brass tubes, note after note
  - Stop 4: the wheel lifts you in a cup, slowly, the only rest on the way. The talks
  - Between: at the top it tips, and you see the drop in the ball first
  - Stop 5: five beams, five drops, five wooden notes, five posts
  - Between: the funnel, round and round, faster, the picture spins, and down the hole into black
  - Stop 6: the bench under the lamp
- **A tap:** A handful of marbles in a new colour drops where your finger is. They bounce, find the rail and join the line behind you. They stay in the machine, so the more you tap, the more of the marbles in the name are yours.
- **Light:** One tall window, later the lamp on the bench. The ball gathers it and throws one burning point of light on the wall, which runs along beside you.
- **Depth:** The ball in front of you, the rails, the wall behind, and marbles coming the other way that miss you by a hair.
- **What makes it move:** A marble only has the speed that it got from falling. It is slow on top and fast below.
- **The end:** Your marble rolls out and lies still in the lamplight, and the whole wall is in it, very small, the name standing on its head. Botch looks, thinks, and stands on his head to read it. Then the lift comes, and all your marbles go up in one row to the first letter.

## The apps

- **fall** (Word Game Pop): Every marble that passes tips one letter over. ROLL is one little bump. Wait for ROLLER and the rail stands up into a loop and shoots the whole line through it.
- **crowd** (Magnet Mob): Marbles run through funnels marked +10 and x3 until the rails overflow. The magnet takes only the steel ones: they are torn off the rail, and the hammer, the square and the pins come after them. Tap again and it rains.
- **rim** (AFTERARC): The rail makes a ring, a glass marble bounces inside it, a bent piece of rail is the paddle and goes round with your scroll, and small bells are the crystals. They ring when they break.
- **grains** (Drizzl): Thousands of glass beads pour out of a hopper in four colours with a noise like hail. They heap up on a tray and slide when it tilts.

## Levels

- **light**, build this one first: Only your marble is glass. What is in it is one picture of the room ahead, looked up upside down, one lookup for each dot. The others, 60 of them, are cut-outs from a sheet with 16 turns for each colour, in one draw. Wall, rails behind and rails in front are three long sheets made beforehand, moved past with true perspective. 0.45 million dots, one pass, no shadow drawing. Dropped first: spots of light, tools on the wall. The ball as big as the phone is the strongest picture of all, and the cheapest.
- **full:** All marbles of glass, the ball in front with the true room in it.
- **still:** The ball in front of the name for each stop, the inside turned slowly by the scroll.

## Speed today, on an M2

Two seconds frozen at a stretch while loading, from 144 shaders. After that 11 ms a frame on the M2, which is close to half a second on the weak phone.

**Most expensive:** Each marble bends the light twice for each of its dots, and 772,000 triangles are drawn, many of them a second time for the shadows.

Numbers of 29 December, phone size: first picture 2536 ms; script 0 / 32.4 ms, 3.4 to 22 while scrolling; frame gap 16.7 / 283.2, worst while scrolling 33; 149 draws, up to 269; 772,000 triangles, up to 788,000; 144 shaders; frozen while loading 3015, longest 1965; frozen while scrolling 0; script plus graphics 10.7 ms; 71 files, 290 kB; 8 canvases, 1.2 million dots; moving by itself 13.4 percent of the picture, changed by a tap 100

## Building it

- **Drawn today with:** True 3D (WebGL): steel rails on a workshop wall, glass marbles worked out for every dot, real falling and knocking
- **Needs of its own:** A picture of what lies ahead for the inside of the ball, made anew only a few times on the way.
- **Files that change first:** `view/camera.js`, `run/glass.js`, `run/marbles.js`, `run/loose.js`, `play.js`, `scene.js`, `view/signs.js`, `site.css`
- **Watch out:** Riding through bends can make people feel sick. Lean at most a few degrees, turn no loops with the view itself, and rest at each stop.

## Done when

**Here, on any machine**

- [ ] Every plate fits inside 390 by 844 at its stop, with no line cut off.
- [ ] Marbles spilled at the first stop are still on the rails at the last one.
- [ ] The name can be read upside down inside the ball in the opening and at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check marble` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says "it is in the ball first" without being told.
- [ ] On the Redmi A7 the ride holds 30 frames a second and the first picture stands within two seconds.

**After building:** new score, date, and what was not tested.
