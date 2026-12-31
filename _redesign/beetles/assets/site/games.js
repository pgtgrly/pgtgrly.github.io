/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The apps, played in the tray of the cabinet.
//   letters   beetles as square as tiles. When a word goes off, they open their cases and leave
//   a crowd   ants on a strip of paper, between two pins with a sign on them, and a magnet that is meant for the pins
//   a ball    what a dung beetle would be proud of, in a brass ring. The paddle is a pair of horns, the crystals are amber
//   sand      dust from a wing. Each layer has the colour of the one it came from
//
//   const g = games(kit, shop, full);
//   g.change(app);  g.step(dt, progress, speed, said);  g.tap(x, y);  g.put({ x, y, w, h, z }, t);
import { toyFor } from './toys/toy.js';
import { gather, grid, box, ball, lathe, peg, tube, pill, sheet, at, on, turn, tilt, roll, scaled, SHELL, METAL, PRINT, PAPER, GEM, DUST, LIGHT } from './forms.js'; // prettier-ignore
import { sin, cos, PI, TAU, max, min, abs, clip, ease } from './paintbox.js';
import { font } from './faces.js';

const INK = { dye: [0.1, 0.05, 0.06], gloss: 0.8 },
  BRASS = { kind: METAL, dye: [1, 0.77, 0.38], gloss: 0.8 };
export function games(kit, shop, full) {
  const { gl } = kit,
    CELL = full ? 128 : 64,
    make = (how, ...parts) => {
      const g = gather();
      for (const p of parts) g.put(...p);
      return shop.build(g, how);
    };
  let toy = null,
    kind = '',
    clock = 0,
    pull = [0, 1e9, 0],
    gone = [];
  // letters and signs: eight cells beside each other, and four signs below them
  const paper = Object.assign(document.createElement('canvas'), { width: CELL * 8, height: CELL * 2 }),
    c = paper.getContext('2d'),
    prints = kit.texture(false, gl.LINEAR),
    dust = kit.texture(false, gl.LINEAR);
  gl.bindTexture(gl.TEXTURE_2D, prints);
  gl.texStorage2D(gl.TEXTURE_2D, 3, gl.RGBA8, CELL * 8, CELL * 2);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  shop.pictures.pictures = prints;
  shop.pictures.dust = dust;
  let cells = [0, 0],
    grainy = null;

  /* ---- the pieces, one high each ---- */
  const hues = [0.42, 0.5, 0.36, 0.55, 0.3, 0.46, 0.6, 0.38];
  const half = (s, hue) =>
    make(
      {},
      [grid(8, 10, (u, v) => {
        const a = 1 - (1 - u) ** 1.0,
          q = (e) => max(0, 1 - e ** 8) ** 0.3;
        return [a * 0.485 + 0.006, (0.5 - v) * 0.97, 0.2 * q(a) * q(abs(v * 2 - 1)) - 0.03 * (u === 0 ? 1 : 0)];
      }, { flip: true, skin: (u, v) => [u, v * 2] }), scaled(s, 1, 1), { kind: SHELL, hue, gloss: 1, more: 0.1 }],
    ); // prettier-ignore
  const cases = hues.map((h) => [half(-1, h), half(1, h)]),
    plate = make({}, [box(0.98, 0.98, 0.18, 0.08), at(0, 0, -0.06), { kind: SHELL, hue: 0.12, gloss: 0.8 }],
      ...[-1, 1].flatMap((s) => [0.3, 0, -0.3].map((y) => [tube([[s * 0.4, y, -0.1], [s * 0.6, y + 0.05, -0.04], [s * 0.66, y - 0.06, -0.16]], 0.03, 5), at(0, 0, 0), INK]))), // prettier-ignore
    faces = hues.map((_, i) => make({ after: true, dim: false }, [sheet(0.8, 0.8, [i / 8, 0, (i + 1) / 8, 0.5]), at(0, 0, 0.22), { kind: PRINT, gloss: 0.4 }])), // prettier-ignore
    finger = make({ dim: false }, [pill(0.2, 0.42, 12, 0.24), at(0, 0, 0), { dye: [1, 0.86, 0.45], kind: LIGHT }], [pill(0.075, 0.5, 8), at(0, 0.46, 0), { dye: [1, 0.86, 0.45], kind: LIGHT }], ...[-0.17, 0.15, 0.27].map((x) => [pill(0.07, 0.2, 8), at(x, 0.42 - abs(x) * 0.3, 0.04), { dye: [1, 0.86, 0.45], kind: LIGHT }])); // prettier-ignore
  const guest = make({}, [ball(0.5, 16, 10), on(at(0, 0, 0), scaled(0.9, 1.1, 0.8)), { dye: [0.12, 0.15, 0.24], gloss: 0.8 }], [ball(0.38, 14, 9), on(at(0, -0.08, 0.16), scaled(0.9, 1.1, 0.8)), { dye: [0.98, 0.97, 0.92] }], ...[-1, 1].map((s) => [ball(0.075, 8, 6), at(s * 0.16, 0.26, 0.37), INK]), [ball(0.1, 8, 6), on(at(0, 0.14, 0.44), scaled(1.3, 0.7, 1.4)), { dye: [1, 0.55, 0.1] }]); // prettier-ignore
  // an ant from above, its head down: it runs towards us
  const ant = make(
    { dim: false },
    [
      ball(0.2, 9, 7),
      on(at(0, 0.3, 0.12), scaled(0.95, 1.35, 0.95)),
      { dye: [0.62, 0.16, 0.05], gloss: 0.95 },
    ],
    [ball(0.12, 8, 6), on(at(0, 0, 0.12), scaled(0.9, 1.3, 1)), { dye: [0.5, 0.12, 0.04], gloss: 0.9 }],
    [
      ball(0.16, 9, 7),
      on(at(0, -0.26, 0.13), scaled(1.05, 1, 0.9)),
      { dye: [0.62, 0.16, 0.05], gloss: 0.95 },
    ],
  );
  const legs = [0, 1].map(
    (k) =>
    make({ dim: false }, ...[-1, 1].flatMap((s) => [0.14, 0, -0.14].map((y, i) => { const f = ((i + (s > 0 ? 1 : 0) + k) % 2 ? 1 : -1) * 0.09; return [tube([[s * 0.08, y * 0.5, 0.1], [s * 0.26, y + f * 0.5, 0.2], [s * 0.4, y * 1.9 + f, 0]], 0.028, 4), at(0, 0, 0), INK]; }))), // prettier-ignore
  );
  const coin = make({ dim: false }, [peg(0.34, 0.1, 14, 0.03), tilt(PI / 2), { kind: METAL, dye: [1, 0.76, 0.26], gloss: 0.8 }]); // prettier-ignore
  const sign = [0, 1, 2, 3].map(
    (i) =>
    make({ dim: false },
      [box(1, 0.4, 0.05, 0.02), at(0, 0.86, 0), { kind: PAPER, dye: [0.99, 0.93, 0.78], gloss: 0.3 }],
      ...[-1, 1].flatMap((s) => [[peg(0.035, 1.1, 8), at(s * 0.5, 0, 0), BRASS], [ball(0.075, 10, 7), at(s * 0.5, 1.14, 0), BRASS]]),
    ), // prettier-ignore
  );
  const text = [0, 1, 2, 3].map((i) => make({ after: true, dim: false }, [sheet(0.8, 0.4, [i / 4, 0.5, (i + 1) / 4, 1]), at(0, 0.86, 0.03), { kind: PRINT, gloss: 0.2 }])); // prettier-ignore
  const magnet = make({}, [tube([[0.62, -0.55, 0], ...Array.from({ length: 17 }, (_, i) => [0.62 * cos((i / 16) * PI), 0.62 * sin((i / 16) * PI), 0]), [-0.62, -0.55, 0]], 0.23, 10, { up: [0, 0, 1] }), at(0, 0, 0), { dye: [0.9, 0.08, 0.05], gloss: 0.9 }], ...[-1, 1].map((s) => [peg(0.24, 0.34, 12, 0.08), at(s * 0.62, -0.86, 0), { kind: METAL, dye: [0.9, 0.92, 0.96], gloss: 0.7 }])); // prettier-ignore
  const ring = make(
    {},
    [tube(Array.from({ length: 64 }, (_, i) => [1.06 * sin((i / 64) * TAU), 1.06 * cos((i / 64) * TAU), 0]), 0.055, 9, { closed: true, up: [0, 0, 1] }), at(0, 0, 0.05), BRASS], // prettier-ignore
    [lathe([[1.1, 0], [1.1, 0.04], [0, 0.04]], 48), on(at(0, 0, -0.02), tilt(PI / 2)), { kind: SHELL, hue: 0.16, gloss: 1 }], // prettier-ignore
  );
  const dung = make({}, [ball(1, 20, 14), at(0, 0, 0), { kind: SHELL, hue: 0.36, gloss: 1, more: 0.5, tile: [4, 3], dye: (x, y) => [0.5 + 0.3 * sin(y * 9), 0.5, 0.5] }]), // prettier-ignore
    amber = make({ dim: false }, [ball(1, 14, 10, (x, y, z) => [x * (1 - 0.25 * y), y * 1.15, z * (1 - 0.25 * y)]), at(0, 0, 0), { kind: GEM, dye: [1, 0.62, 0.16], gloss: 1 }], [ball(0.3, 8, 6), on(at(0.05, -0.1, 0), scaled(1, 0.7, 0.7)), INK]), // prettier-ignore
    trail = make({ after: true, dim: false }, [
      ball(1, 10, 7),
      at(0, 0, 0),
      { dye: [0.4, 1, 0.8], kind: LIGHT },
    ]);
  // two horns that bend towards each other, their foot outside
  const horns = make({}, ...[-1, 1].map((s) => [tube(Array.from({ length: 12 }, (_, i) => { const t = i / 11; return [0.34 - 0.62 * t + 0.16 * sin(t * 5), s * (0.12 + 0.95 * sin(t * 2.0)), 0]; }), (v) => 0.17 * (1.12 - v), 9, { up: [0, 0, 1] }), at(0, 0, 0.1), { kind: SHELL, hue: 0.74, gloss: 1 }]), [ball(0.34, 14, 10), at(0.42, 0, 0.1), { kind: SHELL, hue: 0.62, gloss: 1 }]); // prettier-ignore
  const heap = make({ after: true, dim: false }, [sheet(1, 1), at(0, 0, 0), { kind: DUST, gloss: 0.6 }]),
    speck = make({ dim: false }, [ball(1, 6, 4), at(0, 0, 0), { kind: SHELL, hue: 0.4, gloss: 1 }]);

  function letter(word, x, y, wide, ink, high) {
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = font(CELL * high);
    c.fillText(word, (x + wide / 2) * CELL, (y + 0.5 + high * 0.33) * CELL);
  }
  const G = {
    get kind() {
      return kind;
    },
    change(next, h = 1) {
      if (!next) return void ((toy = null), (kind = ''));
      toy = toyFor(next, {
        room: [h, 1],
        level: full ? 'full' : 'light',
        seed: 7,
        start: 3,
        gates: ['+10', 'x3'],
      });
      kind = { pop: 'fall', attract: 'crowd', pour: 'grains' }[next.motion] ?? 'rim';
      gone = [];
      c.clearRect(0, 0, paper.width, paper.height);
      if (kind === 'fall')
        toy.letters.slice(0, 8).forEach((t, i) => t && letter(t, i, 0, 1, '#fff4d2', 0.92));
      if (kind === 'crowd') toy.gates.forEach((q, i) => i < 4 && letter(q.text, i * 2, 1, 2, q.good ? '#17653a' : '#9c1e12', 0.94)); // prettier-ignore
      if (kind === 'fall' || kind === 'crowd') {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, prints);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, paper);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    },
    fit: (w) => toy?.fit?.([w, 1]),
    settle: () => toy?.settle(),
    step(dt, progress, speed, said) {
      if (!toy) return;
      clock += dt;
      const before = kind === 'fall' ? toy.bodies.slice() : null;
      toy.go(progress, speed);
      toy.step(dt);
      for (const e of toy.events) {
        said(e.what, e.power);
        if (e.what === 'pop' && before)
          for (let i = 0; i < before.length; i += 8)
            if (before[i + 4] < 8) gone.push({ x: before[i], y: before[i + 1], size: before[i + 3], what: before[i + 4], t: 0, a: (i * 1.7) % 1 }); // prettier-ignore
      }
      for (const q of gone) q.t += dt;
      gone = gone.filter((q) => q.t < 1.5);
    },
    tap: (x, y) => toy?.tap(clip(x), clip(y)),
    // r: where the tray is, in front of the eye. z: how far its floor is
    put(r, t) {
      if (!toy) return;
      const b = toy.bodies,
        X = (x) => r.x + (x - 0.5) * r.w,
        Y = (y) => r.y + (0.5 - y) * r.h,
        H = r.h;
      if (kind === 'fall') {
        const tile = (m, what, open) => {
          shop.put(plate, m);
          for (const s of [-1, 1]) {
            const q = open ? on(m, at(0, 0.4, 0.1), roll(s * open * 0.9), turn(-s * open * 0.7), at(0, -0.4, -0.1)) : m; // prettier-ignore
            shop.put(cases[what][s > 0 ? 1 : 0], q);
          }
          if (!open) shop.put(faces[what], m);
        };
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            S = size * H * 0.96;
          if (what < 8) tile(on(at(X(x), Y(y), r.z + S * 0.35), roll(a), tilt(-0.08), scaled(S)), what, 0);
          else if (what === 8)
            shop.put(finger, on(at(X(x), Y(y) - S * 0.4, r.z + S), roll(a + 0.3), scaled(S)), [
              life,
              0.1,
              0,
              0,
            ]);
          else shop.put(guest, on(at(X(x), Y(y), r.z + S * 0.6), roll(a), scaled(S)));
        }
        for (const q of gone) {
          const k = ease(q.t / 1.5),
            S = q.size * H,
            m = on(at(X(q.x) + (q.a - 0.5) * k * r.w * 0.8, Y(q.y) + k * k * H * 1.6, r.z + S * 0.4 + k * 5), roll((0.5 - q.a) * k * 1.5), tilt(0.5 * k), scaled(S)); // prettier-ignore
          tile(m, q.what, min(1, q.t * 5) * (0.8 + 0.2 * sin(t * 40)));
          for (const s of [-1, 1])
            shop.wing(on(m, at(s * 0.1, 0.2, 0.1), scaled(s * 0.07, 0.07, 0.07), tilt(PI / 2)), [
              1,
              1,
              0.8 * sin(t * 44 + q.a * 9),
              0.9,
            ]);
        }
      } else if (kind === 'crowd') {
        // the tray is broader than their road, and we look at it more from above: what is far away doesn't get so small
        const seen = (x, y) => {
          const k = max(0.04, min(1.1, (y - 0.07) / 0.93)),
            f = k ** -0.42;
          return [X(0.5 + (x - 0.5) * f * 1.42), Y(0.07 + 0.93 * k ** 0.82), f];
        };
        toy.gates.forEach((q, i) => {
          if (i > 3 || q.far <= 0.02) return;
          const [x, y, k] = toy.at(q.side * 0.5, q.far),
            [px, py, f] = seen(x, y),
            m = on(at(px, py, r.z + 0.1 + (1 - q.far) * 0.8), tilt(-0.12), scaled(k * f * H * 0.56));
          shop.put(sign[i], m, [1, 0.08 + (q.lit || 0) * 0.5, 0, 0]);
          shop.put(text[i], m, [1, 0.08, 0, 0]);
        });
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, f] = seen(b[i], b[i + 1]),
            [a, size, what] = [b[i + 2], b[i + 3], b[i + 4]],
            S = size * f * H * 1.75;
          if (what === 0) {
            const m = on(at(x, y + S * 0.3, r.z + 0.15 + size * 6), roll(a), tilt(-0.35), scaled(S));
            shop.put(ant, m);
            shop.put(legs[Math.floor(clock * 14 + i) & 1], m);
          } else if (what === 1) shop.put(coin, on(at(x, y + S * 0.4, r.z + 0.3), turn(a), scaled(S * 0.8)));
        }
        // the magnet waits in its corner until it is wanted
        const to = toy.force ? [...seen(toy.force.x, toy.force.y).slice(0, 2), 0.2] : [X(0.1), Y(0.3), 0.115];
        pull = pull.map((v, i) => v + (to[i] - v) * 0.2);
        if (abs(pull[1] - Y(0.5)) > H) pull = to;
        shop.put(magnet, on(at(pull[0], pull[1] + H * 0.12, r.z + 1), roll(0.12 * sin(t * 1.7)), scaled(H * pull[2])), [1, 0.05, 0, 0]); // prettier-ignore
      } else if (kind === 'rim') {
        const { ring: q, paddle } = toy,
          R = q.r * H,
          mid = [X(q.x), Y(q.y)];
        shop.put(ring, on(at(mid[0], mid[1], r.z + 0.1), scaled(R)));
        for (let i = 0; i < b.length; i += 8) {
          const [x, y, a, size, what, life] = [b[i], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5]],
            S = size * H;
          if (what === 0) shop.put(dung, on(at(X(x), Y(y), r.z + S * 0.6 + 0.1), roll(-a), tilt(clock * 9), scaled(S * 0.62)), [1, 0.1, 0, 0]); // prettier-ignore
          else if (what === 1) shop.put(trail, on(at(X(x), Y(y), r.z + 0.2), scaled(S * 0.4 * life)), [0.4 * life, 0, 0, 0]);
          else if (what === 3) shop.put(amber, on(at(X(x), Y(y), r.z + S * 0.5 + 0.1), roll(i + (life < 0.75 ? 0.6 * sin(t * 30) * 0.2 : 0)), scaled(S * 0.6)), [1, 0.1 + (toy.flash ?? 0) * 0.5, 0, 0]); // prettier-ignore
          else if (what === 4) shop.put(amber, on(at(X(x), Y(y), r.z + 0.5 + 2 * sin(PI * life)), roll(a * 3), scaled(S * 0.5)), [1, 0.3, 0, 0]); // prettier-ignore
        }
        const A = paddle.angle;
        shop.put(horns, on(at(mid[0] + cos(A) * R * 1.02, mid[1] - sin(A) * R * 1.02, r.z + 0.25), roll(-A), scaled(R * paddle.half * 1.05))); // prettier-ignore
      } else {
        // the heap is a sheet: how much lies there, and of which layer
        const { cols, rows, field } = toy;
        if (cells[0] !== cols || cells[1] !== rows) {
          cells = [cols, rows];
          grainy = new Uint8Array(cols * rows * 4);
        }
        for (let i = 0; i < field.length; i++) {
          const v = field[i],
            here = v > 0 && v < 255;
          grainy[i * 4] = here ? 255 : 0;
          // an empty cell takes the hue of the one below it, so that no edge gets a colour of its own
          grainy[i * 4 + 1] = here ? (v * 53) % 256 : grainy[min(field.length - 1, i + cols) * 4 + 1];
          grainy[i * 4 + 3] = 255;
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, dust);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, grainy);
        shop.put(heap, on(at(r.x, r.y, r.z + 0.25), scaled(r.w, r.h, 1)), [1, 0.12, 0, 0]);
        for (let i = 0; i < b.length; i += 8)
          shop.put(speck, on(at(X(b[i]), Y(b[i + 1]), r.z + 0.4 + 0.3 * sin(i)), scaled(max(0.05, H * 0.008))), [1, 0.4, b[i + 4] * 0.207, 0]); // prettier-ignore
      }
    },
  };
  return G;
}
