<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# carryon

**Lift.** By Claude. Score today 11 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 6. Shared parts: sheets, flight, toys, levels.

The idea is as clear as it gets; what is missing is the visitor inside the machine.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 2 | 1 | 1 | 0 | 1 | 1 | 1 | 1 | 2 |

## Now

A suitcase as the airport machine sees it, orange, green and blue, and the things in it spell the name: a tripod is the A, a toy railway the G. The belt brings a laptop bag, small bags for the talks, a box with a toy for each app and a bag of books. At the end everything comes out into daylight and you see the real things. A tap makes a thing hop and tells you what it is.

**Weak:** The belt brings one bag after another with white between them, and on a phone each bag stands above its text like a picture above a list. A tap is only a hop and a line of small print. The daylight at the end is the best surprise, but it is just the next stop: nothing leads to it and nothing you did matters there.

**Keep:** The name made of packed things, the honest X-ray colours, the jokes about every object, the things in the dog's belly, the change to daylight.

**What was lost since 26 December, and what to give back:** Nothing to take back. Turning the case by hand went, and the case now turns with the scroll.

## The idea

**You tap, and your own hand comes into the X-ray, blue bones with a ring on one finger, takes a thing out of the case and leaves it on the belt.**

- **First three seconds:** An ordinary closed suitcase rides in from the left, grey and dull. In the middle of the screen stands one bar of light. Behind the bar the case is glass, and out of its inside, slice by slice, comes the name.
- **On the way down:**
  - Stop 1: the case, half turned. If nobody taps, the hand comes in by itself once and takes the rubber duck.
  - Between: scroll is the belt. What the hand took out rides along beside you, right at the front, huge and blurred.
  - Stop 2: the laptop bag with the moth in it.
  - Stop 3: three small bags for three talks.
  - Stop 4: the studio. The belt is empty now, and Fetch's X-ray belly is not: there lies what you took out, all of it.
  - Stop 5: the bag of books, a thing in every book.
  - Between: rubber strips slap across the whole screen, and it is dark for a moment.
  - Stop 6: daylight.
- **A tap:** The hand closes round the thing you tapped, lifts it out and puts it down on the belt. The neighbours in the case slip down a little into the gap. It stays gone.
- **Light:** In the machine light comes through everything from below. At the end one low sun from the side, with long shadows. It is the only change of light and hits like opening a door.
- **Depth:** The hand and the things on the belt pass close, the case lies in the middle, the belt runs below.
- **What makes it move:** Things have weight and slide into the holes others leave. Thickness adds up: where two things cross it gets darker.
- **The end:** Outside, in full colour, lies the case with the holes you made. Botch picks up the dog by his back legs and shakes him. Everything falls out and lands in its place, and the name is whole, in real things.

## The apps

- **fall** (Word Game Pop): Letters are wooden blocks in a carton. GEAR ticks once; wait for GEARBOX and every wheel in the picture turns.
- **crowd** (Magnet Mob): A crowd of clothes pegs marches through two bag handles, +10 and x3. The magnet drags only what is blue: all metal in every bag.
- **rim** (AFTERARC): A steel ball in a round tin, half a ring as the paddle, boiled sweets as crystals.
- **grains** (Drizzl): Rice runs out of a torn bag inside the case and fills the gaps, orange on orange, darker as it gets deeper.

## Levels

- **light**, build this one first: Each thing is drawn once from above into a small picture that holds its three thicknesses, soft, mixed and metal. Thicknesses can be added, so the case is 40 such pictures laid over each other in one draw, and one last pass turns the sums into colour. About 0.4 million dots, the sums at half that, still when the belt is still. Dropped first: turning of the case, then small loose things. It looks the same as the real thing, because an X-ray has no light and no shadow.
- **full:** As now, plus the hand and things that slide.
- **still:** The case as a picture, the hand as a second picture that comes in and leaves, the daylight picture at the end.

## Speed today, on an M2

The best behaved of the heavy ones, but 806 thousand triangles pass in one scroll, and shapes are made while you scroll, up to a tenth of a second each.

**Most expensive:** Every object drawn with all its triangles, front and back, in every frame.

Numbers of 29 December, phone size: first picture 1716 ms; script 0.8 / 3.6 ms; frame gap 16.7 / 32.3 ms; 48 draws, 248 thousand triangles, up to 128 and 806 while scrolling; 6 shaders; frozen while loading 393, longest 393 ms; frozen while scrolling 481, longest 106 ms; script plus graphics 5.4 ms; 2 canvases, 1.3 million dots; 50 files, 166 kB

## Building it

- **Drawn today with:** True 3D shapes (WebGL) drawn as an X-ray: for every dot it adds up how much of each stuff the ray goes through
- **Needs of its own:** A hand of bones with five fingers that can close, seen as thickness like all the rest.
- **Files that change first:** `carryon/assets/site/show.js`, `carryon/assets/site/ray.js`, `carryon/assets/site/hands.js`, `carryon/assets/site/pack.js`, `carryon/assets/site/bags.js`, `carryon/assets/site/day.js`
- **Watch out:** The hand must be friendly: round, a little clumsy, with a ring. A skeleton would frighten people.

## Done when

**Here, on any machine**

- [ ] The hand starts to move in the same picture as the tap.
- [ ] Everything taken out is on the belt, then in the dog's belly, then back in the case: the counts agree.
- [ ] The name can still be read with any six things missing.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check carryon` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] 30 pictures a second on the Redmi A7 while the belt runs.
- [ ] Somebody new says that it is their own hand.

**After building:** new score, date, and what was not tested.
