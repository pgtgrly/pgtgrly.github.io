/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Road geometry. The back tooth is centred at (-246,0). The chainring
// is 190 units ahead of it and 35 lower. Both gears drive the same run.
import { PI, TAU, sin, cos, place, brush, line } from './paintbox.js';
import {
  cutouts,
  rect,
  dot,
  ring,
  dash,
  foil,
  graphic,
  night,
  navy,
  ink,
  blue,
  white,
  chalk,
  flag,
  tour,
  steel,
  dust,
} from './paint.js';

export const backX = -246,
  frontX = 246,
  hubX = -56,
  hubY = 35,
  R = 169,
  gearRatio = 2.46,
  throwLength = 82;
function spokes(c, lightweight) {
  const n = lightweight ? 10 : 14;
  const spokes = new Path2D('M-8 17L12-151L-3-149L3 16Z');
  c.save();
  for (let i = 0; i < n; i++) {
    brush(c, spokes, i % 2 ? navy : ink);
    line(c, 'M-2 1L3-136', steel, 1.7);
    c.rotate(TAU / n);
  }
  c.restore();
  ring(c, 0, 0, R - 7, 13, night);
  ring(c, 0, 0, R - 15, 21, navy);
  ring(c, 0, 0, R - 23, 3.6, night);
  ring(c, 0, 0, R - 8, 3.1, steel);
  ring(c, 0, 0, R - 20, 1.3, dust);
  c.save();
  for (let i = 0; i < 3; i++) {
    // A short section of painted rim moves with the valve.
    const arc = 'M-61-136Q-22-154 31-145L35-151Q-8-162-63-143Z';
    brush(c, arc, white);
    for (let j = 0; j < 3; j++) {
      brush(c, 'M-95-115L-91-128L-78-131L-84-119Z', j === 0 ? tour : flag);
      c.rotate(0.093);
    }
    c.rotate(TAU / 3 - 0.279);
  }
  c.restore();
  c.save();
  c.rotate(-0.291);
  rect(c, -4, 129, 8, 23, ink);
  rect(c, -1, 131, 3.8, 11, white);
  c.restore();
  dot(c, 0, 0, 16, ink);
  ring(c, 0, 0, 14, 4, foil(c, -8, -10, 14, 21));
}
function cog(c, r, n, metallic) {
  const p = new Path2D();
  for (let j = 0; j < n; j++) {
    const a = (TAU * j) / n;
    for (let k = 0; k < 4; k++) {
      const length = r + (k === 1 || k === 2 ? 2.42 : -1.47);
      const t = a + (TAU * (k * 0.25)) / n;
      p.lineTo(sin(t) * length, -cos(t) * length);
    }
  }
  p.closePath();
  line(c, p, navy, 8);
  line(c, p, metallic, 4);
}
function chainring(c) {
  dot(c, 0, 0, 48, navy);
  ring(c, 0, 0, 40, 11, foil(c, -31, -32, 72, 59));
  cog(c, 50, 42, dust);
  for (let j = 0; j < 5; j++) {
    brush(c, 'M-9 0L-21-32Q-19-48 14-42L11-34L7 1Z', ink, night, 3.2);
    line(c, 'M-14-34Q-5-40 9-37', dust, 2.1);
    dot(c, -5, -28, 4.6, steel);
    dot(c, -5, -29, 2.7, chalk);
    c.rotate(TAU / 5);
  }
  ring(c, 0, 0, 14, 5, night);
}
function cassette(c) {
  dot(c, 0, 0, 32, night);
  for (let i = 0; i < 4; i++) ring(c, 0, 0, 29 - i * 5, 3.8, i % 2 ? dust : steel);
  cog(c, 21, 18, dust);
  dot(c, 0, 0, 16, ink);
  ring(c, 0, 0, 15, 4, steel);
  dot(c, 0, 0, 8, chalk);
}
function chain(c) {
  // Close under the chainstay through an articulated take-up arm.
  const run = 'M-242-22L-54-16A51 51 0 0 1-54 86L-204 71Q-235 74-250 27Q-251 20-261 13Q-274-19-242-22Z';
  line(c, run, night, 8);
  line(c, run, dust, 5);
  dash(c, run, steel, 4.5, [3, 6]);
  const spring = 'M-247 0L-255 23L-224 69';
  line(c, spring, night, 15);
  line(c, spring, blue, 7);
  for (const [x, y] of [
    [-255, 21],
    [-226, 61],
  ]) {
    dot(c, x, y, 14, night);
    dot(c, x, y, 9, steel);
    dot(c, x, y, 5, chalk);
  }
}
function frame(c, k) {
  const beam = 'M-163-326L-56 35L162-181L143-247L-134-225L-246 0L-56 35M159-193L246 0';
  line(c, beam, night, 24);
  // The flattened seat tube and fork crown are deeper than the stays.
  graphic(c, 'M-57 50L-92 15L102-214L148-235L173-163L145-152L133-164L-29 34Z', k.shade, 5);
  graphic(c, 'M-72 23L-144-243L-111-242L-38 36L-107 37L-247 11L-242-13Z', k.bike, 5);
  graphic(c, 'M-33 35L132-123L159-176L144-200L77-95L-64 18Z', k.bike, 5);
  brush(c, 'M-33 29L148-169L121-127L22-18Z', k.dark);
  line(c, 'M-65 39L-246 0L-128-224L138-246', k.bike, 12);
  line(c, 'M-208 0L-84 20M-153-194L-234-25', k.dark, 4.3);
  line(c, 'M-128-221L133-243', k.bike, 23);
  line(c, 'M-120-220L131-240', k.dark, 7);
  line(c, 'M-107-231L121-250', white, 3.8);
  graphic(c, 'M127-267L160-270L192-157L246-11L228-5L145-157Z', k.bike, 6);
  brush(c, 'M130-251L173-179L235-11L226-18L147-164Z', k.dark);
  line(c, 'M159-250L187-158L240-21', white, 3.9);
  graphic(c, 'M-163-327L-139-332L-110-227L-136-217Z', ink, 5);
  brush(c, 'M-154-313L-149-306L-126-233L-135-245Z', steel);
  graphic(c, 'M-200-332Q-211-349-189-351L-101-341L-80-333Q-75-324-103-325H-189Z', night);
  line(c, 'M-196-345L-133-340', dust, 4);
  line(c, 'M-182-325Q-133-310-101-325M-160-329L-172-315', navy, 6);
  // Bottle cage in the open triangle.
  place(c, -13, -98, 0.56, 0.68, () => {
    graphic(c, 'M-28-68Q-20-83 0-85Q30-82 26-60L21 48Q2 58-27 51Z', chalk, 5);
    rect(c, -15, -94, 30, 15, navy);
    brush(c, 'M-24-53L24-43V-11L-25-25ZM-23-4L20 4V13L-22 9Z', k.shade);
    line(c, 'M-36-16L-17 55L16 53L29-4', night, 7);
  });
  for (let j = 0; j < 4; j++)
    place(c, 22 + j * 14, -35 - j * 15, -0.79, 1, () => {
      brush(c, 'M-9-16H1L11 11H-2Z', j === 3 ? k.rim : white);
    });
  // Steering stem, curved drops and leading hood.
  line(c, 'M151-236L142-274L205-266L245-275', night, 20);
  line(c, 'M155-271L182-268', dust, 4);
  const bar = 'M202-266C256-274 281-238 249-205Q237-192 202-189';
  line(c, bar, night, 24);
  line(c, bar, ink, 16);
  dash(c, bar, navy, 17, [2, 8]);
  line(c, 'M201-272Q285-275 250-205', steel, 3.2);
  line(c, 'M243-259L254-283L270-295Q279-291 267-268L266-218', night, 12);
  line(c, 'M265-269L263-225', white, 3.5);
  line(c, 'M242-249Q209-204 163-185M201-268Q138-194-23-231', navy, 3);
  for (const x of [backX, frontX]) {
    dot(c, x, 0, 14, night);
    dot(c, x, 0, 9, k.rim);
    dot(c, x, 0, 5, navy);
  }
}
function crank(c) {
  graphic(c, 'M-11 1Q-12-12 0-13L87-10L88 10L3 14Z', ink, 4);
  line(c, 'M3 9L76 6', steel, 3.4);
  dot(c, 4, 0, 8, dust);
  dot(c, 2, 0, 5, night);
}
// Every bike takes the same wheels and gear train. Only the frame is
// painted in team colours, on the same sheet as its rider.
export function fittings(stock, d, lightweight) {
  const part = cutouts(stock, 358, 651, d);
  return {
    wheel: part(0, 0, 358, 358, 179, 179, (c) => spokes(c, lightweight)),
    links: part(0, 368, 345, 149, 298, 39, chain),
    ring: part(0, 527, 124, 124, 62, 62, chainring),
    cassetteWheel: part(134, 527, 82, 82, 41, 41, cassette),
    pedal: part(226, 527, 126, 45, 22, 22, crank),
  };
}
export function bicycle(part, k, { wheel, ring, cassetteWheel, links, pedal }) {
  const body = part(0, 0, 625, 429, 307, 371, (c) => frame(c, k));
  return (c, phase) => {
    const travel = phase * gearRatio;
    wheel(c, backX, 0, travel);
    wheel(c, frontX, 0, travel + 0.71);
    pedal(c, hubX, hubY, phase + PI);
    body(c);
    links(c);
    cassetteWheel(c, backX, 0, travel);
    ring(c, hubX, hubY, phase);
    pedal(c, hubX, hubY, phase);
  };
}
