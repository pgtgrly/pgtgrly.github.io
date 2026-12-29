/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Lava channels fire a glassworks on the black beach. The glass changes
// colour when a different mineral is tipped into the pot.
import { paper, brush, line, oval, bloom, wash, place, random, clip, min, PI, sin, cos } from './paintbox.js';
import { outline } from './marks.js';
import { spelling } from './words.js';
import { prepare as workersReady, workers, tongs } from './glass.js';
const stone = '#160e19';
const palette = {
  pop: ['#fd5906', '#942421', '#ef4510', '#ffb400', '#ffea5a', '#fff19a'],
  attract: ['#f74264', '#84133a', '#f33242', '#ffa978', '#ffdcaf', '#fffed5'],
  orbit: ['#9177ff', '#531c8a', '#7f31e9', '#6d9ffe', '#70fdff', '#e9fff8'],
  pour: ['#08cfb0', '#185665', '#027d8a', '#00c9ae', '#5bffce', '#ffffc9'],
};
function table(low) {
  return paper(
    920,
    720,
    (c) => {
      c.translate(460, 360);
      const r = random(244);
      oval(c, 0, -12, 440, 340, bloom(c, 0, 0, 403, '#ff981a', '#b82d15', '#4a1627da', '#38122100'));
      // The kiln mouth and fire bricks.
      const arch = (a, b, u, v) => {
        const p = new Path2D();
        p.arc(0, 7, a, u, v);
        p.arc(0, 7, b, v, u, true);
        p.closePath();
        return p;
      };
      for (let i = 0; i < 19; i++) {
        const a = PI * (1 + i / 19),
          b = a + PI / 19 - 0.009;
        brush(
          c,
          arch(306, 241, a, b),
          wash(c, 240 * cos(a), 240 * sin(a), 310 * cos(a), 310 * sin(a), '#b4421e', '#3d1727', '#100e15'),
          stone,
          3,
        );
        line(c, arch(249, 238, a, b), '#f3751e', 1.7);
        brush(c, arch(277, 251, a + 0.019, b - 0.019), i % 3 ? '#411928' : '#6f231b');
      }
      for (let i = 0; i < 170; i++) {
        const a = r() * PI + PI,
          d = 120 + r() * 117;
        const size = 0.4 + r() * 3.7;
        const x = d * cos(a),
          y = d * sin(a);
        oval(c, x, y, size, size * 1.46, i % 3 ? '#ffdc78' : '#ff7315');
      }
      brush(
        c,
        'M-402 171Q-269 117 -157 144Q-40 104 119 131L349 144L403 195L337 241L253 230L187 284L91 270L-10 302L-135 271L-212 275L-306 227L-361 234Z',
        wash(c, 0, 101, 0, 306, '#ac321e', '#4a1521', '#21101c', stone),
      );
      for (let i = 0; i < 82; i++) {
        const x = (r() - 0.5) * 737,
          y = 147 + r() * 64;
        const shape = new Path2D();
        shape.moveTo(x, y);
        shape.lineTo(x + r() * 31, y - 5);
        shape.lineTo(x + 30 * r(), y + 12 * r());
        shape.lineTo(x - 3, y + 4 + r() * 46);
        shape.closePath();
        brush(c, shape, i % 3 ? '#2c1622' : '#631d22');
      }
      oval(c, 0, 161, 309, 51, '#110b16');
      oval(
        c,
        0,
        143,
        298,
        44,
        wash(c, -292, 141, 290, 141, '#491423', '#ffc35a', '#6f2c27', '#e95520', '#561929'),
        0,
        stone,
        5,
      );
      oval(c, 0, 130, 294, 40, wash(c, 0, 97, 0, 158, '#ffdd82', '#a2270b', '#551127'), 0, '#d46020', 5);
      oval(c, 0, 129, 276, 33, '#150f19', 0, '#ff8122', 3);
      oval(c, 0, 130, 205, 25, bloom(c, 0, 132, 182, '#ffb731', '#eb3310', '#a9251600'));
      // Heat shield and iron stirrups to hold today's mould.
      const iron = wash(c, -148, -155, 165, 82, '#27101f', '#f98942', '#642e24', '#f6bb5f', '#7a2d22');
      oval(c, 0, -20, 162, 166, iron, 0, stone, 6);
      oval(c, 0, -22, 151, 155, '#1a0b17', 0, '#7d291d', 6);
      for (let i = 0; i < 8; i++) {
        const t = (i * PI) / 4;
        place(c, 154 * cos(t), -22 + 158 * sin(t), t, 1, () => {
          brush(c, 'M-12 -12H16V13H-12Z', '#923b29', stone, 3);
          oval(c, 2, 0, 7, 7, '#ffd06b', 0, stone, 1.8);
          line(c, 'M-2 -2L6 3', '#682128', 2);
        });
      }
    },
    low ? 0.75 : 1.21,
  );
}
function crucible(low) {
  return paper(
    221,
    118,
    (c) => {
      c.translate(100, 59);
      brush(
        c,
        'M-73 -32H78L45 34Q37 53 -27 45L-53 33Z',
        wash(c, -80, 0, 75, 14, '#44142a', '#da3717', '#ffc445', '#a72b20', '#491526'),
        stone,
        4,
      );
      line(c, 'M-55 -1Q3 13 56 -2', '#691622', 8);
      line(c, 'M-54 -4Q2 10 56 -5', '#ffae36', 2);
      brush(
        c,
        'M-80 -30Q-47 -58 69 -44L109 -30L63 -12Q-39 4 -80 -30Z',
        wash(c, 0, -49, 0, 2, '#5a1424', '#f57517', '#a42223'),
        stone,
        4,
      );
      oval(c, -2, -26, 62, 11, '#ffb321');
      oval(c, 7, -23, 51, 8, '#fff4a6');
      for (let i = 0; i < 4; i++) oval(c, -32 + i * 21, 21 + 3 * sin(i), 4, 4, '#ffdc7d', 0, '#7b2a27', 1.4);
    },
    low ? 1 : 1.65,
  );
}
let state;
// A flame stands in for the sign if the catalogue is empty.
const flame =
  'M47 5C52 23 17 34 16 60A34 34 0 0 0 84 60C84 49 79 32 69 24C71 37 65 43 61 44C64 25 56 11 47 5Z M51 50C48 60 36 64 36 75A14 14 0 0 0 64 75Q64 63 51 50Z';
function mould(s) {
  const app = s.app;
  const dyes = palette[app?.motion] || palette.pop;
  const path = new Path2D(app ? outline(app) : flame);
  const spell = spelling(app);

  return { path, dyes, spell, app };
}
const beads = (() => {
  const r = random(544);
  return Array.from({ length: 37 }, (_, i) => {
    return { t: i / 37, reach: r(), size: 1.75 + r() * 4.6 };
  });
})();
let stage,
  melt,
  pourAt = -100,
  again = 0,
  tip = 1;
function prepare(s) {
  stage ??= table(s.low);
  melt ??= crucible(s.low);
  workersReady(s.low);
  if (!state || state.app !== s.app) state = mould(s);
}
function burn(c, rush) {
  const { dyes: ink, path } = state;
  c.save();
  c.translate(0, -22);
  oval(c, 0, 0, 145, 145, bloom(c, 2, 3, 139, ink[0] + 'b2', '#270f1ce9', '#120d15'));
  const k = 2.62;
  c.translate(-k * 50, -k * 50);
  c.scale(k, k);
  c.lineJoin = 'round';
  line(c, path, ink[0] + '7b', 6.3);
  c.save();
  c.translate(0, 2);
  line(c, path, ink[1], 5.5);
  c.restore();
  line(c, path, ink[3], 2.9);
  line(c, path, ink[5], 1.7);
  c.fillStyle = wash(c, 26, -4, 72, 96, ink[2], ink[4], ink[3], ink[2], ink[3], ink[4]);
  c.fill(path, 'evenodd');
  c.clip(path, 'evenodd');
  c.strokeStyle = ink[1] + '8a';
  c.lineWidth = 4;
  c.stroke(path);
  const a = 8 + rush * 34;
  c.fillStyle = '#ffffb86f';
  c.beginPath();
  c.moveTo(-1, a + 31);
  c.lineTo(105, a - 32);
  c.lineTo(105, a - 38);
  c.lineTo(-1, a);
  c.closePath();
  c.fill();
  c.fillStyle = '#fffecfc6';
  c.beginPath();
  c.moveTo(-3, a + 32);
  c.lineTo(69, a - 8);
  c.lineTo(18, a + 26);
  c.closePath();
  c.fill();
  c.restore();
}
function tiles(c, rush) {
  const { spell } = state;
  const word = again % 2 ? spell.after : spell.before;
  if (!word) return;
  const w = min(81, 525 / word.length);
  c.font = '45px Anton';
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  for (let i = 0; i < word.length; i++) {
    const x = w * (i + 0.5 - word.length / 2),
      y = 216 - 23 * rush * (1 + 0.21 * sin(i * 0.7));
    place(c, x, y, 0.042 * sin(i * 5.1), 1, () => {
      const shape = 'M-31 -30L21 -35L31 -23L33 32L-22 36L-31 19Z';
      c.save();
      c.scale(w / 81, 1);
      brush(c, shape, wash(c, -41, -16, 42, 33, '#aa3818', '#461520', '#241222', '#11101d'), '#f96e24', 3);
      line(c, 'M-26 -25L22 -30L27 -21', '#ffe36b', 3);
      c.restore();
      c.fillStyle = '#fff38e';
      c.fillText(word[i], 0, 18);
    });
  }
}
function cast(s, rush) {
  const { c } = s;
  const x = -112,
    y = -240;
  const a = 0.19 + 0.49 * rush;
  const tapX = x + 109 * cos(a) + 30 * sin(a),
    tapY = y + 109 * sin(a) - 30 * cos(a);
  c.fillStyle = wash(c, 0, -243, 0, -113, '#fff9a5', '#f8740c', '#f32c0861');
  c.beginPath();
  c.moveTo(tapX - 7, tapY);
  c.bezierCurveTo(tapX - 7, tapY + 19, -11, -197, -7, -165);
  c.lineTo(10, -165);
  c.bezierCurveTo(8, -214, tapX + 13, tapY + 24, tapX + 8, tapY - 5);
  c.closePath();
  c.fill();
  for (let j = 0; j < 7; j++) {
    const p = (s.t * 2 + j * 0.139) % 1;
    const z = 6 * sin(PI * p);
    oval(c, tapX * (1 - p) + sin(j) * 4.9, -162 - (1 - p) * (1 - p) * (-tapY - 162), z, z * 1.4, '#fffc94');
  }
  place(c, x, y, a, 1, () => c.drawImage(melt, -100, -59, 221, 118));
}
function scatter(s, rush) {
  const { c, t } = s;
  const { app, dyes } = state;
  c.fillStyle = dyes[4];
  for (const bead of beads) {
    const u = (t * 0.46 + bead.t) % 1;
    let a = bead.t * PI * 2 + 0.1 * t;
    let d = 153 + bead.reach * 38;
    if (app?.motion === 'attract') {
      d += 94 * (1 - u) - rush * 78;
    } else if (app?.motion === 'orbit') {
      a += t * (bead.reach + 0.4) + rush * 2;
    } else if (app?.motion === 'pour') {
      a = (bead.t < 0.5 ? 1 : -1) * (0.76 + u * 2.39) - PI / 2;
      d += 21 * rush;
    } else d += 74 * rush;
    const z = bead.size * (0.65 + rush);
    const x = d * cos(a),
      y = d * sin(a) - 22;
    oval(c, x, y, z, z, dyes[4]);
  }
}
function draw(s) {
  prepare(s);
  const { c } = s;
  const lift = clip(1 - (s.t - pourAt) / 1.52);
  const rush = 0.89 * sin(lift * PI) + 0.09 * again;
  c.drawImage(stage, -460, -360, 920, 720);
  burn(c, rush);
  scatter(s, rush);
  tongs(c, rush);
  workers(s, rush, tip);
  cast(s, rush);
  tiles(c, rush);
}
function pour(s, d = 1) {
  again = 1 - again;
  tip = d;
  pourAt = s.t;
}
export const foundry = {
  draw,
  prepare,
  tap: (s) => pour(s),
  change(s, d) {
    state = undefined;
    again = 1;
    pour(s, d);
  },
};
