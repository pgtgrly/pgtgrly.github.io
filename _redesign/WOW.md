<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Every world wow, also on a weak phone

This is the plan for the next round on the 147 worlds at pranavgarg.in/remix, on how the apps appear in them and on their own pages, and on speed. It is written for a Claude Code session that has only this repo. It was made from `master` at `42a04c11` (29 December 2026). **[HANDOFF.md](HANDOFF.md) says what of it is done, what is half done and on which branch, and what PG has said since. Read it first.** Start from the newest `master`.

PG's own words:

- "the websites it came up with are no where near the wow that one made by claude is, I want you to go through them all and create a plan to make them all wow, infact the stuff it did for other apps look static too, so it all needs to be rethought, in addition to this we need way better optimisation so it works with potato phone too." (29 December)
- "we only need scrolling and tapping as a function interactive things like playing game can be done separately" and "The load time is bad, needs fixing, some places font is broken" (26 December)

## The answer in short

- **The bar** is ten tests of 0 to 2 points. Claude's 112 worlds average 11.4 of 20, Codex's 35 average 5.0. A world goes live again at 16 or more, with nothing at 0.
- **Verdicts:** 16 are there and need polish, 92 have the right world and lack their big moment, 39 are staged and drawn anew. None is thrown away.
- **Why Codex's worlds feel flat:** they are five flat pictures faded into each other, with no light, no depth, and Botch and Fetch as bystanders. The best drawings in them stay.
- **Why the apps look static:** each app is one icon outline, and pressing the arrow swaps the outline. Each app becomes a small working model that shows what it feels like to play.
- **Why weak phones fail:** a whole picture costs Claude's worlds about 11 thousandths of a second on an Apple M2, and a Redmi A7 is about 40 times slower at drawing. No setting closes that gap. Each world needs a light version with its own way to be striking, and a fair test that picks it.

## What to read

| File | What is in it | When |
|---|---|---|
| [HANDOFF.md](HANDOFF.md) | Where the work stands: what is live, half built and not started, known faults, how a world goes live, what PG has said | Before anything else |
| [_wow/SINCE.md](_wow/SINCE.md) | What changed in the repo since 26 December, and what to give back to Claude's worlds | First, if you built the early worlds |
| [_wow/BAR.md](_wow/BAR.md) | What wow means here: the ten tests, and why Sunbeam works | Before any world |
| [_wow/SPEED.md](_wow/SPEED.md) | The shared speed work, S0 to S9: cause, file, fix, test | Step 1 |
| [_wow/SHARED.md](_wow/SHARED.md) | The shared parts most worlds need, and how they fit together | Step 2 |
| [_wow/APPS.md](_wow/APPS.md) | The four apps as working models, in the worlds and on their own pages | Step 2 |
| [_wow/PHONE.md](_wow/PHONE.md) | What only a real phone and a Mac can tell, collected for whoever holds one | After step 2 |
| [_wow/ORDER.md](_wow/ORDER.md) | All 147 worlds in the order to build them, with score, size and what each needs | To pick the next one |
| [_wow/IDEAS.md](_wow/IDEAS.md) | One line for each world's idea, and which neighbours to keep apart | Before you change an idea |
| `_wow/worlds/<name>.md` | One page for each world: what it is now, the new idea stop by stop, the apps, the light version, files, tests | Only the one you build |

[README.md](README.md) says how the repo works and [MAKING.md](MAKING.md) has the rules every world keeps. Where this plan and MAKING.md differ, MAKING.md wins, except for the four changes listed in SHARED.md.

## The order of work

1. **The test that would have caught the four broken rules** (SINCE.md, part 1; the rules themselves are mended). Then **S0 to S3** in SPEED.md: the counter, the paper tiles, the fair test for weak phones, and weak phones get worlds they can run. Small, and every visitor feels them.
2. **The first two worlds: sunbeam and heliostat.** Build the shared parts `levels`, `ahead`, `toys`, `sheets`, `lamp`, `swarm` and `flight` for them, not before them and not for all 147 at once. **Then stop and let PG see both on a real phone.** The answer changes the rest.
3. **Four more: lanterns, garden, pneumatic, nesting.** They bring in `grid`, `softname` and the baking tool. After these six all shared parts exist and have been used at least once.
4. **The rest of the speed work,** S4 to S9, and the give-back list in SINCE.md. Both can run beside step 3, since they touch other files.
5. **The twelve waves** in ORDER.md, about twelve worlds each, Codex's and Claude's mixed so that the site gets better evenly. One world is one folder, so several agents can work side by side.
6. **The app pages** (APPS.md, part 3), any time after the toys exist.

## How to build one world

1. Read its page in `_wow/worlds/`, then its folder. Open it with `worlds see <name>`.
2. Build the first three seconds and the big moment first, rough, at the light level. If that does not make you want to call somebody over, stop and change the staging, not the details.
3. Then the way between the stops, then the stops, then the tap and what it leaves, then the apps, then the full level.
4. Go through the tests at the end of its page. Run `worlds check <name>` and the counter from S0.
5. Look at every stop yourself on a phone size and a computer size, and half way between stops.
6. Score it with BAR.md, honestly, from pictures and not from what the code intends. Write the score, the date and what was not tested into its page, at the bottom. Under 16 it is not done.
7. New files get the licence line (`worlds notice <name>`). One commit for each world.

## Rules that do not bend

- **Scroll and tap only.** No dragging, holding, typing, tilting or hovering. A finger can scroll from anywhere on the screen.
- **Everything is made in code.** Something that takes long to work out may be worked out beforehand by the world's own code and kept as data. Its source stays in the world's `_src/`.
- **Nothing copies a known work or character**, brand or artist. Where a page says that a world "needs its own nature", change what it lists, all of it.
- **Words come from `content/`** and are readable at every stop: 13.5 px or more, 4.5 to 1. The name, the first line and the menu are there before the scene is.
- **Botch and Fetch are in every world** and cause things there.
- **No flashing** more than three times a second, and nothing that moves by itself for people who ask for less motion.
- **`master` is live.** Work on a branch of your own. PG has said what this rule waited for, on 30 December: "Dude keep pushing to main". So a world that passes its checks goes live, the way [HANDOFF.md](HANDOFF.md) describes. Never merge anything from before the history was rewritten on 26 December: start from a fresh clone, and a full one (`git fetch --unshallow` if it was made with `--depth`), because the pages point at older commits such as `0c1b145d`.
- **An end leads back to the top only on a tap.** Nobody is carried off while reading the last links.
- **Lists grow.** Pages say "three talks" and "five posts" because that is how many there are today. Build for one and for twelve.
- No email address in any file. No long dashes in anything a visitor reads.

## What a machine without a graphics card can and cannot tell

Pages, pictures at rest, counts and order can be checked on any machine: Chromium draws these worlds in software, slowly but correctly. **Speed, smoothness and heat cannot.** So each test in this plan is marked:

- **Here:** any machine. Counts, pictures, text, order of things, nothing compiled while scrolling, nothing drawn at rest.
- **Mac or phone:** needs a graphics card, a real phone or a person. Collect these and hand them to PG in one go: `worlds time` on PG's Mac, `worlds time --phone` with PG's phone on the same wifi.

If a test could not be run, write that on the world's page. Do not guess.

## What this plan rests on

All 147 worlds were measured on an M2 Mac in Chrome on 29 December. 109 were watched moving there, at phone and mostly also at computer size. The other 38 were judged from their code, their speed and pictures of 26 December: ORDER.md marks them with a star, and their scores are provisional, so look at them before you build. No real phone, no Safari and no Firefox was tested by anybody. Every number for the Redmi is worked out from benchmarks. On the pages, "script 1.7 / 3.9 ms" means the middle value and the slowest 5 percent.
