<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# truck

**Lift.** By Claude. Score today 11 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 4. Shared parts: sheets, flight, toys, levels.

The best painting of all the worlds is wasted on standing in a queue.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 1 | 1 | 2 | 1 | 1 | 0 | 1 | 2 |

## Now

You sit in the cab of a truck, with garlands, a swinging lemon and Fetch on the dashboard, right behind a painted truck whose back carries the name. Scrolling throws a puff of dust over the picture, and another painted truck is in front of you, with other words and another hour of the day. A tap is the horn.

**Weak:** The drive is a slide show. You sit behind five trucks, one after another, and never get past any of them; a third of a second of dust hides the change. Half of a phone is dashboard and buttons. The name is a sign in the middle of a frame. The last truck is one more list.

**Keep:** The hand painted boards, the eyes that blink, the tassels that swing, the six hours from desert morning through rain to night, the wipers, the horn tunes, Fetch as a dashboard toy.

**What was lost since 26 December, and what to give back:** This is where most was lost. On Dec 26 you pulled out, drove past the painted truck with traffic coming at you, and found the next one in its dust. Give that back, but let the scroll steer it: driving.js of 0c1b145d has the whole manoeuvre (steer, pedals, dustOver). The tailgates also took 1.5 seconds to fall, not half a second.

**Given back on 30 December, on the branch `claude/give-back`:** The overtaking, steered by the scroll (`driving.js`, `hands.js`). Between two trucks you pull out, the painted wall goes past beside you with its driver waving, somebody comes the other way, and the next truck is waiting in the dust, at its own hour of the day. Every place on the way depends on the scroll alone, so it stops where you stop and runs backwards when you scroll back. The way to the next truck is 1.65 screens long, and the words can be read on all of it but the middle 0.7. "Overtake" and the buttons drive the same road; Tab goes straight there. Whoever stops in the thick of the dust rolls on, or back, to where the road can be seen. The tailgates take 1.5 seconds again. On a phone you pass closer, so that the wall fills half of the screen. **Left out:** steering by hand, the horn button. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound. **For the new idea:** `put(p)` in `driving.js` is the one place that says where you are at each part of the way.

## The idea

**You pull out. Twelve metres of painted wall slide past an arm's length away while a lorry comes straight at you. At night every truck you passed is behind you, and in your mirror their front boards read PRANAV GARG.**

- **First three seconds:** Road, dust, a tune. The truck ahead brakes: its red lamps flare and the painted name rushes at you until it fills the screen, stops a hand's breadth away, and all its tassels swing forward.
- **On the way down:**
  - Stop 1: the name, desert, early sun
  - Between: your indicator ticks, you lean out to the right, and there is the lorry, small, lamps flashing. Tigers, lotuses and mirrors stream past your window. You slip in with a second to spare
  - Stop 2: the day job at noon
  - Between: a bend, and the wall leans over you
  - Stop 3: writing, in the rain; the painted eyes blink
  - Between: spray from its wheels, you see nothing, the wiper clears the glass at the last moment
  - Stop 4: the studio at dusk
  - Stop 5: links, by the light of your own lamps
  - Between: past the last one, and the road ahead is empty
- **A tap:** The horn. The truck in front answers with its own tune, and every truck already behind you flashes its lamps. A marigold lands on your windscreen and stays there until the rain.
- **Light:** One sun goes over from left to right in five trucks. Then there is only what lamps reach.
- **Depth:** Lemon and tassels at your nose, the wall beside you, the lorry in the middle, hills far off.
- **What makes it move:** The scroll is your foot on the pedal. Stop half way and you hang beside the wall while the lorry brakes and waits, flashing. Everything that hangs swings by how you drive.
- **The end:** You are in front, in the dark. The big mirror tips down. Five trucks come round the bend side by side, two letters over each cab: PR, AN, AV, GA, RG. They were painted backwards all the time, for the one place where you can read them.

## The apps

- **fall** (Word Game Pop): Crates with letters are thrown on to the open truck by Fizz the penguin. RUN: one bang and the truck hops. Wait, and RUNAWAY rolls off the back on its own wheels and overtakes you.
- **crowd** (Magnet Mob): A herd of goats fills the road and doubles at each painted gate, +10 and x3. A breaker's magnet on a crane truck pulls every chrome lamp, bell and hubcap off the trucks, and flings them back.
- **rim** (AFTERARC): A steel ball races inside a wheel rim, the paddle is a painted mudguard, the crystals are red reflectors.
- **grains** (Drizzl): A tipper lifts its bed: gravel, brick dust and turmeric pour out. How hard you brake or speed up throws the heap forward or back.

## Levels

- **light**, build this one first: Painted at build time: five backs, three side walls as long strips, a cab, a lorry seen from the front, six skies. The side wall is one strip in true perspective running past, the lorry one cut-out that grows, the road one sliding strip, land in three sheets with dust between them. One pass, 0.45 million dots, about 20 cut-outs. In the mirror: five boards and ten lamps. The bent drops, shade and blur go first. A painted wall rushing past needs no graphics card.
- **full:** Real trucks and land, streaks, drops that bend the light, the mirror as a second small view.
- **still:** Five backs as pictures, one side wall that slides as you scroll, and the mirror.

## Speed today, on an M2

Loading stops the page for almost four seconds on the M2, while boards are painted and 114 small programs are made. Then a whole countryside with shade, blur and glow in every frame.

**Most expensive:** Painting 176 small pictures at the start, then the passes over the full picture.

Numbers of 29 December, phone size: first picture: it never says it is ready; script 5.6 / 10 ms; gap 16.7 / 17.5; 207 draws, 502000 triangles; 114 shaders; frozen while loading 5373, longest 3758 ms; scrolling: script worst 344 ms, frozen 461, longest 345, up to 691000 triangles and 374 draws; script plus graphics 14.6 ms; 94 files, 335 kB; 176 canvases, 2.6 million dots

## Building it

- **Drawn today with:** Shared 3D kit (three.js): a cab, painted trucks, land and weather as real models, with shade, blur, glow and rain on the windscreen added afterwards
- **Needs of its own:** Overtaking that follows the scroll in both directions, five front boards painted backwards, and a mirror that swings down and is wide enough to read on a phone.
- **Files that change first:** `driving.js`, `frame.js`, `hands.js`, `view/cab.js`, `trucks/truck.js`, `trucks/oncoming.js`, `studio/tailgate.js`, `site.css`
- **Watch out:** It must feel like nerve, not like an accident: the lorry always lets you in. The backward letters should be seen in passing but not read before the mirror.

## Done when

**Here, on any machine**

- [ ] At every scroll position beside a truck there is a gap between you and the lorry, both ways.
- [ ] The five front boards read PRANAV GARG when the picture is mirrored, and not when it is not.
- [ ] The dashboard takes less than a third of a phone screen.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check truck` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] New people pull back or laugh at the first overtaking.
- [ ] No freeze over 200 ms while loading on the M2; 30 frames a second on the Redmi A7.

**After building:** new score, date, and what was not tested.
