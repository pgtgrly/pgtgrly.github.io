<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# joust

**Built anew from an empty folder on 30 December 2026.** Before that it was a red banner over two small knights, 4 of 20, and the name was read as "Pranau". Of the old world only its name and PG's words are left.

A joust is one enormous blow, and here nobody gets hit.

## The idea

**You are inside the helmet. The name is sunlight that comes in through its breathing holes, and through the slit a rider comes straight at you.**

- **While it loads:** the helmet has no slit yet. Somebody outside cuts one with a chisel, from the left to the right, and the day comes in behind it: a stand full of people, Fetch, a road between two fences, tents, and Botch with his arms up. When the last piece is gone, the same slit is in the same place in the first picture.
- **First seconds:** Botch looks in, lifts his hammer, and clang: a hole, and a ray of sun that you can see in the dust. Another. Each one comes sooner than the last, until a hundred and more holes read PRANAV GARG. Then he goes out of the way, and at the far end of the field somebody small is waiting on a horse.
- **On the way down:**
  - Between 1 and 2: you lean into the slit until the steel is only a frame. Your horse runs, he grows, his lance comes down, bang. Splinters fly past, the steel over the slit is bent in, and he is still in the saddle. So are you.
  - Stop 2, talks: you look aside at the people who shout. The words are on the cheek of the helmet, and the name lies beside them in points of sun.
  - Between: a rag goes over the slit. Botch is there, very near, and knocks the dent out. The helmet comes off, and for the first time there is no steel round the picture.
  - Stop 3, the studio: a striped tent with a forge. Botch works at the anvil, Fetch cannot get through the door with a lance across his mouth. The words are on painted shields, the apps on the second one.
  - Between: Botch blows a trumpet.
  - Stop 4, writing: evening on the field, and a cloth on a pole with the list of what was written.
  - Between: the last ride, against the low sun. This time it takes the helmet off you.
  - Stop 5: night. The helmet stands in the grass with a lantern in it. What came in through the holes in the morning goes out through them now: the name stands on the wall of a tent, large and gold.
- **A tap** on the steel makes one more hole, with its own ray. It is still there at the end, on the tent wall beside the name. A tap on the people makes them jump. A tap on the lantern makes it blaze, and the dog looks up.
- **The end:** "Put it on again" goes back to the morning.

## Three ideas that had nothing in common

1. **Inside the helmet.** Chosen: it is the only one where you are in it and do not look at it. The dark near your nose makes the field outside brighter than any field could be alone, and the holes are both the name and the lamp.
2. **A tapestry that is still being sewn, and the riders in it run into each other through the threads.** A fine picture, but flat until somebody comes close, and other worlds here are made of thread.
3. **The lance is ten metres long, and the page is a ride along it, from the hand to the tip.** Funny, and good between the stops. At the first glance it is a striped pole.

## The apps

On a shield in the tent, two hands wide.

- **fall** (Word Game Pop): letters on plates of tin.
- **crowd** (Magnet Mob): squires who run between two painted gates.
- **rim** (AFTERARC): a ball in a round shield, with jewels for crystals.
- **grains** (Drizzl): coloured sand that is poured and heaps up.

## How it is made

| File | What it does |
|---|---|
| `helmet.js` | Two shells of steel with the slit cut through, padding, rivets, and one sheet that knows where every hole is. The steel, the rays, the dust and the tent at night all ask that sheet |
| `letters.js` | The name as single holes, evenly apart. Any name works |
| `path.js`, `eye.js`, `hours.js` | Where the head is, where the eye is, and what the sun does, for every place on the page |
| `field.js`, `land.js`, `folk.js`, `flags.js` | Stands, fences, tents and a castle; grass, sand, hills and sky; the people; everything of cloth |
| `riders.js`, `crew.js` | A horse in armour with its knight, and Botch, Fetch and what they carry |
| `armoury.js`, `evening.js` | The tent with the forge, and the wall that catches the name |
| `boards.js`, `playing.js` | Shields and a cloth, as big as the words on them, and the toys |
| `film.js` | Glow, a lens that is sharp in one place, and the picture as film would keep it |

- **light:** one pass at 0.35 million dots. 627 people, a horse of 13,000 triangles, shadows that are drawn for every third picture, and nothing that lies behind the eye. The steel hides most of the field, so most of it is never painted.
- **full:** 1,141 people with shadows, 1,500 grains of dust, a real lens, glow.
- **still:** one picture for each place, the name is there from the start, and nothing moves by itself.

## Done when

**Here, on any machine**

- [x] The words on steel keep 4.5 to 1.
- [x] A hole made by a tap at the top is still there at the end.
- [x] The dent is there after the blow and gone after Botch.
- [ ] The counter (SPEED.md, S0) passes at the light level.
- [ ] `worlds check joust` finds nothing.

**On a Mac, a phone, or with a person**

- [ ] Somebody new says within five seconds that they are inside a helmet.
- [ ] It runs at 30 pictures a second on a weak phone at the light level.
- [ ] The bobbing makes nobody sick.
- [ ] The clang and the bang, by ear.
- [ ] Safari and Firefox.

## After building, 30 December 2026

| Opening | Name | Journey | Light | Depth | Alive | Tap | Payoff | Cast | Retell |
|---|---|---|---|---|---|---|---|---|---|
| 2 | 2 | 2 | 2 | 2 | 1 | 2 | 1 | 2 | 2 |

17 of 20, scored by its builder from pictures. Nobody else has scored it.

## Half built: where it stands, 31 December 2026

Rebuilt from the log of the session that made it, and checked on GitHub's machines. How that was done and how far it can be trusted is in `_redesign/HANDOFF.md` on `master`.

**What is there:** Complete from the first stop to the last, with a loader, an icon, a share picture and its builder's score of 17.

**What is left**

- **It is too heavy while it loads.** With a weak phone's speed the page stands still for 11 seconds, the longest of all rebuilt worlds (its builder counted 0.24 at best). Split what is made behind the loader into smaller steps, so that the page answers in between.
- Its whole-screen passes paint 0.71 million dots, a hair over the 0.7 allowed for weak phones. `light: true` is out of `look.yml` until `worlds count joust` passes on a quiet machine.

**What `worlds check` said, twice:** first no fault but that standstill, and the loader test `ok` fourteen times. Then, without `light: true`, a timeout on the phone, and 12 of 14 in the loader test: the button to skip and the case of a card that gives no 3D came too late. Scrolling and tapping passed.
