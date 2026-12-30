<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# longcount

**Lift.** By Claude. Score today 12 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size L. Order: wave 10. Shared parts: lamp, sheets, flight, toys, levels.

It is right down to the day, and it should finally let you feel what a year is.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 2 |

## Now

A mossy stone court in the forest. Two carved wheels, the Maya count of days, turn against each other like gears and stand at today's date. The name is cut into the beam above them. Scrolling lets the days go by, a corner shows the date in both calendars, and at the end it is 52 years later, at night, by firelight.

**Weak:** Time is the subject, and nothing grows old. Years go by in the corner as numbers while wall, leaves and light stay almost the same. The name is a sign over the machine and not part of it. On a phone the wheels are cut off, dark red panels cover up to half of the picture, and the bars above and below take more. The first picture is a flat red board. The apps are seals with an icon.

**Keep:** The wheels and the correct count, the carving, the low sun with dust in it, the animals, the pool, 52 years later with both wheels as they stand today, the fire at night.

**What was lost since 26 December, and what to give back:** The view no longer leans, and stops are a third shorter, so the days have less room. Give back the length: 0c1b145d, longcount/site.css (.act). Birthday box and dragging are gone, rightly. A gilded seal for each app is new.

## The idea

**You scroll, and a hundred days go by in a second. The sun smears into a bow of light over the court, and the jungle swallows the name and lets it go again.**

- **First three seconds:** Sunrise, today. The shadow of the beam slides down the wall, the light grazes the name so that every letter stands out as if just cut, and with one stone tooth of the wheel the first day clicks over: the sun is gone and comes up again, twice, three times, faster.
- **On the way down:**
  - Stop 1: today, the name clean and sharp
  - Between: days run, the sun is no longer a dot but a glowing bow that climbs and sinks once in every year
  - Stop 2: the job: a year on, moss in the letters
  - Between: roots feel their way down over the beam, a tree goes up past you like a lift
  - Stop 3: the talks, on three standing stones that green leaves push aside
  - Between: rains, the pool rises and falls like breath
  - Stop 4: the studio: Botch and Fetch keep one spot clear with a broom
  - Between: the name is gone, only a green wall, for one long moment
  - Stop 5: the posts, at dusk
  - Between: a dry year, leaves fall, roots let go
- **A tap:** Your tap keeps one day. The years halt, the sun is a dot again and every shadow is sharp for a breath, and a red notch is pressed into the rim of the wheel at that day. Then time runs on, and your notch comes round again with every turn.
- **Light:** The sun, and its speed. One day is a moving shadow, a hundred days are a bow of light that breathes with the seasons, and the shadows go as soft as chalk.
- **Depth:** Leaves and trunks shoot up right in front of you, the wheels turn behind them, the hills change from green to brown.
- **What makes it move:** Two wheels of 260 and 365 teeth mesh, so they only stand like this again after 18,980 days. Plants grow where it is damp and where light falls, and die where they are in shade.
- **The end:** The wheels slow down. Tooth by tooth the last days go past, your red notches go by for the last time, the two marks meet with a deep click, 52 Maya years of 365 days, and everything that covered the name falls at once. It is worn now, softer at the edges, and still there. Botch, a little rusty, sets the broom aside.

## The apps

- **fall** (Word Game Pop): Blocks of maize fall and stack. CORN is one pop; wait for CORNER and the whole field behind the wall pops white.
- **crowd** (Magnet Mob): Leaf cutting ants, each with a green flag, through two stone rings, +10 and x3, until the ground moves. The magnet is a ripe fruit that drops: all of them run to it, tap again and rain sends them off.
- **rim** (AFTERARC): A rubber ball bounces in the round of the great wheel, a moon of shell slides along the teeth to catch it, jade beads shatter.
- **grains** (Drizzl): Maize in its four colours, white, yellow, red and black, pours into a bowl, heaps up and slides in stripes.

## Levels

- **light**, build this one first: The wall is one picture with a second one for its height and a third that says for every dot in which year it is overgrown. One pass lights the height from wherever the sun is and compares the year, so sun, moss and roots cost nothing extra. The wheels are two round plates of the same kind. Thirty large leaves as cut-outs in front. 0.4 million dots, no pool, no shadows. Dropped first: leaves, then dust. A low sun racing over deep carving is striking at any size.
- **full:** Real court, plants that grow, the bow of light.
- **still:** Four pictures, clean, green, gone, worn, faded with the scroll, and the date in letters.

## Speed today, on an M2

21 ms a frame on the M2, so it is too slow even there, and more than three seconds stuck while loading. On the Redmi that is under two pictures a second.

**Most expensive:** Every picture is drawn three times, for the sun's shadows, for the pool and for you: 420,000 triangles, 122 drawing programs.

Numbers of 29 December, phone size: first picture 6347 ms; script 3.1 / 5.9 ms, while scrolling 4.2, worst 132; script plus graphics 21.5 ms a frame; 109 draws, up to 158; 421,000 triangles, up to 584,000; 122 shaders; frozen while loading 3504, longest 2139 ms; frozen while scrolling 437, longest 133 ms; 3 drawing surfaces, 1.4 million dots; 54 files, 294 kB

## Building it

- **Drawn today with:** True 3D (WebGL, three.js): a carved stone court with two working calendar wheels, water that mirrors, leaves and animals
- **Needs of its own:** A picture of the order in which the wall is overgrown, following joints, damp and shade; notches on the wheel that stay with their day.
- **Files that change first:** `view.js`, `hour.js`, `machine.js`, `stone.js`, `court.js`, `air.js`, `acts.js`, `seal.js`, `site.css`
- **Watch out:** Days that go by fast must never flicker: above three days a second the sun has to be a steady bow, and above two years a second that bow stops rising and sinking and the green grows evenly. The 52 years are not spread evenly over the page: 365 days to stop 2, most of the rest after stop 3. The calendar belongs to living people, so the count and the signs must stay correct.

## Done when

**Here, on any machine**

- [ ] In 60 frames of the fastest scroll the brightness of the whole picture never goes up and down more than three times a second.
- [ ] The date shown is right in both calendars at every stop, and the last one is exactly 18,980 days after today.
- [ ] At 390 by 844 at least half of every stop is free of panels and bars.
- [ ] A notch made by a tap sits at the right day on the wheel and is still there at the end.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check longcount` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says that years went by.
- [ ] The light level holds 30 pictures a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
