/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Night. Fourteen strings of paper lanterns hang between two masts, each as slack as it likes, and mean nothing. One pull at
// the reel, all of them are tight, and every lantern stands where its letter needs it.
import { VERT, FRAG, SKY, out } from './glsl.js';
import { quads } from './stage/swarm.js';
import { random, sin, min, max, clip, PI } from './paintbox.js';

const ROWS = 7,
  DEEP = 21, // metres from the eye
  dye = (row) => 0.03 + ((row * 0.37) % 1); // the colour of a string
// the letters, five wide and seven high, a number of five bits for each row
const LETTERS = Object.fromEntries(
  `A 14 17 17 31 17 17 17|B 30 17 17 30 17 17 30|C 14 17 16 16 16 17 14|D 30 17 17 17 17 17 30|E 31 16 16 30 16 16 31|F 31 16 16 30 16 16 16|G 14 17 16 23 17 17 14|H 17 17 17 31 17 17 17|I 14 4 4 4 4 4 14|J 7 2 2 2 2 18 12|K 17 18 20 24 20 18 17|L 16 16 16 16 16 16 31|M 17 27 21 21 17 17 17|N 17 25 21 19 17 17 17|O 14 17 17 17 17 17 14|P 30 17 17 30 16 16 16|Q 14 17 17 17 21 18 13|R 30 17 17 30 20 18 17|S 15 16 16 14 1 1 30|T 31 4 4 4 4 4 4|U 17 17 17 17 17 17 14|V 17 17 17 17 17 10 4|W 17 17 17 21 21 27 17|X 17 17 10 4 10 17 17|Y 17 17 10 4 4 4 4|Z 31 1 2 4 8 16 31`
    .split('|')
    .map((l) => {
      const [as, ...rows] = l.split(' ');
      return [as, rows.map(Number)];
    }),
);
// [across from 0 to 1, which string] for every lantern of a word
function word(text, first) {
  const list = [],
    all = text.length * 6 - 1;
  [...text].forEach((as, i) => {
    (LETTERS[as] ?? LETTERS.O).forEach((bits, row) => {
      const on = (k) => k >= 0 && k < 5 && (bits >> (4 - k)) & 1;
      for (let k = 0; k < 5; k++) {
        if (!on(k)) continue;
        list.push([(i * 6 + k + 0.5) / all, first + row]);
      }
    });
  });
  return list;
}

const PLACE = `${VERT}
in vec2 at;
in vec4 a, b; // where it hangs, how large | dice, how bright, whose it is, how it swings
uniform vec3 right, up;
uniform float tall; // where the strings are far apart the lanterns are long, so that a letter has no holes
out vec2 q;
flat out vec4 is;
void main() {
  float s = sin(b.w), c = cos(b.w);
  vec2 v = b.z > 1.5 ? at * vec2(1.0, b.y) + vec2(0.0, -b.y) : at * 3.6 + vec2(0.0, -1.35);
  q = v;
  if (b.z < 1.5) v.y *= tall;
  v = mat2(c, s, -s, c) * v;
  is = b;
  vec3 r = normalize(right), u = b.z > 1.5 ? vec3(0.0, 1.0, 0.0) : normalize(up);
  gl_Position = seen(a.xyz + (r * v.x + u * v.y) * a.w);
}`;
const LOOK = (fine) => `${FRAG}
in vec2 q;
flat in vec4 is;
out vec4 o;
uniform float time;
${SKY}
${out(fine)}
void main() {
  if (is.z > 1.5) {
    // a mast of bamboo
    float knot = smoothstep(0.03, 0.0, abs(fract(q.y * 0.09) - 0.5) - 0.02);
    vec3 c = vec3(0.30, 0.17, 0.07) * (0.35 + 0.65 * sqrt(max(0.0, 1.0 - q.x * q.x))) * (1.0 - 0.4 * knot);
    o = give(c * (moonCol * 1.6 + horizon * 1.6 + vec3(0.5, 0.24, 0.09) + sunCol * 0.05), 1.0);
    return;
  }
  // paper round a flame: wider in its middle, open above
  vec2 v = q + vec2(0.0, 1.35);
  float wide = 0.80 + 0.22 * (1.0 - v.y * v.y), d = max(abs(v.x) - wide, abs(v.y) - 1.05), flick = 0.90 + 0.10 * sin(time * (7.0 + 5.0 * is.x) + is.x * 60.0);
  vec3 warm = is.z > 0.5 ? vec3(1.0, 0.07, 0.10) : mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.55, 0.13), is.x);
  float lit = is.y * flick, flame = exp(-dot(v - vec2(0.0, -0.28), v - vec2(0.0, -0.28)) * 1.9);
  float round1 = sqrt(max(0.0, 1.0 - v.x * v.x / (wide * wide)));
  vec3 paper = warm * (0.16 + 0.75 * round1 * 0.5 + 2.6 * flame) + vec3(1.0, 0.85, 0.5) * pow(flame, 5.0) * 1.6;
  float frame = max(smoothstep(0.86, 0.93, abs(v.y)), smoothstep(0.10, 0.03, abs(abs(v.x) - 0.42 * wide)) * 0.55);
  paper *= 1.0 - 0.75 * frame;
  float in1 = smoothstep(0.06, -0.06, d);
  float string1 = smoothstep(0.07, 0.03, abs(q.x)) * step(-0.35, q.y) * step(q.y, 0.05);
  // what it gives to the air round it
  float glow = exp(-max(0.0, length(v * vec2(1.0, 0.85)) - 0.7) * 1.5) * smoothstep(3.5, 1.6, length(v));
  vec3 c = paper * (0.10 + 1.15 * lit) * in1 + warm * glow * lit * 0.24 * (1.0 - in1);
  o = vec4(give(c, 1.0).rgb, max(in1, string1 * 0.7));
}`;

export function lamps(kit, { fine, rows }) {
  const { gl } = kit,
    roll = random(14),
    look = kit.program(LOOK(fine), PLACE, ['at', 'a', 'b']);
  const list = rows.flatMap((text, i) =>
    word(text, i * ROWS).map(([x, row]) => ({ x, row, dice: roll(), slide: roll(), swing: 0 })),
  );
  const many = ROWS * rows.length,
    most = list.length + 2,
    all = quads(gl, {
      most,
      parts: [4, 4],
      shape: { corners: [-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], size: 2 },
    });
  // each string: how tight it is (1: as a ruler), how fast that changes, how deep it hangs when it is let go
  const strings = Array.from({ length: many }, () => ({
    k: 0,
    v: 0,
    sag: 0.1 + 0.34 * roll(),
    more: roll() - 0.5,
    slide: (roll() - 0.5) * 0.34,
  }));
  // the lanterns from left to right on each string
  const on = strings.map((_, row) => list.filter((l) => l.row === row).sort((a, b) => a.x - b.x));
  // which ones the slips turn red: any, but always the same
  const order = list.map((l, i) => [l.dice, i]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); // prettier-ignore
  let red = 0,
    pulled = false,
    since = 9,
    ground = null;
  return {
    many: list.length,
    get pulled() {
      return pulled;
    },
    get tight() {
      return strings.reduce((a, s) => a + s.k, 0) / many;
    },
    pull(yes) {
      if (yes !== pulled) [pulled, since] = [yes, 0];
    },
    settle(yes) {
      pulled = yes;
      since = 9;
      for (const s of strings) Object.assign(s, { k: yes ? 1 : 0, v: 0 });
    },
    red(n) {
      red = min(n, 40);
    },
    step(dt) {
      since += dt;
      for (let rest = dt; rest > 1e-4; rest -= 1 / 120) {
        const h = min(rest, 1 / 120);
        strings.forEach((s, i) => {
          // the lowest one hangs next to the reel and is tight first
          const go = pulled && since > (many - 1 - i) * 0.013,
            w = go ? 25 : 5.5;
          s.v +=
            ((go || (pulled && s.k > 0.5) ? 1 : 0) - s.k) * w * w * h - 2 * (go ? 0.27 : 0.42) * w * s.v * h;
          s.k += s.v * h;
        });
      }
    },
    // The place in the window that they fill, seen from where the eye stands at the end: x, y (its middle), half its size, all
    // from -1 to 1 of the window
    place(eye, { x, y, w, h }) {
      const at = (a, b) => eye.place(x + (a * 2 - 1) * w, y + (1 - b * 2) * h, DEEP);
      const a = at(0, 0),
        b = at(1, 0),
        c = at(0, 1);
      ground = { a, across: b.map((v, i) => v - a[i]), down: c.map((v, i) => v - a[i]) };
      const high = (Math.hypot(...ground.down) / many) * 0.4;
      ground.size = min(
        (Math.hypot(...ground.across) / (Math.max(...rows.map((r) => r.length)) * 6)) * 0.62,
        high,
      );
      ground.tall = min(1.75, high / ground.size);
    },
    // `put(from, to, dice)`: draws one piece of string. All of them run over the mast and down to the reel
    draw(values, t, put, reel) {
      if (!ground) return;
      const { a, across, down, size } = ground,
        long = Math.hypot(...across),
        d = all.data;
      let n = 0;
      strings.forEach((s, row) => {
        const y = (row + (row >= ROWS ? 0.75 : 0) + 0.2) / (many + 0.5),
          loose = 1 - s.k,
          hang = loose * s.sag * long * 0.62;
        const spot = (x) => {
          const u = clip(x + loose * (s.slide * 4 * x * (1 - x))),
            sway = max(0, loose) * 0.05 * sin(t * 0.9 + row * 1.7 + u * 3) * long * 0.2;
          const fall = 4 * u * (1 - u) * hang + sin(u * PI * 3 + row) * loose * s.more * 0.03 * long;
          return a.map((v, i) => v + across[i] * (u * 1.0) + down[i] * y - (i === 1 ? fall : 0) + (i === 2 ? sway : 0));
        };
        let before = spot(-0.03);
        before = a.map((v, i) => v - across[i] * 0.035 + down[i] * y);
        if (reel) put(reel, before, dye(row), 0.10 * clip(loose));
        for (const l of on[row]) {
          const p = spot(l.x);
          put(before, p, dye(row));
          before = p;
          const i = list.indexOf(l),
            mine = order.indexOf(i) < red;
          const lit = 0.35 + 0.75 * clip(s.k) + 0.5 * clip(Math.abs(s.v) * 0.02);
          d.set([...p, size, l.dice, lit, mine ? 1 : 0, 0.10 * sin(t * (1.1 + l.dice) + l.dice * 30) + clip(loose) * 0.25 * sin(t * 1.3 + row) - s.v * 0.012 * (l.dice - 0.5)], n++ * 8);
        }
        put(before, a.map((v, i) => v + across[i] * 1.035 + down[i] * y), dye(row));
      }); // prettier-ignore
      // the two masts
      for (const x of [-0.035, 1.035]) {
        const p = a.map((v, i) => v + across[i] * x - down[i] * 0.03);
        d.set([...p, long * 0.0055, 0, 260, 2, 0], n++ * 8);
      }
      return () => {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        kit.use(look, { ...values, tall: ground.tall });
        all.draw(n);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      };
    },
  };
}
