<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Redesigns for pranavgarg.in

112 complete worlds for this site, made so that each visit gets a different one. Each one is the whole site: the same words in its own place, with its own picture, lettering, sound and music. They are live at [pranavgarg.in/remix](https://pranavgarg.in/remix/), and the front page and the rest of the site have nothing of them. They aren't published from here: Jekyll skips folders that start with an underscore, so a change in here is only published once you put it in place.

## Do things with the worlds

Everything is one command, and none of it needs an assistant. From the top of the repo:

    _redesign/_tools/worlds <what> [names]

| I want to… | Type this after `worlds` |
|---|---|
| see the site, here and on my phone | `see`, or `see blink` for one world |
| know how they all are | `list`, or `list --todo` for the ones that need something |
| add a world | `new mill`, `new mill --flat` without 3D, `new mill --like library` from another one |
| give it a typeface | `font mill "Vollkorn"` |
| take its picture for shared links | `picture mill` |
| give it an icon for browser tabs | draw PG its own way in `icon.svg`, then `icon mill` |
| know if I broke something | `check --changed`, or `check mill` |
| check everything | `check`. It takes a while; `check --read` takes a minute or two and leaves the browser out |
| know what is slow | `time`, or `time --phone` with a phone on the same wifi |
| know if it got faster | `time --compare` |
| make one lighter | `shrink` to see what can go, `shrink mill --do` to do it |
| rest a world, or bring it back | `rest mill`, `wake mill` |
| say on new files that they're yours and may not be copied | `notice` |
| get my disk space back | `tidy` |
| put the site in place | `put`, then look at `git status` and commit |

`worlds help check` says more about any of them. Leave out the names and it does all worlds.

To check the studio controls in isolation, run `node _redesign/_tools/browser/selector.mjs` from the repo root. It tries every change of words in Chromium, interrupts the change, checks the result and repeats with reduced motion. The scenes have their own checks in `worlds check`.

What it needs: Python 3, Ruby and Bundler for all of it. For anything that opens a browser, also [Node](https://nodejs.org) and, once, `cd _redesign/_tools && npm install && npx playwright install chromium`. For cutting typefaces, `pip3 install fonttools brotli`. When something is missing, the command says so and how to get it.

- **It works on a copy** in your temporary folder: at most five trial builds, about 60 MB each for the whole site. `worlds tidy` clears them. Only `new`, `font`, `picture`, `shrink --do`, `rest`, `wake`, `notice` and `put` change the repo, and none of them commits.
- **`check` finds faults**, and ends with an error if there are any. A slow world is not a fault: `time` marks it, and says how far over budget it is. The budgets are in `_tools/budgets.json`.
- **`time` needs a real screen and a graphics card.** Leave its window in front. The numbers are kept in `_tools/times.json`, so commit that file to compare later.
- **Scripts and styles are made smaller by themselves** when the site is put together: comments and spare spaces go. Line numbers stay, so an error that Analytics reports points at the right line of your file.
- **To make a good one,** read [MAKING.md](MAKING.md) first. It's short.

While looking around, here or on the live site, add `?look=blink` to `/remix/` to ask for one world. Add `?still` to see a page at rest, with its opening animation finished.

## Change what it says

All the words are in `content/`, and every world reads them from there. The front page has its own words, in `index.html` at the top of the repo.

| What | Where |
|---|---|
| Name, bio, job, links, the studio, the wording of shared links | `content/site.yml` |
| Blog posts | `content/_posts/`, one file each, named `YYYY-MM-DD-title.md`, with a `title:` and no `layout:` or `permalink:`. It gets its place in the blog, and a second one in the worlds' clothes |
| Talks | `content/_talks/`, one file each. The newest comes first |
| Apps | `content/_apps/`, one file each. Every world shows them all, and people move between them |
| Which app comes first | `studio: featured:` in `site.yml`, the name of its file |
| Which worlds are in rotation | `content/looks.yml`, one name per line. A `#` in front rests that world. `worlds rest` and `worlds wake` do it for you |

Edit, commit, push. GitHub Pages rebuilds and every world has the change. There is nothing to run.

### Apps

- **Add one:** copy a file in `content/_apps/` and change it. The newest `date` comes right after the featured one.
- **Feature another:** put its file name in `studio: featured:`.
- **Leave one out:** add `show: false` to its file. Lexora has that now.
- **When Word Game Pop comes out:** change `intro`, `when` and `link` in `content/_apps/word-game-pop.md`.
- `motion` is optional. It suggests how to move the pieces in the scene (`pop`, `attract`, `orbit` or `pour`). A world always has a way of its own to move them if the value is missing or unfamiliar.
- `mark` is the app's picture: one outline on a square of 100 by 100, as in SVG. Each world makes it out of its own material.
- `spell` is for a word game: pairs of words, a short one that grows into a longer one. Each world builds one pair in its scene. `guest: fizz` brings Fizz the penguin along. An app without them simply doesn't have those parts.

The studio's robot and dog are Botch and Fetch. They belong to the studio, so they're in every world, drawn the way that world is drawn, and they stay when the apps change. To rename them, change `cast` in `site.yml`.

The big letters of your name are part of each picture, so they don't come from there. Lines about a world's own scene, like "Tap the bomb", are in that world's `index.html`. They're set apart on the page, small and with a sign in front, so nobody takes them for your words.

`worlds check` makes sure that nothing is left behind: it builds the site with every line changed and longer lists, and says which world still has an old word in it.

## Changing between worlds

Nothing is fixed on the screen. Every world has the same two links in two places: small, at the top of its first screen, where they scroll away with it, and among the links at its end.

- **All worlds** opens `/remix/worlds/`: a picture of each world with a line about it, **Surprise me** for another one, how many you've seen so far, a mark on each of those, and a button that hides them.
- **Plain page** opens `/remix/plain/`: all the words on one orange page, with no pictures and nothing moving.

A choice lasts while someone goes around under `/remix/`, on the blog there too. Opening or reloading `/remix/` gives them a world they haven't seen. Someone who chose the plain page keeps it for the visit.

The names of the two links are in `content/site.yml` under `ways:`. The picture on `/remix/worlds/` is made from the world's `og.jpg`, and its title and line are the first two lines of its `_data/look.yml`. Where the links stand in a world, and their ink, are the `--exits-…` lines at the end of its `site.css`.

## Being found

When someone searches for your name, this is what the site does about it:

- `/remix/` is one page with one address. Search engines get it with your words on it and are never sent on to a world, and every world names `/remix/` as its original. So the worlds add up to one page instead of competing with each other. A post in the worlds' clothes names the ordinary post as its original.
- On `/remix/` your name comes first in the title, then what you do. Both are in `site.yml` under `search:`, with the description under `summary:`. The front page has its own in `index.html`.
- `/remix/` and the worlds carry data that says who you are, what you do, that you founded the studio, and which GitHub, LinkedIn and X accounts are yours.
- Old addresses pass their credit on to the new ones. The sitemap lists only pages whose home is here, so not the app pages that now live at damagedcronjob.com.
- `/remix/about/` answers the questions people type or ask an assistant, such as “Who is Pranav Garg?”, each in a sentence or two that makes sense by itself. The answers are in `site.yml` under `about:`. Keep them short and true, and change them when your job changes.
- ChatGPT, Claude, Perplexity and the others get the plain words too when they open your site for someone, not a world. `robots.txt` names them and lets them in.
- `llms.txt` is a short list of your pages for AI tools, and `llms-full.txt` has the text of every post. Both follow `content/`. Google says it doesn't use such files; they cost nothing, and some assistants read them.

What only you can do, most useful first:

1. Link to `https://pranavgarg.in` from every place that is already about you: your GitHub profile, LinkedIn, X, the footer of damagedcronjob.com, and your speaker pages for OpenSearchCon and RubyConf.
2. In [Google Search Console](https://search.google.com/search-console), ask for the front page to be indexed again after the change and send in `sitemap.xml`. The site is already verified there.
3. Put a photo of yourself in `img/` and its path in `search: photo:`. It helps tell people with the same name apart.
4. Add the site to [Bing Webmaster Tools](https://www.bing.com/webmasters) and send in `sitemap.xml` there. Copilot answers from Bing's index, and other assistants use it too.
5. Write now and then. A post with something people look for brings links, and links are what move a name up.

Nobody can promise first place. Other people have your name, and Google decides.

## What Google Analytics gets

The site keeps using the property you have. Each visit to `/remix/` counts once, under the world that visitor got. The front page and the ordinary blog only count their visits.

| In Analytics | What it is |
|---|---|
| Content group | The world. Compare worlds with it |
| `scroll_depth` | How far down people got: 25, 50, 75, 100 |
| `select_content` | A link they followed. The type is post, app, page or outside |
| `app_shown` | They moved on to another app |
| `worlds_seen` | They opened a world. The value is how many different ones they've seen so far |
| `pick_world` | They changed world themselves: which one they chose, or `another`, `plain` or `all` |
| `press`, `touch_scene` | They used a button, or touched the picture |
| `settled`, `speed` | How long the picture took to run smoothly, in milliseconds, and its frames a second |
| `exception`, `picture_lost` | Something broke, or the browser couldn't draw the picture |

Nothing anyone types is sent. To rest a world that runs badly: `worlds rest <name>`.

## Put it in place

    _redesign/_tools/worlds put

This puts the worlds in your working copy: `remix/`, `_includes/remix/`, the layout for posts in their clothes, `llms.txt`, `llms-full.txt` and `robots.txt`. It changes nothing in the front page, the blog, the posts or any other page. It doesn't commit or push. Look at `git status`, and commit when you're happy. The site goes live when that reaches `master`. The script won't run if you have other uncommitted changes, so undoing it is simple, and it prints how.

If you change a world in `_redesign/`, run it again. It never overwrites `content/`.

The worlds were the front page for one evening, on 26 December 2026, with addresses like `/looks/blink/`. Those pages still exist and send people on: `looks/`, `worlds/`, `plain/` and `about/` at the top of the repo hold nothing else. To make the worlds the front page again, look at commit 9a62cb4a.

## How a visit works

- `/remix/` picks a world the visitor hasn't seen each time they come to it from outside, reload it or type the address. When they have seen them all, the ones from longest ago come round again. The address stays `pranavgarg.in/remix/`.
- Links inside `/remix/`, and the back button, keep the world they're in.
- The blog under `/remix/blog/`, the posts there and the 404 page for `/remix/` wear the world of the visit, and reloading them doesn't change it. A visit ends when half an hour has passed without a page.
- What someone has seen is kept in their own browser and nowhere else.
- Each world also has its own address, such as `pranavgarg.in/remix/worlds/blink/`, for sharing that one.
- Search engines, link previews and people without JavaScript get a plain page at `/remix/` with all the same words.

## What a world is made of

A world is one folder in `_redesign/`. It's laid over two shared ones, so it only holds what is its own.

| Folder | What's in it |
|---|---|
| `_base/` | What every world shares: the page heads, the words, the studio's apps and how they change, the music, Analytics, the two links |
| `_kit/` | Tools for drawing: Botch and Fetch, shapes, light, letters. A world asks for it with `kit: true` |
| `yarn/` and the others | One world each: `index.html`, its scene in `assets/site/`, its typeface in `assets/site/type/`, its tune in `tune.js` |

`_data/look.yml` in each world says who it is: its title and line for `/remix/worlds/`, the colour of the browser's bar, the picture's description, which word pair it builds, how its apps change (`apps:`), what plays its music (`music:`) and which typeface loads first (`type:`). `name_first: true` shows the name in the world's own typeface until its scene has loaded; its ink, size and place are the `--first-…` lines in `site.css`.

- **Rest a world:** `worlds rest <name>`. Its own address keeps working.
- **Remove one for good:** delete its folder here and run `worlds put` again.
- **Add one:** `worlds new <name>`, and read [MAKING.md](MAKING.md).
- **Sound and music:** the instruments are in `_base/assets/site/sound/voices.js`, and `score.js` plays them from a tune written as chords and notes. In `look.yml`, `music: along` starts the tune with the world's own sound button. `music: alone` gives a world without one a **Sound on** button next to the two links.
- **Botch and Fetch:** `_kit/assets/site/kit/mascot.js` has them in the round, with joints and poses. A world passes its own material, or its own pieces, and every pose still works. `mascot-flat.js` draws them flat, and `mascot-sdf.js` is for worlds drawn in a shader.
- **Typefaces:** every world has its own. Many of the big letters were drawn for one world only. The text faces are free ones, kept in the world's folder with their licence, so nothing is fetched from anybody else.
- **The layout of the code:** run `npm install` once in `_redesign/`, then `npm run check` or `npm run format`.

## Whose it is

All rights reserved: nobody may copy, reproduce or reuse any of this without your written permission. `LICENCE.txt`, at the top of the repo, says it in full, and lists what belongs to other people: three.js, most typefaces, the old theme, the star figures.

- **Every file of yours says so at the top**, and so does every page, script and style that a visitor gets. Pictures, typefaces, JSON, and what search engines and AI tools read, like `robots.txt`, go without. `worlds notice --list` names them.
- **New files:** `worlds new` puts the line there. For files you add later, or after merging a branch that was made without it, run `worlds notice`. Running it again changes nothing. `worlds check` says when a file is without.
- **To change the wording,** edit `WORDS` in `_tools/lib/notice.py` and run `worlds notice` again.
- **Something from somebody else:** put its licence beside it, and add it to `WITHOUT` in the same file, so that it doesn't get your line.

## The worlds

| Name | What it is | What a visitor can do |
|---|---|---|
| `colony` | A tour of a living ant colony, from the leaf trail down through the nest and up to the wedding flight. | Scatter the name, follow one ant home, start a war, set off the bomb. |
| `shadow` | Leather puppets at night, lit by an oil lamp, with Botch on the drums and Fetch running for a light. | Your pointer is the lamp. Pick up the robot or the dog, poke the bomb, blow out the light. |
| `popup` | A pop-up book on a desk under one lamp, spread by spread in cut paper. | Turn pages by the corner, pull the bomb’s fuse, type on the paper typewriter. |
| `singularity` | A fall into a black hole that bends light for real. | Drag to look round, lower the bomb, read two clocks that disagree, and come out in negative. |
| `morphogen` | A leopard, a chameleon, a pufferfish, a zebra and a snake whose patterns really grow. | Stroke one and its pattern grows back, or wash it off. Light the fuse and every coat on the page changes. |
| `loom` | A hand loom that weaves the page as you scroll, cloth by cloth. | Pull or snip a thread, look through the pick glass, burn the cord and see it mended. |
| `marble` | A marble run whose rails spell your name. | Ride a marble, shut the gate, set off the bomb. |
| `stepwell` | A deep Indian stepwell whose walls spell the name. | Walk down through a year, move the sun across the letters, send the langurs about, throw bombs in the water. |
| `town` | A small city block seen from above, where the buildings spell your name. | Drag it, fly through it, lift a roof, make it rain, change the hour. |
| `crontab` | A painted clock with little automatons that go off on your own time. | Turn the minute hand, wind the key, pull a rope; ring the two on the roof; set off the bomb in the studio. |
| `ferro` | A name made of magnetic liquid, standing in spikes beside a drop of the same stuff. | Lean and pull the spikes, switch the magnet off, type a word, feed the drop, set off the bomb. |
| `clay` | A stop-motion film in seven built sets, shot in soft light: every pose is held, and the picture sharpens while it holds. | Scroll to run the film. Press your thumb into anything clay, squash the name's letters, send Fetch along the cellar, light the fuse, swap Botch's mouth. |
| `planisphere` | The true night sky over each place and hour of a career, with Botch at a brass telescope and Fetch bringing stars down. | Drag the sky, join two stars, call Fetch, tap the bomb. |
| `murmur` | 20,000 starlings over a marsh, from afternoon to morning, who fly the name and copy Botch and Fetch as giants in the sky. | Be the falcon, press Fetch and see who copies him, light the fuse, make him drop the sun, and give the birds a word to fly. |
| `scope` | One beam of light draws everything, and the sound is the same signal. | Turn the knobs, tap a letter to hear it, light the fuse, draw on the glass, play tennis against Botch. |
| `powder` | One sheet of falling grains with real chemistry: the name in wood, ice, wax, sandstone, leaves and glass over a lake of lava, and chambers below that everything falls through. | Pour sand, water, oil, lava, acid, seeds, powder, fire or frost anywhere, also on Botch and Fetch, who turn into it; tilt the page, light the fuse, wait for Fetch to dig up the late letters, and see at the bottom what you poured. |
| `kinegram` | Plaster discs that come alive at the right speed. | Drag, flick or hold one, change its speed, or switch the strobe off. Turn Botch and Fetch backwards, stop at either word, set the bombs off. |
| `fireworks` | A display over a river city, like a long exposure, with a crowd on the bank. | Type a word and it goes up. Tap for a shell, drag for a sparkler. |
| `soap` | An old wash house in the early morning, where soap films hang in the window light with their colours worked out from the physics. | Stir a film, blow a bubble, pull the rings apart. |
| `ascii` | A seaside place you walk through, typed live from your own blog. | Walk with W, A, S and D, read the walls, bring rain or night, follow the cat. |
| `channels` | Eight live programmes on an old television, with a robot dog asleep on top. | Change channel, thump the set, stroke Fetch, light the fuse. |
| `garden` | A raked garden through a whole year, with your name in the sand and a pond with a heron. | Rake it, and the seasons go by faster. Sit down, knock on the stone, find the cat. |
| `origami` | One square sheet that folds into a crane, a fox, a boat, a frog and a robot as you scroll. | Fold a corner yourself, make the frog jump, let Fetch pull Botch's head open, set off the bomb, turn the last sheet over. |
| `fossil` | A dig in late sun, down through coloured layers of earth. The name is a skeleton. | Brush and dig the sand away, wake the skeleton, light the old bomb, bury it all again. |
| `blink` | One room at night where nothing moves until you blink. Scrolling shuts your eyes. | Blink and see what moved, hold to keep your eyes shut, switch the lights on, leave the tab and come back. |
| `flaps` | A wall of thousands of split-flap cards in low sun, and the works behind it. | Type and the wall spells it, blow a hole in it, walk through and see Fetch turning it all in a treadwheel. |
| `comic` | A printed comic that is alive, with your name as the cover logo. | Knock the letters, pinch the fuse or let it burn, and see what it does to later panels. |
| `library` | Every book is one word of your blog. Scroll and they fly off the shelves to make the next picture. | Ask for any word and the books spell it. Light the fuse, find the secret door. |
| `tide` | A green valley where time moves like water, so every age is there at once. | Throw a stone in and watch the ages ripple. Set off the time bomb. |
| `rainpane` | A fogged window over a rainy city street, with the site written on the glass by finger, until the sun comes up. | Push the big drop until it runs, knock for Botch and Fetch, touch the sign, cheer on a racing drop. |
| `slime` | A living slime mould that has grown into the name. Fetch is its growing tip: put down an oat, he grows out of the nearest vein, runs for it, and his tail stays behind as the new vein. Botch, the orange mould, feeds him from a mug. Then you go down to its own height and it comes at you like a tide. | Feed it oats, salt it, cut its veins, send Fetch for an oat and get a bomb: everything sets into a honeycomb. |
| `kingdom` | Bare rock that builds itself into a kingdom while you watch, where the city wall is the name in stone. | Build houses that are still there next time, send a storm, call the dragon, light the bomb. |
| `exploded` | A watch that tells your time comes apart into two hundred parts, and goes back together, with Botch on the bomb and Fetch on the letter disc. | Scroll it apart, tap a part, tap Fetch to turn the disc, light the fuse, turn it over. |
| `truck` | A drive behind painted Indian trucks, from desert through rain to night. | Steer, overtake, sound the horn. |
| `glass` | One great stained-glass window in a dark stone hall. | Lift out panes and recolour them, move the sun, bring a storm, set off the bomb. |
| `abyss` | The bottom of the sea in total darkness, where the name is a colony of living lights and something very large answers your lamp. | Your pointer is the only torch. See who comes and who flees, set off the old mine, switch the lamp off. |
| `atlas` | A hand-shaded map on a table whose mountain ranges spell your name. | Type a word and it rises from the sea as land. Move the sun, pour rain, set off the volcano. |
| `banknote` | One engraved note, cut in live line work, with an octopus reaching through the name. | Turn it over, hold it to the lamp, fold it, crumple it, spill on it, light the fuse and the colours jump off their lines. |
| `platformer` | A pencil figure on a sunlit desk, where the whole site is the level. | Run, jump and swing with the keys or buttons, draw a line to walk on, or just scroll. |
| `bricks` | One box of toy bricks by a window, rebuilt into every part of the site by Botch, with Fetch bringing what is missing. | Pull bricks out and stack them, turn the whole model, tip it over, sort it, launch the rocket, set off the bomb and see what Botch builds from memory. |
| `kolam` | One unbroken line of rice flour that draws the whole site by lamplight, until the sun comes up on it. | Draw your own from dot to dot, light the lamps, wash the floor. Watch Botch and Fetch draw one together, ask for the next app and Fetch jumps through the picture, light the fuse and the dog comes back longer. |
| `newyork` | A walk from a wet dusk to a snowy dawn, with the site on the signs. | Drag to look round, honk at a cab, call a train, light the fuse and lose the power. |
| `timessquare` | Times Square at night after rain, where the giant screens light the street and the site is on them. | Type your name, knock the letters into the street, press and hold for a long exposure, drop the ball. |
| `ink` | Ink in water and brush on wet paper, each page dissolving into the next. | Scroll to wash, press to drip, drag to paint, keep a print. |
| `anamorph` | Hundreds of painted ladders, spoons and fish on threads in an old gymnasium, which line up into words only from the right spot. | Drag to walk round them, tap a thing to cut its thread, light the fuse, wave at Botch and Fetch, jump around on the floor plan, watch the sun write the name at the end. |
| `autoroute` | A working circuit board seen up close, with the name in gold. | Drag a part and its wires find a new way round, cut one, overload the bomb. |
| `piano` | A player piano by candlelight: the page is the paper roll, and the tune is the holes that cross the bar. | Play the keys, start the roll, light the fuse, call Fetch, punch a tune of your own and hear it played back. |
| `caustic` | Words made only of light, bent through glasses on a dark table. | Push and gather the light, ring the glasses, light the fuse, call Fetch. |
| `kaleido` | Real mirrors and a cap full of jewels, cogs and letters. | Turn it, catch a piece even by its reflection, choose what goes in. |
| `spores` | A voyage over five seas of dry spores, with the name grown out of the first one. | Steer the ship, let water fall and see what each sea does with it. |
| `culture` | The name grown in a glass dish as living colonies, then down the microscope and into the dark. | Spread five living colours, light the fuse, turn the lights off and touch what glows. |
| `zoom` | One long fall from a printed page into its own full stop, through a city, a theatre, a leaf and a cell, and back to the page. | Scroll or hold to fall in, set the bomb off, applaud the talks, send the ladybird off. |
| `spray` | One brick wall that keeps getting painted over, from afternoon to a wet night to dawn. | Pick a can and paint, peel back older layers, type letters onto the wall, light the fuse. Your paint is there next time. |
| `ruins` | A flooded dead city, many building traditions grown together, around a caged star that is nearly out. | Walk in, look around, hold the star to wake it and relight the city, light the fuse. |
| `trip` | An ordinary sunlit room that slowly stops behaving, then settles back slightly wrong. | Look at things to make them stranger, turn on the radio, light the bomb and turn the room inside out, or calm it down. |
| `yarn` | One strand of wool, knitted into your name, a jumper, sock puppets and sheep. | Pull the loose end and unravel your name, light the crochet bomb, darn the hole the moth made. |
| `rivals` | A black cat and a white cat fight over a bomb, on a page split in two that flips every line where the halves meet. | Pull the line, swat the bomb back, cut the rope, pinch out the fuse. |
| `longcount` | The Maya calendar as a working stone machine, set to today. | Drag a wheel to any day, give it your birthday, let the water in, light the bomb. |
| `doodles` | One sheet of squared paper with 4.7 million ballpoint doodles on it, every one different, that add up to something. | Tap any doodle to fly to it, search for a snail in a party hat, draw your own and watch the others copy it. |
| `cola` | Inside a cold glass of cola, seen through a macro lens, with the name written in thousands of living bubbles. | Scroll to drink it. Shake it, crack the ice, blow through the straw, light the fuse. |
| `air` | An empty page photographed so that the air itself shows. The name is warm wire, and all you see is the heat climbing off it. | Your pointer is a warm hand. Tap to snap your fingers, set off the bomb, switch on the colour filter. |
| `unseen` | Six flat printed plates. The name, the glow, the turning wheels and the colours are all made by your own eye. | Press Prove it on each one and watch the picture vanish. Stare at the dot for fifteen seconds. |
| `kitchen` | A photographed kitchen table that really cooks. The name is poured as batter and browns in the pan. | Flip the pancakes, light the chive, stir the soup, ring the bell. |
| `cutthrough` | Flat coloured paper with shapes cut out of it, and a whole place behind every shape. The teapot is a storm at sea. | Put your head through the name, light the bomb, pour the storm, put the two heads together. |
| `pour` | A dark room, one red, and shapes you only see because something thick is running over them. | Hold anywhere and it pours. Take CAT, or wait. |
| `erased` | One sheet of charcoal that is never swapped for a clean one. Everything that moves is rubbed out and drawn again, and the paper remembers. | Rub to find what was there before, draw on it, light the bomb, and keep your sheet at the end. |
| `walkers` | Jelly letters with muscles that have never walked. They work it out in your browser, by trying and falling over. | Watch the name get better. Pick a letter up. Make them forget. Give them ice, steps or the moon. |
| `loading` | The name is one bent glass tube, and it is the loading bar. As it fills, tiny people live their whole history inside it, one age per letter. | Scroll to fill it. Tap the glass and see what they make of it later. Hold to look closer. Let them out at 100%. |
| `casino` | One long felt table after midnight, photographed close, with the name in clay chips. | Push the chips about. Light the bomb in the roulette wheel. Flip and riffle the cards, throw the dice. |
| `pointers` | Where mouse pointers live in the wild: a tidal flat, from a storm to the next sunrise. | Move slowly and arrows follow you. Tap and all of them go up. Light the bomb, look through the search glasses. |
| `asleep` | The page is the side of something enormous that is asleep. The name is combed into its fur, and you scroll past from tail to face, late afternoon to sunrise. | Stroke it, light the fuse, point at a talk to see the dream, and be quiet enough that it opens one eye gently. |
| `woods` | An autumn wood that slowly opens up over one day, then lets go. | Put a hand on a tree, touch the puffball, read talks in log rings and posts on stones, find the leaf that falls up. |
| `instant` | One second at a breakfast table, frozen by flash. | Scroll time both ways, walk round the blast, play it at full speed. |
| `latecolour` | A flat ink print whose colour cannot keep up with its line. | Chase the bomb, pull the colours loose, let the cat catch it. |
| `allsides` | One warm room photographed from a hundred places at once, cut into cards. | Point to make the pieces agree, click one to see behind things, blow the picture apart. |
| `halflight` | A village square where the light decides the medium: photograph, pencil, gouache or blueprint. | Throw sunlight with a mirror, look for the cat that lives in the shade, light the fuse, wait for CATER. |
| `onelitre` | A white plaster town where only one litre of each colour exists. | Lift colour out of one thing and pour it into another, set off the bomb, stir and comb the letters. |
| `varnish` | An old master painting of a modern desk, under brown varnish. | Clean it with a swab, switch lamps, blow up the bomb. |
| `goldleaf` | An illuminated page you walk into, where far things are huge and near things fit in your hand. | Light the bomb that gilds CATER, watch a snail win a joust, pick a place from the hand. |
| `backstage` | A plain white page that is really a stage flat, held up by wooden stagehands. | Swing it round, tug ropes, drop letters, light the fuse, catch the crew out. |
| `exhibit` | You are the thing in the glass case. | Move to gather a crowd, keep still to lose it, knock on the glass, ride through five halls. |
| `insideout` | A ball of cloth that turns itself inside out, through itself, with no cut and no crease. | Scroll to turn it, drag to spin it, sew a thread round it, go inside, set off the bomb. |
| `overworld` | A 16-bit island map and its levels, played as Fetch the robot dog, carrying Botch’s lamp. | Walk the map, enter a place, dig, bark, race the fuse. |
| `daemons` | A first-person level from the early 90s, drawn by its own little renderer. Its map spells the name. | Scroll and it walks itself, or take over with the arrow keys or your thumbs. |
| `mainframe` | The inside of a computer as 90s films imagined it, a night city of glass towers. | Search every post by flying to it, repaint the city, light the fuse, wake Fetch. |
| `kabuto` | A dark room, one flame, and the name laced in silk into a suit of armour. | Carry the light, pull a cord, blow out the candle, type Botch or Fetch to call them. |
| `outbreak` | An old computer whose loose windows write the name with their trails. It’s only a picture, and there’s a button to clean it up. | Drag a window, set off the bomb, let it out of the jar. |
| `petrichor` | Rain on a dry stone floor brings up a pattern nobody could see before. | Pour water, search the marks, turn the stones, wake the tortoise. |
| `wok` | Noodles and an omelette cooked at a night stall in slow motion, with the name thrown out of the pan as noodles. | Pull a letter apart with chopsticks, pour in an egg, cut the omelette open, toss the wok, light the dumpling. |
| `tether` | A hand-painted platform game about a robot and a dog on one lead. | Scroll to watch them rebuild the name, or press an arrow key and play it yourself. |
| `windhorse` | A scroll painting in ground stone and gold that wakes up where a wind horse passes, from cloud letters to a gorge of dragons. | Be the wind he follows, open the dragons’ pearls, light the fuse in the meadow, bring him home to his flag. |
| `torch` | A painted tomb seen by one flame, and somebody else is down there. | Move the light, light the old lamps, hold it on a sign, light the wick, look twice. |
| `carryon` | A suitcase as an airport X-ray sees it, the name packed out of its contents. | Turn the case, see only soft, mixed or metal things, find the bug in the laptop, light the fuse, follow the bags out into daylight. |
| `fude` | A valley of brush strokes, grey until you paint it. | Hold and paint to wake the land: trees leaf out, water runs, birds take off. Draw a ring round the sun. |
| `mountain` | A valley of dyed cloth lit from behind, with the name as its ridge, climbed from one dark morning to the next night. | Lift the cloth, wake the windows, light the fuse under the kettle, throw colour at the top, go round again. |
| `everygame` | One rally that never stops, drawn by ten kinds of game machine, from two white bars to traced light. | Scroll and the next machine spreads from the ball when it is hit. Play the right-hand bat, light the bomb, watch Fetch bring back the ball, and see ten strips spell the name. |
| `below` | A town that goes down and down, painted on sheets of glass one behind another, with the name waiting at the bottom behind every place. | Scroll down and in, walk Botch and Fetch with the arrow keys or a tap, bring the lamp to the window that flickers, ring the bells, set off the bomb in the stove. |
| `dominoes` | Almost sixty thousand dominoes on the floor of a sports hall in morning light: the name, a mosaic for each talk, a maze, walls that carry the blog titles, and the studio's picture. | Scroll to run the wave along the line and back, press any stone to start another, press a wall to read it, light the fuse, press Botch or Fetch. |
| `pinball` | A wooden 1970s pinball table built about one person, photographed with the glass off. | Press an arrow key and play. Hit the bomb three times. Find the living lamp. |
| `cumulus` | The name as two rows of cumulus over a sea of cloud, from the end of the day into the night. | Scroll from the low sun to the stars, press Botch or Fetch, and light the fuse. |
| `groove` | A record on a turntable at night; scrolling drops you without a cut into one groove, where the walls are the page's own tune and the name is cut into them under a diamond needle. | Drag the record round, turn the sound on and scroll both ways, light the fuse and watch Botch tape the crack, flick through the box of singles. |
| `nighttrain` | A night on a sleeper train, seen through and around its window. | Write in the breath on the glass, touch wagons in the yard to light them, lift the lid in the dining car, and arrive at the sea. |
| `greetings` | A rack of sunny postcards from a small lakeside town, each one painted live in old print inks. The town is very pleased you are looking. | Hold the card to turn it over, look through the telescope, play with the bomb on the popcorn machine. |
| `quill` | Paper quilling under a low lamp: the name, a peacock, balloons, a hedge and the sea made of a few thousand coils, and one strip of paper that runs down the whole page. | Brush the coils, hold one down and let go, find the eye that looks back, light the bomb, touch the one coil that kept its colour. |
| `redline` | A visor world: the name and everything else hangs in red light with real depth, and all of it is one line of lamps and a mirror. | Slow the mirror until the picture falls apart into its one line. Press Botch or Fetch. Light the fuse. "Both eyes" gives two pictures to cross your eyes at. |
| `naturalia` | A folio of natural history plates, engraved line by line and coloured by hand while you watch: the name in ten animals, talks as butterflies, posts as pressed plants. | Take hold of a letter and turn it. Burst the fruit. Follow the newt to the end. |
| `workshop` | The studio's own floating night island, grown into a village of ten little houses that spell the name. | Put the windows out one by one, or all of them. Light the fuse and see who brings it back. Point the lamp, light a lantern for a post, sit on the jetty. |
| `taper` | The name cast as ten tall candles that burn down as you scroll, and what runs down becomes the next picture. | Lean in and the flames bend, sweep to blow them out, press the seals, set off the bomb candle, light them all again at the end. |
| `globes` | A snow globe maker’s workshop at night. Every other world sits in a globe of its own, and together they spell the name on the wall. | Brush the globes and it snows, take one down and shake it, send Fetch for another, light the fuse, go into the last globe. |
| `foxtrot` | A cartoon short of about 1933: ink drawings dance in front of a real miniature town that turns as you scroll. The name is ten letters that find their hands and feet, jump off their board and line up in the street. | Press a letter. Squirt the clock. Send for the next number. Run the film once more, faster. At the end, let the iris close. |
| `cave` | Paintings on real rock, lit by one fat lamp | Carry the lamp to make the animals run, set off the bomb, draw in wet clay, leave a hand on the wall |
| `sunbeam` | One piece of sunlight on its way from the middle of the Sun to the edge of everything: a hundred thousand years to get out, eight minutes to Earth, then a leaf, a potato and somebody's head, in one move of the camera. | Point, and the light goes there and Fetch goes after it. Bump the atoms about, make a planet clap, build the studio's apps out of sugar, light the fuse, wake a nerve cell, and have Botch throw another one at the end. |

## Good to know

- Everything you see is drawn by code: pictures, lettering, textures and sound. The one outside piece is [three.js](https://threejs.org) (MIT), cut down to what's used, in `_kit/`. The studio's mark is the real one from damagedcronjob.com.
- Sound never plays until someone asks for it.
- With reduced motion on, every world is a still page. Without WebGL it is a plain page with all the words.
- The worlds were tested in Chromium on desktop and phone sizes, without a graphics card. They haven't been tried in Safari, in Firefox, on a real phone, or listened to.
- Studio wording comes from damagedcronjob.com. Word Game Pop is always part of the studio's section, never a section of its own.
