// Every part of the watch, in its place. E says how far along the axis it goes when the watch is opened.
import * as T from './kit/three.min.js';
import words from './words.js';
import { TAU, mix, clamp, smin, smax, rng } from './kit/shape.js';
import { join, pipe, ball, at, drawn } from './kit/geo.js';
import { write, distance } from './kit/strokes.js';
import { bomb } from './kit/studio.js';
import { plate, round, spin, trace, disc, rod, teeth, wheel, pinion, coil, screw } from './metal.js';
import { M, finish, glass } from './finish.js';

const P2 = (d, a) => [Math.cos((a / 180) * Math.PI) * d, Math.sin((a / 180) * Math.PI) * d];
// where things turn, worked out from the teeth
const m1 = 0.1,
  m2 = ((80 + 10) * m1) / (75 + 10),
  m3 = 0.09,
  mb = 0.13,
  C = [0, 0],
  THIRD = P2(((80 + 10) / 2) * m1, 160),
  ESC = P2(((80 + 8) / 2) * m3, -66),
  BAR = P2(((78 + 12) / 2) * mb, 60),
  PAL = [ESC[0] - 1.62, ESC[1] - 2.0],
  BAL = [PAL[0] - 2.75, PAL[1] - 1.75],
  CROWNW = [8.3, 2.95],
  BOMB = [7.9, -7.5],
  MOON = [0, -12.3];
export const PLACES = { THIRD, ESC, BAR, PAL, BAL, BOMB, MOON };
export const SAY = {
  crystal: ['Crystal', 'The window. It keeps fingers off the hands.'],
  gasket: ['Gasket', 'Keeps the rain out.'],
  bezel: ['Bezel', 'Holds the crystal down.'],
  second: ['Second hand', 'Every minute, on the minute. The tail is an asterisk, as in * * * * *.'],
  minute: ['Minute hand', 'It’s showing your time.'],
  hour: ['Hour hand', 'It’s showing your time.'],
  cap: ['Cap', 'Hides the end of the post the hands sit on.'],
  letter: [
    'Letter',
    'One of ten. They stand on the glass, so the hands go under them and never cover the name.',
  ],
  marker: ['Hour marker', 'There’s none at six, because of the penguin.'],
  pip: ['Minute marker', 'One of the small ones.'],
  dial: ['Dial', 'All of the looks and none of the work.'],
  letters: ['Letter disc', 'Turns behind the dial. It has a word on it.'],
  more: ['The other letter disc', 'It has two letters, and takes its time.'],
  fizz: ['Fizz', `A penguin from ${words.studio.next.name}. Most watches have a moon here.`],
  hourwheel: ['Hour wheel, 40 teeth', 'One turn in twelve hours.'],
  minutewheel: ['Minute wheel, 36 teeth', 'Passes the time from the minutes to the hours.'],
  cannon: ['Cannon pinion, 12 teeth', 'Carries the minute hand.'],
  plate: ['Mainplate', 'Everything else is screwed to this.'],
  jewel: ['Ruby', 'A bearing that hardly wears.'],
  chaton: ['Ruby in a gold setting', 'A bearing that hardly wears.'],
  cap2: ['Shock spring', 'Lets the balance survive a knock.'],
  barrel: ['Barrel, 78 teeth', 'The mainspring is wound up inside.'],
  lid: ['Barrel lid', 'Snaps on, and stays on if you’re lucky.'],
  arbor: ['Barrel arbor', 'Winding turns this.'],
  mainspring: ['Mainspring', 'The only thing in here that pushes.'],
  center: ['Centre wheel, 80 teeth', 'One turn an hour.'],
  third: ['Third wheel, 75 teeth', 'Eight turns an hour.'],
  fourth: ['Fourth wheel, 80 teeth', 'One turn a minute.'],
  pinion: ['Pinion', 'A small gear with a big one driving it.'],
  staff: ['Staff', 'What a wheel turns on.'],
  escape: ['Escape wheel, 15 teeth', 'Stops and starts five times a second.'],
  fork: ['Pallet fork', 'This is the tick.'],
  stone: ['Pallet stone', 'Catches the escape wheel, lets it go, catches it again.'],
  balance: ['Balance wheel', 'Swings back and forth. Everything waits for it.'],
  timing: ['Timing screw', 'A quarter of a turn and the watch runs a little slower.'],
  hairspring: ['Hairspring', 'Breathes in and out with the balance.'],
  roller: ['Roller', 'Nudges the pallet fork as it goes by.'],
  impulse: ['Impulse jewel', 'The smallest ruby in here.'],
  regulator: ['Regulator', 'Faster this way, slower that way.'],
  stud: ['Stud', 'Holds the outer end of the hairspring.'],
  bridge: ['Bridge', 'Holds the top ends of the wheels. The stripes are called Geneva stripes.'],
  cock: ['Balance cock', 'A bridge with only one foot.'],
  screw: ['Screw', 'The blue comes from heat, not paint.'],
  ratchet: ['Ratchet wheel', 'Winds the barrel.'],
  crownwheel: ['Crown wheel', 'Turns winding round a corner.'],
  click: ['Click', 'The sound of winding. It only lets the wheel go one way.'],
  clickspring: ['Click spring', 'Keeps the click against its wheel.'],
  rotor: ['Rotor', 'Swings when your wrist does, and winds the spring.'],
  ball: ['Ball bearing', 'One of eleven that the rotor rolls on.'],
  race: ['Bearing', 'The rotor turns on this.'],
  holder: ['Movement ring', 'Fills the gap between the works and the case.'],
  clamp: ['Clamp', 'Holds the works in the case.'],
  case: ['Case', 'One piece of steel, with four lugs for the strap.'],
  stem: ['Stem', 'From the crown to the works.'],
  slide: ['Sliding pinion', 'Pull the crown and this moves over.'],
  crown: ['Crown', 'Wind it, or pull it out and set the time.'],
  back: ['Case back', 'The words are cut into the steel.'],
  window: ['Back crystal', 'So you can see the works without a screwdriver.'],
  strap: ['Strap', 'Padded, and stitched by hand, if a loop counts as a hand.'],
  bar: ['Spring bar', 'The part everybody loses.'],
  buckle: ['Buckle', 'You know this one.'],
  tongue: ['Buckle tongue', 'Goes through the holes.'],
  keeper: ['Keeper', 'Holds the end of the strap.'],
  jumper: ['Jumper', 'Makes the letter disc stop in the right place.'],
  foot: ['Dial foot', 'Pins the dial to the mainplate.'],
};
export function build(renderScale = 1) {
  const parts = [],
    group = new T.Group();
  let rank = 0;
  // kind, shapes, material, place, distance along the axis, and anything special
  const add = (kind, g, mat, [x, y, z], E, o = {}) => {
    g = Array.isArray(g) ? join(g) : g;
    const m = new T.Mesh(g, mat);
    m.castShadow = o.shadow !== false;
    m.receiveShadow = true;
    g.computeBoundingSphere();
    const p = {
      kind,
      mesh: m,
      home: new T.Vector3(x, y, z),
      E,
      out: o.out || [0, 0],
      front: E > 7,
      turn: o.turn || null,
      r: g.boundingSphere.radius,
      c: g.boundingSphere.center.clone(),
      id: parts.length,
      ...o.more,
    };
    m.userData.part = p;
    m.position.copy(p.home);
    parts.push(p);
    group.add(m);
    return p;
  };

  /* glass, bezel, hands */
  const dome = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    dome.push([17.45 * Math.cos((u * Math.PI) / 2), 5.3 + 1.25 * Math.sin((u * Math.PI) / 2) ** 1.0 * 1]);
  }
  const cg = spin([[17.45, 4.2], ...dome.map(([r, z]) => [r, z])], 96, 2);
  add('crystal', cg, glass(), [0, 0, 0], 106, { shadow: false, more: { glass: true } });
  add('gasket', at(new T.TorusGeometry(17.62, 0.16, 10, 120)), M.rubber(), [0, 0, 4.5], 96);
  add(
    'bezel',
    spin(
      [
        [17.6, 4.0],
        [20.25, 4.0],
        [20.42, 4.14],
        [20.42, 4.42],
        [20.2, 4.6],
        [20.05, 4.62],
        [19.98, 4.72],
        [19.35, 5.42],
        [18.9, 5.74],
        [18.45, 5.84],
        [18.1, 5.76],
        [17.78, 5.44],
        [17.6, 5.2],
        [17.6, 4.0],
      ],
      220,
      0.34,
    ),
    M.steel(),
    [0, 0, 0],
    86,
  );
  // hands: a thin leaf with its middle cut out
  const leaf = (len, w, tail, cut) => {
    const L = [],
      R = [];
    for (let i = 0; i <= 26; i++) {
      const u = i / 26,
        y = mix(-tail, len, u),
        k =
          y < 0
            ? 0.3 + (0.1 * Math.abs(y)) / tail
            : mix(0.3, 0, u) + Math.sin(Math.pow(clamp(y / len), 0.72) * Math.PI) ** 1.3 * (w - 0.1);
      L.push([-Math.max(0.035, k), y]);
      R.push([Math.max(0.035, k), y]);
    }
    const H = [];
    if (cut) {
      const a = [],
        b = [];
      for (let i = 0; i <= 18; i++) {
        const u = mix(0.17, 0.8, i / 18),
          k = Math.max(
            0.02,
            mix(0.3, 0, (u * len + tail) / (len + tail)) +
              Math.sin(Math.pow(u, 0.72) * Math.PI) ** 1.3 * (w - 0.1) -
              0.2,
          );
        a.push([-k, u * len]);
        b.push([k, u * len]);
      }
      H.push([...b, ...a.reverse()]);
    }
    return [[...R, ...L.reverse()], H];
  };
  const hand = (len, w, tail, z, th, hole = 0.28) => {
    const [o, h] = leaf(len, w, tail, true);
    return [plate(o, h, 0, th, 0.045), plate(round(0.95, 40), [round(hole, 24)], -0.02, th + 0.05, 0.06)];
  };
  add('hour', hand(8.9, 0.9, 1.5, 0, 0.2, 0.5), M.handgold(), [0, 0, 3.62], 53, { turn: 'hour' });
  add('minute', hand(14.4, 0.74, 1.8, 0, 0.18, 0.4), M.handgold(), [0, 0, 3.98], 58, { turn: 'minute' });
  {
    const s = [
      plate(
        [
          [-0.06, -0.2],
          [0.06, -0.2],
          [0.045, 15.9],
          [-0.045, 15.9],
        ],
        [],
        0,
        0.12,
        0.02,
      ),
      plate(
        [
          [-0.11, -3.4],
          [0.11, -3.4],
          [0.07, 0],
          [-0.07, 0],
        ],
        [],
        0,
        0.12,
        0.025,
      ),
      plate(round(0.62, 40), [], -0.02, 0.16, 0.05),
      at(
        plate(
          (() => {
            const q = trace(
              (x, y) =>
                Math.min(
                  ...[0, 1, 2].map((i) =>
                    rod(
                      x,
                      y,
                      -Math.cos((i * Math.PI) / 3 + 0.52) * 0.78,
                      -Math.sin((i * Math.PI) / 3 + 0.52) * 0.78,
                      Math.cos((i * Math.PI) / 3 + 0.52) * 0.78,
                      Math.sin((i * Math.PI) / 3 + 0.52) * 0.78,
                      0.17,
                    ),
                  ),
                ),
              -1.1,
              -1.1,
              1.1,
              1.1,
              0.035,
            );
            return q.outer[0];
          })(),
          [],
          0,
          0.12,
          0.03,
        ),
        0,
        -4.05,
        0,
      ),
    ];
    add('second', s, M.handgold(), [0, 0, 4.3], 63, { turn: 'second' });
    add(
      'cap',
      spin(
        [
          [0, 0],
          [0.34, 0],
          [0.34, 0.1],
          [0.24, 0.2],
          [0, 0.22],
        ],
        30,
      ),
      M.gold(),
      [0, 0, 4.46],
      66,
    );
  }
  /* the name, ten letters in blue steel */
  for (const [word, y] of [
    ['PRANAV', 6.0],
    ['GARG', -4.55],
  ]) {
    const h = 4.05,
      W = 0.6,
      t = write(word, { height: h, gap: 0.3 });
    t.letters.forEach((l, i) => {
      const S = t.strokes.filter((_, k) => t.of[k] === i).map((s) => s.map(([a, b]) => [a - l.x, b - l.y])),
        D = distance(S),
        cut = 'GCS'.includes(l.c),
        f = (a, b) => smax(D(a, b) - W / 2, cut ? -9 : Math.abs(b) - h / 2, 0.02),
        q = trace(f, -h * 0.62, -h * 0.66, h * 0.62, h * 0.66, 0.05),
        g = plate(q.outer[0], q.holes, 0, 0.34, 0.085, 0.8);
      add('letter', g, M.letter(), [l.x, y + l.y, 4.96], 74, { more: { c: l.c, swap: true } });
    });
  }
  /* hour markers and the small ones between */
  for (let i = 0; i < 12; i++) {
    if (i === 6) continue;
    const a = Math.PI / 2 - (i / 12) * TAU,
      n = i === 0 ? 2 : 1;
    for (let k = 0; k < n; k++) {
      const o = n === 2 ? (k ? 0.42 : -0.42) : 0,
        g = plate(
          [
            [-1.2, -0.27],
            [1.2, -0.21],
            [1.2, 0.21],
            [-1.2, 0.27],
          ],
          [],
          0,
          0.5,
          0.13,
        );
      g.rotateZ(a);
      add(
        'marker',
        g,
        M.steel(),
        [Math.cos(a) * 15.0 - Math.sin(a) * o, Math.sin(a) * 15.0 + Math.cos(a) * o, 3.42],
        44.5,
      );
    }
  }
  const pip = spin(
    [
      [0, 0],
      [0.17, 0],
      [0.17, 0.1],
      [0.09, 0.2],
      [0, 0.23],
    ],
    18,
  );
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0) continue;
    const a = Math.PI / 2 - (i / 60) * TAU;
    add('pip', pip, M.gold(), [Math.cos(a) * 15.95, Math.sin(a) * 15.95, 3.42], 44.5);
  }
  /* the dial: enamel, a printed track, and a window at six */
  const S = Math.round(2048 * renderScale),
    print = drawn(S, S, (c, w) => {
      const k = w / 40,
        X = (v) => (v + 20) * k,
        Y = (v) => (20 - v) * k,
        g = c.createRadialGradient(X(-3), Y(5), 0, X(0), Y(0), 18 * k);
      g.addColorStop(0, '#1a45b4');
      g.addColorStop(0.4, '#0f2b84');
      g.addColorStop(0.8, '#081850');
      g.addColorStop(1, '#050b28');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
      c.fillStyle = '#07143f';
      c.beginPath();
      c.arc(X(0), Y(0), 17.6 * k, 0, TAU);
      c.arc(X(0), Y(0), 14.0 * k, 0, TAU, true);
      c.fill();
      c.strokeStyle = '#f4efe2';
      c.lineWidth = 0.05 * k;
      for (const r of [16.45, 17.0]) {
        c.beginPath();
        c.arc(X(0), Y(0), r * k, 0, TAU);
        c.stroke();
      }
      for (let i = 0; i < 300; i++) {
        const a = (i / 300) * TAU,
          big = i % 5 === 0;
        c.lineWidth = (big ? 0.085 : 0.035) * k;
        c.beginPath();
        c.moveTo(X(Math.cos(a) * 16.45), Y(Math.sin(a) * 16.45));
        c.lineTo(X(Math.cos(a) * (big ? 17 : 16.75)), Y(Math.sin(a) * (big ? 17 : 16.75)));
        c.stroke();
      }
      c.strokeStyle = '#e2b26f';
      c.lineWidth = 0.06 * k;
      for (const r of [2.55, 14.02]) {
        c.beginPath();
        c.arc(X(0), Y(0), r * k, 0, TAU);
        c.stroke();
      }
      c.lineWidth = 0.1 * k;
      c.beginPath();
      c.arc(X(MOON[0]), Y(MOON[1]), 4.62 * k, -Math.PI * 0.955, -Math.PI * 0.045);
      c.stroke();
    });
  const sector = (r0, r1, a0, a1, n = 30) => {
      const L = [];
      for (let i = 0; i <= n; i++) {
        const a = mix(a0, a1, i / n);
        L.push([Math.cos(a) * r1, Math.sin(a) * r1]);
      }
      for (let i = 0; i <= n; i++) {
        const a = mix(a1, a0, i / n);
        L.push([Math.cos(a) * r0, Math.sin(a) * r0]);
      }
      return L;
    },
    shift = (L, p) => L.map((q) => [q[0] + p[0], q[1] + p[1]]);
  add(
    'dial',
    plate(
      round(17.5, 180),
      [round(0.55, 30), shift(sector(1.95, 4.35, 0.16, Math.PI - 0.16, 40), MOON)],
      3.02,
      3.42,
      0.1,
    ),
    finish('dial', {
      color: [1, 1, 1],
      rough: 0.3,
      metal: 0,
      coat: 1,
      fin: 6,
      f: [13.95, 2.6, 0, 0],
      map: print,
      edge: 0.2,
      shade: 0.25,
    }),
    [0, 0, 0],
    40,
  );
  for (const a of [40, 220])
    add(
      'foot',
      spin(
        [
          [0, -1.9],
          [0.32, -1.9],
          [0.32, 0],
          [0, 0],
        ],
        16,
      ),
      M.gilt(),
      [...P2(13.6, a), 3.02],
      36,
    );
  /* where a moon would be */
  const tile = (ch, gold) => {
    const t = drawn(128, 128, (c, w) => {
        c.fillStyle = gold ? '#ffc43d' : '#fffdf5';
        c.fillRect(0, 0, w, w);
        const g = write(ch, { height: 1 }),
          k = (w / 1.36) * 0.62;
        c.lineWidth = w * 0.125;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.strokeStyle = '#122a6b';
        for (const s of g.strokes) {
          c.beginPath();
          s.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](w / 2 + a * k, w / 2 - b * k));
          c.stroke();
        }
      }),
      b = 0.32,
      h = 0.66,
      L = [];
    for (const [x, y, a] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3],
    ])
      for (let i = 0; i <= 6; i++) {
        const q = ((a + i / 6) * Math.PI) / 2;
        L.push([x * (h - b) + Math.cos(q) * b, y * (h - b) + Math.sin(q) * b]);
      }
    const g = plate(L, [], 0, 0.2, 0.05),
      U = g.attributes.uv,
      p = g.attributes.position;
    for (let i = 0; i < U.count; i++) U.setXY(i, p.getX(i) / 1.36 + 0.5, p.getY(i) / 1.36 + 0.5);
    return [g, finish('tile' + ch, { color: [1, 1, 1], rough: 0.28, metal: 0, coat: 0.8, map: t })];
  };
  const ice = drawn(1024, 1024, (c, w) => {
      const k = w / 9.6,
        q = rng(11),
        g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, 4.8 * k);
      g.addColorStop(0, '#f4fdff');
      g.addColorStop(0.4, '#c9efff');
      g.addColorStop(0.6, '#7fcdf6');
      g.addColorStop(0.78, '#3d97e3');
      g.addColorStop(0.92, '#1a58b4');
      g.addColorStop(1, '#0d2f7c');
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
      c.translate(w / 2, w / 2);
      const at_ = (r, a) => [Math.cos(a) * r * k, Math.sin(a) * r * k];
      for (let i = 0; i < 90; i++) {
        const a = q() * TAU,
          l = 0.1 + q() * 0.3,
          r = 2.3 + q() * 1.9;
        c.strokeStyle = `rgba(255,255,255,${0.05 + q() * 0.14})`;
        c.lineWidth = (0.1 + q() * 0.3) * k;
        c.beginPath();
        c.arc(0, 0, r * k, a, a + l);
        c.stroke();
      }
      const gold = '#f3c46b',
        star = (r, a, s, f = gold) => {
          const [x, y] = at_(r, a);
          c.save();
          c.translate(x, y);
          c.rotate(a);
          c.fillStyle = f;
          c.beginPath();
          for (let i = 0; i < 8; i++) {
            const R = i % 2 ? s * 0.32 : s * (i % 4 ? 0.8 : 1.15),
              t = (i / 8) * TAU;
            c.lineTo(Math.cos(t) * R * k, Math.sin(t) * R * k);
          }
          c.fill();
          c.restore();
        };
      for (let i = 0; i < 40; i++)
        star(4.05 + (i % 3) * 0.19, (i / 40) * TAU + q() * 0.05, 0.06 + q() * 0.08);
      for (let i = 0; i < 46; i++) {
        const [x, y] = at_(2.3 + q() * 1.7, q() * TAU);
        c.fillStyle = 'rgba(255,255,255,.85)';
        c.beginPath();
        c.arc(x, y, (0.015 + q() * 0.035) * k, 0, TAU);
        c.fill();
      }
      const flake = (r, a, s) => {
        const [x, y] = at_(r, a);
        c.save();
        c.translate(x, y);
        c.strokeStyle = 'rgba(255,255,255,.95)';
        c.lineWidth = 0.03 * k;
        for (let i = 0; i < 6; i++) {
          c.rotate(TAU / 6);
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(s * k, 0);
          c.moveTo(s * 0.55 * k, 0);
          c.lineTo(s * 0.8 * k, s * 0.22 * k);
          c.moveTo(s * 0.55 * k, 0);
          c.lineTo(s * 0.8 * k, -s * 0.22 * k);
          c.stroke();
        }
        c.restore();
      };
      for (let i = 0; i < 9; i++) flake(3.0 + q() * 0.6, (i / 9) * TAU + 3.3 + q() * 0.3, 0.24 + q() * 0.12);
      // icebergs all the way round, each with a wire of gold
      for (let layer = 0; layer < 2; layer++) {
        const n = 22 - layer * 5,
          R0 = 2.45 - layer * 0.42,
          P = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + layer * 0.1;
          P.push([R0 - 0.28 + q() * 0.1, a], [R0 + 0.12 + q() * 0.55, a + (TAU / n) * (0.3 + q() * 0.3)]);
        }
        c.beginPath();
        P.forEach(([r, a], i) => {
          const [x, y] = at_(r, a);
          c[i ? 'lineTo' : 'moveTo'](x, y);
        });
        c.closePath();
        c.fillStyle = layer ? '#ffffff' : '#a9e0fa';
        c.fill();
        c.strokeStyle = gold;
        c.lineWidth = 0.045 * k;
        c.lineJoin = 'round';
        c.stroke();
        for (let i = 1; i < P.length; i += 2) {
          const [x, y] = at_(...P[i]),
            [x2, y2] = at_(P[(i + 1) % P.length][0], P[(i + 1) % P.length][1]),
            [x3, y3] = at_(P[i][0] - 0.5, P[i][1] + 0.02);
          c.fillStyle = layer ? 'rgba(120,190,235,.5)' : 'rgba(40,120,200,.45)';
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x2, y2);
          c.lineTo(x3, y3);
          c.fill();
        }
      }
      c.strokeStyle = gold;
      c.lineWidth = 0.07 * k;
      for (const r of [4.55, 3.95, 1.45]) {
        c.beginPath();
        c.arc(0, 0, r * k, 0, TAU);
        c.stroke();
      }
    }),
    iceM = finish('ice', { color: [1, 1, 1], rough: 0.22, metal: 0, coat: 1, map: ice, shade: 0.5 }),
    iced = (g) => {
      const U = g.attributes.uv,
        p = g.attributes.position;
      for (let i = 0; i < U.count; i++) U.setXY(i, p.getX(i) / 9.6 + 0.5, p.getY(i) / 9.6 + 0.5);
      return g;
    };
  const discE = 30,
    HANG = { out: [0, -19], more: { hang: true } },
    lettersDisc = add(
      'letters',
      iced(
        plate(
          (() => {
            const L = [],
              a0 = (49.5 * Math.PI) / 180,
              a1 = (-6 * Math.PI) / 180;
            for (let i = 0; i <= 80; i++) {
              const a = mix(a0, a1 + TAU, i / 80);
              L.push([Math.cos(a) * 4.7, Math.sin(a) * 4.7]);
            }
            for (let i = 0; i <= 14; i++) {
              const a = mix(a1, a0, i / 14);
              L.push([Math.cos(a) * 1.5, Math.sin(a) * 1.5]);
            }
            return L;
          })(),
          [round(0.3, 20)],
          0,
          0.14,
          0.04,
        ),
      ),
      iceM,
      [MOON[0], MOON[1], 2.62],
      discE,
      { ...HANG, turn: 'word' },
    ),
    step = (27 / 180) * Math.PI;
  const moreDisc = add(
    'more',
    iced(plate(round(4.6, 90), [round(0.3, 20)], 0, 0.1, 0.03)),
    iceM,
    [MOON[0], MOON[1], 2.29],
    discE - 0.9,
    { ...HANG, turn: 'more' },
  );
  for (const [g, mat] of [
    [plate(teeth(59, 0.176), [round(4.42, 90)], -0.2, -0.02, 0.03), M.turned()],
    [
      spin(
        [
          [4.62, -0.02],
          [4.86, -0.02],
          [4.84, 0.16],
          [4.76, 0.24],
          [4.66, 0.2],
          [4.62, -0.02],
        ],
        120,
      ),
      M.gold(),
    ],
    [
      spin(
        [
          [0, 0.14],
          [0.62, 0.14],
          [0.6, 0.3],
          [0.42, 0.38],
          [0, 0.4],
        ],
        40,
      ),
      M.gold(),
    ],
  ]) {
    const m = new T.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.userData.part = lettersDisc;
    lettersDisc.mesh.add(m);
  }
  [...'CATER'].forEach((ch, i) => {
    const [g, mat] = tile(ch, i > 2),
      a = i < 3 ? Math.PI / 2 + step * (1 - i) : Math.PI / 2 - step * (i - 2),
      R = 3.16,
      d = i < 3 ? lettersDisc : moreDisc;
    g.rotateZ(a - Math.PI / 2);
    g.translate(Math.cos(a) * R, Math.sin(a) * R, i < 3 ? 0.14 : 0.1);
    const m = new T.Mesh(g, mat);
    m.castShadow = m.receiveShadow = true;
    m.userData.part = d;
    d.mesh.add(m);
  });
  {
    const cut = (f, r, z0, z1, b = 0.05) => {
        const q = trace(f, -r, -r, r, r, 0.045);
        return plate(q.outer[0], q.holes, z0, z1, b);
      },
      body = (x, y) =>
        smin(Math.hypot(x * 1.0, (y + 0.25) * 0.84) - 1.02, Math.hypot(x, y - 0.95) - 0.74, 0.5),
      g = new T.Group();
    const put = (f, mat, z0, z1, r = 2.3) => {
      const m = new T.Mesh(cut(f, r, z0, z1), mat);
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      return m;
    };
    const F = add(
      'fizz',
      cut(
        (x, y) => smin(body(x, y), rod(Math.abs(x), y, 0.85, 0.35, 1.42, -0.45, 0.3, 0.16), 0.12),
        2.3,
        0,
        0.28,
        0.09,
      ),
      M.fizz(),
      [MOON[0], MOON[1] - 0.1, 3.42],
      33.5,
      HANG,
    );
    put(
      (x, y) =>
        smin(
          Math.hypot(x * 1.12, (y + 0.35) * 0.92) - 0.78,
          Math.min(disc(x, y, -0.27, 1.0, 0.4), disc(x, y, 0.27, 1.0, 0.4)),
          0.2,
        ),
      M.white(),
      0.28,
      0.38,
    );
    for (const s of [-1, 1]) {
      put((x, y) => disc(x, y, s * 0.29, 1.08, 0.165), M.navy(), 0.2, 0.36);
      put((x, y) => disc(x, y, s * 0.29 + 0.055, 1.14, 0.062), M.white(), 0.3, 0.385);
      put((x, y) => Math.max(disc(x, y, s * 0.42, -1.42, 0.36), -(y + 1.5)), M.honey(), -0.02, 0.14);
    }
    put((x, y) => Math.max(Math.abs(x) * 0.95 - (y - 0.42) * 0.62, y - 0.8), M.honey(), 0.38, 0.52);
    for (const c of [...g.children]) {
      c.userData.part = F;
      F.mesh.add(c);
    }
  }
  add(
    'jumper',
    (() => {
      const q = trace(
        (x, y) => smin(rod(x, y, -3.6, 1.2, 0, 0, 0.22, 0.45), disc(x, y, 0, 0, 0.55), 0.3),
        -5,
        -2,
        2,
        3,
        0.07,
      );
      return plate(q.outer[0], [round(0.22, 16)], 0, 0.2, 0.04);
    })(),
    M.straight(),
    [6.2, -13.0, 2.5],
    27,
  );
  /* behind the dial */
  add(
    'hourwheel',
    [
      wheel(40, 0.1, 0, 0.18, { spokes: 4, hub: 0.85, rim: 0.3, w: 0.4, hole: 0.56 }),
      spin(
        [
          [0.56, 0],
          [0.82, 0],
          [0.82, 0.95],
          [0.56, 0.95],
        ],
        30,
      ),
    ],
    M.gilt(),
    [0, 0, 2.62],
    24.5,
    { turn: 'hourwheel' },
  );
  add(
    'minutewheel',
    [wheel(36, 0.1, 0, 0.16, { spokes: 4, hub: 0.7, rim: 0.25, w: 0.35 }), pinion(10, 0.1, 0.16, 0.5)],
    M.gilt(),
    [...P2(((12 + 36) / 2) * 0.1, 20), 2.36],
    21,
    { turn: 'minutewheel' },
  );
  add(
    'cannon',
    [
      plate(teeth(12, 0.1, 1.2), [round(0.3, 20)], 0, 0.5, 0.04),
      spin(
        [
          [0.32, 0.5],
          [0.5, 0.5],
          [0.5, 1.7],
          [0.42, 1.75],
          [0.42, 2.0],
          [0.32, 2.0],
        ],
        24,
      ),
    ],
    M.steel(),
    [0, 0, 2.38],
    17.5,
    { turn: 'minute' },
  );

  /* the mainplate */
  const RP = 15.4,
    pocket = (x, y) =>
      Math.min(
        disc(x, y, ...BAR, 5.75),
        disc(x, y, 0, 0, 4.55),
        disc(x, y, ...THIRD, 4.35),
        disc(x, y, ...ESC, 2.5),
        disc(x, y, ...PAL, 2.2),
        disc(x, y, ...BAL, 5.0),
        disc(x, y, ...BOMB, 3.0),
        Math.max(Math.abs(y) - 1.0, 5 - x),
        disc(x, y, ...CROWNW, 2.9),
      ),
    pp = trace((x, y) => smax(disc(x, y, 0, 0, RP), -pocket(x, y), 0.25), -16, -16, 16, 16, 0.22),
    holes = [THIRD, ESC, PAL, BAL].map((p) => round(0.62, 26, ...p)),
    dh = [40, 220].map((a) => round(0.4, 18, ...P2(13.6, a)));
  add(
    'plate',
    [
      plate(
        round(RP, 160),
        [
          round(0.8, 30),
          ...holes,
          ...dh,
          ...[
            [-9, 6],
            [-11.4, -2],
            [11, -3.2],
            [5, -12.4],
            [-8.2, 10.2],
          ].map((p) => round(0.45, 18, ...p)),
        ],
        0.9,
        1.9,
        0.12,
      ),
      ...pp.outer
        .filter((L) => L.area > 0.6)
        .map((L) =>
          plate(
            L,
            pp.holes.filter((h) => inside(h[0], L)),
            -0.75,
            0.9,
            0.07,
          ),
        ),
    ],
    M.perlage(),
    [0, 0, 0],
    9,
  );
  const stone = (r, R) =>
      spin(
        [
          [r, -0.16],
          [R - 0.04, -0.16],
          [R, -0.12],
          [R, 0.12],
          [R - 0.04, 0.16],
          [r + (R - r) * 0.55, 0.16],
          [r, 0.06],
          [r, -0.16],
        ],
        34,
      ),
    gem = (p, z, E, R = 0.6) => add('jewel', stone(0.13, R), M.ruby(), [...p, z], E),
    set = (p, z, E, R = 0.52) => {
      add('chaton', stone(0.12, R), M.ruby(), [...p, z], E);
      add(
        'chaton',
        spin(
          [
            [R, -0.2],
            [R + 0.24, -0.2],
            [R + 0.24, 0.14],
            [R + 0.16, 0.2],
            [R + 0.02, 0.1],
            [R, -0.2],
          ],
          36,
        ),
        M.gold(),
        [...p, z],
        E,
      );
    };
  for (const p of [THIRD, ESC, PAL, BAL, C]) gem(p, 1.75, 13);
  add(
    'cap2',
    [
      plate(round(0.75, 30), [round(0.5, 24)], 0, 0.1, 0.03),
      at(
        plate(
          [
            [-0.7, -0.07],
            [0.7, -0.07],
            [0.7, 0.07],
            [-0.7, 0.07],
          ],
          [],
          0,
          0.1,
          0.02,
        ),
      ),
    ],
    M.gold(),
    [...BAL, 1.95],
    15.5,
  );

  /* power */
  const Bz = -0.55;
  add('lid', plate(round(4.75, 90), [round(0.7, 24)], 0, 0.18, 0.06), M.turned(), [...BAR, Bz + 1.28], 4.5, {
    turn: 'barrel',
  });
  add('mainspring', coil(0.95, 4.45, 9, 0.075, 1.0), M.steel(), [...BAR, Bz + 0.72], 0.5, { turn: 'barrel' });
  add(
    'arbor',
    [
      spin(
        [
          [0, -1.1],
          [0.34, -1.1],
          [0.34, -0.3],
          [0.92, -0.3],
          [0.92, 0.9],
          [0.4, 0.9],
          [0.4, 1.5],
          [0, 1.5],
        ],
        30,
      ),
    ],
    M.steel(),
    [...BAR, Bz],
    -3,
  );
  add(
    'barrel',
    [
      plate(teeth(78, mb), [round(0.6, 24)], 0, 0.26, 0.04),
      spin(
        [
          [4.55, 0.2],
          [4.8, 0.2],
          [4.8, 1.22],
          [4.55, 1.22],
          [4.55, 0.2],
        ],
        96,
      ),
    ],
    M.gilt(),
    [...BAR, Bz],
    -7,
    { turn: 'barrel' },
  );
  /* the train */
  const staff = (z0, z1, r = 0.17) =>
    spin(
      [
        [0, z0],
        [r * 0.5, z0],
        [r * 0.5, z0 + 0.3],
        [r, z0 + 0.34],
        [r, z1 - 0.34],
        [r * 0.5, z1 - 0.3],
        [r * 0.5, z1],
        [0, z1],
      ],
      18,
    );
  add(
    'center',
    wheel(80, m1, 0, 0.2, { hub: 1.05, rim: 0.5, w: 0.42, hole: 0.3 }),
    M.gilt(),
    [0, 0, 0.42],
    2.2,
    { turn: 'center' },
  );
  add('pinion', pinion(12, mb, 0, 0.62), M.steel(), [0, 0, -0.3], -1.4, { turn: 'center' });
  add('third', wheel(75, m2, 0, 0.18, { hub: 0.85, rim: 0.5, w: 0.38 }), M.gilt(), [...THIRD, 0.02], -5, {
    turn: 'third',
  });
  add('pinion', pinion(10, m1, 0, 0.75), M.steel(), [...THIRD, 0.3], -2, { turn: 'third' });
  add('staff', staff(-1.3, 1.8), M.steel(), [...THIRD, 0], -8, { turn: 'third' });
  add(
    'fourth',
    wheel(80, m3, 0, 0.16, { hub: 0.8, rim: 0.45, w: 0.34, hole: 0.16 }),
    M.gilt(),
    [0, 0, -0.38],
    -11,
    { turn: 'second' },
  );
  add('pinion', pinion(10, m2, 0, 0.5), M.steel(), [0, 0, -0.2], -8.6, { turn: 'second' });
  add('staff', staff(-1.35, 4.3, 0.15), M.steel(), [0, 0, 0], -14.5, { turn: 'second' });
  {
    const L = [],
      n = 15,
      r0 = 1.42,
      r1 = 2.05;
    for (let i = 0; i < n; i++)
      for (const [r, a] of [
        [r0, 0],
        [r0 + 0.05, 0.4],
        [r1 * 0.9, 0.64],
        [r1 * 0.98, 0.7],
        [r1, 0.8],
        [r1 * 0.955, 0.845],
        [r0 + 0.22, 0.9],
      ]) {
        const t = ((i + a) / n) * TAU;
        L.push([Math.cos(t) * r, Math.sin(t) * r]);
      }
    const holesE = [];
    for (let k = 0; k < 4; k++)
      holesE.push(sector(0.5, 1.18, (k * TAU) / 4 + 0.2, ((k + 1) * TAU) / 4 - 0.2, 10));
    add('escape', plate(L, [...holesE, round(0.15, 14)], 0, 0.16, 0.03), M.steel(), [...ESC, -0.38], -17.5, {
      turn: 'escape',
    });
    add('pinion', pinion(8, m3, 0, 0.55), M.steel(), [...ESC, -0.25], -15, { turn: 'escape' });
    add('staff', staff(-1.3, 1.6, 0.13), M.steel(), [...ESC, 0], -20, { turn: 'escape' });
  }
  {
    const dE = Math.atan2(ESC[1] - PAL[1], ESC[0] - PAL[0]),
      dB = Math.atan2(BAL[1] - PAL[1], BAL[0] - PAL[0]),
      e = (a, r) => [Math.cos(a) * r, Math.sin(a) * r],
      A = e(dE + 1.02, 1.72),
      B2 = e(dE - 1.02, 1.72),
      F = e(dB, 2.35),
      f1 = [F[0] + Math.cos(dB + 0.6) * 0.45, F[1] + Math.sin(dB + 0.6) * 0.45],
      f2 = [F[0] + Math.cos(dB - 0.6) * 0.45, F[1] + Math.sin(dB - 0.6) * 0.45],
      q = trace(
        (x, y) =>
          smin(
            smin(
              Math.min(rod(x, y, 0, 0, ...A, 0.24, 0.26), rod(x, y, 0, 0, ...B2, 0.24, 0.26)),
              rod(x, y, 0, 0, ...F, 0.24, 0.15),
              0.3,
            ),
            Math.min(rod(x, y, ...F, ...f1, 0.14, 0.1), rod(x, y, ...F, ...f2, 0.14, 0.1)),
            0.08,
          ),
        -4,
        -4,
        4,
        4,
        0.055,
      );
    add('fork', plate(q.outer[0], [round(0.13, 12)], 0, 0.18, 0.045), M.steel(), [...PAL, -0.42], -23, {
      turn: 'fork',
    });
    for (const s of [A, B2]) {
      const a = Math.atan2(s[1], s[0]) + (s === A ? -1.0 : 1.0),
        g = plate(
          [
            [-0.14, -0.32],
            [0.14, -0.32],
            [0.14, 0.32],
            [-0.14, 0.32],
          ],
          [],
          0,
          0.24,
          0.02,
        );
      g.rotateZ(a + Math.PI / 2);
      add('stone', g, M.ruby(), [PAL[0] + s[0], PAL[1] + s[1], -0.45], -25.4, { more: { about: PAL } });
    }
    add('staff', staff(-1.0, 1.4, 0.12), M.steel(), [...PAL, -0.1], -21.6);
  }
  /* the balance */
  const Bh = -0.95;
  add(
    'balance',
    plate(
      round(4.05, 120),
      [
        sector(0.55, 3.45, 0.16, Math.PI - 0.16, 40),
        sector(0.55, 3.45, Math.PI + 0.16, TAU - 0.16, 40),
        round(0.2, 14),
      ],
      -0.16,
      0.16,
      0.05,
    ),
    M.gold(),
    [...BAL, Bh],
    -29,
    { turn: 'balance' },
  );
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * TAU,
      g = spin(
        [
          [0, 0],
          [0.13, 0],
          [0.13, 0.16],
          [0.27, 0.16],
          [0.27, 0.44],
          [0.2, 0.5],
          [0, 0.5],
        ],
        16,
      );
    g.rotateY(Math.PI / 2);
    g.rotateZ(a);
    g.translate(Math.cos(a) * 3.95, Math.sin(a) * 3.95, 0);
    add('timing', g, M.gold(), [...BAL, Bh], -29, {
      turn: 'balance',
      more: { away: [Math.cos(a), Math.sin(a)] },
    });
  }
  add('staff', staff(-1.0, 2.6, 0.16), M.steel(), [...BAL, Bh], -26, { turn: 'balance' });
  add(
    'roller',
    [plate(round(0.62, 30), [round(0.17, 12)], 0, 0.16, 0.04)],
    M.steel(),
    [...BAL, Bh + 0.5],
    -24.4,
    { turn: 'balance' },
  );
  add(
    'impulse',
    at(new T.CylinderGeometry(0.09, 0.09, 0.4, 12), 0.45, 0, 0, Math.PI / 2),
    M.ruby(),
    [...BAL, Bh + 0.75],
    -22.8,
    { turn: 'balance' },
  );
  add('hairspring', coil(0.55, 2.75, 11.5, 0.035, 0.2, 60), M.spring(), [...BAL, Bh - 0.42], -34.5);
  add(
    'stud',
    [
      plate(
        [
          [-0.2, -0.16],
          [0.2, -0.16],
          [0.2, 0.16],
          [-0.2, 0.16],
        ],
        [],
        -0.25,
        0.3,
        0.03,
      ),
    ],
    M.steel(),
    [BAL[0] + 2.8, BAL[1], Bh - 0.5],
    -36.6,
  );
  /* what the others missed: BOMB is not a watch part */
  {
    const k = bomb({ fine: 0.9 }),
      s = 1.55,
      mk = (g, mat, name) => {
        const m = new T.Mesh(g, mat);
        m.castShadow = m.receiveShadow = true;
        m.name = name;
        return m;
      },
      p = add('bomb', k.body.scale(s, s, s), M.black(), [...BOMB, 0.05], -27, { out: [9, -23] });
    for (const [n, mat] of [
      ['cap', M.grey()],
      ['fuse', M.ivory()],
      ['star', M.ivory()],
      ['crack', M.ivory()],
    ]) {
      const m = mk(k[n].scale(s, s, s), mat, n);
      m.userData.part = p;
      p.mesh.add(m);
    }
    p.end = k.end.multiplyScalar(s);
    p.r = 3;
  }

  /* bridges */
  const cutin = drawn(Math.round(S / 1), Math.round(S / 1), (c, w) => {
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, w);
    const k = w / 40;
    c.translate(w / 2, w / 2);
    c.scale(-1, 1);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const line = (s, r, a0, size, sp = 0.1) => {
      c.font = `600 ${size * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
      const Ws = [...s].map((q) => c.measureText(q).width + sp * k),
        tot = Ws.reduce((a, b) => a + b, 0) / (r * k);
      let a = a0 - tot / 2;
      [...s].forEach((q, i) => {
        const h = Ws[i] / 2 / (r * k);
        a += h;
        c.save();
        c.rotate(a);
        c.translate(0, -r * k);
        c.fillStyle = '#3a2a16';
        c.fillText(q, -0.035 * k, -0.045 * k);
        c.fillStyle = '#ffffff';
        c.fillText(q, 0.04 * k, 0.05 * k);
        c.fillStyle = '#e7a13c';
        c.fillText(q, 0, 0);
        c.restore();
        a += h;
      });
    };
    line(words.name, 13.2, 0.02, 1.5, 0.12);
  });
  const edge = (x, y) => disc(x, y, 0, 0, 15.0),
    line = (x, y) => y - (0.55 + 2.0 * Math.sin(x * 0.24 + 0.5) - 0.1 * x),
    open = (x, y) => Math.min(disc(x, y, ...BAL, 5.25), disc(x, y, ...BOMB, 3.1)),
    slab = (f, hs, cell = 0.2) => {
      const q = trace(f, -15.6, -15.6, 15.6, 15.6, cell);
      return plate(q.outer[0], [...q.holes, ...hs], 0, 1.0, 0.22);
    },
    j = (p) => round(0.78, 30, ...p),
    sc = (p) => round(0.95, 30, ...p),
    BS = [
      [-7.6, 11.0],
      [12.6, 5.2],
      [-1.6, 12.6],
    ],
    TS = [
      [-12.2, -2.6],
      [-10.2, 3.2],
      [11.6, -3.6],
    ];
  add(
    'bridge',
    slab(
      (x, y) => smax(smax(edge(x, y), -line(x, y) + 0.16, 0.8), -disc(x, y, 15.4, -0.6, 3.0), 0.5),
      [round(0.5, 20, ...BAR), round(0.4, 20, ...CROWNW), ...BS.map(sc)],
    ),
    M.geneva(cutin),
    [0, 0, -1.95],
    -41,
  );
  add(
    'bridge',
    slab(
      (x, y) =>
        smax(
          smax(smax(edge(x, y), line(x, y) + 0.16, 0.8), -open(x, y), 0.6),
          -disc(x, y, 0.6, -8.2, 4.4),
          0.6,
        ),
      [j(C), j(THIRD), j(ESC), ...TS.map(sc)],
    ),
    M.geneva(),
    [0, 0, -1.95],
    -38,
  );
  {
    const a = Math.atan2(BAL[1], BAL[0]),
      far = [Math.cos(a - 0.16) * 13.2, Math.sin(a - 0.16) * 13.2],
      q = trace(
        (x, y) =>
          smax(smin(disc(x, y, ...BAL, 1.55), rod(x, y, ...BAL, ...far, 1.0, 3.0), 0.9), edge(x, y), 0.4),
        -15.6,
        -15.6,
        6,
        0,
        0.14,
      );
    add(
      'cock',
      plate(q.outer[0], [round(0.86, 30, ...BAL), round(1.0, 30, ...far)], 0, 1.0, 0.16),
      M.geneva(),
      [0, 0, -2.75],
      -46,
    );
    set(BAL, -2.2, -49.5, 0.55);
    add(
      'cap2',
      [
        plate(round(0.8, 30), [round(0.55, 24)], 0, 0.1, 0.03),
        at(
          plate(
            [
              [-0.75, -0.07],
              [0.75, -0.07],
              [0.75, 0.07],
              [-0.75, 0.07],
            ],
            [],
            0,
            0.1,
            0.02,
          ),
          0,
          0,
          0,
          0,
          0,
          0.8,
        ),
      ],
      M.gold(),
      [...BAL, -2.84],
      -51.5,
    );
    add('screw', turnover(screw(0.92, 0.5, 0.46, 1.9)), M.blue(), [...far, -2.5], -55);
    const w = 1.18,
      r = trace(
        (x, y) => smin(Math.abs(disc(x, y, 0, 0, w)) - 0.22, rod(x, y, 0, w, 0.5, 3.9, 0.26, 0.1), 0.3),
        -2,
        -2,
        2.4,
        4.6,
        0.06,
      );
    const rg = plate(r.outer[0], r.holes, 0, 0.16, 0.04);
    rg.rotateZ(-0.9);
    add('regulator', rg, M.steel(), [...BAL, -2.94], -53.4);
  }
  {
    const a = Math.atan2(PAL[1] - BAL[1], PAL[0] - BAL[0]) + Math.PI / 2,
      o = [Math.cos(a) * 2.0, Math.sin(a) * 2.0],
      q = trace(
        (x, y) => smin(rod(x, y, -o[0], -o[1], ...o, 0.72), disc(x, y, 0, 0, 0.85), 0.4),
        -4,
        -4,
        4,
        4,
        0.08,
      );
    add(
      'bridge',
      plate(q.outer[0], [round(0.55, 24), round(0.4, 20, ...o), round(0.4, 20, -o[0], -o[1])], 0, 0.5, 0.1),
      M.straight(),
      [...PAL, -1.5],
      -35.5,
    );
    gem(PAL, -1.3, -37.4, 0.53);
    for (const s of [1, -1])
      add(
        'screw',
        turnover(screw(0.5, 0.32, 0.3, 1.1)),
        M.blue(),
        [PAL[0] + o[0] * s, PAL[1] + o[1] * s, -1.5],
        -39.6,
      );
  }
  for (const p of [C, THIRD, ESC]) set(p, -1.55, -44);
  for (const p of BS) add('screw', turnover(screw()), M.blue(), [...p, -1.7], -52);
  for (const p of TS) add('screw', turnover(screw()), M.blue(), [...p, -1.7], -49);
  /* winding, on the far side */
  add(
    'ratchet',
    plate(teeth(44, 0.15), [plateSquare(0.42)], 0, 0.34, 0.06),
    finish('ratchet', { color: [0.86, 0.865, 0.88], rough: 0.12, fin: 1 }),
    [...BAR, -2.36],
    -47,
    { turn: 'barrel' },
  );
  add('screw', turnover(screw(0.95, 0.42, 0.3, 1.0)), M.blue(), [...BAR, -2.4], -56);
  add(
    'crownwheel',
    plate(teeth(30, 0.15), [round(0.8, 30)], 0, 0.34, 0.06),
    M.sun(),
    [...CROWNW, -2.36],
    -46,
  );
  add('screw', turnover(screw(1.05, 0.4, 0.4, 1.1)), M.blue(), [...CROWNW, -2.4], -55);
  {
    const q = trace(
      (x, y) => smin(rod(x, y, 0, 0, 1.55, 0.35, 0.62, 0.16), disc(x, y, 0, 0, 0.75), 0.2),
      -1.4,
      -1.4,
      2.4,
      1.8,
      0.06,
    );
    add(
      'click',
      plate(q.outer[0], [round(0.28, 18)], 0, 0.3, 0.06),
      M.steel(),
      [BAR[0] - 4.95, BAR[1] - 0.3, -2.36],
      -48.4,
    );
    add('screw', turnover(screw(0.5, 0.3, 0.26, 0.9)), M.blue(), [BAR[0] - 4.95, BAR[1] - 0.3, -2.4], -54);
    add(
      'clickspring',
      pipe(
        [
          [-0.6, -0.1, 0],
          [-1.2, 1.4, 0],
          [-0.6, 3.2, 0],
          [1.2, 4.0, 0],
          [2.6, 3.4, 0],
        ],
        0.09,
        8,
        40,
      ),
      M.steel(),
      [BAR[0] - 4.95, BAR[1] - 0.3, -2.2],
      -50,
    );
  }
  /* rotor */
  {
    const a0 = Math.PI * 1.06,
      q = trace(
        (x, y) => {
          const r = Math.hypot(x, y),
            rim = Math.max(Math.abs(r - 12.9) - 1.75, y + 0.35),
            web = Math.max(r - 12, Math.abs(Math.abs(Math.atan2(x, -y)) - 0.0) * r - Math.max(1.5, r * 0.52)),
            hollow = Math.max(3.6 - r, r - 10.2, Math.abs(Math.atan2(x, -y)) * r - r * 0.33);
          return smax(smin(smin(rim, web, 1.2), r - 2.6, 0.8), -hollow, 0.4);
        },
        -15.2,
        -15.2,
        15.2,
        3.4,
        0.17,
      );
    add(
      'rotor',
      [plate(q.outer[0], [...q.holes, round(1.5, 40)], 0, 0.62, 0.16)],
      M.rose(),
      [0, 0, -3.65],
      -66,
      { turn: 'rotor' },
    );
    add(
      'race',
      spin(
        [
          [1.62, 0],
          [1.5, 0.0],
          [1.5, 0.5],
          [1.62, 0.5],
          [1.62, 0.0],
        ].reverse(),
        40,
      ),
      M.steel(),
      [0, 0, -3.6],
      -62,
    );
    add('race', plate(round(1.05, 40), [round(0.4, 24)], -0.1, 0.5, 0.06), M.steel(), [0, 0, -3.6], -70);
    const b = ball(0.2, 16, 10);
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * TAU;
      add('ball', b, M.steel(), [Math.cos(a) * 1.28, Math.sin(a) * 1.28, -3.36], -62, {
        turn: 'rotorball',
        more: { orbit: [1.28, a] },
      });
    }
    add('screw', turnover(screw(0.62, 0.32, 0.36, 1.2)), M.blue(), [0, 0, -3.7], -73.5);
  }
  /* case */
  const holder = plate(round(17.3, 140), [round(15.55, 130)], -1.6, 1.4, 0.14);
  add('holder', holder, M.brushed(), [0, 0, 0], -58);
  for (const a of [150, -30]) {
    const p = P2(16.0, a),
      g = plate(
        [
          [-1.3, -0.6],
          [1.1, -0.6],
          [1.5, 0],
          [1.1, 0.6],
          [-1.3, 0.6],
        ],
        [round(0.3, 16)],
        0,
        0.22,
        0.05,
      );
    g.rotateZ(((a + 180) / 180) * Math.PI);
    add('clamp', g, M.straight(), [...p, -1.95], -61);
    add('screw', turnover(screw(0.5, 0.3, 0.28, 1.0)), M.blue(), [...p, -1.98], -63.5);
  }
  {
    const ring = spin(
        [
          [17.65, -3.2],
          [20.3, -3.2],
          [20.6, -2.9],
          [20.6, 3.6],
          [20.25, 3.98],
          [17.65, 3.98],
          [17.65, -3.2],
        ],
        160,
      ),
      lug = plate(
        [
          [14.5, 3.4],
          [18.5, 3.5],
          [21.5, 2.9],
          [24.0, 1.1],
          [25.6, -1.6],
          [26.0, -4.1],
          [25.0, -4.5],
          [22.6, -3.6],
          [19.5, -3.1],
          [14.5, -3.0],
        ],
        [round(0.36, 16, 23.9, -2.2)],
        -1.45,
        1.45,
        0.32,
        0.5,
      ),
      L = [];
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const g = lug.clone();
        g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
        if (sy < 0) g.rotateZ(Math.PI);
        g.translate(sx * 11.55, 0, 0);
        L.push(g);
      }
    add('case', [ring, ...L], M.casing(), [0, 0, 0], -78, { more: { hold: true } });
  }
  const alongX = (g) => {
    g.applyMatrix4(new T.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
    return g;
  }; // z becomes x
  add(
    'stem',
    alongX(
      spin(
        [
          [0, 4.6],
          [0.22, 4.6],
          [0.3, 5],
          [0.3, 12],
          [0.42, 12.1],
          [0.42, 13],
          [0.3, 13.1],
          [0.3, 21.6],
          [0, 21.6],
        ].map(([r, z]) => [r, z]),
        20,
      ),
    ),
    M.steel(),
    [0, 0, 0],
    0,
    { out: [16, 0], more: { front: false } },
  );
  add('slide', alongX(plate(teeth(16, 0.11), [round(0.34, 18)], 6.2, 7.4, 0.05)), M.steel(), [0, 0, 0], 0, {
    out: [9, 0],
    more: { front: false },
  });
  add('slide', alongX(plate(teeth(16, 0.13), [round(0.34, 18)], 8.0, 9.0, 0.05)), M.steel(), [0, 0, 0], 0, {
    out: [12.5, 0],
    more: { front: false },
  });
  {
    const k = [];
    for (let i = 0; i < 36; i++)
      for (const [r, a] of [
        [2.55, -0.32],
        [2.9, -0.18],
        [2.9, 0.18],
        [2.55, 0.32],
      ]) {
        const t = ((i + a) / 36) * TAU;
        k.push([Math.cos(t) * r, Math.sin(t) * r]);
      }
    add(
      'crown',
      [
        alongX(plate(k, [], 21.4, 24.4, 0.28, 0.5)),
        alongX(
          spin(
            [
              [0, 20.4],
              [1.4, 20.4],
              [1.4, 21.4],
              [0, 21.4],
            ],
            30,
          ),
        ),
        alongX(
          spin(
            [
              [2.35, 24.3],
              [2.1, 24.7],
              [1.2, 24.95],
              [0, 25.0],
            ],
            48,
          ),
        ),
      ],
      M.steel(),
      [0, 0, 0],
      0,
      { out: [24, 0], more: { front: false } },
    );
  }
  /* the back, with words cut into it */
  const engraved = drawn(S, S, (c, w) => {
      c.fillStyle = '#fff';
      c.fillRect(0, 0, w, w);
      const k = w / 40;
      c.translate(w / 2, w / 2);
      c.scale(-1, 1);
      c.fillStyle = '#1c1e22';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const round_ = (s, r, a0, size, flip, sp) => {
        c.font = `500 ${size * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        const long = [...s].reduce((a, q) => a + c.measureText(q).width + sp * k, 0) / (r * k);
        if (long > 1.9) {
          size *= 1.9 / long;
          sp *= 1.9 / long;
          c.font = `500 ${size * k}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        }
        const W = [...s].map((q) => c.measureText(q).width + sp * k),
          tot = W.reduce((a, b) => a + b, 0) / (r * k);
        let a = a0 - (tot / 2) * (flip ? -1 : 1);
        [...s].forEach((q, i) => {
          const h = (W[i] / 2 / (r * k)) * (flip ? -1 : 1);
          a += h;
          c.save();
          c.rotate(a);
          c.translate(0, -r * k);
          if (flip) c.rotate(Math.PI);
          c.fillText(q, 0, 0);
          c.restore();
          a += h;
        });
      };
      round_(words.name, 16.4, 0, 1.75, false, 0.16);
      round_(words.studio.name, 16.4, Math.PI, 1.35, true, 0.14);
      c.strokeStyle = '#3a3d44';
      c.lineWidth = 0.06 * k;
      c.beginPath();
      c.arc(0, 0, 14.75 * k, 0, TAU);
      c.stroke();
    }),
    notch = Array.from({ length: 6 }, (_, i) => round(0.62, 24, ...P2(18.6, i * 60 + 30)));
  add('gasket', at(new T.TorusGeometry(17.2, 0.16, 10, 120)), M.rubber(), [0, 0, -3.5], -88);
  add(
    'back',
    [plate(round(20.0, 160), [round(14.0, 120), ...notch], -4.7, -3.3, 0.22)],
    finish('back', { color: [0.86, 0.865, 0.88], rough: 0.14, fin: 2, map: engraved }),
    [0, 0, 0],
    -96,
  );
  add('window', plate(round(14.0, 110), [], -4.55, -4.05, 0.12), glass(0.45, 14), [0, 0, 0], -103, {
    shadow: false,
    more: { glass: true },
  });
  for (let i = 0; i < 6; i++)
    add('screw', turnover(screw(0.58, 0.34, 0.32, 1.3)), M.steel(), [...P2(18.6, i * 60 + 30), -4.5], -109, {
      more: { backscrew: true },
    });
  /* strap: two halves of leather, bent as if there were a wrist */
  const bend = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i),
        u = Math.max(0, y - 4) / 78;
      p.setXYZ(i, p.getX(i), y - u * u * u * 6, p.getZ(i) - u * u * 26);
    }
    g.computeVertexNormals();
    return g;
  };
  // a padded section, swept along: top, painted edge, lining
  const wide = (y, len, w0, w1, tip) => {
      let w = mix(w0, w1, clamp(y / 50));
      const a = w * 0.6;
      if (tip && y > len - a) w *= Math.sqrt(Math.max(0.0008, 1 - ((y - len + a) / a) ** 2));
      return w / 2;
    },
    top = (x, y, h, len) =>
      1.05 +
      1.25 *
        (1 - clamp((y - 8) / (len - 20)) * 0.72) *
        (1 - Math.min(1, Math.abs(x) / h) ** 3.2) *
        Math.min(1, h / 6);
  const strapOf = (len, w0, w1, tip) => {
    const P = [],
      K = [],
      U = [],
      I = [],
      prof = [];
    for (let i = 0; i <= 30; i++) prof.push([1 - i / 15, 0]);
    for (let i = 1; i < 6; i++) prof.push([-1, i / 6]);
    for (let i = 0; i <= 8; i++) prof.push([-1 + i / 4, 2]);
    for (let i = 1; i < 6; i++) prof.push([1, 1 - i / 6 + 1e-3, 1]);
    const n = prof.length,
      V = 150;
    for (let j = 0; j <= V; j++) {
      const v = j / V,
        y = len * (tip ? mix(v, 1 - (1 - v) ** 2.2, 0.55) : v),
        h = wide(y, len, w0, w1, tip);
      prof.forEach(([a, k], i) => {
        let x, z, kk;
        if (k === 0) {
          x = a * (h - 0.34 * Math.min(1, h));
          z = top(x, y, h, len);
          kk = 0;
        } else if (k === 2) {
          x = a * (h - 0.4 * Math.min(1, h));
          z = -1.1;
          kk = 2;
        } else {
          const f = k > 1 ? k - 1 : k,
            t = (f - 0.5) * Math.PI;
          x = a * (h - 0.34 * Math.min(1, h) + Math.cos(t) * 0.34 * Math.min(1, h));
          z = mix(1.05, -1.1, f);
          kk = 1;
        }
        P.push(x, y, z);
        K.push(kk);
        U.push(h - Math.abs(x), y);
      });
      if (j)
        for (let i = 0; i < n; i++) {
          const o = (j - 1) * n,
            q = (i + 1) % n;
          I.push(o + i, o + n + i, o + n + q, o + i, o + n + q, o + q);
        }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
    g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2));
    g.setAttribute('aK', new T.BufferAttribute(new Float32Array(K), 1));
    g.setIndex(I);
    return g;
  };
  for (const s of [1, -1]) {
    const up = s > 0,
      len = up ? 66 : 92,
      w0 = 19.6,
      w1 = 16.4,
      st = [];
    for (const sx of [-1, 1])
      for (let y = 5.7; y < len - (up ? 4 : 12); y += 2.7) {
        const h = wide(y, len, w0, w1, !up),
          x = sx * (h - 1.7),
          g = new T.CapsuleGeometry(0.23, 1.75, 4, 8);
        g.rotateZ(sx * 0.14);
        g.rotateX(-0.02);
        g.translate(x, y, top(x, y, h, len) + 0.02);
        st.push(g);
      }
    const put = (g) => {
        bend(g);
        if (!up) g.rotateZ(Math.PI);
        return g;
      },
      o = { out: [0, s * 13], more: { front: false, strap: s } },
      y0 = s * 22.4;
    const strap = add(
        'strap',
        put(strapOf(len, w0, w1, !up)),
        up ? M.leather() : M.leather2(),
        [0, y0, -2.0],
        -78,
        o,
      ),
      th = new T.Mesh(put(join(st)), M.thread());
    th.castShadow = th.receiveShadow = true;
    th.userData.part = strap;
    strap.mesh.add(th);
    add(
      'bar',
      alongX(
        spin(
          [
            [0, -10.6],
            [0.25, -10.6],
            [0.25, -9.9],
            [0.62, -9.8],
            [0.62, -8.6],
            [0.5, -8.4],
            [0.5, 8.4],
            [0.62, 8.6],
            [0.62, 9.8],
            [0.25, 9.9],
            [0.25, 10.6],
            [0, 10.6],
          ],
          20,
        ),
      ),
      M.steel(),
      [0, s * 23.9, -2.2],
      -78,
      { out: [0, s * 5.5], more: { front: false, strap: s } },
    );
    if (up) {
      const zb = (u) => -2 - u * u * 26,
        B = pipe(
          [
            [-9.6, 0, 0],
            [-9.8, 6, 0],
            [-8, 8.6, 0.3],
            [0, 9.2, 0.5],
            [8, 8.6, 0.3],
            [9.8, 6, 0],
            [9.6, 0, 0],
            [0, -0.6, 0],
          ],
          0.85,
          12,
          120,
          true,
        );
      const y = 66,
        u = (y - 4) / 78,
        tilt = -Math.atan((u * 52) / 78);
      B.rotateX(tilt);
      add('buckle', B, M.steel(), [0, 22.4 + y - u ** 3 * 6, zb(u)], -78, {
        out: [0, 22],
        more: { front: false, strap: s },
      });
      const tg = pipe(
        [
          [0, -0.4, 0.6],
          [0, 4, 0.95],
          [0, 9.6, 1.25],
        ],
        0.55,
        10,
        24,
      );
      tg.rotateX(tilt);
      add('tongue', tg, M.steel(), [0, 22.4 + y - u ** 3 * 6, zb(u)], -78, {
        out: [0, 26],
        more: { front: false, strap: s },
      });
      for (const yy of [50, 57]) {
        const v = (yy - 4) / 78,
          k = plate(rr(9.2, 2.6, 1.2), [rr(8.5, 1.9, 0.8)], -1.6, 1.6, 0.3);
        k.rotateX(Math.PI / 2 - Math.atan((v * 52) / 78));
        add('keeper', k, M.keeper(), [0, 22.4 + yy - v ** 3 * 6, zb(v)], -78, {
          out: [0, 13],
          more: { front: false, strap: s },
        });
      }
    }
  }
  for (const p of parts) p.z0 = p.home.z;
  return { parts, group, lettersDisc, moreDisc };
}
const rr = (w, h, b) => {
  const L = [];
  for (const [x, y, a] of [
    [1, 1, 0],
    [-1, 1, 1],
    [-1, -1, 2],
    [1, -1, 3],
  ])
    for (let i = 0; i <= 6; i++) {
      const q = ((a + i / 6) * Math.PI) / 2;
      L.push([x * (w - b) + Math.cos(q) * b, y * (h - b) + Math.sin(q) * b]);
    }
  return L;
};
const plateSquare = (s) => {
  const L = [];
  for (const [x, y] of [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ])
    L.push([x * s, y * s]);
  return L;
};
const inside = (p, L) => {
  let c = false;
  for (let i = 0, j = L.length - 1; i < L.length; j = i++)
    if (
      L[i][1] > p[1] !== L[j][1] > p[1] &&
      p[0] < ((L[j][0] - L[i][0]) * (p[1] - L[i][1])) / (L[j][1] - L[i][1]) + L[i][0]
    )
      c = !c;
  return c;
};
const turnover = (gs) => {
  const g = join(gs);
  g.rotateX(Math.PI);
  return g;
};
