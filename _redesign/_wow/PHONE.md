<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# What only a real phone and a Mac can tell

The machine that builds these worlds has no graphics card, no Safari and no ears. This page collects what it could not test. When something has been looked at, write the answer beside it.

## How to look

Finished worlds go live one by one. On the phone, open `pranavgarg.in/remix/worlds/<name>/`:

- pranavgarg.in/remix/worlds/sunbeam/
- pranavgarg.in/remix/worlds/heliostat/
- pranavgarg.in/remix/worlds/lanterns/
- pranavgarg.in/remix/worlds/funicular/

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
<<<<<<< HEAD
| lanterns | the first five seconds, from one flame to the name. Taking off with the boat: does it stay smooth among the big lanterns? The sea of clouds, at `?quality=full` and at `?quality=low`. Your red lantern: is it still with you in the morning? The apps as shadow plays. The music, by ear |
=======
| lanterns | the shadows going round while you scroll: do they stay smooth? The ground tearing away near the end. A hole burnt with a tap, and finding it again from outside. The bells and the crackle of the flame, by ear |
| funicular | how long the words stand alone before the first picture comes. The meeting half way, with the clap and the rays: does it stay smooth while you scroll through it? The bell and the wheels, by ear |
>>>>>>> claude/worlds-next-round
