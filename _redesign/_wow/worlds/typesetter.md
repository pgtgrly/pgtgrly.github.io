<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# typesetter

**Rebuild.** By Codex. Score today 2 of 20. Size M. Order: wave 1. Shared parts: sheets, lamp, toys, levels.

Printing is the moment when heavy iron hits paper, and the visitor should be the paper.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 |

## Now

A poster with the name in red and black wood type, held in a dark green iron press. A tap sends the roller down, the name wraps round it back to front, and a new print in other colours stays behind. Below come an app plate with Botch and Fetch, a case of loose lead letters, a letter wheel and a stamp with calling cards.

**Weak:** It is a photograph of a print shop until you tap. The same green wall, the same cogwheels and one thing over one list, five times, with bare green between. The one good second, the name rolling up backwards, is small and hidden behind a tap. It also stutters on the M2: about eight pictures a second.

**Keep:** The wood type with its worn ink, the name that wraps round the roller, the case of loose letters that jump, the calling cards.

## The idea

**You are the paper. The inked name comes at you backwards, hits the glass with a thump, and when the iron lifts, it is there: wet, red, and the right way round.**

- **First three seconds:** Dark. Above you hangs a wall of metal letters, mirrored, lit from one side. A roller goes over them with a sticky hiss and leaves them red. Then the whole wall comes down, bigger than the screen, black. Thump. It peels away, threads of ink snap, and PRANAV GARG shines wet on cream paper. Two and a half seconds.
- **On the way down:**
  - Stop 1: The wet name. The shine goes off it while you read.
  - Between: Grippers take you by the edge, rollers rush past above you.
  - Stop 2: The second hit, blue. The studio is printed on you, Botch pulls the lever.
  - Between: A drawer of lead letters tips over you, they rain past.
  - Stop 3: They land in lines, backwards, and hit. The talks.
  - Between: Dark, one lamp, the iron breathing over you.
  - Stop 4: Black. Five posts. Then Fetch walks over the wet sheet, and red paw prints cross the margin.
  - Between: You are lifted off by two corners and the room swings.
  - Stop 5: You hang.
- **A tap:** Your thumb goes into the wet ink. The letter smears a little under it, and wherever you tap next you leave a red thumb print. On dry ink nothing smears, so you have to be quick.
- **Light:** One lamp low at the side. It shines on wet ink and in every dent the iron pressed into the paper, and both fade as the ink dries.
- **Depth:** The iron comes from far away until it covers everything. Rollers and falling letters pass between it and you.
- **What makes it move:** Iron is heavy: it falls fast, stops dead, and the paper gives. Ink is sticky and pulls threads, then dries in seconds.
- **The end:** The view turns round and for the first time you see yourself: one sheet on a line, with all of it printed on it, the paw prints and your thumb prints too. Behind it a hundred clean copies swing in the draught.

## The apps

- **fall** (Word Game Pop): Lead letters drop into a hand tray, backwards, and stack. TYPE is a small tap of the mallet; wait for TYPESET and the whole press comes down on the page.
- **crowd** (Magnet Mob): Little lead sorts on legs run through gates of brass rule, +10 and x3. Lead does not care about a magnet, but the iron wedges that hold the page do: they fly out, and every line on the page falls to pieces.
- **rim** (AFTERARC): A drop of ink bounces on the round ink plate, a bent piece of roller catches it, the crystals are flakes of dry ink.
- **grains** (Drizzl): Four hundred loose letters pour like gravel, heap up and slide when you scroll.

## Three ideas, and the one that was built

Written on 30 December 2026, after the owner's word that nothing of the old one has to stay.

1. **You are the paper.** An iron press comes down on you, and whatever it leaves behind is the page you read.
2. **A town made of lead letters at night.** You fly through its streets, and only from high above can the name be read in its roofs.
3. **A composing stick that never ends.** You ride along one line of type, and the letters under you jump up into words as you pass.

The first one. "You're the paper, and the press hits you" is a sentence that somebody says to a friend, the hit can be felt, and it turns every place into an event. In the second one the name is far away, and the third is a train ride: there is a train already.

What was added to the plan while it was built: every sheet is made in another way. The name is hit into the paper. The studio is blue on mint, with the robot at the lever. The talks are spoken: letters fly out of the microphone by the dozen, land face down on the sheet and jump off again, and where they were there are words. The posts are what a black roller leaves out. The four sheets hang together at the end.

## Levels

- **light**, build this one first: The wall of type is one baked picture that only grows, which any phone can do. The print is a second picture under it, with one shine that fades: about 0.4 million dots, one pass, and then nothing is drawn until the next hit. Threads go first, then the sheets behind. A dark thing that fills the screen and hits it needs no power, only timing.
- **full:** Real dents and shine, threads of ink, a hundred sheets in the wind.
- **still:** The prints fade in one after another. No hit and no black.

## Speed today, on an M2

One of the slowest of Codex's worlds. The paper grain, the press and the wall sit in the phone's main memory and are copied to the graphics card in every frame.

**Most expensive:** The word willReadFrequently in the two places where tiles are made, shop.js line 25 and the shared paintbox.js line 18. Taking it out should bring back 60 pictures a second today, before anything is redesigned.

Numbers of 29 December, phone size: first picture 1161 ms; script 1.2 / 128 ms, up to 263 while scrolling; gap 117 / 300, 100 while scrolling; frozen while loading 2171, longest 229; scrolling frozen 9804, longest 390 ms; 126 drawing steps; 30 canvases, 8.3 million dots; 33 files, 79 kB

## Building it

- **Drawn today with:** Flat 2D canvas: painted parts drawn on top of each other in every frame
- **Needs of its own:** The words of each stop as mirrored metal type in the same place as the real words, so that the print fits exactly.
- **Files that change first:** `shop.js`, `_base/assets/site/paintbox.js`, `proof.js`, `poster.js`, `case.js`, `apprentices.js`, `scene.js`
- **Watch out:** A full dark hit can feel like a flash. One hit for each stop, never two in a second, and none for people who asked for less motion.

## Done when

**Here, on any machine**

- [x] The mirrored type and the readable print lie on top of each other to one dot.
- [x] Paw prints and thumb prints are all on the sheet at the end.
- [x] The words can be read half a second after every hit.
- [x] The counter (SPEED.md, S0) passes at the light level.
- [x] `worlds check typesetter` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Today: with the one word removed it runs at 60 pictures a second on the M2 while scrolling.

## After building

30 December 2026. **18 of 20**, by the one who built it, from pictures of a software card.

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 1 | 2 | 2 | 1 | 2 | 2 | 2 | 2 |

- **Opening:** A red roller inks the name in mirrored type while the world is made. Then the iron falls, everything is black for a moment, and when it lifts, threads of ink tear and the name is there the right way round. One second from the moment the page opens.
- **Journey, 1:** It is one sheet that runs through one machine, but it goes past the same wheels three times, and on a phone two of the four sheets have a picture above a list.
- **Alive, 1:** Letters rain, the lamp swings, sheets sway. When everybody has arrived and the ink is dry, little happens on the first sheet.
- **Believed least:** Light, for on dry paper it does little, and Payoff, for the end is a sight and not an event.

**The loader is the first half of the opening.** `_includes/loader.html`: the name lies in the press, mirrored, in cold lead. Botch pushes the first roller, and it leaves a thin film. Fetch comes after him with the second, and the name is full and wet. The light comes up with it, a highlight runs along the letters, and below the words lie small type and rules. It goes as far as things are ready. The name lies where the scene draws it, so the page opens on the same picture and the iron falls. Behind it all sheets are made, and every way is drawn once. A full machine that needs more than 55 ms for a picture steps down to light there, before anybody sees it.

**Counter, light level (19:45, in the queue's lane for measuring, before the last change to the loader):** nothing over. Words 0.6 s, picture 2.4 s, longest standstill 201 ms while loading, 112 while scrolling, 145 while tapping, script 6.5 ms, 9 programs, 0 late, 0.34 million dots, 0 sent, canvases of 0.34 million dots, 37 pictures in three seconds of rest. Tapping is close to its limit of 150.

**Check:** at 19:24 no faults, with two warnings: on a phone there are two places between the sheets, each two samples of twelve long, without a whole line of words. The press is seen there. After that two small things changed: where the shade under the iron begins, and two filters in the loader that are gone. Three checks and two counts after that ran beside a lot of other work. All five found standstills that are too long (151 to 774 ms), two of them words that came late (1.2 and 1.6 s), and nothing else. Measured by the time that the page really had the processor, its longest piece of work is 16 ms, or 97 ms on a device six times slower. So the check has to be run once more on a quiet machine. The lock's own test: 14 of 14.

**Not tested:** a real graphics card, a real phone, Safari, the M2, the sound by ear. How long a real device waits at the loader isn't known either: here, on a software card with other work beside it, it was 4 to 12 seconds, and 20 at the busiest.
