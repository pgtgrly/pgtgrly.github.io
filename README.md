<!-- © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt -->
# pranavgarg.in

Pranav Garg’s personal site, blog and collection of interactive worlds. Jekyll builds the site on GitHub Pages. Changes on `master` are live.

- The front page lives in `index.html`. Its Game of Life is built from [the source](./_src/life.js).
- The posts, talks, apps and shared text live in [content](./content).
- [Remix](./_redesign/README.md) has its own build and checks. Edit the sources in `_redesign/` and run `_redesign/_tools/worlds put` to generate the published files.

## Home page

The Life simulation keeps the current grid in memory and draws the older generations from a circular buffer. The browser chooses a smaller board for slower hardware. Append `?quality=low` or `?quality=full` to the home page URL to check each setting. A phone still gets the smaller board at full quality. The choice lasts for that page only.

The rebuild command at the top of [_src/life.js](./_src/life.js) writes the public script. From the repository root, run `node _src/life.test.mjs` to check the rules and history. With the Remix browser tools installed, run `node _redesign/_tools/browser/life.mjs` to check loading, taps, pause and recovery when the graphics context is lost.

All rights reserved. See [LICENCE.txt](LICENCE.txt) for the terms and credits. The [original theme’s licence](licences/grayscale-theme.txt) is retained for earlier versions of the site.
