/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Cuts the record. Plays each track of the tune into memory, and turns what the left and the right loudspeaker would do into the left and the right wall of the groove.
import { Sound } from './sound/sound.js';
import { FINE, LEVELS, LONG } from './sizes.js';
import { BARS, BPM, plan, TRACKS } from './tune.js';

export const RATE = 22050; // how finely the sound is kept, for the ear
export const TURN = 60 / (100 / 3); // seconds for one turn of the record
export const LASTS = (BARS * 4 * 60) / BPM; // seconds of sound in a track
export const PACE = LONG / LASTS; // groove widths that go by in one second, at the right speed
const SLOW = 6; // a wall shows its waves this many times larger than they are, each in its own place, or nobody could see them
const { abs, cos, exp, max, min, PI, round } = Math;
const N = LONG * FINE;
const breath = () => new Promise((go) => setTimeout(go, 0));

// keeps what lies below `hz`: twice, once forwards and once backwards, so that nothing moves
function low(a, hz, rate) {
  const k = 1 - exp((-2 * PI * hz) / rate),
    out = Float32Array.from(a);
  let v = out[0];
  for (let i = 0; i < out.length; i++) out[i] = v += (out[i] - v) * k;
  v = out[out.length - 1];
  for (let i = out.length - 1; i >= 0; i--) out[i] = v += (out[i] - v) * k;
  return out;
}
const top = (a) => a.reduce((m, v) => max(m, abs(v)), 1e-6);
const level = (a, to = 1) => {
  const k = to / top(a);
  return a.map((v) => v * k);
};

// A track, played once. What still rings at its end is laid over its beginning, so that it goes round without a seam
export async function press(track) {
  const tail = 1.6,
    lead = 0.1, // the desk waits this long before its first note
    seconds = track ? LASTS : LASTS * 4,
    b = await Sound.render(plan, {
      seconds: seconds + lead + tail,
      rate: RATE,
      script: [{ at: 0, mood: track }],
    }),
    n = round(seconds * RATE),
    from = round(lead * RATE);
  return [0, 1].map((side) => {
    const d = b.getChannelData(side),
      out = d.slice(from, from + n);
    for (let i = 0; i < tail * RATE && from + n + i < d.length; i++) out[i] += d[from + n + i];
    return out;
  });
}
// Lays the wave along the wall: short pieces of it, each in its own place in time, each drawn SLOW times larger
function enlarge(sound) {
  const out = new Float32Array(N),
    hop = 0.1 * (N / LASTS), // points of wall from one piece to the next
    per = (RATE * LASTS) / N, // points of sound for a point of wall
    count = round(N / hop),
    step = N / count;
  for (let c = 0; c < count; c++)
    for (let i = -step; i < step; i++) {
      const at = c * step + i,
        w = 0.5 + 0.5 * cos((PI * i) / step),
        k = c * step * per + (i * per) / SLOW,
        a = Math.floor(k),
        f = k - a,
        g = (j) => sound[(j + sound.length) % sound.length];
      out[((round(at) % N) + N) % N] += w * (g(a) + (g(a + 1) - g(a)) * f);
    }
  return out;
}
// how loud it is, moment by moment
const swell = (sound, hz) => {
  const a = low(
    sound.map((v) => abs(v)),
    hz,
    RATE,
  );
  return Float32Array.from({ length: N }, (_, i) => a[min(a.length - 1, round((i / N) * a.length))]);
};
// One track as walls: for every point [bend, nip, left, right]. The bass bends the whole canyon, a drum makes both walls jump inwards, the rest are waves on each wall by itself
export async function walls([left, right]) {
  const mid = left.map((v, i) => (v + right[i]) / 2),
    bassy = low(mid, 110, RATE);
  await breath();
  const heavy = swell(bassy, 1.1),
    hit = swell(
      mid.map((v, i) => v - bassy[i]),
      14,
    ),
    rest = swell(mid, 2.4);
  await breath();
  const mean = heavy.reduce((a, v) => a + v, 0) / N,
    bend = level(heavy.map((v) => v - mean)),
    nip = level(hit.map((v, i) => max(0, v - rest[i] * 0.8)));
  const sides = [];
  for (const s of [left, right]) {
    const lows = low(s, 90, RATE),
      mids = low(s, 420, RATE);
    sides.push(level(enlarge(mids.map((v, i) => lows[i] + (v - lows[i]) * 0.8))));
    await breath();
  }
  const out = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    out[i * 4] = bend[i];
    out[i * 4 + 1] = nip[i];
    out[i * 4 + 2] = sides[0][i];
    out[i * 4 + 3] = sides[1][i];
  }
  return out;
}
// the same wall seen from further and further away: each level is twice as soft as the one before
export function levels(wall) {
  const all = [wall];
  for (let l = 1; l < LEVELS; l++) {
    const a = all[l - 1],
      far = 2 ** (l - 1),
      out = new Float32Array(N * 4);
    for (let i = 0; i < N; i++)
      for (let c = 0; c < 4; c++)
        out[i * 4 + c] =
          a[i * 4 + c] * 0.5 + (a[((i + far) % N) * 4 + c] + a[((i - far + N) % N) * 4 + c]) * 0.25;
    all.push(out);
  }
  return all;
}
export { N as POINTS, TRACKS };
