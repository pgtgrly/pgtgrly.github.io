/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The large-letter card: cream linen, a sunburst over the lake, and the name in fat letters with deep sides.
// Every letter is a window on a place. All of it is measured in millimetres, with 0, 0 in the middle of the card.
import * as T from './kit/three.min.js';
import { clamp, fbm, mix, rng, smooth, TAU } from './kit/shape.js';
import { drawn, geo, join } from './kit/geo.js';
import { INK, air } from './paint.js';
import { dab } from './town/build.js';
import { face, outline } from './alphabet.js';

// a card for this window: lying down, or standing up
export function shape(aspect) {
  const tall = aspect < 0.92;
  return tall
    ? { tall, w: 96, h: clamp((96 / aspect) * 0.85, 114, 137), rim: 4, foot: 24, head: 4 }
    : { tall, w: 140, h: 89, rim: 4.5, foot: 11.5, head: 4.5 };
}

const LANKY = 1.75; // on an upright card no letter is taller than this for its width
// where a letter's own points go: rows that swell in the middle, like a banner in the wind
function rows(name, s) {
  const lines = name.toUpperCase().split(/\s+/).filter(Boolean),
    left = -s.w / 2 + s.rim,
    top = s.h / 2 - s.head,
    foot = -s.h / 2 + s.foot,
    high = top - foot,
    room = s.w - s.rim * 2,
    longest = Math.max(...lines.map((l) => l.length)),
    out = [];
  // an upright card: each row as high as its letters are wide allows, the first under the sign writer, the last with its feet in the lake
  let floor = top - high * 0.17;
  lines.forEach((line, row) => {
    const glyphs = [...line].map((c) => ({ c, ...outline(c) })),
      gap = s.tall ? 9 : 10,
      sum = glyphs.reduce((a, g) => a + g.wide + gap, -gap),
      // a short word gets broader letters, but not the whole width
      wide =
        room * (s.tall ? 0.96 * (line.length / longest) ** 0.3 : 0.945 * (line.length / longest) ** 0.62),
      k = wide / sum,
      share = s.tall
        ? Math.min((wide / line.length) * 0.93 * LANKY, (high * 0.74) / lines.length)
        : high / lines.length,
      y1 = s.tall ? floor : top - share * row - share * (row ? 0.03 : 0.17),
      y0 = s.tall ? y1 - share : top - share * (row + 1) + share * (row === lines.length - 1 ? 0.13 : 0.05),
      up = row === 0 ? share * 0.09 : 0,
      down = row === lines.length - 1 && row ? share * 0.05 : 0;
    floor = y0 - 4.2;
    let x = -wide / 2;
    for (const g of glyphs) {
      const x0 = x;
      out.push({
        c: g.c,
        row,
        at: ([a, b]) => {
          const px = x0 + a * k,
            t = (px / (wide / 2)) ** 2,
            v = b / 100;
          // the first word climbs, which leaves a corner for the sign writer
          const low =
            row === 0 && lines.length > 1
              ? share * (s.tall ? 0.14 : 0.23) * smooth(0.12, -1, px / (wide / 2))
              : 0;
          return [px, mix(y0 - down * (1 - t), y1 + up * (1 - t) - up * 0.4 * t - low, v)];
        },
        loops: g.loops,
        wide: g.wide,
      });
      x += (g.wide + gap) * k;
    }
  });
  return { list: out, left, top, foot };
}

// more points along the long edges, so that they can bend
const finer = (loop, step = 14) =>
  loop.flatMap((p, i) => {
    const q = loop[(i + 1) % loop.length],
      n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    return Array.from({ length: n }, (_, k) => [mix(p[0], q[0], k / n), mix(p[1], q[1], k / n)]);
  });
const inside = (loops, x, y) => {
  let on = false;
  for (const l of loops)
    for (let i = 0, j = l.length - 1; i < l.length; j = i++)
      if (
        l[i][1] > y !== l[j][1] > y &&
        x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]
      )
        on = !on;
  return on;
};
const gapTo = (loops, x, y, kx, ky) => {
  let best = 1e9;
  for (const l of loops)
    for (let i = 0, j = l.length - 1; i < l.length; j = i++) {
      const ax = (l[j][0] - x) * kx,
        ay = (l[j][1] - y) * ky,
        bx = (l[i][0] - x) * kx - ax,
        by = (l[i][1] - y) * ky - ay,
        t = clamp(-(ax * bx + ay * by) / (bx * bx + by * by || 1));
      best = Math.min(best, Math.hypot(ax + bx * t, ay + by * t));
    }
  return best;
};

const DEEP = 7; // how far back the sides go
// a band along a loop, this wide on either side
function band(loop, wide, z, ink) {
  const P = [],
    I = [],
    n = loop.length;
  for (let i = 0; i < n; i++) {
    const [ax, ay] = loop[i],
      [bx, by] = loop[(i + 1) % n],
      l = Math.hypot(bx - ax, by - ay) || 1,
      nx = (-(by - ay) / l) * wide,
      ny = ((bx - ax) / l) * wide,
      o = P.length / 3;
    P.push(ax - nx, ay - ny, z, ax + nx, ay + ny, z, bx + nx, by + ny, z, bx - nx, by - ny, z);
    I.push(o, o + 1, o + 2, o, o + 2, o + 3, o, o + 2, o + 1, o, o + 3, o + 2);
    const c = P.length / 3;
    P.push(ax, ay, z);
    for (let k = 0; k <= 10; k++)
      P.push(ax + Math.cos((k / 10) * TAU) * wide, ay + Math.sin((k / 10) * TAU) * wide, z);
    for (let k = 0; k < 10; k++) I.push(c, c + 1 + k, c + 2 + k);
  }
  return dab(geo(P, null, I), ink);
}

// flat print: the colour is all there is
const flat = (more = {}) =>
  new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: air,
    vertexShader:
      'varying vec3 vC, vP; void main() { vC = color; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tBrush; varying vec3 vC, vP;
      void main() { vec3 b = texture2D(tBrush, vP.xy * .03).rgb - .5; gl_FragColor = vec4(vC * (1. + b.g * .08 + b.r * .05), 1.); }`,
    ...more,
  });

export function card(name, s) {
  const group = new T.Group(),
    { list } = rows(name, s),
    vanish = [0, -s.h * 0.78],
    sides = [],
    rims = [],
    letters = [],
    lit = [new T.Color('#f6b25a'), new T.Color(INK.coral), new T.Color('#b8433f'), new T.Color('#7c2f47')],
    c = new T.Color();
  list.forEach((g, i) => {
    const loops = g.loops.map((l) => finer(l).map(g.at)),
      all = loops[0],
      box = [
        Math.min(...all.map((p) => p[0])),
        Math.min(...all.map((p) => p[1])),
        Math.max(...all.map((p) => p[0])),
        Math.max(...all.map((p) => p[1])),
      ];
    // the sides run back to one point far below the card
    const P = [],
      C = [],
      I = [],
      back = ([x, y], t) => [mix(x, vanish[0], 0.105 * t), mix(y, vanish[1], 0.105 * t), -0.4 - DEEP * t];
    loops.forEach((l, hole) =>
      l.forEach((p, k) => {
        const q = l[(k + 1) % l.length],
          len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1,
          turn = around(l) > 0 ? 1 : -1,
          ny = (-(q[0] - p[0]) / len) * turn * (hole ? -1 : 1),
          nx = ((q[1] - p[1]) / len) * turn * (hole ? -1 : 1),
          day = clamp(0.5 - nx * 0.62 + ny * 0.3);
        for (let d = 0; d < 4; d++) {
          const o = P.length / 3;
          for (const [a, t] of [
            [p, d / 4],
            [q, d / 4],
            [q, (d + 1) / 4],
            [p, (d + 1) / 4],
          ]) {
            P.push(...back(a, t));
            const u = clamp((1 - day) * 2.1 + t * 1.15, 0, 2.999),
              e = Math.floor(u);
            c.copy(lit[e]).lerp(lit[e + 1], u - e);
            C.push(c.r, c.g, c.b);
          }
          I.push(o, o + 1, o + 2, o, o + 2, o + 3);
        }
      }),
    );
    const side = dab(geo(P, null, I), INK.coral);
    side.attributes.color.array.set(C);
    sides.push(side);
    for (const l of loops)
      rims.push(
        band(l, s.tall ? 0.62 : 0.8, -0.12, INK.navy),
        band(l, s.tall ? 0.46 : 0.58, -0.06, INK.cream),
      );
    const f = face(loops),
      uv = f.attributes.uv,
      at = f.attributes.position;
    for (let k = 0; k < uv.count; k++)
      uv.setXY(k, (at.getX(k) - box[0]) / (box[2] - box[0]), (at.getY(k) - box[1]) / (box[3] - box[1]));
    // the way in: the middle of the fattest part of the letter
    let door = null;
    const view = s.tall ? [2.1, 1] : [1, 1.6];
    for (let a = 1; a < 34; a++)
      for (let b = 1; b < 34; b++) {
        const x = mix(box[0], box[2], a / 34),
          y = mix(box[1], box[3], b / 34);
        if (!inside(loops, x, y)) continue;
        const r = gapTo(loops, x, y, view[0], view[1]);
        if (!door || r > door.r) door = { x, y, r };
      }
    letters.push({ i, c: g.c, box, door, loops, face: f });
  });

  /* what is printed under the letters */
  const W = s.w / 2 - s.rim,
    top = s.h / 2 - s.head,
    foot = -s.h / 2 + s.foot;
  const paper = new T.Mesh(sheet(s), flat({ transparent: false }));
  paper.position.z = -DEEP - 1.4;
  const burst = new T.Mesh(
    new T.PlaneGeometry(W * 2, top - foot).translate(0, (top + foot) / 2, 0),
    new T.ShaderMaterial({
      uniforms: {
        ...air,
        uFoot: { value: foot },
        uSea: { value: s.tall ? 0.27 : 0.2 },
        uTop: { value: top },
        uWide: { value: W },
      },
      vertexShader:
        'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tBrush; uniform float uFoot, uTop, uWide, uSea; varying vec2 vP;
        float hill(float x, float a, float f, float s) { return a * (sin(x * f + s) * .5 + sin(x * f * 2.3 + s * 3.) * .28 + sin(x * f * 5.1 + s) * .1); }
        void main() { vec4 b = texture2D(tBrush, vP * .022) - .5; vec2 p = vP; float h = (p.y - uFoot) / (uTop - uFoot), sea = uFoot + (uTop - uFoot) * uSea;
          vec2 sun = vec2(0., sea + 2.); vec2 d = p - sun; float a = atan(d.x, d.y), r = length(d) / uWide;
          float ray = smoothstep(-.12, .12, sin(a * 17.) + b.r * .3);
          vec3 lo = mix(vec3(.996, .93, .72), vec3(.99, .80, .46), smoothstep(.1, 1.1, r)), hi = mix(vec3(1., .965, .84), vec3(.985, .88, .62), smoothstep(.1, 1.2, r));
          vec3 c = mix(lo, hi, ray);
          c = mix(c, vec3(.95, .55, .38), smoothstep(.75, 1.55, r + b.g * .16) * .75);
          float y = p.y + b.r * .5;
          c = mix(c, mix(vec3(.62, .82, .72), vec3(.99, .93, .74), smoothstep(6., -3., y - sea)), step(y, sea + 5. + hill(p.x, 4.5, .06, 1.)));
          c = mix(c, mix(vec3(.30, .60, .55), vec3(.72, .87, .72), smoothstep(4., -2., y - sea)), step(y, sea + 2.4 + hill(p.x, 3., .11, 4.)));
          float w = texture2D(tBrush, vec2(p.x * .012, p.y * .16)).r;
          vec3 lake = mix(vec3(.55, .83, .76), vec3(.12, .47, .53), smoothstep(sea, uFoot - 2., p.y));
          lake = mix(lake, vec3(.93, .97, .85), smoothstep(.62, .65, w) * .8); lake = mix(lake, vec3(.10, .36, .45), smoothstep(.36, .33, w) * .5);
          c = mix(c, lake, step(p.y, sea));
          gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  burst.position.z = -DEEP - 1.2;
  const walls = new T.Mesh(join(sides), flat()),
    edge = new T.Mesh(join(rims), flat());
  group.add(paper, burst, shadows(letters, vanish), walls, edge, greeting(s, letters));

  /* the faces */
  const pics = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      tPics: { value: null },
      tView: { value: null },
      uGrid: { value: new T.Vector2(5, 2) },
      uRes: { value: new T.Vector2(1, 1) },
      uMine: { value: -1 }, // the letter we are flying into
      uFull: { value: 0 }, // how much of the live picture it shows
      uBox: { value: new T.Vector4(1, 1, 0, 0) }, // its box on the screen: from the card's place in it to the picture's
      uOpen: { value: 0 },
    },
    vertexShader:
      'attribute float aI; varying vec2 vU; varying float vI; void main() { vU = uv; vI = aI; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tPics, tView; uniform vec2 uGrid, uRes; uniform float uMine, uFull, uOpen; uniform vec4 uBox; varying vec2 vU; varying float vI;
      void main() { float i = floor(vI + .5); vec2 g = vec2(mod(i, uGrid.x), floor(i / uGrid.x));
        vec2 u = clamp(vU, .004, .996); vec3 c = texture2D(tPics, (g + u) / uGrid).rgb;
        if (i == uMine && uFull > 0.) { vec2 s = gl_FragCoord.xy / uRes; vec2 q = mix(vU * uBox.xy + uBox.zw, s, uOpen); c = mix(c, texture2D(tView, clamp(q, 0., 1.)).rgb, uFull); }
        // the hole has an edge, and the edge has a shadow
        gl_FragColor = vec4(c, 1.); }`,
  });
  const faces = join(letters.map((l) => l.face.clone())),
    A = new Float32Array(faces.attributes.position.count);
  let o = 0;
  for (const l of letters) {
    const n = l.face.attributes.position.count;
    A.fill(l.i, o, o + n);
    o += n;
  }
  faces.setAttribute('aI', new T.BufferAttribute(A, 1));
  const front = new T.Mesh(faces, pics);
  group.add(front);
  return { group, letters, pics, shape: s };
}
const around = (l) =>
  l.reduce((a, p, i) => a + (l[(i + 1) % l.length][0] - p[0]) * (l[(i + 1) % l.length][1] + p[1]), 0) * -1;

// "Greetings from", in the sign writer's brush, with the line under it that sign writers can't leave out
function greeting(s, letters) {
  const w = s.tall ? 56 : 47,
    h = w * 0.3,
    text = 'Greetings from',
    t = drawn(1024, 308, (x, W, H) => {
      x.clearRect(0, 0, W, H);
      x.font = "178px 'Wish You'";
      x.textBaseline = 'alphabetic';
      const k = Math.min(1, (W * 0.94) / x.measureText(text).width);
      x.setTransform(k, 0, 0, k, W * 0.02, H * 0.66);
      x.lineJoin = x.lineCap = 'round';
      const go = (dx, dy, ink, wide) => {
        x.save();
        x.translate(dx, dy);
        x.fillStyle = x.strokeStyle = ink;
        x.beginPath();
        x.moveTo(330, 52);
        x.quadraticCurveTo(640, 26, 985, 40);
        x.quadraticCurveTo(700, 44, 330, 60);
        x.lineWidth = wide + 5;
        x.stroke();
        if (wide) {
          x.lineWidth = wide;
          x.strokeText(text, 0, 0);
        }
        x.fillText(text, 0, 0);
        x.restore();
      };
      go(7, 8, '#7c2f47', 14);
      go(0, 0, '#fcf3df', 14);
      go(0, 0, '#c33d33', 0);
      x.setTransform(1, 0, 0, 1, 0, 0);
    }),
    m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.ShaderMaterial({
        transparent: true,
        depthTest: false,
        uniforms: { t: { value: t } },
        vertexShader:
          'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform sampler2D t; varying vec2 v; void main() { vec4 c = texture2D(t, v); gl_FragColor = vec4(c.rgb, c.a); }',
      }),
    ),
    b = letters[0]?.box ?? [-s.w / 2, 0, 0, s.h / 2];
  t.colorSpace = T.NoColorSpace;
  m.position.set(b[0] + w * 0.49, b[3] + h * (s.tall ? 0.62 : 0.5), 0.6);
  m.rotation.z = s.tall ? 0.1 : 0.085;
  m.renderOrder = 4;
  return m;
}

// the soft shadow the letters throw on the sky behind them, put on with an airbrush
function shadows(letters, vanish) {
  const out = [];
  for (const l of letters)
    for (let k = 0; k < 5; k++) {
      const g = face(l.loops),
        P = g.attributes.position,
        t = 0.12 + k * 0.012;
      for (let i = 0; i < P.count; i++)
        P.setXYZ(
          i,
          mix(P.getX(i), vanish[0], t) + 1.2 + k * 0.5,
          mix(P.getY(i), vanish[1], t) - 0.4 - k * 0.3,
          -DEEP - 1.1 + k * 0.02,
        );
      out.push(dab(g, INK.plum));
    }
  return new T.Mesh(
    join(out),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'void main() { gl_FragColor = vec4(.36, .14, .22, .1); }',
    }),
  );
}

// the card itself: corners gone round from years of thumbs, edges a little chewed
function sheet(s) {
  const r = rng(17),
    pts = [],
    q = 2.6,
    a = s.w / 2,
    b = s.h / 2;
  for (const [x, y, t] of [
    [a - q, b - q, 0],
    [-a + q, b - q, 1],
    [-a + q, -b + q, 2],
    [a - q, -b + q, 3],
  ])
    for (let i = 0; i <= 9; i++) {
      const w = ((t + i / 9) * Math.PI) / 2,
        k = q * (1 + (r() - 0.5) * 0.12);
      pts.push([x + Math.cos(w) * k, y + Math.sin(w) * k]);
    }
  const loop = finer(pts, 3).map(([x, y]) => [
    x + 0.13 * fbm(x * 0.5, y * 0.5, 3, 3),
    y + 0.13 * fbm(x * 0.5, y * 0.5, 9, 3),
  ]);
  return dab(face([loop]), INK.cream);
}
