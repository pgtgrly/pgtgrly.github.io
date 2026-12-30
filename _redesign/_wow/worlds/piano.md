<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# piano

**Lift.** By Claude. Score today 11 of 20, provisional: judged from code, older pictures and measured speed, not seen moving. Size M. Order: wave 7. Shared parts: sheets, lamp, flight, toys, levels.

It has the finest idea of a machine on the site, and the machine is switched off.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 2 | 2 | 2 | 1 | 0 | 1 | 0 | 1 | 2 |

## Now

A piano by candlelight, with the name punched into its paper roll and lamplight shining through the holes. Scrolling feeds the paper, and each hole that crosses the brass bar presses a key. Then you fly through a hole in the paper, among the hammers, and come out above the keys. A tap on a key plays it, and the piano punches it into the paper.

**Weak:** If you do not scroll, nothing happens: less than one percent of the picture moves, and a tap changes no more. Sound is off at first, so all that shows of the music is a key that goes down now and then at the lower edge. On a phone two of the places are nearly black. The apps are punched emblems that change. The end is two pedals and a row of links.

**Keep:** The light through the holes. The flight through the paper and the view among the hammers. The picture that the paper throws on the keys. The waltz, which is really the holes that cross the bar. The keys you play yourself being punched and played back.

**What was lost since 26 December, and what to give back:** "Play the roll" is gone: one tap used to start the pedals and carry you through the whole page with the music. Give the paper that runs by itself back, for the opening and the end instead of behind a button (0c1b145d, front.js and hands.js, play and auto).

**Given back on 30 December, on the branch `claude/give-back`:** The paper plays by itself (`front.js`). As the page opens it runs for 2.7 seconds: holes cross the bar, their keys go down, and the name comes to its place; the first line can be read all the time. Whoever stays at the last stop hears, or sees, the roll go on slowly for about half a minute; then it winds back and begins again. A scroll or a key takes over at once and the paper glides back. The flights through the holes are twice as long as yesterday, still half of what they were. **Left out:** the button; the running end on low power. **Tested on 30 December:** the full check in a browser without a graphics card; every place looked at upright, on its side and on a wide window; in Chrome on an M2 Mac as smooth as the version before. **Not tested:** a real phone, Safari, Firefox, sound. **For the new idea:** `lead` is how far the paper is ahead of the scroll.

## The idea

**The holes that draw the name cross the brass bar, and eighty-eight keys go down in the shape of it. The name runs through the piano as a wave of wood, and it is a piece of music.**

- **First three seconds:** Black. A match, one candle, the other. Two creaks from the pedals, and the paper starts to run by itself. The first row of the P reaches the bar, five keys drop, five hammers fly. Row by row the name goes through the keyboard, and above it you can read it in the lit paper.
- **On the way down:**
  - Stop 1: the name in the paper
  - Between: your scroll is the pedals. The faster you go, the harder the keys fall
  - Stop 2: a cloud of holes, the day job, and the keys patter like rain
  - Between: the candle flames lean with the paper
  - Stop 3: the studio, Botch out of breath at the pedals
  - Between: a hole comes nearer, light pours out of it, and its draught pulls you through
  - Stop 4: the talks, among hammers as tall as houses that strike past your ear
  - Between: along a trembling string, out over the front
  - Stop 5: the posts, above the keys. The light through the holes lies on them, and each key sinks where it falls
  - Between: down to the floor
  - Stop 6: the pedals. Botch lets go
- **A tap:** The key under your finger falls and its string trembles. A red hole is punched in the paper at that place and travels on with the sheet. All your holes are played again at the end.
- **Light:** One lamp behind the paper. Every hole is a beam, the dust shows it, and the room gets bright when the name goes by and dark when the paper is empty.
- **Depth:** The paper in front, the hammers behind it, the strings behind them, and you go through all three.
- **What makes it move:** A hole lets air in, and the air pulls the key down. Keys fall fast and come up slowly, hammers are thrown and drop back.
- **The end:** Silence. Then the whole roll winds back in two seconds, the page you read flies past with your red holes in it, and stops at the name. Now you stand above the keys. The light of the name lies on them, and all the keys that it touches go down at once: one huge chord. The candles go out, and it goes on ringing.

## The apps

- **fall** (Word Game Pop): Letters drop on the keys. PI is two notes. Wait for PIANO and the whole keyboard goes off from the lowest key to the highest, and the lid slams.
- **crowd** (Magnet Mob): One hole in the paper passes gates printed on it, +10 and x3, and becomes a cloud of holes the keys can hardly keep up with. The magnet is held to the strings: all of them lean over to it and the tune goes sour. Tap again and they snap back in one chord.
- **rim** (AFTERARC): The end of the paper spool is the ring. A ball of light bounces in it, a curved piece of red felt is the paddle, and glass drops from the candle holders are the crystals, each one a note.
- **grains** (Drizzl): What was punched out has to go somewhere: thousands of tiny paper dots in four colours pour onto the keys and heap up. Every key that falls throws them up again.

## Levels

- **light**, build this one first: The piano is made once by the same code, lit and dark, as two pictures. 88 keys and 88 hammers are cut-outs in one draw, moved and shaded by how far they are down. The paper is one strip, and its glow is the same strip, small and soft, added on top. The inside is three sheets of hammers, near, middle and far. 0.4 million dots, one pass, and nothing is drawn while the paper stands still. Dropped first: dust, then the mirror in the lacquer. Gold light and falling keys in a black room need no more.
- **full:** As now, with the beams, the dust and the last chord.
- **still:** The name in the lit paper as a picture, and the paper moved over it as a plain sheet.

## Speed today, on an M2

Script is almost nothing. The picture is the cost: 10 ms a frame on the M2, about 0.4 seconds on the weak phone, for wood, iron and strings that hardly change.

**Most expensive:** Hammers, strings, wood and brass are worked out again for each dot, in three layers of light, before the glow over the full picture.

Numbers of 29 December, phone size: first picture 2461 ms; script 0.6 / 4.6 ms, 1 to 13 while scrolling; frame gap 16.7 / 216.6, worst while scrolling 184; 5 draws, up to 10; next to no triangles; 14 shaders; frozen while loading 292, longest 219; frozen while scrolling 0; script plus graphics 10.5 ms; 66 files, 156 kB; 8 canvases, 3.4 million dots; moving by itself 0.2 percent of the picture, changed by a tap 0.8

## Building it

- **Drawn today with:** Flat drawing on the graphics card (WebGL): a piano worked out dot by dot, with a paper roll whose holes let light through
- **Needs of its own:** A name that plays well: the holes that draw the letters need notes that sound good together, in the key of the waltz.
- **Files that change first:** `front.js`, `way.js`, `hands.js`, `roll.js`, `draw.js`, `shaders/keys.js`, `shaders/act.js`, `shaders/inside.js`, `tune.js`
- **Watch out:** Nothing may sound before somebody asks for it. It must be fun to look at without any sound; only a key you strike yourself may be heard.

## Done when

**Here, on any machine**

- [ ] Three seconds after the start the keys are moving, and nobody has scrolled.
- [ ] Every key that is down, unless you struck it, has a hole above it on the bar in the same picture.
- [ ] Holes made by taps are still in the paper after a full scroll down and back.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check piano` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] With the sound off somebody new still says "the piano plays the name".
- [ ] With the sound on the last chord is beautiful and not a crash.
- [ ] On the Redmi A7 the keys keep up with the paper at 30 frames a second.

**After building:** new score, date, and what was not tested.
