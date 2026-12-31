<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# patang

**Built again from an empty folder on 30 December 2026**, see the end of this page. Before that by Codex, 8 of 20. Size M. Order: wave 2. Of the old one only the name, the words and the tune are left.

The place, the day and the colours are right; it lacks the pull on the string that makes kites worth flying.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 | 1 |

## Now

A diamond kite with the name sways over the carved houses of Ahmedabad on kite day. Scrolling takes you from noon to night over the same roofs, past Botch flying a kite, a drummer and a dancer, a parrot with a letter, and a kite hung with lanterns. A tap tugs the string, beats the drum, sends the letter or lights the lanterns.

**Weak:** A slide show in front of a good sky: the kite is simply there and sways, the four groups stand on their lists, and on a phone the panels hide the evening. A tap moves the kite a hand's breadth. The nine lanterns are a polite end. Fetch is painted as a real brown and white dog; he should be the ivory and teal robot.

**Keep:** The sky from noon to night over one town, the houses, the name on tissue paper, the drummer and dancer, the parrot, the borders of the panels.

## Three ideas that have nothing in common

1. You hold the string. It runs from your thumb to the kite with the name, all the way down the page and through a whole evening, and one pull on another string lights the end.
2. You are tied to the kite and hang over the town. Every scroll is a gust, and the town turns under your feet.
3. You are the kite that was cut. You fall like a leaf, and all the children of the town run after you over the roofs to get you first.

The first one was built: a friend understands it in one sentence, it gives the hand something to do that is true to the thing, and beginning and end are the same tug. A piece of the third is in it, between the studio and the talks.

## The idea

**Night. Fourteen strings of lamps hang in loose loops over the dark town and mean nothing. Botch pulls on the reel. All of them spring tight at once, and the lamps stand still in the sky: PRANAV GARG.**

- **First three seconds:** Noon. A string runs up out of the picture from where your thumb is. The kite with the name comes diving at you, spinning, until it fills the phone. One tug: a wave runs up the string, the kite stops dead, lifts its nose and shoots into the sky.
- **On the way down:**
  - Stop 1: name and sun, a hundred kites. Scroll is the string: pull and it climbs, let go and it sinks.
  - Between: you climb past other kites, close enough to hear the paper, and the roofs get small.
  - Stop 2: Botch on the terrace with the reel, Fetch waiting for the end of it. The studio.
  - Between: a red kite as wide as the phone crosses you. Two strings saw at each other. His goes slack, he falls away swinging like a leaf, and children run along the roofs after him.
  - Stop 3: the drum. Each beat runs up every string in the sky. Three talks.
  - Between: the sun gets behind the paper, and every kite that crosses it lights up like a lampshade.
  - Stop 4: the parrot brings the posts.
  - Between: one kite after another is reeled in. The first lamp.
  - Stop 5: the loops, the pull, the name. The links under it, on the dark roofs.
- **A tap:** You send a slip of paper up the nearest string. The wind carries it to the kite and it stays there. In the evening each slip is a lamp, a red one, and it hangs in the name.
- **Light:** The sun from noon to setting, shining through the paper. After that only lamps and windows, and the words are lit by them.
- **Depth:** Kite tails close to your eye, the sky full at three distances, the town below.
- **What makes it move:** A string is a chain with weight: slack it sags and swings, tight it is straight and passes every tug on as a wave. Lamps keep swinging for a while after the pull.
- **The end:** One tug put the name in the sky by day. The same tug does it again at night, with light.

**Keep it apart from its neighbours:**

- The name in lights in the dark: here, lamps on slack strings, pulled into line in a third of a second. Not to be mixed up with sunbeam, firefly, safari, heliostat, joust, workshop, planisphere, caustic, culture, kintsugi, redline ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Fizz lets go of small kites with letters. SKY flutters off over the wall; wait for SKYLINE and every kite in town takes off at once.
- **crowd** (Magnet Mob): Children run over the roofs through washing lines marked +10 and x3 and become a stream. The magnet turns every kite nose down towards one roof.
- **rim** (AFTERARC): A glass bead bounces inside the wheel of the reel, the paddle is a bent bamboo rib, the crystals are the glass that sharpens the string.
- **grains** (Drizzl): Pink, yellow and blue glass powder for the string is poured on the terrace, heaps up and slides off the wall in stripes.

## Levels

- **light**, build this one first: Sky as one colour ramp, the town as two baked strips, 60 kites in one draw. At night 170 lamps on 14 strings of 24 points: a few hundred small soft dots on dark violet, about 0.4 million dots in one pass. Far kites go first.
- **full:** 400 kites, tissue that lets the sun through, strings as real chains, the cut kite with its fall like a leaf.
- **still:** Noon and night as two pictures; the sheet of lamps moves from loops to letters with a simple fade.

## Speed today, on an M2

Fine on the M2, up to 73 ms where a new picture is painted during a scroll. Eight million dots of prepared pictures are a lot for a phone with 3 GB.

**Most expensive:** The town and the characters are kept as very large pictures, and the sky is painted full screen in each frame.

Numbers of 29 December, phone size: first picture 912 ms; script 1 / 3.7 ms; gap 16.7 / 18.5 ms; 177 paint calls a frame; frozen while loading 290, longest 231 ms; scrolling: script 2.9, worst 73 ms, gap 95th 18.5 ms, frozen 233, longest 75 ms; 21 canvases, 8.2 million dots; 30 files, 81 kB

## Building it

- **Drawn today with:** Flat 2D painting (canvas): one sky and town that go from noon to night, printed characters on top, kites on strings drawn live
- **Needs of its own:** Strings with weight that carry waves, shared by the opening and the end.
- **Files that change first:** `scene.js`, `thread.js`, `tukkal.js`, `pol.js`, `heavens.js`, `flyers.js`
- **Watch out:** If the lamps come into line slowly it looks like any dots forming a word. The pull must take less than a third of a second.

## Done when

**Here, on any machine**

- [x] From the pull to a readable name takes under half a second.
- [x] A slip sent by a tap is a red lamp in the night picture.
- [x] Fetch is the ivory and teal robot at every stop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check patang` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] While the strings are slack nobody new sees letters.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

## After building, 30 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 |

19 of 20, scored by its builder from pictures and from rows of pictures in time. Nobody else has scored it. The two that are least certain: **Alive**, because nobody has seen it run on a real graphics card, and **Cast**, because the town would fly its kites without the two of them.

- **Opening:** the loader lets the kite climb to the sun. Then it loses the wind, falls towards you, spinning, until it is larger than the window, and one tug catches it. After two seconds it stands there with the name.
- **Name:** tissue paper on two canes that the sun shines through. At night lamps on strings.
- **Journey:** one camera over one town, and the string is in every picture. Up from the terrace, down on all roofs, to Botch's roof, after a kite that was cut while children run below, through a street of washing, into the last sun, over the lit windows, home.
- **Light:** four in the afternoon, gold, the last sun behind the cloth, violet, night. After that only lamps and windows.
- **Depth:** washing hangs right before the eye, the town goes on for some kilometres, and kites fly at every distance between.
- **Alive:** each kite is flown by somebody: tight it shoots where its nose points, loose it turns. The string in the hand is a chain with weight. The strings of lamps are springs.
- **Tap:** a wave runs up the string, a small red kite climbs after it and stays there all the way down the page. At night each of them is a red lamp. Only the drum reaches the whole picture: it shakes every string in the town. That is why this is a 1.
- **Payoff:** the lamps hang in loops, Botch pulls, and a third of a second later it is the name. Tap, and he lets go.
- **Cast:** Botch lets out the string, drums, writes on a kite and pulls the lamps up. The kite that was cut falls behind the roofs, the children run for it, and at the next stop Fetch has it in his mouth.
- **Retell:** the one where you hold the string of a kite, and at night somebody pulls all the lamps of the town straight and they are the name.

**What came out differently from the plan**

- It begins at four in the afternoon and not at noon: the paper is only beautiful with the sun behind it.
- The words hang on the line, printed on cotton, with the shadows of kites going over them.
- A tap sends up a small kite and not a slip of paper. That can be seen from the third stop as well.
- The monkey reads what Botch writes. The parrot sits on his turban.

**What it is made of:** `town.js` lays out some thousand houses, `walls.js` draws them as boxes with windows, ledges and paint made in the shader, `flight.js` is the way of the kite, `thread.js` the string, `lamps.js` the end. The light level draws straight onto the page, with everything behind the words left out, and full makes a picture with real brightness first and then glow and depth of focus from it. `loader.html` is drawn by hand-written curves and has no script.

**What nobody has tested**

- A real phone, a real graphics card, and Safari. Everything here was seen in Chromium without a card, so the full level has never been seen to run at its speed.
- How it sounds.
- Whether somebody who has never seen it reads letters in the slack strings.

**Checked again, 31 December 2026,** on GitHub's machines, after the files were rebuilt from the log of the session that made them. `worlds check`: no fault but one, a standstill of 3.5 s while loading with a weak phone's speed. Most rebuilt worlds that are live show the same there. Scrolling and tapping pass. The loader test says `ok` fourteen times. It opens after 13 s when its scripts are held back for 4. Like Midway it isn't offered to weak phones: when `worlds count patang` passes on a quiet machine, put `light: true` back into its `look.yml`. Without it `worlds check` finds no fault, and the world went live the same day.
