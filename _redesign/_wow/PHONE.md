<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# What only a real phone and a Mac can tell

The machine that builds these worlds has no graphics card, no Safari and no ears. This page collects what it could not test. When something has been looked at, write the answer beside it.

## How to look

Finished worlds go live one by one. On the phone, open `pranavgarg.in/remix/worlds/<name>/`:

- pranavgarg.in/remix/worlds/sunbeam/
- pranavgarg.in/remix/worlds/heliostat/
- pranavgarg.in/remix/worlds/lanterns/
- pranavgarg.in/remix/worlds/firefly/
- pranavgarg.in/remix/worlds/typesetter/
- pranavgarg.in/remix/worlds/luthier/
- pranavgarg.in/remix/worlds/kintsugi/
- pranavgarg.in/remix/worlds/pneumatic/
- pranavgarg.in/remix/worlds/locks/
- pranavgarg.in/remix/worlds/nesting/
- pranavgarg.in/remix/worlds/ebru/
- pranavgarg.in/remix/worlds/funicular/
- pranavgarg.in/remix/worlds/safari/
- pranavgarg.in/remix/worlds/midway/
- pranavgarg.in/remix/worlds/aurora/
- pranavgarg.in/remix/worlds/patang/

`?quality=low` at the end of an address shows what a weak phone gets, `?quality=full` what a strong one gets. How long a picture takes, in a clone with Node 18 or newer, Ruby and Bundler:

```
_redesign/_tools/worlds time sunbeam heliostat          on the Mac
_redesign/_tools/worlds time --phone sunbeam heliostat  on a phone in the same wifi
```

## First of all

These answers change how the rest is made.

- [ ] **sunbeam, on a phone:** does it stay smooth from the Sun to the last sky? Does it look finished everywhere, or is there a place that looks poorer than the rest?
- [ ] **sunbeam, the way back:** press "Throw another" at the end. It should be back at the lit name in under five seconds, and stop at the first touch.
- [ ] **heliostat, on a phone:** is it smooth while the mirrors turn? Do the round spots read as sunlight, and are they crescents at the end?
- [ ] **The first guess:** does the phone get the right level by itself? The page's `<html>` says it: `data-level="full"`, `light` or `still`. Try it with a phone that is known to be slow, if there is one.
- [ ] **Stepping down:** with `?quality=full` on a slow phone, a world should change to its lighter picture after about two seconds, without a white or black screen in between.
- [ ] **Which of the two is the better one?** What it does well is what the others get too.

## For every rebuilt world

- [ ] The time a picture takes on a Mac and on a phone, at both levels.
- [ ] Safari on a Mac and on an iPhone, Firefox, Chrome on Android.
- [ ] The sounds and the music, by ear.
- [ ] After three minutes: does the phone get warm, and does it slow down?

## World by world

| World | Look at |
|---|---|
| sunbeam | the lever, which has a new sound. Taps along the way, which become galaxies in the last sky |
| heliostat | how the opening in the dark feels when somebody sees it for the first time. The moon's shadow running over the rock. After the apps the bulbs swim down the rock as a flock and climb the tower: does that stay smooth |
| lanterns | the first five seconds, from one flame to the name. Taking off with the boat: does it stay smooth among the big lanterns? The sea of clouds, at `?quality=full` and at `?quality=low`. Your red lantern: is it still with you in the morning? The apps as shadow plays. The music, by ear |
| firefly | the opening: the jar, the swarm, the dark, then the name flashed at once. Tap a slow beat: does the hill take it up? The way down through the leaves, does it stay smooth? The end, when valley, lake and stars write the name. The sound, by ear |
| typesetter | the opening: the ink roller, the iron coming down, the paper peeling off with threads of ink. Tap the wet ink. Fast scrolling through the press between two sheets, does it stay smooth? The falling letters. The drying room at the end. The sound of the press, by ear |
| luthier | the violin while it loads, then the blue sand that dances into the name. Knock on the wood. Through the sound hole and inside the violin: does it stay smooth? Does the sand run well at `?quality=full`? The notes and the bow, by ear |
| kintsugi | the plate that bursts at the start, in slow motion: does it stay smooth? Then the way down into the crack and along the river of gold, and the gold that writes the name at the end. Tap a piece. The crack and the gold, by ear |
| pneumatic | the horn that swallows the name and spits it out again, then the letters that squeeze through the brass pipe while you scroll: does it stay smooth in the glass drop with Fetch in it? Pinch the pipe. The pump and the pipe, by ear |
| locks | the door that swings open towards you when loading is done, then the name's key in the lock and the five doors: does it stay smooth on the way through each? Tap a pin, the wheel, the window, the cat. The clicks and the bolt, by ear |
| nesting | how long it takes to open on your phone (a weak one waits about 7 seconds in the counter), then the way down through the dolls, one inside the other: does it stay smooth? Tap a doll. The knocks, by ear |
| ebru | the loader's flower that opens into the ink. The opening: drops, the two on their beam, then the name. Scrolling through the comb and up under the roof: does it stay smooth? Tap the ink a few times at the start, then look for your drops on the sheet of paper at the very end. The apps in the pool. The noises of comb and paper, by ear |
| funicular | how long the words stand alone before the first picture comes. The meeting half way, with the clap and the rays: does it stay smooth while you scroll through it? The bell and the wheels, by ear |
| safari | how long it takes to open (a weak phone may wait), then the sunrise that turns into the herd running together into the name: does it stay smooth? The drive past the giraffe and through the river. At the end, can you read the name in the animals' eyes at once? The hooves and the car, by ear |
| midway | the ride that spins up and swings the letters open. The way down in the empty chair, past the horses and up the big wheel: does it stay smooth, also at `?quality=low`? Pull the brake, and tap at the end for one more turn. The organ, by ear |
| aurora | how long it takes to open, then the fox whose tail throws the lights up until they are the name. Down through the snow and under the ice with the whale: does it stay smooth? Tap the sky at the start: does the ray still stand at the end? The song of the whale, by ear |
| patang | the kite that falls towards you and is caught by one tug, then the way over the roofs and through the street of washing: does it stay smooth? Tap for a small kite and look for it at night. At the end, do you read the strings of lamps as the name the moment Botch pulls? The drum, by ear |
