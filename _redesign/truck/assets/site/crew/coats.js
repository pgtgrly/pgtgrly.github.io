/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What Botch and Fetch are painted with. Boards that are bent round them, and two plain finishes.
import * as T from '../kit/three.min.js';
import { mesh, paint } from '../kit/geo.js';
import { TAU } from '../kit/shape.js';
import * as A from '../paint.js';
import { enamel, solidM } from '../trucks/materials.js';

const { RED, ORG, YEL, GRN, TUR, NAVY, MAG, W, K } = A;

// a turned shape, its painting running round it with the middle at the front
export function turned(points, sides = 32) {
  const g = new T.LatheGeometry(
    points.map(([x, y]) => new T.Vector2(x, y)),
    sides,
  );
  // the painting is as tall as the thing itself, however its points are spread
  const [p, uv] = [g.attributes.position, g.attributes.uv];
  const low = points[0][1];
  const high = points.at(-1)[1] - low;
  for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) - low) / high);
  return g.rotateY(Math.PI);
}
export const glow = (color, k) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });

/* ---- the robot ---- */
export function drum() {
  const b = A.board(200, 66, 1024, ORG, 4);
  A.rays(100, 40, 120, 40, '#ff5a1f', '#ff7a3a');
  A.band('petals', 0, 0, 200, 11, NAVY, YEL, W);
  A.band('mirrors', 0, 50, 200, 16, RED, YEL, TUR);
  A.medal(100, 31, 17, GRN, YEL);
  A.lotus(100, 37, 9, MAG);
  for (const x of [28, 172]) A.rose(x, 31, 11, W, 5);
  for (const x of [62, 138]) A.rose(x, 31, 8, YEL, 4);
  A.rose(0, 31, 12, RED, 5);
  A.rose(200, 31, 12, RED, 5);
  return enamel(b);
}
// the front of his head is the front of a lorry: a border, a windscreen, and eyebrows of tassels
export function visor() {
  const b = A.board(120, 94, 768, ORG, 8);
  A.rays(60, 47, 90, 22, '#ff5a1f', '#ff7a3a');
  A.surround('petals', 0, 0, 120, 94, 11, RED, YEL, TUR, 'mirror');
  A.fill(A.rp(13, 14, 94, 64, 9), K);
  A.fill(A.rp(15, 16, 90, 60, 8), W);
  A.solid(A.rp(17, 18, 86, 56, 7), 60, 20, 0);
  A.fill(A.rp(17, 18, 86, 56, 7), '#10151e');
  return enamel(b);
}
export function crownPaint() {
  const b = A.board(130, 44, 512, RED, 9);
  A.rays(65, 44, 80, 20, RED, '#e8341c');
  A.lotus(65, 36, 19, MAG);
  for (const [x, col] of [
    [22, YEL],
    [40, W],
    [90, W],
    [108, YEL],
  ])
    A.rose(x, 34, 8, col, 4, x);
  A.band('beads', 0, 39, 130, 5, NAVY, YEL, W);
  return enamel(b);
}
export function shell(col, seed) {
  const b = A.board(100, 100, 512, col, seed);
  A.rays(50, 50, 80, 22, col, A.tone(col, 0.14));
  A.surround('petals', 0, 0, 100, 100, 10, RED, YEL, TUR);
  A.rose(50, 50, 22, YEL, 6);
  return enamel(b);
}
// red checks: what a lorry's helper has round his neck
export function checks() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#f6f0e2';
  x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgb(190 16 26 / .62)';
  for (let i = 0; i < 4; i++) {
    x.fillRect(i * 32, 0, 16, 128);
    x.fillRect(0, i * 32, 128, 16);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return new T.MeshStandardMaterial({ map: t, roughness: 0.9, side: T.DoubleSide });
}
// ribbon wound round a limb, like the one on the wheel
export function wound(length, r, cols = ['#c9141b', '#ffc917', '#0b7a43', '#ffc917'], turns = 9) {
  const g = new T.CylinderGeometry(r, r * 0.94, length, 16, turns, false).toNonIndexed();
  const p = g.attributes.position;
  const tint = new Float32Array(p.count * 3);
  const c = new T.Color();
  paint(g, '#ffffff', 0.35);
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
    c.set(cols[Math.max(0, Math.floor((0.5 - y / length) * turns)) % cols.length]);
    for (let k = 0; k < 3; k++) c.toArray(tint, (i + k) * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(tint, 3));
  g.computeVertexNormals();
  return g;
}
export const solid = (g) => mesh(g, solidM);

/* ---- the dog ---- */
// a saddle cloth, painted on: it goes round the barrel, so the middle of the board is his back
export function barrel() {
  const b = A.board(180, 100, 1024, '#f6efdf', 12);
  A.rect(38, 0, 104, 100, TUR);
  A.rays(90, 50, 90, 26, '#0f8f86', '#16a39a');
  A.rect(0, 0, 36, 100, '#f6efdf');
  A.rect(144, 0, 36, 100, '#f6efdf');
  A.band('petals', 36, 0, 108, 9, RED, YEL, W);
  A.band('petals', 36, 91, 108, 9, RED, YEL, W);
  for (const [x, turn] of [
    [36, Math.PI / 2],
    [153, Math.PI / 2],
  ])
    A.band('mirrors', x, 0, 100, 9, NAVY, YEL, TUR, turn);
  A.medal(90, 50, 20, RED, YEL);
  A.lotus(90, 56, 10, MAG);
  for (const [x, y, col] of [
    [58, 28, YEL],
    [122, 28, MAG],
    [58, 74, MAG],
    [122, 74, YEL],
  ])
    A.rose(x, y, 9, col, 5, x);
  for (const x of [14, 166]) for (const y of [24, 52, 80]) A.daisy(x, y, 7, RED, YEL, 8);
  return enamel(b);
}
export function stand() {
  const b = A.board(160, 20, 512, RED, 15);
  A.band('mirrors', 0, 0, 160, 20, RED, YEL, TUR);
  return enamel(b);
}
export { TAU };
