<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Handoff: where the redesign stands

31 December 2026. For whoever goes on, a person or a Claude Code session, with only this repo. Everything here was checked against the repo, the live site or a run of the checks that day, unless it says otherwise.

## In short

- 147 worlds are live, each behind a loader that holds the page until the world is ready. 112 are Claude's, 35 were made by Codex, and those 35 are being built again.
- Of the 35, **15 are live as rebuilds, 7 are half built on branches, 13 are not started.**
- Nine worlds lay only on the machine that was building them when its session stopped. They were rebuilt from its log, command by command, and are on GitHub now, one branch each.
- Two of the nine passed the checks and went live the same day: Aurora and Patang. The other seven wait on their branches.
- **What to do next:** Joust, Cinema, Koi, Beetles and Foundry are complete and need only the points in the table below. Then Slalom and Caldera, then the 13. After that, or whenever PG says so, Funicular's loader.
- No world has been seen on a real phone but Ruins, and none in Safari or Firefox.

## Codex's 35 worlds

[_wow/ORDER.md](_wow/ORDER.md) has the order and each world's page the plan. The page of a rebuilt world says at its end what came out differently, its score and what nobody has tested.

**Live as rebuilds (15):** heliostat, lanterns, ebru, firefly, typesetter, luthier, kintsugi, pneumatic, locks, nesting, funicular, safari, midway, and since 31 December aurora and patang.

**Half built (7):** the branch is `claude/world-<name>`, with `master` as it was at `124f0e802` merged in. The world's page on its branch, `_wow/worlds/<name>.md`, says the same at its end, with more detail. What is live there until then is Codex's version.

| World | What is there | What is left | What `worlds check` said |
|---|---|---|---|
| joust | Complete, with loader, icon, share picture, and 17 of 20 from its builder | It is too heavy while it loads: 11 s of standstill with a weak phone's speed, and 0.71 million dots in whole-screen passes where 0.7 are allowed. Split what is made behind the loader into smaller steps, then check it on a quiet machine | It ran twice. First only that standstill, and the loader test `ok` fourteen times. Then a timeout on the phone, and 12 of 14: the button to skip and the case without 3D came too late |
| cinema | Complete, with loader, icon and share picture | **Flashes:** up to 6 a second in the worst patch on the way from stop 3 to 4, and 5 on the way back and on a fast ride from 0 to 1. Three is the most. First of all this. Then a score | 1 fault: a standstill of 0.7 s while loading on a weak phone. 1 warning |
| koi | Complete, with loader, icon, share picture, and 17 of 20 from its builder | Six lines at the studio stop are too faint on a computer, 4.2 to 4.4 where 4.5 is needed | those 6 faults. 2 warnings |
| beetles | Complete, with loader, icon and share picture | The menu at the first stop is too faint on a computer, 3.5 to 4.0. Three small ones on a phone, 4.4. The name comes later than one second. A score | those 9 faults. 2 warnings |
| foundry | Complete, with loader, icon and share picture | In a very big window the first line lies on the name. `og_alt` still says TODO. A score | those 2 faults. 2 warnings |
| slalom | The plan in code: scene, path, snow, slopes, crew, words, page | It has never run. It stops with `Cannot access 'breath' before initialization`: `scene.js` calls `start()` above the lines that define `breath` and `along`. Then looking, loader, icon, share picture, score | it doesn't start |
| caldera | A first sketch: sky, column of ash and light work | Name, mountain, sea and crew aren't in the picture. Loader, icon | 14 faults |

**Not started (13):** dirigible, peloton, orrery, gantry, regatta, transit, reef, ballpark, bonbon, orangery, cyanotype, badlands, mosaic. What is live there is still Codex's version. The next ones in ORDER.md that nobody has begun are dirigible and peloton.

### How far the branches can be trusted

- All 1,700 commands of the nine builders were run again in their old order, and what each printed was compared with the log. Of 121,000 lines 106,000 came out the same. The rest is what a machine says about itself: times, measurements, names of pictures, its own scripts. No line of a world's own files is among it, and the sizes in every listing agree.
- The typefaces were cut again with `worlds font` from the same sources. All that the log lists have the same size to the byte.
- `icon.png` and `og.jpg` come from a browser and can't be in a log. They were made again with `worlds icon` and `worlds picture`, so they show the same thing but are not the same files.
- What a builder saw in its pictures isn't in the log either. Its last words about a world are its own opinion of it. Look for yourself.

### How Aurora and Patang went live

- `worlds check` ran on GitHub's machines for all nine, and for 12 rebuilds that were live already, to compare. Eight of the nine live ones that are counted for weak phones have the same fault there: they stand still for 1 to 5 seconds while loading, where 0.3 are allowed. The machine that built them had counted 0.1 to 0.5 at best for the same worlds. So that figure from GitHub says little, and it was the only fault of Aurora and Patang.
- They got what Midway got: no `light: true` in `look.yml`. The check then doesn't count for a weak phone, and the site gives weak phones other worlds first. When `worlds count <name>` passes on a quiet machine, put the line back.
- After that `worlds check` found no fault in either, and the loader test said `ok` fourteen times for both.
- To take one back: `git log --oneline -- _redesign/aurora`, and revert the merge.

## The loaders and the shared parts

- **All 147 worlds are held** until they are ready: at most 20 seconds, with a button to skip after 8. How it works and how a loader is drawn is in [MAKING.md, "The loader"](MAKING.md#the-loader). Who drew which is in [_wow/LOADERS.md](_wow/LOADERS.md).
- **125 worlds have a loader of their own** (`_includes/loader.html`) on `master`. Ruins draws its own in its scene. The other 21 show the plain one, a PG that fills up: funicular, the seven half built and the 13 not started. Each gets its own with its rebuild. Joust, Cinema, Koi, Beetles and Foundry have theirs on their branches.
- **`claude/world-funicular`** holds the last thing that was being made: a loader for Funicular, and a change to the shared part of all worlds. It is in two commits:
  - **For all worlds:** `_base/_includes/name-first.html` (a sign that the page is alive keeps the loader closed for up to 8 seconds) and `_base/assets/site/surface.js` (the loader's bar goes back to the start when a scene begins).
  - **For Funicular:** its own loader, `name_first: true`, and changes in `drive.js` and `scene.js`.

  Its check on GitHub: the loader test says `ok` fourteen times. Two faults, a standstill of 2.8 s while loading on a weak phone and one performance warning in the console. **It isn't live, because the first commit touches all 147 worlds.** Before it goes to `master`, run `loader-test.mjs` over all of them.
- **The shared parts** in `_base/assets/site/stage/` and `toys/` are all there and used by live worlds: `levels`, `ahead`, `sheets`, `lamp`, `lantern`, `swarm`, `flight`, `grid`, `softname`, `card`, and the four toys. [_wow/SHARED.md](_wow/SHARED.md) says what each does. `bake`, the tool for working things out beforehand, was never made as a tool of its own; worlds that need it keep a script in `_src/`.

## Known faults

- **"Check the worlds" fails on every push to `master`,** and mails PG each time. There is one reason: four data files of Ruins (`baked/street.bin`, `baked/gate.bin`, `prints/wide.bin`, `prints/up.bin`), which the check doesn't accept as code. Whether it should is PG's question to answer. Everything else passes. Until then, read the log and see that it names only these four.
- **Funicular lets go of its loader too early** on a slow device: opened after 6.6 s, mountain there after 10.2 s. A test of 59 of the 147 worlds on the live site found no other like it. Banknote and Exhibit open before their scene is there as well, but at the 20 seconds after which every world opens. 88 worlds were not reached.
- **A weak phone gets 12 worlds first,** those that say `light: true` in `look.yml`. Five rebuilt ones aren't among them: Ebru, Lanterns, Midway, Aurora and Patang. Midway's longest standstill while scrolling was 159 ms, 9 over the limit. When `worlds count <name>` passes on a quiet machine, put the line in.
- **Slow to open on a weak machine:** Midway, Aurora, Nesting, Kintsugi and Firefly take 20 seconds or more when their scripts are held back for 4, on GitHub's machines.
- **Slow to open:** Varnish, Cumulus and Woods are the heaviest of all. Without a graphics card Varnish needed 131 seconds until everything was made and Cumulus 208, on 30 December. They open at the 20 seconds, before that.
- The faults that belong to more than one world are in [_wow/SINCE.md, part 5](_wow/SINCE.md). The test that would have caught the four broken rules (part 1) is still to write.

## How a world is built, checked and put live

1. **Build** in a folder of its own, one branch for each world, from the newest `master`. Read the world's page in `_wow/worlds/`, [_wow/BAR.md](_wow/BAR.md), [MAKING.md](MAKING.md), and the headers of the shared parts. PG allows going off the plan and throwing away all that Codex made. What stays is the world's name, the words from `content/` and the rules in MAKING.md.
2. **Look** at every stop and half way between two, on a phone and on a computer, at `?quality=low`, `full` and `still`. `?u=1.5&warm=40` holds a page at a place.
3. **Score** it with BAR.md from pictures: 16 of 20 or more, nothing at 0, Opening and Retell at 2, Journey or Payoff at 2. A builder's own score runs high: the first rebuilt Lanterns had 17 from its builder, and PG said that it didn't wow.
4. **Check** it:

   ```
   _redesign/_tools/worlds notice <name>
   _redesign/_tools/worlds icon <name>
   _redesign/_tools/worlds picture <name>
   _redesign/_tools/worlds check <name>
   _redesign/_tools/worlds count <name>
   cd _redesign && npm run format && npm run check
   ```

   And the loader, on a built site: `node _redesign/_tools/browser/loader-test.mjs <address> <name>` has to say `ok` fourteen times. The limits for a standstill only mean something on a machine that does nothing else: beside other work they are two to four times as long.
5. **Write down** in the world's page the score, the date and what nobody has tested, a line in [_wow/PHONE.md](_wow/PHONE.md), and its place in LOADERS.md.
6. **Put it live.** PG on 30 December: "Dude keep pushing to main". So a world that passes goes to `master` without asking:

   ```
   git fetch origin && git switch -c live origin/master
   git merge claude/world-<name>
   _redesign/_tools/worlds put
   cd _redesign && npm run format && npm run check && cd ..
   git add -A && git commit
   git push origin live:master
   ```

   Then wait for "pages build and deployment", and open `pranavgarg.in/remix/worlds/<name>/`. When the push is refused, fetch, merge and try again. Never force it.

What it needs is in [README.md](README.md). A machine without a graphics card can do all of it, slowly. Without Ruby or a browser, GitHub's own machines can: the branch `claude/handoff-tools` has workflows for it, and never touches `master`.

## Before you push

- `master` is the live site. Fetch first, and only ever add to it.
- Never merge anything from before the history was rewritten on 26 December 2026, and never push from a clone that is older than that. When in doubt, clone afresh.
- **The machine that built the nine may wake up again** with its own folders of these worlds, and push to `claude/worlds-next-round` or `master`. Its files are the originals, and may be a few edits ahead of the branches here. So fetch before you begin a world and again before you push, and look at `claude/worlds-next-round`. Whoever goes on from that machine compares its folder with `claude/world-<name>` first, and goes on from the one that has more, on one branch, not on both.
- The repo is public. Nothing private goes into a commit.
- A failed run on any branch mails PG. `[skip ci]` in the message of a commit to a branch keeps it quiet.
- About 70 branches named `claude/world-loaders-*` are left from tests of the loaders, and a few named `claude/handoff-*` from this handoff. They are harmless and can go. Keep `claude/handoff-tools` as long as somebody works without a browser: its two workflows run the checks (`jobs/worlds.json`) and write the live pages (`jobs/put.json`) on GitHub's machines.

## What PG has said about the look

In PG's own words, the newest first. They stand above the plan.

- "Also make the loading things look premium too, do not laze out man go the extra mile" (30 December)
- "Laterna is not making me go wow, you do it from ground up codex is not able to", about the first rebuilt Lanterns. It was then built again from an empty folder. PG hasn't said yet what they think of that one.
- "We should stop the scrolling until loading is done in all the worlds with a loading icon or bar in style of that world"
- About Ruins, the version for weak phones: "Dude ruins look so meh compared it to others". The full one: "Oh impressive, yes it is smooth just takes time to load"
- "Feel free to completely redo anything, codex worlds need to wow"
- "sunbeam needs way more polish, like it should look like kurgesagt, I also authorise you to go off plan if it means more wow"
- "the websites it came up with are no where near the wow that one made by claude is … we need way better optimisation so it works with potato phone too" (29 December)
- "we only need scrolling and tapping as a function interactive things like playing game can be done separately" and "The load time is bad, needs fixing, some places font is broken" (26 December)

What that came to for whoever builds: scale, something tiny next to something enormous. A place that lives by itself, not a picture that slides. The strongest thing in the first four seconds, and then it gets bigger. A light that changes completely on the way down. And a strong phone gets more than a weak one, not the same picture a little sharper.

## Waiting for PG

- Does Lanterns wow, and does it stay smooth when the boat takes off?
- Do Sunbeam and Heliostat run smoothly on the phone, and which is the better one?
- Which phone is it?
- May the check accept Ruins' four data files?

## What has never been tested

- Real phones: only Ruins, once, by PG. No time measured on any phone.
- Speed and heat with a real graphics card, for everything built since 30 December.
- Safari and Firefox, for all 147.
- Sound and music, by ear, for all rebuilt worlds.
- `_tools/browser/selector.mjs` since the loaders came, and a full `worlds check` of all 147 in one go.

[_wow/PHONE.md](_wow/PHONE.md) says world by world what to look at.
