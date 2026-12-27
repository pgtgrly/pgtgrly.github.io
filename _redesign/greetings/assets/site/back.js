/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The back of the card: his list goes on the left, where people write. On the right, a stamp for every post, cancelled with
// the day it was posted. All the stamps were printed from the same town, and all of them have somebody on them.
import * as T from './kit/three.min.js';
import { mix, rng } from './kit/shape.js';
import { drawn } from './kit/geo.js';
import { air } from './paint.js';

const NAVY = '#26345e';

// where the stamps go, in millimetres of card: x, y, half its width, half its height, how crooked
export function layout(n, s) {
  const r = rng(41),
    out = [],
    cols = s.tall ? Math.max(5, n) : 3,
    rows = Math.ceil(n / cols),
    // lying down they have the right-hand half; standing up they have the top
    [x0, x1, y0, y1] = s.tall
      ? [-s.w / 2 + 7, s.w / 2 - 5, s.h / 2 - 26, s.h / 2 - 5]
      : [5, s.w / 2 - 6, -s.h / 2 + 18, s.h / 2 - 7],
    a = (x1 - x0) / cols,
    b = Math.min((y1 - y0) / rows, 38),
    // room for the postmark at its corner
    h = Math.min(b * 0.38, (a * (s.tall ? 0.36 : 0.4)) / 0.8);
  for (let i = 0; i < n; i++) {
    const col = i % cols,
      row = Math.floor(i / cols),
      last = row === rows - 1 ? n - row * cols : cols;
    out.push({
      x: x1 - a * (last - col - 0.5) + (r() - 0.5) * 2,
      y: y1 - b * (row + 0.5) + (r() - 0.5) * 2.4,
      w: h * 0.8,
      h,
      turn: (r() - 0.5) * 0.16,
    });
  }
  return out;
}

// dates: what the postmarks say, one a post
export function back(s, dates) {
  const group = new T.Group(),
    list = layout(dates.length, s),
    k = (Math.min(innerWidth, innerHeight) < 600 ? 1250 : 1600) / Math.max(s.w, s.h), // dots of the drawing to a millimetre
    r = rng(5),
    ink = drawn(Math.round(s.w * k), Math.round(s.h * k), (x, W, H) => {
      x.fillStyle = '#fff';
      x.fillRect(0, 0, W, H);
      x.translate(W / 2, H / 2);
      x.scale(k, -k);
      x.strokeStyle = x.fillStyle = NAVY;
      x.lineCap = 'round';
      const word = (text, px, py, size, turn = 0, face = 'Wish You') => {
        x.save();
        x.translate(px, py);
        x.rotate(turn);
        x.scale(1, -1);
        x.font = `${size}px '${face}'`;
        x.fillText(text, 0, 0);
        x.restore();
      };
      // the line down the middle, and the lines for an address nobody filled in
      x.lineWidth = 0.28;
      if (!s.tall) {
        x.beginPath();
        x.moveTo(1.5, s.h / 2 - 9);
        x.lineTo(1.5, -s.h / 2 + 8);
        x.stroke();
        for (let i = 0; i < 2; i++) {
          x.beginPath();
          x.moveTo(7, -s.h / 2 + 15 - i * 7);
          x.lineTo(s.w / 2 - 8, -s.h / 2 + 15 - i * 7);
          x.stroke();
        }
      }
      // the postmarks: a ring with the day in it, and the waves that follow it over the stamp
      list.forEach((q, i) => {
        // it only touches the corner of its stamp
        const R = q.h * 0.54,
          cx = q.x - q.w * 0.98,
          cy = q.y - q.h * 0.98,
          tip = (r() - 0.5) * 0.5,
          [day, year] = dates[i];
        x.save();
        x.globalAlpha = 0.46;
        x.translate(cx, cy);
        x.rotate(tip);
        for (const [f, w] of [
          [1, 0.42],
          [0.72, 0.24],
        ]) {
          x.lineWidth = w;
          x.beginPath();
          x.arc(0, 0, R * f, 0, 7);
          x.stroke();
        }
        x.textAlign = 'center';
        if (s.tall) word(year, 0, -R * 0.27, R * 0.82, 0, 'Lakeside');
        else {
          word(day, 0, R * 0.08, R * 0.52, 0, 'Lakeside');
          word(year, 0, -R * 0.44, R * 0.52, 0, 'Lakeside');
        }
        // the waves run along under the stamp
        x.lineWidth = 0.32;
        for (let j = -2; j <= 0; j++) {
          x.beginPath();
          for (let t = 0; t <= 1; t += 0.05)
            x.lineTo(R * 1.06 + t * q.w * 1.25, j * R * 0.32 + Math.sin(t * 9) * R * 0.09);
          x.stroke();
        }
        x.restore();
      });
    });
  ink.colorSpace = T.NoColorSpace;
  // the stamps are printed first, the ink of the marks falls on top of both
  const pictures = new T.WebGLRenderTarget(8, 8, { depthBuffer: false }),
    P = [],
    U = [],
    N = [],
    I = [];
  list.forEach((q, i) => {
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const c = Math.cos(q.turn),
        d = Math.sin(q.turn);
      P.push(q.x + a * q.w * c - b * q.h * d, q.y + a * q.w * d + b * q.h * c, 0.1 + i * 0.002);
      U.push(a, b);
      N.push(i);
    }
    I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setAttribute('aI', new T.Float32BufferAttribute(N, 1));
  g.setIndex(I);
  const common =
      'uniform sampler2D tBrush, tInk; uniform vec2 uCard; varying vec2 vP; vec3 marks(vec3 c) { vec3 k = texture2D(tInk, vP / uCard + .5).rgb; float worn = smoothstep(.2, .34, texture2D(tBrush, vP * .11).r); return c * mix(vec3(1.), k, .55 + .45 * worn); }',
    uniforms = { ...air, tInk: { value: ink }, uCard: { value: new T.Vector2(s.w, s.h) } };
  const stamps = new T.Mesh(
    g,
    new T.ShaderMaterial({
      transparent: true,
      uniforms: {
        ...uniforms,
        tPics: { value: pictures.texture },
        uN: { value: Math.max(1, dates.length) },
        uShow: { value: 0 },
      },
      vertexShader:
        'attribute float aI; varying vec2 vU, vP; varying float vI; void main() { vU = uv; vI = aI; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `${common} uniform sampler2D tPics; uniform float uN; varying vec2 vU; varying float vI;
        void main() { vec2 u = vU; float i = floor(vI + .5); vec2 e = 1. - abs(u); // teeth along the edge
          vec2 t = vec2(fract(u.x * 7. + .5) - .5, fract(u.y * 9. + .5) - .5) / vec2(7., 9.); float hole = min(length(vec2(t.x * .8, e.y)), length(vec2(e.x * .8, t.y)));
          if (hole < .042) discard;
          vec2 q = u / vec2(.84, .87); vec3 c = vec3(.995, .965, .90);
          if (max(abs(q.x), abs(q.y)) < 1.) c = texture2D(tPics, vec2((i + q.x * .5 + .5) / uN, q.y * .5 + .5)).rgb;
          gl_FragColor = vec4(marks(c), 1.); }`,
    }),
  );
  const paper = new T.Mesh(
    new T.PlaneGeometry(s.w, s.h),
    new T.ShaderMaterial({
      transparent: true,
      uniforms: { ...uniforms },
      vertexShader:
        'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `${common} void main() { vec2 q = abs(vP) - uCard * .5 + 2.6; vec4 b = texture2D(tBrush, vP * .02) - .5, f = texture2D(tBrush, vP * .11) - .5; float d = length(max(q, 0.)) - 2.6 + f.g * .16; if (d > 0.) discard;
          vec3 c = vec3(.988, .948, .868) * (1. + b.g * .05); c = mix(c, vec3(.93, .82, .64), smoothstep(-3.6, 0., d + b.g * 3.) * .5);
          // somebody put a cup down
          vec2 k = vP - vec2(uCard.x > uCard.y ? uCard.x * .33 : -uCard.x * .2, -uCard.y * .36); float r = length(k) + b.r * .7; c = mix(c, vec3(.76, .56, .36), smoothstep(1., .15, abs(r - 11.)) * .3 * smoothstep(-.35, .2, b.g + .12) * step(.0, 1.));
          gl_FragColor = vec4(marks(c), 1.); }`,
    }),
  );
  stamps.renderOrder = 2;
  paper.renderOrder = 1;
  group.add(paper, stamps);
  const n = dates.length,
    h = 256,
    w = Math.round(h * 0.77);
  pictures.setSize(w * Math.max(1, n), h);
  return { group, pictures, w, h, n };
}

// He is on every one of them. How far off, for stamp i of n
export const nearer = (i, n) => mix(58, 13, (n > 1 ? i / (n - 1) : 1) ** 0.6);
