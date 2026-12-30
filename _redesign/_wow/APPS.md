<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# The apps, alive

## 1. Why they look static

In every world an app is its `mark`: one outline on a square of 100 by 100, from `content/_apps/`, made of the world's material. `marks.js` draws it, and an arrow swaps it for the next one (`apps.js`, `changes.js`). In yarn it is a knitted icon, in Sunbeam an icon pressed in sugar. It is well made 147 times, and it says nothing about what the app does. The app pages have the same trouble: a headline beside a phone with a screenshot in it.

**The change:** each app shows what it feels like to play, as a small working model, made of the world's own things and driven by scrolling and tapping alone. The outline stays, small, as the stamp beside the name.

## 2. The four toys

One module for each, in `_base/assets/site/toys/`: `fall.js`, `crowd.js`, `rim.js`, `grains.js`. They hold the rules and the numbers and draw nothing. A world draws what they report, in its own material. Which toy an app gets comes from its `motion` in `content/_apps/`: `pop` is fall, `attract` is crowd, `orbit` is rim, `pour` is grains. So the next app only needs that one word, and no app's name stands in any world. An app without `motion` gets `rim` with the ball drawing its mark.

```js
import { toyFor } from './toys/toy.js';
const toy = toyFor(apps.app, { pair, room: [w, h], level: level.now, seed, start: 3, gates: ['+10', 'x3'] }); // start and gates for the crowd only
toy.step(dt);          // fixed steps of 1/30 s inside, the rest carried over
toy.go(progress, speed); // how far through the studio's stop, 0 to 1, and scroll speed in screens a second, with its sign
toy.tap(x, y);         // 0 to 1 in the toy's room
toy.bodies             // Float32Array, 8 numbers each: x, y, angle, size, kind, life, vx, vy
toy.events             // since the last step: { what: 'land' | 'pop' | 'gate' | 'pull' | 'fling' | 'bounce' | 'shatter' | 'pour' | 'slide', x, y, power }
toy.settle(n)          // n steps at once, for a picture at rest
```

Budget for each: at most 240 bodies or a field of 64 by 96, half a millisecond on the M2. All four can be tested without a browser, in Node, from a seed.

**What they share**

- It moves by itself when it comes into view, within a second, gently. Nobody has to find out that it can be touched.
- Scrolling through the stop plays it from its first idea to its big moment. The big moment comes at about two thirds, while the words of the app are in view.
- A tap answers within a tenth of a second and is the quicker or bolder way, never the only way.
- Changing the app is not a cut. What the old toy left (letters, runners, shards, grains) is swept up by the new one: the magnet collects the letters, the ball scatters the crowd, the sand buries the ring. 0.6 seconds at most.
- Botch and Fetch work in it.
- The best ones reach out of their frame: the magnet pulls the pieces of the name, the sand covers the stage of the talks. Each world's page says how.

### fall: Word Game Pop

*Take the short word now, or wait for the longer one?* Fizz the penguin drops letters.

- Letters fall one at a time, land, bounce a little and stack in their places. When the short word stands (CAT) it glows, and a small hand of light waits on it.
- **Tap:** take it now. A small pop, three letters gone, a dry little sound. Fizz shrugs. New letters come.
- **Keep scrolling:** wait. More letters land, the stack leans, everything near it trembles more and more. When the long word stands (CATER) it goes off by itself: the letters burst, the ring of the blast bends what is around, and everything loose in the scene jumps. Four times the power of the small one.
- Numbers: letters fall at 2.2 rooms a second squared, bounce 0.25, tremble from 0 to 3 percent of a letter's size. Short pop power 1, long one 4.
- The pair comes from `words.js` (`spelling`, `pair:` in `look.yml`), two to eight letters. The guest (`guest: fizz`) is in the data too, and a world draws him its own way.
- **Test:** the word reads in the right order each time. Without a tap the long word always goes off before the stop ends.

### crowd: Magnet Mob

*Grow an army through the number gates, then bend the battle with a magnet.*

- Two or three small figures run towards you down a road. A gate comes, +10, and thirteen come out. The next says x3, and thirty-nine come out, shoulder to shoulder, each pushing the others aside. The road fills. Scrolling is their speed.
- Two gates stand side by side, a better and a worse one, and the crowd takes the better one at the last moment. That is the joke, and it shows the game.
- **Tap:** the magnet, where you tapped. For 0.8 seconds everything loose flies to it, runners, coins, letters, hats, and hangs there in a ball. **Tap again,** or wait: it is flung back out and the runners land on their feet and run on.
- Numbers: figures 1/14 of the room high in front, seven times smaller at the back. They keep half a figure's distance. Pull grows with 1 over distance and is capped, fling at 1.6 rooms a second.
- Gates and the first number come from the world: most use +10 and x3, some only x2 or x3. Never more than two gates in a row.
- 240 runners at the full level, 90 at light with the back rows drawn as one strip.
- **Test:** the number that runs out of a gate is the number it says. Nobody runs through a gate post.

### rim: AFTERARC

*Catch the ball, find the angle.* A ball bounces inside a ring, a crescent on the rim catches it, crystals in the middle shatter.

- The crescent goes round the rim with the scroll: half a turn for a screen. It always arrives in time, by a hair, because the ball's next meeting point is known. A catch in the middle of the crescent sends the ball straight, near its edge it bends.
- Six to nine crystals stand in the ring. Each hit cracks one, the second one shatters it into ten pieces that fly on and fade. The rally gets faster with each catch.
- **Tap:** Blast. A ring of force runs out from the ball and shatters everything that already has a crack.
- When the last crystal goes, the ring flashes softly once, and a new set grows in another pattern.
- Numbers: ball 0.9 to 1.6 rooms a second, a trail of 14 places, pieces live 0.7 seconds.
- **Test:** the ball never leaves the ring and never sticks, in ten thousand steps from a hundred seeds.

### grains: Drizzl

*Pour some sand, listen to it fall.*

- Grains fall from one mouth in a thin stream, pile up, and slide when the side gets steeper than about 34 degrees. Every few hundred grains the colour changes, so the pile gets layers, and a slide cuts through them and shows them.
- **Scrolling is the tilt.** Scroll down and the ground leans, the pile creeps, then lets go in one avalanche. Scroll back and it leans the other way.
- **Tap:** pour there, for a second and a half. A tap on the pile cuts a clean slice out of it, and the sides run in.
- You hear it, when sound is on: a hiss for the stream, a rush for the avalanche, from the number of grains that move.
- A field of 64 by 96 cells (48 by 72 at light), each with a colour. Two moves for each step, from the bottom up, left and right in turns, plus a short list of flying grains for the stream. The first small one was `drizzl/sand-background.js`, which the page has outgrown.
- **Test:** grains are neither lost nor made. After pouring stops, nothing moves within three seconds.

### Lexora

Stays out of the worlds (`show: false`). For its own page, see below.

## 3. Their own pages

`/magnetmob/`, `/afterarc/`, `/drizzl/`, `/lexora/`, `/apps/` and `/studio/`. The first three also live at damagedcronjob.com, which is their home for search engines, so whatever is built here has to be brought there too. **Ask PG how that site is updated** before you start.

| Page | Today | What it becomes |
|---|---|---|
| `/magnetmob/` | Headline beside a phone with a screenshot; "See the army in action" is three still pictures | The crowd runs down the page itself. It starts as two figures under the headline. The headings of the sections are the gates (+10, x3), and scrolling runs the crowd through them, so that at the bottom some hundred stand round the App Store button. A tap anywhere is the magnet and pulls the crowd, the coins and the loose letters of the headline. The screenshots stay, further down |
| `/afterarc/` | An icon inside rings | The rings are the arena. The ball is in play from the first second, the crescent goes round with the scroll, and each section's crystals shatter when you reach it: its words stand behind them. A tap is Blast |
| `/drizzl/` | A faint strip of moving sand behind the text, beside a screenshot | Sand pours from the top of the page and is still there at the bottom. It heaps up on the headline's letters, runs off them, and each section adds its layer of colour. Scroll speed tilts it. At the end the whole page's sand lies there in stripes, and a tap slices it. The sound button is the first thing beside the headline, since listening is the point. The existing `Pause background` button stays |
| `/lexora/` | A headline beside a screenshot | One hard word fades from the page while you read on, and comes back a little later, and again, each time darker and quicker, until it stays. That is how the app works. At the end five words that you met on the way stand there, and you find that you know them. Words and meanings come from the page's own text, not from the app |
| `/apps/` | Four text cards | Four small windows, one running toy in each, only the one in the middle of the screen moving. The text stays |
| `/studio/` | A pegboard with packs that turn over and swing, with still pictures in them. The liveliest of the six | The packs are see-through bags, and the toys are inside. Swing a pack and what is in it falls about. Everything else stays |

Rules for these pages: the words, the store links, the questions and the legal pages stay as they are. Same three levels, same budget. Nothing starts a sound by itself. The page must be complete and readable without a script. They use the toys from `_base`, bundled by the build into each page's folder, drawn with a plain 2D canvas or one small WebGL pass, without three.js.

**Check here:** each page passes the S0 counter. Without a script nothing is missing. The store links still carry their campaign marks. **Mac or phone:** 30 pictures a second on a phone, and somebody who does not know the game can say what you do in it after ten seconds.

## 4. How a world dresses a toy

1. Read the four lines under "The apps" on its page: what the letters, the crowd, the gates, the magnet, the ball, the paddle, the crystals and the grains are here.
2. Give each `kind` its picture, as a sheet, a swarm shape or a mesh. A runner needs two poses, a crystal three states.
3. Place the toy in the scene and not in a frame: the road runs through the place, the ring is a wheel, a pond or a window that is there anyway.
4. Connect the events to the world: `land` shakes dust, `pop` throws the light, `pull` bends what is bendable, `slide` buries somebody.
5. Give the words their quiet place. An app's name, its line and its link never move with the toy.

**A world's studio stop is done when,** with the names covered, somebody can tell the four apart and say for each what one does in it.
