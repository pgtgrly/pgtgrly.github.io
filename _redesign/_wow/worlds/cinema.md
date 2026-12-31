<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# cinema

**Rebuild.** By Codex. Score today 6 of 20. Size L. Order: wave 3. Shared parts: lamp, sheets, swarm, flight, toys, levels.

The drawings are rich, but a cinema with nobody in it and a light that falls on nothing is a poster.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 0 | 0 | 1 | 1 | 0 | 0 |

## Now

A lavish theatre poster: red velvet, a gold frame with the name, a brass projector with turning reels. Scrolling pulls film through a brass gate, so the next picture comes in from below. It ends at a neon cinema with a red car and the words The End.

**Weak:** From the second stop on, a phone shows a framed picture above a list. The beam is painted and lights nothing. The seats are empty. Between stops the film runs in a window the size of a business card. Botch and Fetch stand beside an icon.

**Keep:** Screen, curtain, projector, the film gate that follows the scroll, the typefaces, the neon street.

## The idea

**A silent film train comes out of the screen, tears the cloth, and two hundred people in the stalls duck row by row as it goes over you.**

- **First three seconds:** Black. The projector rattles, the beam cuts through smoke, and the name lands on the cloth as light. Two hundred heads show up black against it.
- **On the way down:**
  - Stop 1: You sit at the back of a full house. Heads and dark stalls fill the lower half and carry the words.
  - Between: A lamp appears in the painted city between the two words and grows.
  - Stop 2: The engine stands steaming on the screen and its steam rolls into the hall. The talks are below in the dark.
  - Between: A whistle, the cloth rips, the rows duck, and you go through the hole.
  - Stop 3: Behind the screen Botch cranks the projector and Fetch runs inside the reel to keep the film tight.
  - Between: You ride along the running film, frames whipping past.
  - Stop 4: The cutting table, lit from below, one frame for each post.
  - Between: Up the beam, towards the hall.
  - Stop 5: You are on the screen, looking out at two hundred faces.
- **A tap:** The film sticks. The picture burns away from your finger and white light floods the hall until Botch splices it. The scorch mark comes round again for the rest of the visit.
- **Light:** The screen is the only lamp. Whatever plays on it colours the heads, the smoke and the curtains.
- **Depth:** Hat brims and smoke close to you, rows in between, the cloth far off. The engine is a stack of plates, so it swells properly.
- **What makes it move:** The duck is a wave, everybody a little late in their own way. The torn cloth hangs and swings.
- **The end:** The people we saw only from behind stand up, lit by the name, and throw their hats. Fetch has taped the tear across it.

## Three ideas before it was built

They have nothing in common but the word cinema, so that the first one had to win against something.

1. **The last row.** You are one of two hundred people in a picture palace. The train on the cloth drives out of it, everybody ducks, you go through the hole and see how it is all done, and at the end you are the one who is looked at.
2. **You are one frame of the film.** The page is a strip that is pulled through a machine: into the bath, over the drying drum, under the scissors, through the gate, and for a sixteenth of a second you are light on a wall.
3. **A drive-in in the rain.** You look through a windscreen. The picture is far away, the drops break it into a thousand small ones, and each wipe of the wiper brings the next scene.

The first one. It is a sentence that somebody says to a friend, "a train drives out of the screen and all the people duck", it has a before and an after, and it turns round at the end. The second is a machine without anybody in it, and it lives on in the cutting room and in the projector. The third has the best light, but nothing happens in it.

What was added to the plan while it was built: what is played is a real place. The town behind the cloth is made of plywood, the camera of the lens sees it, dyes it in one colour as the silent films were, and throws it on the cloth. Where the cloth is torn the same town stands there in its own colours. And everything is lit by what is played: the picture on the cloth is the lamp for the hats, the velvet and the gold.

## The apps

- **fall** (Word Game Pop): Letters drop into the film gate. REEL is one flash; wait for REELING and the reel bursts over the crowd.
- **crowd** (Magnet Mob): A cast of extras runs through clapperboards marked +10 and x3. The magnet pulls film cans and the metal letters of the name.
- **rim** (AFTERARC): The ball is the spark of the arc lamp inside a reel, the paddle a shutter blade, the crystals lenses that throw colour on the audience.
- **grains** (Drizzl): Popcorn pours down the aisle, heaps up and slides when the page moves fast.

## Levels

- **light**, build this one first: One pass, 0.45 million dots. Five painted strips of heads, from behind and for the end from the front, each cut in eight pieces that duck in turn. The spill is one changing colour. Smoke goes first. Black heads against one bright rectangle stay strong.
- **full:** Two hundred people who duck one by one, smoke in the beam, a cloth that tears, real spill from the picture.
- **still:** The hall as one picture, the screen dims and brightens with the scroll, the front row slides down.

## Speed today, on an M2

Smooth on the M2. Each reel is painted when you get near it, so the weak phone will stop at every stop.

**Most expensive:** Painting a whole reel while the finger moves.

Numbers of 29 December, phone size: first picture 1039 ms; script 1.2 / 1.9 ms; gap 16.7 ms; frozen while loading 353, longest 300 ms; scrolling: 95th 8.4, worst 125 ms, frozen 274; 45 canvases, 6.4 million dots; 40 files, 55 kB

## Building it

- **Drawn today with:** One flat 2D canvas, put together each frame from about 45 cut-outs painted once
- **Needs of its own:** The engine as twelve plates in depth and a cloth that tears along a prepared line.
- **Files that change first:** `scene.js`, `premiere.js`, `auditorium.js`, `gate.js`, `short.js`
- **Watch out:** The train must be over in one flick, or it blocks the reader. No more than three white flashes a second.

## Done when

**Here, on any machine**

- [ ] Words keep 4.5 to 1 while the screen flashes white.
- [ ] The heads shift within two seconds without a touch.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check cinema` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody who scrolls past the talks can say that the train came out of the screen.
- [ ] On the Redmi A7 the duck runs at 30 frames a second and nothing is painted during a scroll.

**After building:** new score, date, and what was not tested.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** Complete from the first stop to the last, with a loader, an icon and a share picture.

**What is left**

- **Flashes.** The rule is three in a second at most, for people whom flashes make ill. Its builder counted up to 6 in the worst patch (3.6% of the patches over three) when somebody rides from stop 3 to stop 4 in three seconds, 5 on the way back, and 5 (29% of the patches) from stop 0 to 1 in 1.5 seconds. It was looking for what blinks there when it stopped. This comes before anything else.
- Then its score. Its builder hadn't written one.
- `light: true` stays only if `worlds count cinema` passes on a quiet machine. Otherwise take it out of `look.yml`, as with Midway.

**What `worlds check` said:** one fault, a standstill of 0.7 s while loading with a weak phone's speed (most live rebuilds show one there), and one warning, no whole line of text on a phone just after the start. Scrolling and tapping pass. Loader test: `ok` fourteen times.
