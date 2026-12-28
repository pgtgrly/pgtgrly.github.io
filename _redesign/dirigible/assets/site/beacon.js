/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The lantern room sends a sweep of light to the three ships on night watch.
import { place, oval, line, brush, wash, bloom, clip, ease, sin, cos } from './paintbox.js';
import {
  navy,
  shade,
  brass,
  red,
  gilt,
  ivory,
  smoke,
  box,
  stud,
  mount,
  rod,
  metal,
  flare,
  porthole,
  wheel,
} from './foundry.js';

function observatory(c) {
  // A cupola on a shallow hull of blued steel.
  const cold = wash(c, -114, 77, 145, 187, '#4d97a7', '#213e60', '#172e4a', '#142439');
  brush(c, 'M-402 80Q-343 65 -204 55L294 48L400 75Q327 223 -92 208Q-292 195 -402 80Z', cold, navy, 6);
  brush(c, 'M-342 136Q-81 209 341 139Q290 176 192 187Q-144 249 -342 136Z', '#162438', navy, 3);
  line(c, 'M-370 111Q-119 224 378 109M-318 159Q-91 232 297 160', brass, 4.6);
  for (let i = 0; i < 12; i++) {
    const x = i * 57 - 312;
    const y = 113 - 28 * (x / 312) ** 2;
    porthole(c, x, y, 21, i % 4 !== 2);
    stud(c, x, y + 38, 4);
  }
  rod(c, -392, 71, 394, 71, 21);
  rod(c, -401, 53, 401, 53, 12, true);
  for (const d of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const x = (161 + i * 44) * d;
      rod(c, x, 48, x, -4, 7, true);
      stud(c, x, -5, 6);
    }
    rod(c, d * 162, -7, d * 389, -7, 8);
    rod(c, d * 394, 85, d * 409, -69, 9, true);
    porthole(c, d * 411, -75, 17, true);
  }
  const quarters = 'M-176 -38Q-165 -63 -132 -68H124L180 -44L210 48H-215Z';
  brush(c, quarters, wash(c, -208, 0, 209, 14, '#184161', smoke, '#427f87', '#27496a', '#152c48'), navy, 5);
  c.save();
  c.clip(new Path2D(quarters));
  for (let i = -4; i <= 4; i++) {
    const x = i * 44;
    box(
      c,
      x - 16,
      -27,
      31,
      54,
      i % 3 ? wash(c, x, -29, x, 27, '#fffa9e', '#ffc557', '#ec7829') : navy,
      navy,
      8,
      4,
    );
    line(c, 'M' + x + ' -24V27m-15 -22h31', navy, 3);
    stud(c, x, 38, 4);
  }
  c.restore();
  box(c, -192, -57, 384, 23, metal(c, -57, 24), navy, 8, 3);
  // Rails on either side of the lamp, attached to the lantern room.
  for (const d of [-1, 1]) {
    rod(c, d * 129, -55, d * 129, -183, 18, true);
    rod(c, d * 141, -53, d * 141, -192, 6);
    rod(c, d * 129, -155, d * 70, -190, 12);
    for (let j = 0; j < 3; j++) {
      box(c, d * 130 - 15, -132 + j * 29, 31, 13, metal(c, -127 + j * 29, 13), navy, 4);
    }
  }
  const dome = 'M-153 -186C-151 -319 101 -322 153 -186Z';
  brush(
    c,
    dome,
    wash(c, -157, -257, 161, -208, '#3b6787', '#f3bb64', '#b97240', '#74372e', '#283851'),
    navy,
    5,
  );
  c.save();
  c.clip(new Path2D(dome));
  for (let i = -3; i <= 3; i++) {
    line(c, 'M0 -302Q' + i * 39 + ' -269 ' + i * 42 + ' -187', shade, 6);
    line(c, 'M5 -302Q' + (i * 39 + 4) + ' -269 ' + (i * 42 + 4) + ' -187', gilt, 2.2);
  }
  c.restore();
  rod(c, -162, -188, 161, -188, 22);
  for (let i = -5; i <= 5; i++) stud(c, i * 28, -186, 4);
  porthole(c, 0, -248, 37, true);
  rod(c, -20, -285, 20, -285, 21, true);
  rod(c, 0, -291, 0, -316, 16);
  stud(c, 0, -316, 11);
}
function glass(c, x, y, k, beam) {
  const flareSize = 55 + 105 * k;
  c.save();
  c.translate(x, y);
  box(
    c,
    -91,
    -53,
    182,
    106,
    wash(c, -85, 0, 88, 0, '#16405eab', '#53a1bedf', '#e4e6bcde', '#487997a3', '#1a3648d1'),
    navy,
    20,
    4,
  );
  const glow = bloom(c, 0, 0, flareSize, '#fffada', '#ffcc5e64', '#f8762400');
  oval(c, 0, 0, flareSize, flareSize, glow);
  box(
    c,
    -28,
    -43,
    56,
    85,
    wash(c, -31, 0, 31, 0, '#ac491c', '#ffb12d', '#fff6bb', '#ffe78f', '#d67428'),
    shade,
    13,
    3,
  );
  flare(c, 0, 0, flareSize);
  for (let i = -3; i <= 3; i++) line(c, 'M-87 ' + i * 13 + 'h174', '#ffefb680', 2.1);
  for (const d of [-1, 1]) rod(c, d * 64, -47, d * 64, 47, 8);
  c.rotate(beam);
  c.globalAlpha *= 0.27 + 0.68 * k;
  brush(c, 'M0 -12L704 -206L704 220L0 12Z', wash(c, 0, 0, 693, 0, '#fff9c9d4', '#ffd46e73', '#f9daa000'));
  flare(c, 0, 0, 42 + 37 * k);
  c.restore();
}
// A compact version of the broad gold passenger envelope. Point every
// bow inward toward the tower so a return signal comes from a lamp.
function launch(c) {
  brush(c, 'M-54 -11L-86 -29L-79 -2L-87 24L-49 12Z', red, navy, 3);
  oval(c, 3, 0, 77, 32, wash(c, 0, -32, 0, 32, '#e2c787', '#946344', '#503b43', '#202a41'), 0, navy, 3);
  line(c, 'M-72 -6Q-29 -31 72 -8M-67 11Q17 32 76 12', gilt, 2);
  line(c, 'M-46 -23Q-56 0 -45 25M47 -26Q59 0 45 26', red, 9);
  line(c, 'M-39 -24Q-49 0 -38 25M40 -27Q52 0 38 28', ivory, 3);
  box(c, -31, 20, 63, 21, metal(c, 20, 21, true), navy, 9, 3);
  for (let i = -2; i <= 2; i++) oval(c, 11 * i, 29, 2.6, 3.3, ivory);
}
const bearing = (t, i) => (i === 1 ? -1 : 1) * (324 + 58 * cos(t * 0.167 + i * 0.8));
const level = (t, i) => -241 + 48 * i + 14 * sin(0.6 * t + i);
function aim(t, i) {
  return Math.atan2(level(t, i) + 119, bearing(t, i));
}
function find(t, age) {
  if (age < 0.82) return aim(t, 0);
  if (age > 1.87) return aim(t, 2);
  const from = age < 1.39 ? 0 : 1;
  const progress = ease((age - 0.82 - 0.57 * from) / 0.44);
  return aim(t, from) * (1 - progress) + aim(t, from + 1) * progress;
}
function signal(c, pilot, i, t, age, calm, k) {
  const x = bearing(t, i),
    y = level(t, i);
  const elapsed = age - 0.72 - i * 0.58;
  const reply = calm ? k : clip(1 - Math.abs(elapsed) * 1.72);
  const d = x < 0 ? 1 : -1;
  const angle = -0.14 + 0.18 * i;
  const size = 0.88 - i * 0.09;
  place(c, x, y, angle, size, () => {
    c.scale(d, 1);
    pilot(c);
    flare(c, 69, -1, 17 + 70 * reply, reply < 0.5);
  });
  if (reply <= 0.01) return;
  const leadX = x + d * size * 69 * cos(angle),
    leadY = y + d * size * 69 * sin(angle);
  c.save();
  c.globalAlpha *= reply * 0.82;
  c.beginPath();
  c.moveTo(leadX, leadY);
  c.lineTo(0, -119);
  c.lineWidth = 2.25;
  c.strokeStyle = ivory;
  c.stroke();
  const travel = calm ? 0.62 : clip(1 - (elapsed + 0.27) * 1.43);
  flare(c, leadX * travel, -119 + (leadY + 119) * travel, 39, false);
  c.restore();
}
export function beacon() {
  const platform = mount(888, 664, observatory, 1.23);
  const pilot = mount(185, 94, launch, 1.29);
  let start = -99,
    active = false;
  return {
    call(s) {
      start = s.t;
      active = !active;
    },
    draw({ c, t, calm }) {
      const age = t - start;
      const k = calm ? +active : ease(age / 0.31) * (1 - ease((age - 2.3) * 0.67));
      const watch = calm ? -0.19 : -0.198 + 0.19 * sin(0.67 * t);
      const beam = k ? watch * (1 - k) + k * find(t, calm ? 0 : age) : watch;
      const cast = calm ? k : ease(age / 0.51) * (1 - ease((age - 3.13) * 0.81));
      const h = 64 + 75 * cast;
      // A chain of lights drops beneath the keel.
      for (const d of [-1, 1]) {
        rod(c, d * 66, 153, d * 56, 163 + h, 5, true);
        for (let i = 0; i < 6; i++) {
          const f = i / 5;
          const cx = d * (66 - 10 * f),
            cy = 168 + h * f;
          if (d === 1) rod(c, -cx, cy, cx, cy, 6);
          if (i > 0 && cast > 0.021) flare(c, cx, cy, 19 * cast);
        }
      }
      platform(c);
      glass(c, 0, -119, k, beam);
      for (const d of [-1, 1]) {
        wheel(c, d * 247, 15, 45, 0.67 * d + k * 1.9);
        flare(c, d * 411, -75, 26 + 14 * cos(t * 1.9) + 53 * k, d > 0);
      }
      flare(c, 0, -316, 34 + 15 * cos(t * 1.4) + 97 * k, false);
      flare(c, 0, -246, 24 + 28 * k);
      for (let i = 0; i < 3; i++) signal(c, pilot, i, t, age, calm, k);
    },
  };
}
