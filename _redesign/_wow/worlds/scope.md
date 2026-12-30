<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# scope

**Lift.** By Claude. Score today 7 of 20. Size L. Order: wave 9. Shared parts: flight, toys, levels.

The cleverest idea on the site, that one dot of light makes it all, is there and nobody is made to feel it.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 0 | 1 | 0 | 1 | 1 | 0 | 0 | 1 |

## Now

An old measuring set in a dark room. One blue beam winds into coils that spell the name, and on a phone the two waves that draw it run above. Scrolling changes the channel: bomb, robot and dog in one line, a turning radar for the talks, a post title as a jagged wave, a slowly folding curve. A tap makes a letter sound.

**Weak:** Scrolling only swaps one picture for another behind the same glass; you never travel. On the phone the knobs take the lower sixth of the screen, the menu covers the robot's head, and the studio picture is so small that dog and wire are a knot. Botch is a tin robot with a square head and Fetch a spotted puppy: they are not the studio's two. The end is a pretty curve that says nothing.

**Keep:** One beam that draws everything, the coils, the two waves that are the name, sound and picture as the same signal, the fuse that burns back along the line to the bomb (read in the code, not seen), the blue glow on the knobs.

**What was lost since 26 December, and what to give back:** The drawing channel and the tennis game are gone, rightly, since only scroll and tap are wanted. Gone too are two of the five posts, which should come back. The new app picture sweeps in within 0.38 seconds instead of 1.35, too short to see the beam work. Give back the slow sweep (0c1b145d, assets/site/sweep.js, LONG) and all five posts (commit c7201054 dropped two of them from index.html).

**Given back on 30 December, on the branch `claude/give-back`:** The sweep from app to app takes 1.35 seconds again (`sweep.js`). The large picture now changes under the spot too, bomb to magnet, and so do the words on the glass (`studio.js`); before, the picture jumped and both texts lay over each other. All five posts are listed (`index.html`, `site.css`): each date stands behind its title, "All posts" beside the heading, and the wave keeps its size at 390 by 844. It spells titles only, no dates (`box.js`). The page is no longer than before. **Left out:** the drawing channel and the tennis game. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound.

## The idea

**The beam that draws everything goes flat, with one long tone. Then a small bump trots along the dead line. It is Fetch. He jumps, and the heart of the page beats again.**

- **First three seconds:** Black. A dot crosses and leaves a flat line. Beep: it jumps once. The second beat jumps higher and stays standing as a P. The third throws the whole line up, and it winds itself into PRANAV GARG. From now on everything glows a little brighter with every beat.
- **On the way down:**
  - Stop 1: The name, beating slowly.
  - Between: The letters unwind and become line again. You fly close behind the dot, like a comet over a field of glass grains that light up and die.
  - Stop 2: Without lifting, the line stands up as Botch and Fetch and the apps.
  - Between: The faster you scroll, the faster it beats, but never more than two beats a second.
  - Stop 3: It bends into the radar ring, three echoes, three talks.
  - Between: A long run with hills, each hill one letter of a title.
  - Stop 4: Five waves, five posts.
  - Between: The beats get lower and further apart.
  - Stop 5: The line is flat. One long tone, the glow dies away, the room goes dark.
- **A tap:** The dot jumps to your finger, and the jump runs along the line to both sides, through every letter in its way. Where you tapped, the coat of the glass stays burnt: a small dark spot that shows whenever light passes over it.
- **Light:** The dot is the only lamp. It lights the grains, the glass, the knobs and the room, and with every beat the room breathes.
- **Depth:** Grains the size of pebbles rush under you between the stops; at the stops you look from outside through thick glass.
- **What makes it move:** Everything is one line pulled by a beat, with the afterglow fading behind it.
- **The end:** A tap revives it, and if nobody taps within four seconds Fetch does it. His jump throws the line up, and in one single stroke it draws everything you have seen, from the last curve back to the name.

## The apps

- **fall** (Word Game Pop): Letters drop on the line and it sags under them like a rope. WAVE is flicked off; wait for WAVER and the line throws one huge wave through the page.
- **crowd** (Magnet Mob): Little stick men, all one line, run through gates, +10 and x3. The magnet does what it really does to such a tube: it bends the whole picture towards itself.
- **rim** (AFTERARC): The line closes to a ring, the dot is the ball, a brighter arc on the rim catches it, crystals burst into noise.
- **grains** (Drizzl): The noise falls off the line as snow, heaps up at the foot of the glass and slides.

## Levels

- **light**, build this one first: The line is one ribbon of about 2,000 pieces, each with a thin bright and a wide faint part, in one drawing step on about 0.4 million dots. The afterglow is the last picture, darkened, kept at half size. No glass effect, the set is one baked picture round it. Dropped first: grains, then the wide glow. A sharp blue line on black is as good on a cheap phone as on a dear one.
- **full:** Thick glass, true afterglow, the flight over the grains.
- **still:** Five line pictures. The line is drawn once by uncovering it.

## Speed today, on an M2

It drops pictures even on the M2. 62 shaders are prepared for a line on black.

**Most expensive:** The glass front looks up the glow about twelve times for every dot, while the script winds the beam anew in every frame.

Numbers of 29 December, phone size: first picture 3785 ms cold, about 820 warm; script 4.4 / 22.6 ms, 10.6 while scrolling, up to 75; gap 16.7 / 83.8; frozen while loading 1406, longest 652; scrolling frozen 146 ms; 54 draws, 38,000 triangles, 62 shaders; script plus graphics 13.5 ms; 71 files, 285 kB; 2 canvases, 1.4 million dots

## Building it

- **Drawn today with:** True 3D (WebGL): one bright beam drawn as thousands of short pieces, an afterglow, and a thick glass front
- **Needs of its own:** One path without a break through all five pictures, with our Botch and Fetch drawn in it, for wide and for tall screens.
- **Files that change first:** `scene.js`, `moment.js`, `sweep.js`, `studio.js`, `botch.js`, `fetch.js`, `phosphor.js`, `tube.js`, `plan.js`, `index.html`
- **Watch out:** A flat line can frighten. It is a robot's page and a dog's joke: keep it under four seconds, and let the tone be soft.

## Done when

**Here, on any machine**

- [ ] The restart works with a tap and without one.
- [ ] All five posts are listed again.
- [ ] The menu covers no part of Botch or Fetch at 390 by 844.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check scope` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Following the line with a finger, nobody finds a gap between two stops.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
