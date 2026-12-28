/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A porcelain wind bell on a lacquer stand. The body, the bronze
// clapper and the strip of paper turn about three separate joints.
import { pose } from './pose.js';
import { vessel } from './vessel.js';
import { shoal, tanzaku } from './kingyo.js';
import { wheel, coil, red, black, brass, blue, iron, porcel } from './wheel.js';
import { clay } from './clay.js';
import { sin, cos, PI } from './paintbox.js';

const dome = [
  [0.027, 0.69],
  [0.049, 0.715],
  [0.079, 0.717],
  [0.132, 0.684],
  [0.205, 0.681],
  [0.36, 0.676],
  [0.49, 0.662],
  [0.587, 0.643],
  [0.668, 0.613],
  [0.75, 0.569],
  [0.833, 0.507],
  [0.901, 0.417],
  [0.956, 0.309],
  [0.998, 0.194],
  [1.014, 0.09],
  [1.031, 0.056],
];
const well = [
  [0.997, 0.084],
  [0.941, 0.261],
  [0.874, 0.397],
  [0.753, 0.509],
  [0.637, 0.576],
  [0.37, 0.628],
  [0.22, 0.631],
  [0.104, 0.639],
  [0.036, 0.648],
  [0.018, 0.664],
  [0.027, 0.69],
];
const plinth = [
  [-1.539, 0.594],
  [-1.497, 0.609],
  [-1.452, 0.582],
  [-1.448, 0.516],
  [-1.387, 0.48],
  [-1.36, 0.402],
  [-1.36, 0],
];

function paperStrip() {
  const data = clay();
  data.grid(7, 22, (u, v) => [[(u - 0.5) * 0.316, -v * 0.943, 0], [0, 0, 1], [u, v], 1, -1]);
  return data;
}
function frame(d, h) {
  const foot = d.mesh(wheel(plinth)),
    arch = coil(d, 1.431, 0.057, 128),
    line = coil(d, 1, 0.0059, 128);
  return () => {
    const p = pose(null, 0, 0, -0.144);
    d.shade(0.14, -1.457, 1.012, 0.126, 0.82, 0.203, 0.014);
    d.piece(arch, pose(p, 0, 0, 0, 1, PI / 2), iron);
    for (const r of [1.404, 1.46]) d.piece(line, pose(p, 0, 0, 0.051, r, PI / 2), brass, 1);
    d.piece(foot, pose(p, 0, 0, 0, [1.018, 1, 0.664], 0.036), black);
    d.piece(line, pose(p, 0, -1.463, -0.039, [0.599, 1, 0.395], 0.036), brass, 1);
    h.pinTo(p, brass, [0, 1.357, 0], [0, 1.36, 0.213], 0.034, 1);
    h.round(p, brass, 0, 1.36, 0.215, 0.056, 1);
  };
}
export function bell(d, h) {
  const print = d.texture(shoal(), true),
    wish = d.texture(tanzaku());
  const ceramic = d.mesh(vessel(dome, 901, 5, [1, 4])),
    interior = d.mesh(wheel(well));
  const trim = coil(d, 1, 0.014),
    clasp = coil(d, 0.074, 0.018, 29);
  const tag = d.mesh(paperStrip());
  const mount = frame(d, h);
  let last = -12,
    side = 1,
    count = 0,
    centre = 0;
  function tap(s, x) {
    last = s.t;
    side = x < centre ? 1 : -1;
    count++;
    document.dispatchEvent(new CustomEvent('noise', { detail: 'bell' }));
  }
  function draw(s, x, y, k) {
    const t = s.t;
    centre = x;
    const age = t - last;
    const force = s.calm ? 0 : Math.exp(-age * 1.209) * side;
    const twist = s.calm
      ? sin(count * 1.637) * 0.533
      : 0.129 * sin(t * 0.93) + 0.361 * force * sin(age * 6.4);
    const wobble = s.calm ? 0 : 0.046 * sin(1.13 * t + 0.58) + force * 0.194 * sin(age * 9.87);
    const swing = s.calm
      ? 0.202 * sin(count * 1.71 + 0.42)
      : 0.108 * cos(2.03 * t + 0.507) + 0.424 * force * cos(age * 9.74);
    const paper = s.calm
      ? 0.163 * cos(count * 1.774)
      : 0.123 * sin(t * 2.809 + 0.833) - 0.256 * force * cos(age * 9.74);
    d.view(s, x, y, k);
    mount();
    // A red loop and a small brass fitting carry the dome.
    d.piece(clasp, pose(null, 0, 1.302, 0, 1, PI * 0.5), red);
    const pivot = pose(null, 0, 1.244, 0, 1, 0, twist, wobble);
    h.pinTo(pivot, red, [0, 0.019, 0], [0, -0.269, 0], 0.018);
    for (const i of [-1, 1])
      d.piece(clasp, pose(pivot, 0.062 * i, -0.074, 0, [1, 0.86, 0.652], PI * 0.5, 0, i * 0.388), red);
    h.round(pivot, brass, 0, -0.085, 0.022, 0.049, 1);
    h.round(pivot, blue, 0, -0.174, 0, [0.099, 0.074, 0.099]);
    const shell = pose(pivot, 0, -0.202, 0, 1, -0.202);
    const root = pose(shell, 0, -1.023, 0);
    h.round(root, brass, 0, 1.034, 0, [0.132, 0.041, 0.132], 1);
    d.piece(interior, root, blue);
    d.piece(ceramic, root, porcel, 0, print, 1);
    d.piece(trim, pose(root, 0, 0.039, 0, 0.702), brass, 1);
    d.piece(trim, pose(root, 0, 0.069, 0, 0.716), brass, 1);
    const axis = pose(shell, 0, -0.043, 0, 1, 0.221, 0, swing);
    h.pinTo(axis, red, [0, 0.029, 0], [0, -1.339, 0.007], 0.012);
    h.round(axis, brass, 0, -1.096, 0, [0.112, 0.153, 0.112], 1);
    d.piece(trim, pose(axis, 0, -1.113, 0, [0.111, 0.631, 0.111]), iron);
    h.round(axis, red, 0, -1.26, 0, 0.045);
    // The strip flexes along its length in the vertex shader.
    const strip = pose(axis, 0, -1.311, 0, 1, -0.119, 0.205 * sin(t * 2.9) + twist * 0.46, paper);
    d.piece(tag, strip, porcel, -0.8, wish);
    d.piece(clasp, pose(strip, 0, -0.053, 0.011, 0.295, PI * 0.5), brass, 1);
    h.pinTo(axis, red, [0, -1.308, 0.008], [0, -1.366, 0.019], 0.011);
  }
  return { draw, tap };
}
