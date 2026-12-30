<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pour

**Rebuild.** By Claude. Score today 8 of 20. Size L. Order: wave 2. Shared parts: grid, sheets, flight, toys, levels.

Slow red liquid on black is too dark, too slow and too much like blood, and the world needs its own nature.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 0 | 1 | 1 | 1 | 0 | 0 | 1 |

## Now

Everything is thick red liquid on black. The name, a chest of drawers with a lens, the studio's bomb, microphones, a typewriter and a row of keys appear where it runs over them. Between stops the screen fills with a red curtain. A tap pours a stream.

**Weak:** All of it is one dark red, so on a phone Botch, Fetch and half of the objects are lumps. Words lie under each picture in a black block. The curtain between stops is a flat red wall. Nothing at the end is bigger than at the start.

**Keep:** The idea that nothing is there until liquid finds it. The way the coat thins, gathers and drips. The typewriter.

**What was lost since 26 December, and what to give back:** Same scene. A tap pours where a held finger did. New are black blocks behind the words, which hide the pool, and app signs in relief.

## The idea

**You pour paint into empty air at the top of the page, and it lands on a face. An unseen giant robot has been holding up every single thing you saw.**

- **First three seconds:** A clean white room with nothing in it, only soft shadows on the floor that belong to nobody. One rope of blue paint falls and hits something in mid air. It spreads, runs along edges you cannot see, and the name stands there, dripping.
- **On the way down:**
  - Stop 1: the name in wet blue, floating at nothing.
  - Between: paint runs off its lower edge and falls ahead of you, and you follow the drip.
  - Stop 2: it lands on a chest of drawers. Yellow meets blue and they swirl without mixing.
  - Between: the drip slides along something long and smooth that you cannot place.
  - Stop 3: the studio: bomb, letters, small Botch and Fetch, all coated in orange.
  - Between: under it, a round edge like a thumb.
  - Stop 4: the talks, on three microphones.
  - Between: the view begins to back away.
  - Stop 5: a typewriter with the posts.
  - Between: so many colours are running now that parts of a hand show.
  - Stop 6: far back, the whole empty room, and a bucket.
- **A tap:** A rope of paint falls from your finger, in the next colour, folds up on itself like honey, and coats whatever is there. It stays wet for a minute and keeps its colour for good.
- **Light:** One big window on the left. Wet paint mirrors it as a white square that slides over every curve.
- **Depth:** Ropes of paint fall close to the glass, the thing in the middle, a wall far behind that catches spots.
- **What makes it move:** A thick coat runs faster than a thin one, creeps along the under side of an edge, and drips from its lowest point.
- **The end:** The bucket tips. Paint runs over an antenna as tall as a tree, a huge dark screen, shoulders, two arms: Botch, white and unseen until now, with the name on his fingertips and all your stops in the crook of his arm. The eyes switch on. He blinks the paint away.

**Keep it apart from its neighbours:**

- The ground was something else all along: here, a giant has been holding up everything you saw, and the paint shows him. Not to be mixed up with beetles, petrichor, torch, abyss, yarn ([IDEAS.md](../IDEAS.md)).

## The apps

- **fall** (Word Game Pop): Clear blocks fall that nobody can see until paint hits them. TAR drips; wait, and TARDY comes last, late, and knocks the bucket over.
- **crowd** (Magnet Mob): Footprints of paint, nobody in them, run through frames marked +10 and x3. The magnet pulls all the wet paint off everything at once.
- **rim** (AFTERARC): A ball that leaves a line of paint goes round inside a hoop, the paddle is a brush, the crystals glass eggs that burst in colour.
- **grains** (Drizzl): This is its home: three colours pour, fold, slide and marble on a plate that leans with your scroll.

## Levels

- **light**, build this one first: The room is white, so nothing needs to be drawn where nothing is. Shapes are baked at build time as small pictures of height and slope. The coat runs on a 128 grid on the card at 30 steps a second and is lit by one shader, half a million dots. At most six ropes. Reflections in the floor go first. Bright paint on white is loud on a cheap screen.
- **full:** The coat on the graphics card on a grid of 512, threads, window light.
- **still:** Six baked moments of paint running over each thing, moved by CSS, then the giant.

## Speed today, on an M2

One of the heaviest of all. Every stop measures its hidden shape and starts a new coat in script on the main thread, just when you arrive, and the coat then costs 23 ms in every frame.

**Most expensive:** The liquid worked out cell by cell in script.

Numbers of 29 December, phone size: first picture 4427 ms; script 23 / 275.7 ms; gap 33.2 / 483.3 ms; 18 draws, 16 shaders; frozen loading 3409 ms, longest 1256; scroll script 18.1 / 177.8 / 502 ms, gap 16.7 / 183.5 / 502 ms, frozen 3684 ms, longest 504; whole frame 8.9 ms; 32 files, 93 kB; 12 canvases, 1.3 million dots

## Building it

- **Drawn today with:** Our own WebGL 2: hidden shapes kept as distances, a coat of liquid worked out in script on their front, threads of falling liquid, one shader for the picture
- **Needs of its own:** Baked hidden shapes, two colours that marble, a very large Botch.
- **Files that change first:** `film.js`, `forms.js`, `world.js`, `shade.js`, `strings.js`, `site.css`
- **Watch out:** No red on black, no curtain, no relief of figures hanging in the dark. The spray world also ends with layers of paint; here the paint must only reveal.

## Done when

**Here, on any machine**

- [ ] The name can be read three seconds after the first drop.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check pour` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Nobody says blood.
- [ ] Scrolling never stands still longer than 50 ms on the M2.
- [ ] People gasp or laugh when the eyes switch on.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.

**After building:** new score, date, and what was not tested.
