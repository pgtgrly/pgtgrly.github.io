<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# What only a real phone and a Mac can tell

The machine that builds these worlds has no graphics card, no Safari and no ears. This page collects what it could not test. When something has been looked at, write the answer beside it.

## How to look

In a clone of this branch, with Node 18 or newer, Ruby and Bundler:

```
_redesign/_tools/worlds see sunbeam          the Mac's browser opens, and a phone on the same wifi can use the address it prints
_redesign/_tools/worlds see heliostat
_redesign/_tools/worlds time sunbeam heliostat          how long a picture takes on the Mac
_redesign/_tools/worlds time --phone sunbeam heliostat  the same on a phone
```

`?quality=low` at the end of an address shows what a weak phone gets, `?quality=full` what a strong one gets.

## Before the other worlds are built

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
| heliostat | how the opening in the dark feels when somebody sees it for the first time. The moon's shadow running over the rock |
