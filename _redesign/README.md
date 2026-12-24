# Redesigns for pranavgarg.in

Twenty-five complete designs for this site. Each one covers the front page, the blog, every post and the 404 page, on desktop and phone. None of them is live: Jekyll skips folders that start with an underscore, so nothing in here is built or published.

## See one

    _redesign/_tools/preview.sh ink

Then open <http://localhost:4000>. It builds in a temporary folder and leaves this repo alone. You need Ruby and Bundler; the first run fetches the gems.

Add `?still` to an address to see a page at rest, with its opening animation finished.

## Use one

    _redesign/_tools/apply.sh ink

This puts the design in place in your working copy. It doesn't commit or push. Look at `git diff`, and commit when you're happy. The site goes live when that reaches `master`. The script won't run if you have other uncommitted changes, so undoing it is simple, and it prints how.

Only one design can be in place at a time. To try another, undo the first.

## The designs

| Folder | What it is | What a visitor can do |
|---|---|---|
| `ink` | Brush lettering in ink on wet paper. Scrolling washes each sheet away and the next one forms. | Stir the water, drop ink, save the last sheet as a picture |
| `atlas` | A relief map of everything on the site, with a search engine inside. Height is relevance. | Search, and climb to the passage it finds |
| `garden` | A raked sand garden with the name in moss. The light follows the visitor's clock. | Rake the sand, move the sun, turn on the sound |
| `crontab` | The name in loose bars, under a cron clock that reads the real time. It mends itself every minute. | Knock it apart |
| `stepwell` | A sandstone stepwell with the name and every section standing on its terraces. | Walk down to the water and touch it |
| `ferro` | The name in magnetic liquid, all spikes. It flows into a new shape for each section. | Use the pointer as a magnet |
| `kolam` | Rice-flour line patterns, poured as you scroll. | Tap between dots to change a pattern; it stays one line |
| `banknote` | Engraved lettering, portraits and rosettes, like a banknote. | Tilt it, read the small print with a loupe, find the hidden ink with a lamp |
| `powder` | A small world of falling sand, water and fire, where the name is wax. | Pour things, burn the name, watch it grow back |
| `popup` | A pop-up book, one spread for each section. | Turn pages, pull the paper tabs |
| `autoroute` | A circuit board whose copper is routed live between the sections. | Drag a chip and watch it find a new way round |
| `kinegram` | Four drawings cut into strips. A barred sheet slides over them and they move. | Drag or lift the sheet, or print one |
| `truck` | The painted backs of Indian lorries. Each section is one you catch up with and pass. | Sound the horn and the one in front gives way |
| `zoom` | One endless drawing. Scrolling goes into it, eight scenes deep, until it's back at the start. | Keep going |
| `town` | A small Bangalore, seen from above, where every building is a project. The light is Bangalore's, now. | Look round, go into a building, make it rain |
| `singularity` | A black hole bending a sky made of words from the site, by the real equations. | Drag it over the name |
| `shadow` | Leather shadow puppets behind a lamplit cloth, acting out each project. | Pick a puppet up by its rod |
| `marble` | A marble run down the whole page, through a machine for each section. | Drop marbles, move the yellow parts, follow one down |
| `morphogen` | Animal skins that grow, by the chemistry Turing proposed. Each section is a different animal. | Touch it and it grows, or wash it off |
| `anamorph` | Loose blocks that line up into words from one spot. | Move, and they come apart |
| `scope` | An oscilloscope. One beam draws everything, and the sound is the same signal. | Turn the knobs, draw on the screen, listen |
| `platformer` | A school notebook with a small person living in it. They can stand on every line of writing. | Run and jump, or just scroll |
| `caustic` | Sunlight through rippled glass, focused into words on a pink wall. The browser works out the glass. | Slide the glass, write your own word, download it to print in 3D |
| `planisphere` | A star wheel showing the real sky over each launch, talk and post. | Turn the hours |
| `colony` | A tour of a living ant colony, from the leaf trail down through the nest and up to the wedding flight. Seven species of ant, and every animal steers itself. | Scatter the name, follow one ant home, start a fight, milk an aphid, drop sugar |

## Good to know

- **Nothing to install.** The designs use no libraries or frameworks, except that `colony` uses three.js. A cut-down copy is in the folder with its licence, and `_src/three-lib.js` says how it was made. Lettering and pictures are drawn by code, except that `garden` and `crontab` use open-licensed fonts (licences are beside them) and your app icons.
- **Each one copes without its effects.** People who ask for less motion get a still version, and the text and links work without WebGL or JavaScript.
- **The page doesn't jump while it loads.** Each design's `_data/look.yml` says how its script takes over: `early` is the class put on the page before anything is painted, `gl` limits that to browsers with WebGL 2, and `hold` (`hold_inner` on the blog and posts) keeps the text back until the script has run, for 1.5 seconds at most. If you change a design so its script no longer sets heights, take `hold` out.
- **Your words are in one place.** `_base/_data/things.yml` holds the apps, talks and links for every design except `garden` and `crontab`, which have them in their own `index.html`. Copy that belongs to one design is in that design's `index.html`.
- **No email address appears** in any of them. They link to GitHub, LinkedIn and X.
- **Try it on your own phone and computer before choosing.** They were tested in Chromium without a graphics card, never in Safari or Firefox. `stepwell`, `shadow`, `singularity`, `morphogen`, `popup`, `kolam` and `colony` ask the most of the graphics card. `colony` lowers its own resolution when it runs slowly.
