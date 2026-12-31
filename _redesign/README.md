<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# Redesigns for pranavgarg.in

147 complete worlds for this site, made so that each visit gets a different one. Each one is the whole site: the same words in its own place, with its own picture, lettering, sound and music. They are live at [pranavgarg.in/remix](https://pranavgarg.in/remix/), and the front page links there from the bio. They aren't published from here: Jekyll skips folders that start with an underscore, so a change in here is only published once you put it in place.

Some of them are being built again. [HANDOFF.md](HANDOFF.md) says which are done, which are half built and on which branch, what is broken, and how to go on.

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
| know if a world is light enough for a weak phone | `count mill`. It counts work, so it needs no graphics card |
| know if it got faster | `time --compare` |
| make one lighter | `shrink` to see what can go, `shrink mill --do` to do it |
| rest a world, or bring it back | `rest mill`, `wake mill` |
| say on new files that they're yours and may not be copied | `notice` |
| get my disk space back | `tidy` |
| put the site in place | `put`, then look at `git status` and commit |

`worlds help check` says more about any of them. Leave out the names and it does all worlds.

For a quick check of the shared controls, run these from the top of the repo with Chromium installed. The first three use tiny test pages. The last command needs a site built by `worlds check` or `worlds check --read`.

| Check | Command |
|---|---|
| Studio choices, including interrupted changes and reduced motion | `node _redesign/_tools/browser/selector.mjs` |
| Blog, Résumé and Studio as the opening row moves away and returns, including keyboard focus | `node _redesign/_tools/browser/menu-test.mjs` |
| Swipes in both directions, with and without a map blocking the centre | `node _redesign/_tools/browser/swipe-test.mjs` |
| How a page finds out how much a device can draw, and which worlds a weak phone gets | `node _redesign/_tools/browser/level.mjs` |
| Phone text shadows in each built world, the blog and a post | `node _redesign/_tools/browser/lettering.mjs` |
| The page stays put until its world is ready, and always opens. Give it the address of a built site and a world | `node _redesign/_tools/browser/loader-test.mjs http://… kabuto` |
| What a loader looks like on its way, in seconds | `node _redesign/_tools/browser/loader-look.mjs <built site> <folder> 390x844 0.1,0.4,0.7,0.98 kabuto` |
| The queue, the sheets and the lantern that draw for weak phones | `node _redesign/_tools/browser/stage-test.mjs` |
| The four apps as small working models, without a browser | `node --test _redesign/_tools/toys.test.mjs` |

Use `worlds check` for the scenes themselves. For timing on a Mac and a phone on the same Wi-Fi, the [Mac launcher](_tools/mac/start.sh) gives the full Terminal command. Its `--time` mode runs both passes and keeps the results on that Mac.

What it needs: Python 3, Ruby and Bundler for all of it. For anything that opens a browser, also [Node](https://nodejs.org) and, once, `cd _redesign/_tools && npm install && npx playwright install chromium`. For cutting typefaces, `pip3 install fonttools brotli`. When something is missing, the command says so and how to get it.

- **It works on a copy** in your temporary folder: at most five trial builds, about 60 MB each for the whole site. `worlds tidy` clears them. Only `new`, `font`, `picture`, `shrink --do`, `rest`, `wake`, `notice` and `put` change the repo, and none of them commits.
- **`check` finds faults**, and ends with an error if there are any. A slow world is not a fault: `time` marks it, and says how far over budget it is. The budgets are in `_tools/budgets.json`.
- **`time` needs a real screen and a graphics card.** Leave its window in front. The numbers are kept in `_tools/times.json`, so commit that file to compare later.
- **`count` is for weak phones.** It opens a world on a small, slow phone that isn't there and counts what it asks for: programs, pictures, dots and standstills. A world that is over no limit may say `light: true` in its `look.yml`. Weak phones get those worlds first, and from then on `worlds check` counts it as well. The limits are under `light` in `_tools/budgets.json`.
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
- `mark` is the app's picture: one outline on a square of 100 by 100, as in SVG. Each world makes it out of its own material. Give the path as the value of `d`, without the SVG tags. The top left corner is (0, 0). A disc stands in for a missing outline.
- `spell` is for a word game: pairs of words, a short one that grows into a longer one. Each world builds one pair in its scene. `guest: fizz` brings Fizz the penguin along. An app without them simply doesn't have those parts.

Changing the featured app also changes the picture. The card and its links, the scene and any controls for it follow the same selection. A visitor can still reach the word game and its letters wherever it is in the list. When there is one app it needs no arrows. With no apps the studio itself is still there.

The studio's robot and dog are Botch and Fetch. They belong to the studio, so they're in every world, drawn the way that world is drawn, and they stay when the apps change. To rename them, change `cast` in `site.yml`.

The big letters of your name are part of each picture, so they don't come from there. Lines about a world's own scene, like "Tap the bomb", are in that world's `index.html`. They're set apart on the page, small and with a sign in front, so nobody takes them for your words.

`worlds check` makes sure that nothing is left behind: it builds the site with every line changed and longer lists, and says which world still has an old word in it.

## Changing between worlds

Blog, Résumé and Studio stay within reach. When a world's own links leave the screen, `_base/_includes/exits.html` supplies one small line in that world's type. Leave a clear strip for it near an edge. Check the links at every stop on both a phone and a desktop. The two ways out of a world still appear on the first screen and among the links at the end.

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

`_data/look.yml` in each world says who it is: its title and line for `/remix/worlds/`, the colour of the browser's bar, the picture's description, which word pair it builds, how its apps change (`apps:`), what plays its music (`music:`) and which typeface loads first (`type:`). `name_first: true` shows the name in the world's own typeface on the loader; its ink, size and place are the `--first-…` lines in `site.css`. The loader itself is `_includes/loader.html`: see [The loader](MAKING.md#the-loader).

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
| `colony` | A tour of a living ant colony, from the leaf trail down through the nest and up to the wedding flight. | Tap a leaf letter to scatter the ants, sprinkle sugar or take the detour through five more colonies. |
| `shadow` | Leather puppets at night, lit by an oil lamp, with Botch on the drums and Fetch running for a light. | Tap the cloth to move the lamp. Make either puppet jump. |
| `popup` | A pop-up book on a desk under one lamp, spread by spread in cut paper. | Turn a page, press a paper tab or set the wheel spinning. |
| `singularity` | A fall into a black hole that bends light for real. | Drop another object into the black hole and compare the two clocks as you fall. |
| `morphogen` | A leopard, a chameleon, a pufferfish, a zebra and a snake whose patterns really grow. | Wash away a leopard’s spots with a tap, watch them grow back or change the colours. |
| `loom` | A hand loom that weaves the page as you scroll, cloth by cloth. | Snip a thread, wave to Botch and Fetch or change the motif on the cloth. |
| `marble` | A marble run whose rails spell your name. | Drop a marble onto the rails or shut the gate. |
| `stepwell` | A deep Indian stepwell whose walls spell the name. | Take the stairs to move the sun. Tap the water to move the lamplight. |
| `town` | A small city block seen from above, where the buildings spell your name. | Lift the roofs with a tap or hit the big sign. |
| `crontab` | A painted clock with little automatons that go off on your own time. | Tap the clock face to add a quarter of an hour, wind the key or return to the present. |
| `ferro` | A name made of magnetic liquid, standing in spikes beside a drop of the same stuff. | Pull the letters up with a tap, then switch off the magnet. |
| `clay` | A stop-motion film in seven built sets, shot in soft light: every pose is held, and the picture sharpens while it holds. | Squash a letter, pump the lamp or change the backdrop. |
| `planisphere` | The true night sky over each place and hour of a career, with Botch at a brass telescope and Fetch bringing stars down. | Turn the sky by scrolling. Join stars with taps and rub out the lines. |
| `murmur` | 20,000 starlings over a marsh, from afternoon to morning, who fly the name and copy Botch and Fetch as giants in the sky. | Tap the jetty to see which starlings copy you. Bring out the moon. |
| `scope` | One beam of light draws everything, and the sound is the same signal. | Hear each letter’s signal, change the channel and pulse the wave. |
| `powder` | One sheet of falling grains with real chemistry: the name in wood, ice, wax, sandstone, leaves and glass over a lake of lava, and chambers below that everything falls through. | Tap to pour a different material in each room. Start again with fresh sand. |
| `kinegram` | Plaster discs that come alive at the right speed. | Advance the print a notch, toss the coins or set the figures off together. |
| `fireworks` | A display over a river city, like a long exposure, with a crowd on the bank. | Tap the sky for a shell and the water for a splash. |
| `soap` | An old wash house in the early morning, where soap films hang in the window light with their colours worked out from the physics. | Tap to blow a bubble, pull the rings apart and dip them again. |
| `ascii` | A seaside place you walk through, typed live from your own blog. | Walk through the words by scrolling. Bring on the rain or switch to night. |
| `channels` | Eight live programmes on an old television, with a robot dog asleep on top. | Change channels, thump the set or degauss the screen. |
| `garden` | A raked garden through a whole year, with your name in the sand and a pond with a heron. | Call Fetch, tap the water or watch another year pass. |
| `origami` | A crane, a fox, a boat and a robot folded from a single sheet. | Fold the paper by scrolling. Flap the wings, twitch the ears or blow on the sail. |
| `fossil` | A dig in late sun, down through coloured layers of earth. The name is a skeleton. | Clear the rock, wake the fossil or bury it again. |
| `blink` | One room at night where nothing moves until you blink. Scrolling shuts your eyes. | Switch the lights on. Blink to see what moved. |
| `flaps` | A wall of thousands of split-flap cards in low sun, and the works behind it. | Tap the wall to send a wave across the letters or speed up the flaps. |
| `comic` | A printed comic that is alive, with your name as the cover logo. | Switch the four printing inks on and off and flip the print over. |
| `library` | Every book is one word of your blog. Scroll and they fly off the shelves to make the next picture. | Find a word in the blog, open a book or put the books back. |
| `tide` | A green valley where time moves like water, so every age is there at once. | Tap the valley to throw a stone into time, then scroll to bring on the next age. |
| `rainpane` | A fogged window over a rainy city street, with the site written on the glass by finger, until the sun comes up. | Fog the glass with a tap, open the window or leave crumbs on the sill. |
| `slime` | A living slime mould that has grown into the name. Fetch is its growing tip: put down an oat, he grows out of the nearest vein, runs for it, and his tail stays behind as the new vein. Botch, the orange mould, feeds him from a mug. Then you go down to its own height and it comes at you like a tide. | Offer oats, put down salt or send for another slime mould. |
| `kingdom` | Bare rock that builds itself into a kingdom while you watch, where the city wall is the name in stone. | Watch the island build up, pull the cart and try the next app on its plinth. |
| `exploded` | A watch that tells your time comes apart into two hundred parts, and goes back together, with Botch on the bomb and Fetch on the letter disc. | Take the watch apart, step through its parts one by one and put it back together. |
| `truck` | A drive behind painted Indian trucks, from desert through rain to night. | Scroll to the next truck or use the buttons to visit a particular one. |
| `glass` | One great stained-glass window in a dark stone hall. | Lift a pane out at the glazier’s bench. |
| `abyss` | The bottom of the sea in total darkness, where the name is a colony of living lights and something very large answers your lamp. | Aim the lamp with a tap and watch the shoal gather into the studio’s pictures. |
| `atlas` | A hand-shaded map on a table whose mountain ranges spell your name. | Send water down a mountainside, set off a volcano or ask for a surprise. |
| `banknote` | One engraved note, cut in live line work, with an octopus reaching through the name. | Print another note. Turn it over, fold it, crumple it or spill a drink. |
| `platformer` | A pencil figure on a sunlit desk, where the whole site is the level. | Follow the pencil trail, flip the enamel badge or try a different sketch on the phone. |
| `bricks` | One box of toy bricks by a window, rebuilt into every part of the site by Botch, with Fetch bringing what is missing. | Turn a model, sort its pieces or let Botch rebuild it from memory. |
| `kolam` | One unbroken line of rice flour that draws the whole site by lamplight, until the sun comes up on it. | Light a lamp, ask for a fresh pattern or wash the floor. |
| `newyork` | A walk from a wet dusk to a snowy dawn, with the site on the signs. | Walk the streets by scrolling, switch the lights or tap a city to call its train. |
| `timessquare` | Times Square at night after rain, where the giant screens light the street and the site is on them. | Knock a letter into the street or drop the ball. |
| `ink` | Ink in water and brush on wet paper, each page dissolving into the next. | Tap to drip ink and scroll to wash the paper. |
| `anamorph` | Hundreds of painted ladders, spoons and fish on threads in an old gymnasium, which line up into words only from the right spot. | Move down the hall by scrolling and watch the pieces line up. |
| `autoroute` | A working circuit board seen up close, with the name in gold. | Tap a wire to cut it, bridge the gap or overload the board. |
| `piano` | A player piano by candlelight: the page is the paper roll, and the tune is the holes that cross the bar. | Feed the paper through the piano, tap the keys to punch a tune and play it back. |
| `caustic` | Words made only of light, bent through glasses on a dark table. | Tap a glass to hear it ring or the patch of light to gather it up. |
| `kaleido` | Real mirrors and a cap full of jewels, cogs and letters. | Turn the tube by scrolling, make the figures wave and save the picture. |
| `spores` | A voyage over five seas of dry spores, with the name grown out of the first one. | Drop water into the sea, let the air back in or bring on the rain. |
| `culture` | The name grown in a glass dish as living colonies, then down the microscope and into the dark. | Turn the lights off to see what grows in the dark. |
| `zoom` | One long fall from a printed page into its own full stop, through a city, a theatre, a leaf and a cell, and back to the page. | Follow the picture inward, layer by layer. |
| `spray` | One brick wall that keeps getting painted over, from afternoon to a wet night to dawn. | Tap the wall for a dab of colour or open the separate paint page for a whole wall of your own. |
| `ruins` | A flooded dead city, many building traditions grown together, around a caged star that is nearly out. | Walk into the ruins and tap the star to wake it. |
| `trip` | An ordinary sunlit room that slowly stops behaving, then settles back slightly wrong. | Ripple the wallpaper, try the toys and calm the room down again. |
| `yarn` | One strand of wool, knitted into your name, a jumper, sock puppets and sheep. | Unravel the name or darn the hole. |
| `rivals` | A black cat and a white cat fight over a bomb, on a page split in two that flips every line where the halves meet. | Tap the line to alert the cats, cut the rope or pinch out the fuse. |
| `longcount` | The Maya calendar as a working stone machine, set to today. | Scroll through the calendar wheels and let the water in. |
| `doodles` | One sheet of squared paper with 4.7 million ballpoint doodles on it, every one different, that add up to something. | Tap a doodle for a closer look and return to the sheet. |
| `cola` | Inside a cold glass of cola, seen through a macro lens, with the name written in thousands of living bubbles. | Shake the drink, add ice or blow on it. |
| `air` | An empty page photographed so that the air itself shows. The name is warm wire, and all you see is the heat climbing off it. | Send a wave through the air with a tap, then change the colour filter. |
| `unseen` | Six flat printed plates. The name, the glow, the turning wheels and the colours are all made by your own eye. | Stop the movement or reveal the measurements behind the optical illusions. |
| `kitchen` | A photographed kitchen table that really cooks. The name is poured as batter and browns in the pan. | Flip breakfast, stir the soup, ring the bell and wipe down the table. |
| `cutthrough` | Flat coloured paper with shapes cut out of it, and a whole place behind every shape. The teapot is a storm at sea. | Put the two heads together, pour or open the door. |
| `pour` | A dark room, one red, and shapes you only see because something thick is running over them. | Tap to start a pour and decide when to take the word. |
| `erased` | One sheet of charcoal that is never swapped for a clean one. Everything that moves is rubbed out and drawn again, and the paper remembers. | Reveal what was rubbed out and save the drawing. |
| `walkers` | Jelly letters with muscles that have never walked. They work it out in your browser, by trying and falling over. | Change the ground under the letters, try lunar gravity or make them forget how to walk. |
| `loading` | The name is one bent glass tube, and it is the loading bar. As it fills, tiny people live their whole history inside it, one age per letter. | Tap the glass, look closer and scroll to fill it again. |
| `casino` | One long felt table after midnight, photographed close, with the name in clay chips. | Send a chip flying, throw the dice or look down from above. |
| `pointers` | Where mouse pointers live in the wild: a tidal flat, from a storm to the next sunrise. | Tap the shore to send the arrows into the air. |
| `asleep` | The page is the side of something enormous that is asleep. The name is combed into its fur, and you scroll past from tail to face, late afternoon to sunrise. | Tap the fur and watch a ripple travel across it. |
| `woods` | An autumn wood that slowly opens up over one day, then lets go. | Tap the bark or puffball and follow the forest from dawn to dusk. |
| `instant` | One second at a breakfast table, frozen by flash. | Run the second at full speed or switch on trails. |
| `latecolour` | A flat ink print whose colour cannot keep up with its line. | Shake the colours loose with a tap and let the cat catch the passing print. |
| `allsides` | One warm room photographed from a hundred places at once, cut into cards. | Look from one side and watch the sculpture come together. |
| `halflight` | A village square where the light decides the medium: photograph, pencil, gouache or blueprint. | Tap a drawing to shine the light on it. |
| `onelitre` | A white plaster town where only one litre of each colour exists. | Give colour to the fruit, mix the paints or return the colour to the town. |
| `varnish` | An old master painting of a modern desk, under brown varnish. | Lift some varnish with a tap and inspect the painting under four lamps. |
| `goldleaf` | An illuminated page you walk into, where far things are huge and near things fit in your hand. | Walk into the page and see distant figures grow larger. Change the studio’s seal. |
| `backstage` | A plain white page that is really a stage flat, held up by wooden stagehands. | Turn the page around, tug a rope and bring the set back to the front. |
| `exhibit` | You are the thing in the glass case. | Knock on the glass to gather a crowd. |
| `insideout` | A ball of cloth that turns itself inside out, through itself, with no cut and no crease. | Go inside the cloth and turn it to see how it fits together. |
| `overworld` | A journey across a 16-bit island with Fetch carrying Botch’s lamp. | Travel by scrolling, tap for a bark or light a lantern. |
| `daemons` | A first-person level from the early 90s, drawn by its own little renderer. Its map spells the name. | Walk through the scene by scrolling and bring up the map. |
| `mainframe` | The inside of a computer as 90s films imagined it, a night city of glass towers. | Follow the towers, light the street with a tap and pulse the sign. |
| `kabuto` | A dark room, one flame, and the name laced in silk into a suit of armour. | Loosen a cord, watch it tighten and blow out the light. |
| `outbreak` | An old computer whose loose windows write the name with their trails. It’s only a picture, and there’s a button to clean it up. | Close a window, let the outbreak loose or clean the screen. |
| `petrichor` | Rain on a dry stone floor brings up a pattern nobody could see before. | Pour water on a stone, turn the stones or search for another. |
| `wok` | Noodles and an omelette cooked at a night stall in slow motion, with the name thrown out of the pan as noodles. | Stretch the dough, add an egg and toss the pan. |
| `tether` | A hand-painted film about a robot and dog swinging between islands on one lead. | Tap Botch or Fetch to say hello. |
| `windhorse` | A scroll painting in ground stone and gold that wakes up where a wind horse passes, from cloud letters to a gorge of dragons. | Tap the sky to call the horse and watch what wakes in its path. |
| `torch` | A painted tomb seen by one flame, and somebody else is down there. | Bring the light closer by tapping the wall. |
| `carryon` | A suitcase as an airport X-ray sees it, the name packed out of its contents. | Turn the case, inspect its contents, change the material filter or stop the belt. |
| `fude` | A valley drawn with a brush that wakes up where you tap. | Tap the valley to start a bloom of ink. |
| `mountain` | A valley of dyed cloth lit from behind, with the name as its ridge, climbed from one dark morning to the next night. | Lift the cloth with a tap and see who is still awake. |
| `everygame` | One rally that never stops, drawn by ten kinds of game machine, from two white bars to traced light. | Scroll through the history of games, pause the action or set off the bomb. |
| `below` | A town that goes down and down, painted on sheets of glass one behind another, with the name waiting at the bottom behind every place. | Descend through the town and tap a shop window to tune the street. |
| `dominoes` | Almost sixty thousand dominoes on the floor of a sports hall in morning light: the name, a mosaic for each talk, a maze, walls that carry the blog titles, and the studio's picture. | Start the chain by scrolling, tap another stone or set them all up again. |
| `pinball` | A wooden 1970s pinball table built about one person, photographed with the glass off. | Send the ball down the table by scrolling or hit the bomb. |
| `cumulus` | The name as two rows of cumulus over a sea of cloud, from the end of the day into the night. | Fly through the clouds. Watch the flashes in the storm as the talks go by. |
| `groove` | A record on a turntable at night; scrolling drops you without a cut into one groove, where the walls are the page's own tune and the name is cut into them under a diamond needle. | Turn on sound to hear the record. Choose another sleeve from the crate. |
| `nighttrain` | A night on a sleeper train, seen through and around its window. | Clear a patch of wet glass, tap a passing wagon or switch the lamp off. |
| `greetings` | A rack of sunny postcards from a small lakeside town, each one painted live in old print inks. The town is very pleased you are looking. | Visit the lake through a letter or look at the next view through the telescope. |
| `quill` | Paper quilling under a low lamp: the name, a peacock, balloons, a hedge and the sea made of a few thousand coils, and one strip of paper that runs down the whole page. | Send a ripple through the paper with a tap and roll the coils up again. |
| `redline` | A line of lamps and a mirror make a name hang in red light inside a visor. | Wake the figures with a tap or pause the moving lights. |
| `naturalia` | A folio of natural history plates, engraved line by line and coloured by hand while you watch: the name in ten animals, talks as butterflies, posts as pressed plants. | Tap an animal to study it through the lens or burst the fruit. |
| `workshop` | The studio's own floating night island, grown into a village of ten little houses that spell the name. | Turn out a window or put the whole workshop to bed. |
| `taper` | The name cast as ten tall candles that burn down as you scroll, and what runs down becomes the next picture. | Tap a flame or light all the candles again. |
| `globes` | A snow globe maker’s workshop at night. Every other world sits in a globe of its own, and together they spell the name on the wall. | Take a globe down, go inside it and try the next one. |
| `foxtrot` | A cartoon short of about 1933: ink drawings dance in front of a real miniature town that turns as you scroll. The name is ten letters that find their hands and feet, jump off their board and line up in the street. | Kick the legs, change the number or run the cartoon faster. |
| `cave` | Paintings on real rock, lit by one fat lamp | Leave handprints in the lamplight and wash them off the rock. |
| `sunbeam` | One piece of sunlight on its way from the middle of the Sun to the edge of everything: a hundred thousand years to get out, eight minutes to Earth, then a leaf, a potato and somebody's head, in one move of the camera. | Send the light to a new spot with a tap or press a planet for applause. |

## Good to know

- Everything you see is drawn by code: pictures, lettering, textures and sound. The one outside piece is [three.js](https://threejs.org) (MIT), cut down to what's used, in `_kit/`. The studio's mark is the real one from damagedcronjob.com.
- Sound never plays until someone asks for it.
- With reduced motion on, every world is a still page. Without WebGL it is a plain page with all the words.
- The worlds were tested in Chromium on desktop and phone sizes, without a graphics card. They haven't been tried in Safari, in Firefox, on a real phone, or listened to.
- Studio wording comes from damagedcronjob.com. Word Game Pop is always part of the studio's section, never a section of its own.
