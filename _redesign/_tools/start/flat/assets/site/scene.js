/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is drawn: one picture for each stop, on one canvas. stage.js runs it and says where the visitor is.
//
// CHANGE FIRST: the way it is drawn. This is cut paper with a shadow under it. What else could make these pictures:
// ink, stitches, stamps, a printer that runs dry? Then what happens in them.
import { nameLines, write } from './kit/strokes.js';
import { stage } from './stage.js';
import { Crew } from './crew.js';
import { apps } from './apps.js';
import { COLOUR } from './colours.js';

/* ---- the name: loose letters ---- */
// Letters are lines from the kit, drawn thick. Each has its own place and swings back to it when it is touched.
function name(narrow) {
  const text = write(nameLines({ narrow, oneLine: !narrow }), { height: 1, gap: 0.34, lead: 1.5 });
  return {
    box: text.box,
    letters: text.letters.map((l, n) => ({
      lines: text.strokes
        .filter((_, i) => text.of[i] === n)
        .map((s) => s.map(([x, y]) => [x - l.x, y - l.y])),
      x: l.x,
      y: l.y,
      turn: 0,
      speed: 0,
    })),
  };
}

/* ---- the pictures: c is the canvas, `box` the part of it that no words cover ---- */
const PICTURES = [drawName, drawTalks, (c, box, s) => s.crew.draw(c, box), drawWriting, drawEnd];

function drawName(c, box, s) {
  const { letters, box: size } = s.name,
    unit = (s.name.unit = Math.min((box.w * 0.92) / size.w, (box.h * 0.6) / size.h));
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = unit * 0.24;
  c.strokeStyle = COLOUR.red;
  for (const l of letters) {
    l.sx = box.x + box.w / 2 + l.x * unit;
    l.sy = box.y + box.h / 2 - l.y * unit;
    c.save();
    c.translate(l.sx, l.sy);
    c.rotate(l.turn * 0.4);
    c.beginPath();
    for (const line of l.lines) line.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * unit, -y * unit));
    c.stroke();
    c.restore();
  }
}

// a piece of paper: points around the middle of the box, 1 is half its height
function piece(c, box, colour, points) {
  const k = Math.min(box.w, box.h) / 2;
  c.fillStyle = colour;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(box.x + box.w / 2 + x * k, box.y + box.h / 2 + y * k);
  c.fill();
}
const disc = (x, y, r, n = 40) =>
  Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 6.283), y + r * Math.sin((i / n) * 6.283)]);
const slab = (x, y, w, h, turn = 0) =>
  [
    [-w, -h],
    [w, -h],
    [w, h],
    [-w, h],
  ].map(([a, b]) => [
    x + a * Math.cos(turn) - b * Math.sin(turn),
    y + a * Math.sin(turn) + b * Math.cos(turn),
  ]);

function drawTalks(c, box) {
  piece(c, box, COLOUR.dark, slab(0, 0.35, 0.04, 0.5));
  piece(c, box, COLOUR.dark, slab(0, 0.86, 0.34, 0.05));
  piece(c, box, COLOUR.red, slab(0, -0.12, 0.13, 0.28));
  piece(c, box, COLOUR.blue, disc(0, -0.5, 0.26));
}

function drawWriting(c, box) {
  const colours = [COLOUR.blue, COLOUR.red, COLOUR.paper, COLOUR.yellow, COLOUR.dark];
  colours.forEach((colour, i) =>
    piece(
      c,
      box,
      colour,
      slab(
        [0, 0.06, -0.05, 0.03, -0.02][i],
        0.7 - i * 0.27,
        0.62 - i * 0.03,
        0.12,
        [0, 0.02, -0.03, 0.01, -0.05][i],
      ),
    ),
  );
}

function drawEnd(c, box) {
  piece(c, box, COLOUR.dark, slab(0, 0.2, 0.045, 0.75));
  [COLOUR.red, COLOUR.blue, COLOUR.yellow].forEach((colour, i) =>
    piece(c, box, colour, slab(i % 2 ? -0.24 : 0.24, -0.45 + i * 0.3, 0.42, 0.11, [0.04, -0.06, 0.03][i])),
  );
}

/* ---- and it runs ---- */
const world = stage({
  // one time, when the page opens and when the window changes
  size(s) {
    s.name = name(s.narrow);
    s.crew ??= new Crew();
  },
  // every frame. s.u is where the visitor is: 0 is the first stop, 1 the second, and in between on the way
  tick(s, dt) {
    for (const l of s.name.letters) {
      l.speed += (-l.turn * 40 - l.speed * 2) * dt;
      l.turn += l.speed * dt;
    }
    s.crew.tick(dt);
  },
  draw(s) {
    const near = Math.round(s.u);
    s.fill(COLOUR.sheets[near % COLOUR.sheets.length]);
    // the stop before and the one after lie beside this one, and the way there is a slide to the left
    for (const stop of [near - 1, near, near + 1]) {
      const x = (stop - s.u) * s.W;
      if (!PICTURES[stop] || Math.abs(x) >= s.W) continue;
      s.at(x, stop, PICTURES[stop]);
    }
  },
  tap(s, x, y) {
    if (s.u > 0.5) return;
    const near = s.name.letters
      .map((l) => [Math.hypot(l.sx - x, l.sy - y), l])
      .sort((a, b) => a[0] - b[0])[0];
    if (near && near[0] < s.name.unit) near[1].speed += x < near[1].sx ? 7 : -7;
  },
});

document.querySelector('[data-bang]').addEventListener('click', () => world.act(() => world.crew.bang()));
apps.on(() => world.act(() => world.crew.greet()));
