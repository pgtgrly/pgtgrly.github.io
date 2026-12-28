/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// A mantel clock painted on the ledge. The flywheel, gilding and enamel
// come off together when the owner turns back to the wooden tiles.
import * as T from './kit/three.min.js';
import { draw } from './marks.js';
import { spelling } from './words.js';
import { rng, TAU } from './kit/shape.js';

const enamel = {
  attract: ['#194074', '#468c9b', '#f87d43'],
  orbit: ['#48213e', '#93315d', '#efba53'],
  pour: ['#05444b', '#2d9890', '#f3b648'],
};
function face(ctx, app, turn, tall) {
  const x = ctx,
    W = x.canvas.width,
    H = x.canvas.height;
  x.clearRect(0, 0, W, H);
  const [night, middle, edge] = enamel[app.motion] || enamel.pour;
  const r = rng(77);
  const grad = (a, b, c, d, ...stops) => {
    const g = x.createLinearGradient(a, b, c, d);
    stops.forEach((v, i) => g.addColorStop(i / (stops.length - 1), v));
    return g;
  };
  const gold = (X, Y, D) =>
    grad(
      X - D,
      Y - D,
      X + D,
      Y + D,
      '#472313',
      '#ffc875',
      '#fff3c7',
      '#a45a22',
      '#5b2712',
      '#c68a38',
      '#432014',
    );
  const dark = '#341c12';
  const dot = (X, Y, R, col) => {
    x.fillStyle = col;
    x.beginPath();
    x.arc(X, Y, R, 0, TAU);
    x.fill();
  };
  const block = (X, Y, w, h, col, b = 4) => {
    x.fillStyle = col;
    x.beginPath();
    x.roundRect(X, Y, w, h, b);
    x.fill();
  };
  const ink = (d, c, b) => {
    x.strokeStyle = c;
    x.lineWidth = b;
    x.lineCap = 'round';
    x.stroke(new Path2D(d));
  };
  const stone = (X, Y, R, colour) => {
    dot(X + 1, Y + 4, R + 3, dark);
    dot(X, Y, R, gold(X, Y, R));
    dot(X, Y, R * 0.68, colour);
    dot(X - R * 0.26, Y - R * 0.27, R * 0.18, '#fff7b3');
  };
  // Dust and the last sliver of daylight under the feet.
  x.save();
  x.translate(W * 0.52, H - 20);
  x.scale(1, 0.052);
  const shade = x.createRadialGradient(0, 0, 0, 0, 0, W * 0.51);
  shade.addColorStop(0.14, '#230d02eb');
  shade.addColorStop(0.71, '#210b008d');
  shade.addColorStop(1, '#31170000');
  dot(0, 0, W * 0.51, shade);
  x.restore();
  const X = tall ? 220 : 513,
    Y = 258;
  for (const s of [-1, 1]) {
    const a = X + s * (tall ? 137 : 165),
      b = tall ? 99 : 90;
    x.save();
    x.translate(a, b);
    dot(0, 0, 70, dark);
    dot(-2, -4, 66, gold(0, 0, 68));
    dot(0, 0, 54, '#77381e');
    dot(0, 0, 49, night);
    for (let i = 0; i < 12; i++) {
      x.rotate(TAU / 12);
      ink('M0 -18 Q17 -31 0 -46 Q-17 -32 0 -18', i < 6 ? '#e9be6b' : '#ce874b', 4);
    }
    stone(0, 0, 20, edge);
    x.restore();
  }
  // A pierced, heart-shaped arch and its wound spring.
  x.save();
  x.translate(X, Y);
  const brass = gold(-40, -53, 227);
  block(-193, -124, 387, 326, grad(-113, -200, 130, 100, '#120e09', '#774228', '#3f1911', '#140d0a'), 80);
  block(-172, -104, 344, 307, brass, 79);
  for (const s of [-1, 1]) {
    x.save();
    x.scale(s, 1);
    ink('M100 140 Q220 64 218 169 C215 207 141 191 178 147', dark, 34);
    ink('M100 140 Q220 64 218 169 C215 207 141 191 178 147', brass, 24);
    ink('M120 143 Q212 81 212 170', '#ffea98', 4);
    x.restore();
  }
  dot(3, 7, 200, dark);
  dot(0, 0, 198, brass);
  dot(0, 0, 184, '#70401a');
  dot(0, 0, 176, brass);
  dot(0, 0, 162, '#1b1211');
  const face = grad(0, -132, 30, 172, '#101620', night, middle, night, '#120e11');
  dot(0, 0, 153, face);
  x.save();
  for (let i = 0; i < 60; i++) {
    x.rotate(TAU / 60);
    if (i % 5 === 0) stone(0, -177, 9, i === 0 ? edge : night);
    block(-1, -150, i % 5 === 0 ? 4 : 2, i % 5 === 0 ? 14 : 6, '#f5ce81');
  }
  x.restore();
  // Lay one cut of dark bole under the gold leaf, then catch its rim.
  x.fillStyle = '#06090bdc';
  draw(x, app, 4, 8, 272);
  x.fillStyle = turn % 2 ? '#83ddf3' : edge;
  draw(x, app, 0, 4, 272);
  x.fillStyle = grad(
    -66,
    -112,
    60,
    111,
    turn % 2 ? '#d2f4fc' : '#ffe5a5',
    '#fffcec',
    turn % 2 ? '#94e9dc' : '#ffd162',
    '#f4e6b7',
  );
  draw(x, app, 0, 0, 266);
  x.save();
  x.rotate((turn * TAU) / 12);
  x.fillStyle = '#fffcd9';
  x.beginPath();
  x.moveTo(-12, -186);
  x.lineTo(0, -144);
  x.lineTo(12, -186);
  x.fill();
  x.restore();
  ink('M-130 -65 Q-92 -137 -12 -142', '#fff1bd8c', 5);
  x.restore();
  // Polished rosewood box, three dials set in brass.
  block(12, 414, W - 26, 157, grad(0, 395, 0, 551, '#653524', '#32120c', '#47211b', '#28120d'), 14);
  const bronze = grad(
    2,
    0,
    W - 2,
    60,
    '#3a1e10',
    '#f3dc81',
    '#b47934',
    '#472518',
    '#e8c289',
    '#a25a2a',
    '#422414',
  );
  for (const y of [407, 441, 543, 568]) {
    block(9, y, W - 18, 16, bronze);
    block(14, y, W - 28, 3, '#f3be70a4');
  }
  for (const b of [26, W - 56]) block(b, 452, 31, 91, gold(b, 495, 36));
  x.save();
  for (const [i, u] of [0.23, 0.5, 0.77].entries()) {
    x.save();
    x.translate(W * u, 499);
    stone(0, 0, 52, night);
    x.rotate(((turn + i) * TAU) / 5);
    for (let j = 0; j < 8; j++) {
      block(-4, 13, 8, 17, '#e7a34d');
      x.rotate(TAU / 8);
    }
    ink('M0 -29 L0 10', '#fff4b2', 5);
    dot(0, 0, 6, edge);
    x.restore();
  }
  x.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 2600; i++) {
    const a = W * r(),
      b = H * r();
    x.fillStyle = i % 3 ? '#11090419' : '#fff3ac25';
    x.fillRect(a, b, 1 + r() * 4, r() * 12);
  }
  x.restore();
}

export class Clock {
  constructor(panel, tall) {
    this.u = panel.u;
    this.tall = tall;
    this.rect = tall ? [0.012, 0.304, 0.484, 0.721] : [0.922, 0.268, 1.6, 0.784];
    this.turn = 0;
  }
  get present() {
    return !!this.app;
  }
  put(app) {
    this.app = app && !spelling(app).before ? app : null;
    this.turn = 0;
    this.u.uClock.value.set(0, 0);
    if (!this.app) return;
    if (!this.texture) {
      const [a, b, c, d] = this.rect;
      const paper = document.createElement('canvas');
      paper.height = 600;
      paper.width = Math.round((600 * (c - a)) / (d - b));
      this.x = paper.getContext('2d');
      this.texture = new T.CanvasTexture(paper);
      this.u.tClock.value = this.texture;
      this.u.uDial.value.fromArray(this.rect);
    }
    this.paint();
  }
  paint() {
    face(this.x, this.app, this.turn, this.tall);
    this.texture.needsUpdate = true;
    this.u.uClock.value.set(1, this.turn % 2);
  }
  wind() {
    this.turn = (this.turn + 1) % 12;
    this.paint();
  }
  hit(x, y) {
    const [l, b, r, t] = this.rect;
    return this.present && x > l && x < r && y > b && y < t;
  }
}
