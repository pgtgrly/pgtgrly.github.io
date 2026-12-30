/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The app that is being shown, as something that goes on in the works. toys/ works out what happens; here it is made of what
// there is in a leaf: sugar, green folk, glass, and the light itself, which is the hand, the magnet and the ball.
//
//   const m = model(app, { after: old, light });    `light`: there are fewer of everything
//   m.fit(place)          where the window and the belt are
//   m.step(dt, how far through the stop, how quickly)
//   m.draw(c, time)       on a canvas or with a pen
//   m.wish()              where it wants the light, or null, and whether the light has to be exactly there
//   m.tap(x, y), m.pull() somebody taps it, or pulls the lever
import { clamp, disc, eyes, figure, glow, line, oval, ring, slab, thin } from './draw.js';
import { LEAF as K } from './colours.js';
import { hexagon, worker } from './plant.js';
import { fetch } from './fetch.js';
import { font } from './faces.js';
import { draw as mark } from './marks.js';
import { bar, linear, radial } from './finish.js';
import { toyFor } from './toys/toy.js';
import { GUEST, HAND } from './toys/fall.js';
import { COIN, GATE } from './toys/crowd.js';
import { BALL, CRYSTAL, PADDLE, SHARD, TRAIL } from './toys/rim.js';

const COINS = ['#fff0a6', '#ffc23d', '#c97a1e'];
const SAND = ['#fff0a6', '#ff8cc4', '#6bf7ee', '#a6ee6a'];
const FOLK = 40; // how high a green one is at z = 1, with his hat
const GATES = ['+10', 'x3'];

export function model(app, { after = null, light = false, seed = 7 } = {}) {
  const toy = toyFor(app, { gates: GATES, start: 3, level: light ? 'light' : 'full', seed, after }),
    { name } = toy,
    room = { x: 0, y: 0, w: 1, h: 1 },
    at = (x, y) => [room.x + x * room.w, room.y + y * room.h];
  let window = null;
  const show = { fall, crowd, rim, grains }[name];
  const own = {
    toy,
    room,
    name,
    app,
    inside: name !== 'fall', // it goes on in the round window. Letters go on the belt
    fit({ board, r, walk, belt, spell, z }) {
      window = { x: board[0], y: board[1], r, z };
      if (name === 'fall') {
        const h = (belt - walk) / 0.77; // whoever drops them stands on the walkway
        Object.assign(room, { x: spell[0], y: belt - h, w: spell[1] - spell[0], h });
      } else {
        // the road comes from a little below the window, and so whoever is on it is larger
        const side = r * { rim: 2.02, crowd: 2.34 }[name] || r * 2,
          low = name === 'crowd' ? r * 0.88 : side / 2;
        Object.assign(room, { x: board[0] - side / 2, y: board[1] + low - side, w: side, h: side });
      }
      toy.fit([room.w, room.h]);
      if (name === 'grains') round(toy);
    },
    step(dt, progress, speed) {
      toy.go(progress, speed);
      toy.step(dt);
    },
    tap(x, y) {
      const u = (x - room.x) / room.w,
        v = (y - room.y) / room.h;
      if (
        own.inside
          ? Math.hypot(x - window.x, y - window.y) > window.r * 1.2
          : u < -0.1 || u > 1.1 || v < -0.2 || v > 1.2
      )
        return false;
      toy.tap(clamp(u), clamp(v));
      return true;
    },
    pull: () => toy.tap(0.5, name === 'grains' ? 0.92 : 0.45),
    wish() {
      const { force, bodies } = toy;
      if (name === 'crowd') return force?.what === 'magnet' ? { at: at(force.x, force.y) } : null;
      if (name === 'grains') return toy.pours[0] ? { at: at(toy.pours[0].x, toy.pours[0].y - 0.05) } : null;
      for (let i = 0; i < bodies.length; i += 8) {
        if (name === 'rim' && bodies[i + 4] === BALL)
          return { at: at(bodies[i], bodies[i + 1]), exact: true };
        if (name === 'fall' && bodies[i + 4] === HAND && bodies[i + 5] > 0.4)
          return { at: at(bodies[i], bodies[i + 1] - 0.16) };
      }
      return null;
    },
    // where it waits when there is nothing for it to do
    rest: (t) =>
      own.inside && [
        window.x + Math.sin(t * 0.5) * window.r * 0.62,
        window.y - (0.42 + 0.12 * Math.sin(t * 1.1)) * window.r,
      ],
    // what is loose near by flies to the magnet too: how strongly, and where
    get magnet() {
      const f = toy.force;
      return f?.what === 'magnet' ? { k: f.power, at: at(f.x, f.y) } : null;
    },
    // what it leaves behind for the next one, wherever that one has its room
    get leavings() {
      return {
        name,
        remains() {
          return toy.remains();
        },
      };
    },
    draw(c, time) {
      left(c);
      show(c, time);
    },
    // everything that can turn up, so that a pen has it in time
    all(c) {
      if (name === 'fall') {
        toy.letters.forEach((letter, i) => crate(c, letter, i >= toy.short, 0, 0, 40, 0));
        fizz(c, 0, 0, 60, 0, 0);
      } else if (name === 'crowd') {
        toy.step(1 / 60);
        for (let i = 0; i < 6; i++) folk(c, i, 0, 0, 30, 0, 0);
        for (let i = 0; i < toy.bodies.length; i += 8) {
          const g = toy.gates.find((q) => q.who === toy.who[i / 8]);
          if (g) gate(c, g, (g.wide * room.w) / (toy.bodies[i + 3] * room.h), 0, 0, 40);
        }
        hexagon(c, 0, 0, 9, COINS);
      } else if (name === 'rim') for (const cracked of [false, true]) crystal(c, 0, 0, 40, 0, cracked);
      own.draw(c, 0);
    },
  };

  // what the app before left lying here
  function left(c) {
    const b = toy.left;
    for (let i = 0; i < b.length; i += 8) {
      const [x, y] = at(b[i], b[i + 1]),
        size = b[i + 3] * room.h;
      if (size < 1) continue;
      if (toy.leftKind === 'crowd') folk(c, i / 8, x, y, size, b[i + 2], 0);
      else
        hexagon(
          c,
          x,
          y,
          size * 0.5,
          toy.leftKind === 'grains' ? [SAND[(i / 8) % 4], SAND[(i / 8) % 4], '#c97a1e'] : K.sugar,
          b[i + 2],
        );
    }
  }

  function fall(c, time) {
    const b = toy.bodies;
    for (let i = 0; i < b.length; i += 8) {
      const [x, y] = at(b[i], b[i + 1]),
        size = b[i + 3] * room.h,
        kind = b[i + 4],
        life = b[i + 5];
      if (kind === GUEST) fizz(c, x, y + size * 0.5, size * 1.9, b[i + 2], time);
      else if (kind !== HAND && size > 1) {
        crate(c, toy.letters[kind], kind >= toy.short, x, y, size, b[i + 2]);
        if (life > 0.05) glow(c, x, y, size * 0.62, '#fff3a6', { steps: 2, strength: 0.2 * life, far: 1.5 });
      }
    }
  }

  function crowd(c) {
    c.how?.({ lit: 0.7 });
    figure(c, 'road', [1.2, 1.12, 0, 0.1], road, room.x + room.w / 2, room.y + room.h / 2, room.w, {
      keep: 420,
    });
    const b = toy.bodies;
    c.how?.({ lit: 0.7, solid: 1, front: window.r * 0.2 });
    for (let i = 0; i < b.length; i += 8) {
      const [x, y] = at(b[i], b[i + 1]),
        size = b[i + 3] * room.h,
        kind = b[i + 4],
        who = toy.who[i / 8];
      if (kind === GATE) {
        const g = toy.gates.find((q) => q.who === who);
        if (!g) continue;
        gate(c, g, (g.wide * room.w) / size, x, y, size);
        if (b[i + 5] > 0.05)
          glow(c, x, y, size * 0.5, '#fff3a6', { steps: 2, strength: 0.3 * b[i + 5], far: 1.6 });
      } else if (kind === COIN) hexagon(c, x, y, size * 0.5, COINS, 0);
      else folk(c, who, x, y, size, b[i + 2], toy.age);
    }
    c.how?.({ lit: 1 });
  }

  function rim(c) {
    const { x, y, r } = window,
      b = toy.bodies,
      points = [];
    if (toy.mark) figure(c, `faint ${app.slug}`, [1, 1], (q) => faint(q, app), x, y, r * 1.1, { keep: 240 });
    ring(c, x, y, r * 0.93, r * 0.012, thin('#7ff0b8', 0.35 + 0.6 * toy.flash));
    if (toy.flash > 0.03)
      glow(c, x, y, r * 0.5, '#a6ee6a', { steps: 3, strength: 0.13 * toy.flash, far: 1.9 });
    if (toy.force)
      ring(
        c,
        ...at(toy.force.x, toy.force.y),
        toy.force.reach * room.h,
        r * 0.06,
        thin('#fff3a6', toy.force.power * 0.7),
      );
    for (let i = 0; i < b.length; i += 8) {
      const [px, py] = at(b[i], b[i + 1]),
        size = b[i + 3] * room.h,
        [angle, kind, life] = [b[i + 2], b[i + 4], b[i + 5]];
      if (size < 0.5) continue;
      if (kind === TRAIL || kind === BALL) points.push([px, py]);
      else if (kind === CRYSTAL) {
        c.how?.({ lit: 0.8, solid: 1, front: size });
        crystal(c, px, py, size, angle, life < 0.7);
        c.how?.({ lit: 1 });
      } else if (kind === SHARD) {
        c.globalAlpha = life;
        hexagon(c, px, py, size * 0.42, K.sugar, angle);
        c.globalAlpha = 1;
      } else if (kind === PADDLE)
        figure(c, 'paddle', [0.3, 0.95, 0.95], (q) => paddle(q, toy.paddle.half), x, y, r, {
          turn: angle,
          keep: 300,
        });
    }
    line(c, points.slice(0, 2), r * 0.02, thin('#ffd24a', 0.2));
    for (let i = 1; i < points.length; i++)
      line(
        c,
        [points[i - 1], points[i]],
        r * 0.05 * (0.2 + (0.8 * i) / points.length),
        thin('#ffd24a', (0.85 * i) / points.length),
      );
  }

  let bed = null; // the field as a small picture, a dot for each cell
  function grains(c, time) {
    const { x, y, r, z } = window,
      { cols, rows, field } = toy,
      b = toy.bodies;
    // the pipe that it comes out of
    const [mx, my] = at(toy.mouth + 0.16 * Math.sin(toy.age * 0.5) * Math.sin(toy.age * 0.13 + 1), 0);
    figure(c, 'spout', [1.1, 1.2], spout, mx, my - 2 * z, 40 * z, { keep: 90 });
    // he sat down to see where it comes from
    fetch(c, {
      x: x + r * 0.36,
      y: y + r * 0.74,
      size: r * 1.22,
      pose: 'sit',
      time,
      flip: true,
      glad: toy.moving > 60,
    });
    if (!bed || bed.cols !== cols || bed.rows !== rows) {
      const sheet = Object.assign(document.createElement('canvas'), { width: cols, height: rows }),
        q = sheet.getContext('2d');
      bed = { cols, rows, sheet, q, data: q.createImageData(cols, rows) };
    }
    const px = bed.data.data;
    for (let i = 0; i < field.length; i++) {
      const k = field[i],
        to = i * 4;
      if (!k || k > SAND.length) {
        px[to + 3] = 0;
        continue;
      }
      const tone = TONES[k - 1],
        shade = 0.84 + 0.16 * SPECKS[(i * 7 + (i >> 5)) & 255] + (field[i - cols] ? 0 : 0.12);
      px[to] = tone[0] * shade;
      px[to + 1] = tone[1] * shade;
      px[to + 2] = tone[2] * shade;
      px[to + 3] = 255;
    }
    if (c.stamp) c.stamp.picture(bed.data, room.x, room.y, room.w, room.h);
    else {
      bed.q.putImageData(bed.data, 0, 0);
      c.save();
      c.imageSmoothingEnabled = false;
      c.drawImage(bed.sheet, room.x, room.y, room.w, room.h);
      c.restore();
    }
    for (let i = 0; i < b.length; i += 8) {
      const [gx, gy] = at(b[i], b[i + 1]),
        g = b[i + 3] * room.h;
      slab(c, gx - g / 2, gy - g / 2, g, g * 1.3, 0, SAND[(b[i + 4] - 1) % SAND.length]);
    }
  }
  return own;
}

const TONES = SAND.map((k) => [1, 3, 5].map((i) => parseInt(k.slice(i, i + 2), 16)));
const SPECKS = Array.from({ length: 256 }, (_, i) => Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1);

// the window is round, so the sand has nowhere to go in the corners
function round(toy) {
  const { rows } = toy;
  for (let y = 0; y < rows; y++) {
    const v = (y + 0.5) / rows - 0.5,
      half = Math.sqrt(Math.max(0, 0.249 - v * v)),
      edge = 0.5 - half;
    if (edge <= 0.001) continue;
    toy.wall(0, y / rows + 1e-6, edge - 1e-6, 1 / rows - 2e-6);
    toy.wall(1 - edge + 1e-6, y / rows + 1e-6, edge, 1 / rows - 2e-6);
  }
}

function folk(c, i, x, y, high, turn, age) {
  // his feet are where he stands, and in the air he turns around his middle
  const z = high / FOLK,
    [s, k] = [Math.sin(turn), Math.cos(turn)];
  c.save();
  c.translate(x - s * high * 0.5, y + k * high * 0.5);
  c.rotate(turn);
  worker(c, 0, 0, z, i % 6, age * 1.5, { keep: 70 });
  c.restore();
}

export function crate(c, letter, late, x, y, size, turn) {
  figure(
    c,
    `crate ${letter} ${late}`,
    [1.08, 1.14, 0, 0.02],
    (q) => {
      // sugar: a glossy edge, a softly lit face, and light coming back from below
      bar(
        q,
        -0.5,
        -0.43,
        1,
        1,
        0.2,
        late ? ['#c97a1e', '#8a3f2a', '#ffb648'] : ['#c04f97', '#7a2a86', '#ff8cc4'],
      );
      bar(
        q,
        -0.5,
        -0.5,
        1,
        0.96,
        0.2,
        late ? ['#ffc23d', '#f08a2c', '#fff3b0'] : ['#ff8cc4', '#e2589f', '#ffe0f0'],
      );
      bar(
        q,
        -0.39,
        -0.4,
        0.78,
        0.74,
        0.14,
        late ? ['#fff0a6', '#ffcf5e', '#fffdf0'] : ['#fff2f9', '#ffc2e0', '#ffffff'],
      );
      slab(q, -0.36, -0.46, 0.4, 0.035, 0.02, 'rgba(255,255,255,.85)');
      q.fillStyle = '#2a0f4a';
      q.textAlign = 'center';
      q.textBaseline = 'middle';
      q.scale(0.01, 0.01); // no browser sets type less than a dot high
      q.font = font(62, 800);
      q.fillText(letter, 0, -2);
    },
    x,
    y,
    size,
    { turn, keep: 120 },
  );
}

// Fizz: a penguin in a hard hat who is in charge of dropping things. x, y is where he stands
function fizz(c, x, y, size, turn, time) {
  const flap = Math.floor(time * 5) % 2,
    blink = time % 4.1 > 3.95;
  figure(
    c,
    'fizz',
    [0.92, 1.16, 0, -0.5],
    (q, i) => {
      for (const side of [-1, 1])
        oval(
          q,
          side * 0.13,
          -0.02,
          0.13,
          0.045,
          linear(q, 0, -0.06, 0, 0.03, [0, '#ffc04a'], [1, '#e2632c']),
        );
      oval(
        q,
        0,
        -0.42,
        0.32,
        0.42,
        radial(q, -0.12, -0.62, 0, 0.62, [0, '#4a63b8'], [0.42, '#26326e'], [1, '#121640']),
      );
      oval(
        q,
        0.02,
        -0.36,
        0.235,
        0.33,
        radial(q, -0.04, -0.46, 0, 0.4, [0, '#ffffff'], [0.6, '#fff3e0'], [1, '#d9c2ea']),
      );
      for (const side of [-1, 1]) {
        q.save();
        q.translate(side * 0.28, -0.52);
        q.rotate(side * (i % 2 ? -0.95 : -0.45));
        oval(q, 0, 0.13, 0.075, 0.19, linear(q, -0.07, 0, 0.07, 0, [0, '#4f68c0'], [1, '#1b2458']));
        q.restore();
      }
      disc(q, 0.02, -0.68, 0.2, '#fff6e6');
      eyes(q, 0.02, -0.7, 0.036, 0.09, '#121a3c', i > 1 ? 4.2 : 0);
      oval(q, 0.02, -0.62, 0.075, 0.04, '#ff9a34');
      q.fillStyle = radial(q, -0.07, -0.95, 0, 0.27, [0, '#fff6b8'], [0.4, '#ffd447'], [1, '#f0922a']);
      q.beginPath();
      q.arc(0, -0.82, 0.2, Math.PI, 0);
      q.fill();
      bar(q, -0.25, -0.85, 0.52, 0.06, 0.03, ['#ffc23d', '#d9762a', '#fff0a6']);
      slab(q, -0.03, -1.03, 0.06, 0.2, 0.03, '#ffe89a');
    },
    x,
    y,
    size,
    { turn, keep: 170, pose: flap + 2 * blink, poses: 4 },
  );
}

// a wall with a hole that says what it does to you
function gate(c, { text, good }, wide, x, y, size) {
  figure(c, `gate ${text}`, [wide * 1.1, 1.5, 0, -0.1], (q) => panel(q, text, good, wide), x, y, size, {
    keep: 130,
  });
}
function panel(c, text, good, wide) {
  const [edge, dark, face] = good ? ['#7ff0b8', '#12805f', '#0c4a55'] : ['#ff9ab8', '#a83a5e', '#4a1f45'];
  c.globalAlpha = 0.72;
  bar(c, -wide / 2, -0.5, wide, 1, 0.08, [face, good ? '#062a3a' : '#2a0f36', good ? '#1c8a80' : '#8a3a6e']);
  c.globalAlpha = 1;
  for (const side of [-1, 1])
    bar(c, side * (wide / 2 - 0.05) - 0.06, -0.62, 0.12, 1.12, 0.05, [edge, dark, '#ffffff'], true);
  bar(c, -wide / 2 - 0.03, -0.75, wide + 0.06, 0.25, 0.1, [edge, dark, '#ffffff']);
  c.save();
  c.scale(0.01, 0.01);
  c.fillStyle = '#ffffff';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = font(66, 800);
  c.fillText(text, 0, 5);
  c.restore();
}

// the inside of a vein that they come running up. The room is 1 by 1 around 0, 0
function road(c) {
  const [top, near, far] = [-0.43, 1.16, 1 / 7],
    front = top + 0.93 * near;
  c.fillStyle = linear(c, 0, top + 0.93 * far, 0, front, [0, '#2f9f9a'], [0.35, '#15707a'], [1, '#0a3a4e']);
  c.beginPath();
  c.moveTo(-0.5 * far, top + 0.93 * far);
  c.lineTo(0.5 * far, top + 0.93 * far);
  c.lineTo(0.5 * near, front);
  c.lineTo(-0.5 * near, front);
  c.fill();
  for (let i = 0; i < 9; i++) {
    const k = 1 / (1 + 6 * (i / 9)),
      y = top + 0.93 * k;
    slab(c, -0.46 * k, y - 0.02 * k, 0.92 * k, 0.032 * k, 0.01, 'rgba(5,40,58,.4)');
    slab(c, -0.46 * k, y - 0.026 * k, 0.92 * k, 0.014 * k, 0.007, 'rgba(150,255,220,.3)');
  }
  for (const side of [-1, 1])
    line(
      c,
      [
        [side * 0.5 * far, top + 0.93 * far],
        [side * 0.49 * near, front],
      ],
      0.02,
      linear(c, 0, top + 0.93 * far, 0, front, [0, '#7ff0b8'], [1, '#2a9f8a']),
    );
}

function spout(c) {
  bar(c, -0.375, -0.55, 0.75, 1, 0.14, ['#8fb0ee', '#35479f', '#f0f8ff'], true);
  bar(c, -0.48, 0.25, 0.96, 0.28, 0.12, ['#5f7fd0', '#26307f', '#c8dcff'], true);
}

// half as wide as `half` says, on a ring one unit big
function paddle(c, half) {
  const arc = (r, width, colour, k = 1) => {
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(0, 0, r, -half * k, half * k);
    c.stroke();
  };
  arc(0.965, 0.085, '#0c5f58');
  arc(0.95, 0.074, radial(c, 0, 0, 0.91, 0.99, [0, '#c8ff9a'], [0.35, '#4fd46b'], [1, '#12805f']));
  arc(0.93, 0.018, '#f4ffc0', 0.86);
  bar(c, 0.965, -0.055, 0.11, 0.11, 0.03, ['#ffc23d', '#c97a1e', '#fff6c0']);
}

function crystal(c, x, y, size, turn, cracked) {
  figure(
    c,
    `crystal ${cracked}`,
    [1.2, 1.2],
    (q) => {
      hexagon(q, 0, 0, 0.5, ['#ffffff', '#ffd0e8', '#e58cc4']);
      if (!cracked) return;
      line(
        q,
        [
          [-0.34, -0.2],
          [-0.08, -0.04],
          [-0.14, 0.12],
          [0.16, 0.02],
          [0.32, 0.26],
        ],
        0.055,
        '#a83a7e',
      );
      line(
        q,
        [
          [-0.08, -0.04],
          [0.1, -0.36],
        ],
        0.045,
        '#a83a7e',
      );
    },
    x,
    y,
    size,
    { turn, keep: 90 },
  );
}

function faint(c, app) {
  c.fillStyle = 'rgba(143,176,238,.28)';
  mark(c, app, 0, 0, 1);
}
