/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The faces of the cards, drawn the way old packs were: a black line, a few flat colours, and shading made of cut lines that swell and thin.
import { TAU, clamp } from './kit/shape.js';
import { drawMark, BRAND } from './kit/studio.js';
import words, { after } from './speller.js';
import { font as face } from './faces.js';
const font = (size, weight = 700) => face(size, weight);
const PI = Math.PI,
  INK = '#17161a',
  RED = '#a3201f',
  GOLD = '#dca032',
  BLUE = '#24477a',
  PAPER = '#f3ead4',
  PALE = '#f7e3b4';
const poly = (...p) => {
    const q = new Path2D();
    p.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y)));
    q.closePath();
    return q;
  },
  disc = (x, y, r) => {
    const q = new Path2D();
    q.arc(x, y, r, 0, TAU);
    return q;
  },
  svg = (d) => new Path2D(d),
  moved = (p, x, y, a = 0, s = 1) => {
    const q = new Path2D();
    q.addPath(
      p,
      new DOMMatrix()
        .translate(x, y)
        .rotate((a * 180) / PI)
        .scale(s),
    );
    return q;
  };
export const SUIT = {
  heart: svg(
    'M0 .92C-.35 .52 -1 .2 -1 -.36C-1 -.72 -.74 -.95 -.46 -.95C-.22 -.95 -.06 -.78 0 -.56C.06 -.78 .22 -.95 .46 -.95C.74 -.95 1 -.72 1 -.36C1 .2 .35 .52 0 .92Z',
  ),
  diamond: svg(
    'M0 -1C.2 -.62 .44 -.3 .74 0C.44 .3 .2 .62 0 1C-.2 .62 -.44 .3 -.74 0C-.44 -.3 -.2 -.62 0 -1Z',
  ),
  spade: svg(
    'M0 -1C.35 -.58 1 -.24 1 .28C1 .62 .76 .8 .5 .8C.3 .8 .16 .7 .08 .56C.1 .78 .18 .9 .34 1H-.34C-.18 .9 -.1 .78 -.08 .56C-.16 .7 -.3 .8 -.5 .8C-.76 .8 -1 .62 -1 .28C-1 -.24 -.35 -.58 0 -1Z',
  ),
  club: svg(
    'M0 -1C.27 -1 .47 -.8 .47 -.54C.47 -.4 .42 -.28 .33 -.19C.4 -.23 .47 -.25 .55 -.25C.81 -.25 1 -.04 1 .21C1 .47 .8 .68 .54 .68C.33 .68 .17 .58 .08 .42C.1 .72 .18 .88 .34 1H-.34C-.18 .88 -.1 .72 -.08 .42C-.17 .58 -.33 .68 -.54 .68C-.8 .68 -1 .47 -1 .21C-1 -.04 -.81 -.25 -.55 -.25C-.47 -.25 -.4 -.23 -.33 -.19C-.42 -.28 -.47 -.4 -.47 -.54C-.47 -.8 -.27 -1 0 -1Z',
  ),
  plug: svg(
    'M-.42 -1H-.2V-.42H.2V-1H.42V-.42H.68V.02C.68 .36 .44 .62 .12 .68V1H-.12V.68C-.44 .62 -.68 .36 -.68 .02V-.42H-.42Z',
  ),
  brace: svg(
    'M-.2 -1C-.62 -1 -.66 -.8 -.62 -.5C-.58 -.2 -.62 -.08 -.86 0C-.62 .08 -.58 .2 -.62 .5C-.66 .8 -.62 1 -.2 1V.78C-.42 .78 -.4 .66 -.37 .44C-.34 .2 -.38 .08 -.52 0C-.38 -.08 -.34 -.2 -.37 -.44C-.4 -.66 -.42 -.78 -.2 -.78ZM.2 -1C.62 -1 .66 -.8 .62 -.5C.58 -.2 .62 -.08 .86 0C.62 .08 .58 .2 .62 .5C.66 .8 .62 1 .2 1V.78C.42 .78 .4 .66 .37 .44C.34 .2 .38 .08 .52 0C.38 -.08 .34 -.2 .37 -.44C.4 -.66 .42 -.78 .2 -.78Z',
  ),
  ruby: svg('M-.58 -.78H.58L1 -.2L0 1L-1 -.2Z'),
  star: (() => {
    const p = new Path2D();
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3,
        c = Math.cos(a),
        s = Math.sin(a);
      p.moveTo(-s * 0.16, c * 0.16);
      p.lineTo(c * 0.9 - s * 0.2, s * 0.9 + c * 0.2);
      p.arc(c * 0.86, s * 0.86, 0.2, a + PI / 2, a - PI / 2, true);
      p.lineTo(s * 0.16, -c * 0.16);
      p.closePath();
    }
    return p;
  })(),
  nib: svg(
    'M0 -1L.36 -.1C.4 .2 .3 .5 .22 1H-.22C-.3 .5 -.4 .2 -.36 -.1ZM-.05 -.6V-.05A.1 .1 0 1 0 .05 -.05V-.6Z',
  ),
};
const suit = (x, k, X, Y, r, c, a = 0) => {
  x.fillStyle = c;
  x.fill(moved(SUIT[k], X, Y, a, r), 'evenodd');
};

// Keep the original phase across the paper, but cut only the lines
// that can meet the silhouette. A constant shade needs two endpoints.
// Sloping shades keep their changes of slope. Each plate is inked once.
function cut(x, path, { a = 0.7, gap = 5.2, tone = () => 0.4, c = INK, box = [0, 0, 512, 720], area = box }) {
  x.save();
  x.clip(path);
  x.fillStyle = c;
  const [X, Y, W, H] = box,
    cx = X + W / 2,
    cy = Y + H / 2;
  const R = Math.hypot(W, H) / 2,
    C = Math.cos(a),
    S = Math.sin(a);
  const [left, top, w, h] = area;
  const dx = left + w / 2 - cx,
    dy = top + h / 2 - cy;
  const mid = dx * C + dy * S,
    across = dy * C - dx * S;
  const span = (w * Math.abs(C) + h * Math.abs(S)) / 2;
  const half = (w * Math.abs(S) + h * Math.abs(C)) / 2;
  const first = Math.max(0, Math.floor((R + mid - span) / 7) - 1);
  const last = Math.min(Math.floor((2 * R) / 7), Math.ceil((R + mid + span) / 7) + 1);
  const start = Math.max(0, Math.floor((R + across - half) / gap) - 1);
  const end = Math.min(Math.ceil((2 * R) / gap), Math.ceil((R + across + half) / gap) + 1);
  const fixed = tone.length === 0 ? gap * 0.5 * clamp(tone(), 0, 0.92) : null;
  const width = new Float32Array(last + 1);
  const keep = new Uint16Array(last + 1);
  x.beginPath();
  for (let j = start; j < end; j++) {
    const v = -R + j * gap,
      ox = cx - R * C - v * S,
      oy = cy - R * S + v * C;
    let count = 1;
    keep[0] = first;
    if (fixed !== null) width[first] = width[last] = fixed;
    else
      for (let k = first; k <= last; k++) {
        width[k] = gap * 0.5 * clamp(tone(ox + 7 * k * C, oy + 7 * k * S), 0, 0.92);
        if (k > first + 1 && Math.abs(width[k] + width[k - 2] - 2 * width[k - 1]) > 0.0002)
          keep[count++] = k - 1;
      }
    keep[count++] = last;
    for (let i = 0; i < count; i++) {
      const k = keep[i];
      const px = ox + 7 * k * C + S * width[k],
        py = oy + 7 * k * S - C * width[k];
      if (i) x.lineTo(px, py);
      else x.moveTo(px, py);
    }
    for (let i = count - 1; i >= 0; i--) {
      const k = keep[i];
      x.lineTo(ox + 7 * k * C - S * width[k], oy + 7 * k * S + C * width[k]);
    }
    x.closePath();
  }
  x.fill();
  x.restore();
}
const line = (x, path, w = 3, c = INK) => {
  x.strokeStyle = c;
  x.lineWidth = w;
  x.lineJoin = 'round';
  x.lineCap = 'round';
  x.stroke(path);
};
const part = (x, path, c, o = {}) => {
  x.fillStyle = c;
  x.fill(path, 'evenodd');
  if (o.tone) cut(x, path, o);
  line(x, path, o.w || 3);
};
const round =
  (cx, cy, r, dx = -0.5, dy = -0.6) =>
  (x, y) => {
    const u = (x - cx) / r,
      v = (y - cy) / r;
    return clamp(0.42 - (u * dx + v * dy) * 0.55);
  }; // shade on something round, lit from the upper left
const band = (x, pts, w, c, o = {}) => {
  const p = new Path2D();
  pts.forEach(([a, b, e, f, g, h], i) => (i ? p.bezierCurveTo(a, b, e, f, g, h) : p.moveTo(a, b)));
  x.lineCap = o.cap || 'butt';
  x.lineJoin = 'round';
  x.strokeStyle = INK;
  x.lineWidth = w + 6;
  x.stroke(p);
  x.strokeStyle = c;
  x.lineWidth = w;
  x.stroke(p);
  if (o.mid) {
    x.strokeStyle = o.mid;
    x.lineWidth = w * 0.34;
    x.stroke(p);
    x.strokeStyle = INK;
    x.setLineDash([2.2, 5]);
    x.lineWidth = w;
    x.globalAlpha = 0.55;
    x.stroke(p);
    x.globalAlpha = 1;
    x.setLineDash([]);
  }
  return p;
};
const gear = (cx, cy, r, n, h = 0.16) => {
  const p = [];
  for (let i = 0; i < n; i++)
    for (const [d, k] of [
      [-0.3, 1],
      [-0.2, 1 + h],
      [0.2, 1 + h],
      [0.3, 1],
    ]) {
      const a = ((i + d) / n) * TAU - PI / 2;
      p.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
    }
  return poly(...p);
};

function frame(x, k, index, c, half) {
  // paper, corners, and the same half drawn twice
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 512, 720);
  const L = 74,
    T = 40,
    W = 512 - L * 2,
    H = 720 - T * 2;
  const one = () => {
    x.save();
    const q = new Path2D();
    q.moveTo(L, T);
    q.lineTo(L + W, T);
    q.lineTo(L + W, 318);
    q.lineTo(L, 402);
    q.closePath();
    x.clip(q);
    half(x);
    x.restore();
  };
  one();
  x.save();
  x.translate(512, 720);
  x.rotate(PI);
  one();
  x.restore(); // the seam where the two halves meet
  x.save();
  const s = new Path2D();
  s.rect(L, T, W, H);
  x.clip(s);
  band(
    x,
    [
      [L - 10, 404],
      [L + W * 0.3, 380, L + W * 0.7, 340, L + W + 10, 316],
    ],
    20,
    GOLD,
    { mid: c },
  );
  for (let i = 0; i < 9; i++) {
    const f = (i + 0.5) / 9;
    suit(x, 'star', L + W * f, 402 - 84 * f, 6.5, PALE, 0.2);
  }
  x.restore();
  line(x, s, 5);
  const s2 = new Path2D();
  s2.rect(L + 8, T + 8, W - 16, H - 16);
  line(x, s2, 1.6, c);
  for (const t of [0, 1]) {
    x.save();
    if (t) {
      x.translate(512, 720);
      x.rotate(PI);
    }
    x.fillStyle = c;
    x.textAlign = 'center';
    x.font = font(66);
    x.fillText(index, 38, 84);
    suit(x, k, 38, 122, 21, c);
    x.restore();
  }
}
/* K: an engine that keeps turning while its parts are changed */
const engine = (x) => {
  x.fillStyle = PALE;
  x.fillRect(74, 40, 364, 380);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU;
    x.fillStyle = i % 2 ? '#f0cf84' : PALE;
    x.beginPath();
    x.moveTo(256, 330);
    x.lineTo(256 + Math.cos(a) * 520, 330 + Math.sin(a) * 520);
    x.lineTo(256 + Math.cos(a + TAU / 48) * 520, 330 + Math.sin(a + TAU / 48) * 520);
    x.fill();
  }
  band(
    x,
    [
      [96, 420],
      [60, 300, 160, 290, 122, 210],
      [104, 170, 100, 140, 120, 112],
    ],
    17,
    BLUE,
    { mid: PALE },
  );
  band(
    x,
    [
      [416, 330],
      [450, 270, 356, 262, 392, 196],
      [408, 160, 412, 150, 396, 128],
    ],
    17,
    RED,
    { mid: PALE },
  );
  const G = gear(256, 344, 118, 16, 0.15);
  part(x, G, GOLD, { area: [120, 208, 272, 272], tone: round(256, 344, 130), a: 0.75, w: 4 });
  part(x, disc(256, 344, 92), RED, {
    area: [164, 252, 184, 184],
    tone: (a, b) =>
      0.16 +
      0.5 * (0.5 + 0.5 * Math.sin(Math.atan2(b - 344, a - 256) * 12 + Math.hypot(a - 256, b - 344) * 0.05)),
    a: 1.2,
    gap: 4.6,
  });
  part(x, disc(256, 344, 60), PALE, {
    area: [196, 284, 120, 120],
    tone: round(256, 344, 60),
    a: -0.6,
    gap: 4,
  });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    part(x, disc(256 + Math.cos(a) * 76, 344 + Math.sin(a) * 76, 8), GOLD, { w: 2.4 });
  }
  suit(x, 'star', 256, 336, 34, INK, 0.1);
  // three sockets on top, and one plug on its way out as another comes in
  const base = svg('M140 250H372V218Q372 206 360 206H152Q140 206 140 218Z');
  part(x, base, BLUE, {
    area: [140, 206, 232, 44],
    tone: (a, b) => 0.15 + (b - 206) / 60 + (a - 250) / 500,
    a: 0,
    gap: 4.4,
  });
  for (const [i, c] of [
    [-1, RED],
    [0, GOLD],
    [1, BLUE],
  ]) {
    const X = 256 + i * 76,
      up = i ? 0 : -58;
    part(x, svg(`M${X - 24} 206V194H${X + 24}V206Z`), INK, {});
    if (!i) for (const s of [-1, 1]) line(x, poly([X + s * 10, 192], [X + s * 10, 176]), 3, GOLD);
    const q = new Path2D();
    q.roundRect(X - 27, 136 + up, 54, 58 + (i ? 0 : -8), 9);
    part(x, q, c, {
      area: [X - 27, 136 + up, 54, 58],
      tone: (a) => 0.1 + clamp((a - X + 27) / 54) * 0.65,
      a: PI / 2,
      gap: 4.2,
    });
    if (!i)
      for (const s of [-1, 1]) part(x, svg(`M${X + s * 11 - 4} ${186 + up}h8v17h-8z`), PALE, { w: 2.4 });
    suit(x, 'plug', X, 164 + up, 15, i === 0 ? INK : PALE, PI);
  }
  for (const [s, c] of [
    [-1, RED],
    [1, BLUE],
  ]) {
    const p = svg('M0 0C16 -22 44 -26 60 -10L70 -20L74 12L42 8L52 -2C40 -14 22 -12 10 4Z');
    part(
      x,
      moved(p, 256 + s * 44, 128, s < 0 ? 0 : 0, s < 0 ? 1 : 1).constructor === Path2D
        ? moved(p, s < 0 ? 176 : 262, s < 0 ? 126 : 122, s < 0 ? -0.55 : 0.25)
        : p,
      c,
      { w: 2.6 },
    );
  }
};
/* Q: the rules written down after the thing was built. The clock runs backwards */
const clock = (x) => {
  x.fillStyle = '#e9dcb8';
  x.fillRect(74, 40, 364, 380);
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 10; i++) {
      const X = 74 + i * 42 - (j % 2) * 21,
        Y = 40 + j * 27;
      x.fillStyle = (i * 7 + j * 3) % 5 < 2 ? '#dcc896' : '#e9dcb8';
      x.fillRect(X, Y, 42, 27);
      x.strokeStyle = '#8a744a';
      x.lineWidth = 1.4;
      x.strokeRect(X, Y, 42, 27);
    } // the wall was there first
  const tower = svg('M116 420V214H104V178H124V192H146V178H170V192H192V178H212V214H200V420Z');
  part(x, tower, BLUE, {
    area: [104, 178, 108, 242],
    tone: (a, b) => 0.16 + clamp((a - 116) / 84) * 0.55,
    a: PI / 2,
    gap: 4.6,
  });
  part(x, svg('M146 420V300Q158 276 170 300V420Z'), INK, {});
  part(x, svg('M148 262V240Q158 226 168 240V262Z'), PALE, {});
  // a quill, longer than it needs to be
  x.save();
  x.translate(392, 74);
  x.rotate(0.5);
  const f = svg('M0 0C44 40 52 130 20 236L6 240C-34 160 -40 60 0 0Z');
  part(x, f, RED, {
    a: 0.95,
    gap: 4.4,
    tone: (a, b) => 0.2 + 0.5 * clamp((a + 30) / 70),
    box: [-60, -10, 130, 260],
  });
  line(x, svg('M0 6C8 90 12 170 10 330'), 5);
  line(x, svg('M0 6C8 90 12 170 10 330'), 2, PALE);
  for (const y of [60, 110, 170]) part(x, svg(`M24 ${y}l30 -12l-20 26z`), '#e9dcb8', { w: 2 });
  part(x, svg('M3 318L10 372L18 318Z'), GOLD, {});
  x.restore();
  const C = [262, 214];
  part(x, disc(...C, 88), GOLD, { area: [174, 126, 176, 176], tone: round(...C, 92), a: 0.8, w: 4 });
  part(x, disc(...C, 70), PAPER, {});
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * TAU,
      b = i % 5 ? 64 : 56;
    line(
      x,
      poly(
        [C[0] + Math.cos(a) * 68, C[1] + Math.sin(a) * 68],
        [C[0] + Math.cos(a) * b, C[1] + Math.sin(a) * b],
      ),
      i % 5 ? 1.2 : 3,
    );
  }
  line(x, poly(C, [C[0] - 24, C[1] - 32]), 7);
  line(x, poly(C, [C[0] + 34, C[1] - 40]), 4);
  part(x, disc(...C, 7), RED, { w: 2.4 });
  {
    const p = new Path2D();
    p.arc(C[0], C[1], 44, 0.4, PI * 1.35);
    line(x, p, 7, RED);
    part(x, svg(`M${C[0] - 34} ${C[1] - 54}L${C[0] - 2} ${C[1] - 46}L${C[0] - 28} ${C[1] - 24}Z`), RED, {
      w: 2,
    });
  } // backwards: the arrow points the wrong way round
  part(x, svg('M240 118Q262 86 284 118L292 128H232Z'), GOLD, {
    area: [232, 86, 60, 42],
    tone: round(262, 110, 30),
    gap: 4,
  });
  suit(x, 'star', 262, 96, 17, RED);
  const sc = svg(
    'M196 316C240 298 330 296 414 276Q432 284 424 300L420 420H206C214 380 204 350 196 336Q188 326 196 316Z',
  );
  part(x, sc, PAPER, {
    area: [188, 276, 244, 144],
    tone: (a, b) => clamp((230 - a) / 60) * 0.6 + clamp((a - 396) / 40) * 0.5,
    a: PI / 2,
    gap: 4,
  });
  suit(x, 'brace', 316, 356, 40, BLUE, -0.06);
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1])
      line(
        x,
        poly([316 + s * 52, 338 + i * 14 - s * 6], [316 + s * (86 - (i % 2) * 14), 336 + i * 14 - s * 9]),
        3,
        INK,
      );
  line(x, poly([300, 356], [332, 353]), 4, RED);
  line(x, poly([304, 368], [328, 366]), 4, RED);
};
/* J: a plot, drawn in rubies */
const ruby = (x) => {
  x.fillStyle = '#f2dfae';
  x.fillRect(74, 40, 364, 380);
  x.strokeStyle = '#c9a659';
  x.lineWidth = 1.3;
  for (let i = 0; i < 18; i++) {
    x.beginPath();
    x.moveTo(74, 40 + i * 21);
    x.lineTo(438, 40 + i * 21);
    x.moveTo(74 + i * 21, 40);
    x.lineTo(74 + i * 21, 420);
    x.stroke();
  }
  const gem = (cx, cy, r, big) => {
    const P = (a, b) => [cx + a * r, cy + b * r],
      F = [
        [
          [-0.58, -0.78],
          [-0.24, -0.78],
          [-0.4, -0.2],
        ],
        [
          [-0.24, -0.78],
          [0.24, -0.78],
          [0, -0.2],
        ],
        [
          [0.24, -0.78],
          [0.58, -0.78],
          [0.4, -0.2],
        ],
        [
          [-0.58, -0.78],
          [-0.4, -0.2],
          [-1, -0.2],
        ],
        [
          [0.58, -0.78],
          [1, -0.2],
          [0.4, -0.2],
        ],
        [
          [-0.24, -0.78],
          [0, -0.2],
          [-0.4, -0.2],
        ],
        [
          [0.24, -0.78],
          [0.4, -0.2],
          [0, -0.2],
        ],
        [
          [-1, -0.2],
          [-0.4, -0.2],
          [0, 1],
        ],
        [
          [-0.4, -0.2],
          [0.4, -0.2],
          [0, 1],
        ],
        [
          [1, -0.2],
          [0.4, -0.2],
          [0, 1],
        ],
      ],
      c = [
        '#d8483c',
        '#f08a78',
        '#c02c28',
        '#b3201f',
        '#7d1418',
        '#e8695a',
        '#a81d1e',
        '#b92624',
        '#d94a3e',
        '#74121a',
      ];
    F.forEach((f, i) => {
      const q = poly(...f.map((p) => P(...p)));
      x.fillStyle = c[i];
      x.fill(q);
      if (big)
        cut(x, q, {
          area: [cx - r, cy - r, r * 2, r * 2],
          a: [0.3, 1.5, 2.4, 0.9, 2.0, 0.2, 1.1, 1.0, PI / 2, 2.1][i],
          gap: 4.4,
          tone: () => [0.12, 0.04, 0.3, 0.3, 0.55, 0.1, 0.34, 0.3, 0.18, 0.62][i],
        });
      line(x, q, big ? 2.6 : 1.4);
    });
    line(x, poly(P(-0.58, -0.78), P(0.58, -0.78), P(1, -0.2), P(0, 1), P(-1, -0.2)), big ? 5 : 2.2);
  };
  const bar = (X, h, c) => {
    const q = svg(`M${X} 420V${392 - h}h34V420Z`);
    part(x, q, c, {
      area: [X, 392 - h, 34, h + 28],
      tone: (a) => 0.08 + clamp((a - X) / 34) * 0.55,
      a: PI / 2,
      gap: 4.4,
    });
  };
  bar(124, 40, BLUE);
  bar(172, 74, GOLD);
  bar(220, 60, BLUE);
  bar(268, 112, GOLD);
  bar(316, 96, BLUE);
  bar(364, 150, GOLD);
  line(x, svg('M108 66V404M108 404H436'), 7);
  part(x, svg('M108 50l-11 22h22z'), INK, { w: 1 });
  for (let i = 0; i < 9; i++) line(x, poly([98, 100 + i * 34], [108, 100 + i * 34]), 3);
  const f = (t) => [128 + t * 290, 356 - 118 * t - 60 * Math.sin(t * 5.2) * (1 - t * 0.5) - 60 * t * t];
  const p = new Path2D();
  for (let i = 0; i <= 40; i++) {
    const q = f(i / 40);
    p[i ? 'lineTo' : 'moveTo'](...q);
  }
  line(x, p, 11);
  line(x, p, 5, GOLD);
  for (let i = 0; i <= 6; i++) gem(...f(i / 6), 17);
  part(x, svg('M196 108L186 62L214 84L236 46L258 84L286 62L276 108Z'), GOLD, {
    area: [186, 46, 100, 62],
    tone: (a, b) => 0.1 + clamp((a - 190) / 96) * 0.5,
    a: 0.9,
    gap: 4.4,
  });
  for (const [a, b] of [
    [186, 60],
    [236, 44],
    [286, 60],
  ])
    part(x, disc(a, b, 7), RED, { w: 2.4 });
  gem(236, 176, 82, true);
  for (const [a, b, s] of [
    [146, 120, 9],
    [336, 100, 12],
    [326, 208, 8],
  ])
    suit(x, 'star', a, b, s, RED, 0.3);
};
/* the back: a lattice of cron stars around the studio's mark */
function back(x) {
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 512, 720);
  x.save();
  const c = new Path2D();
  c.roundRect(26, 26, 460, 668, 18);
  x.clip(c);
  x.fillStyle = '#7d1a1d';
  x.fillRect(0, 0, 512, 720);
  x.strokeStyle = PAPER;
  x.lineWidth = 2.4;
  for (let i = -20; i < 34; i++) {
    x.beginPath();
    x.moveTo(i * 34 - 12, 0);
    x.lineTo(i * 34 + 720 * 0.7 - 12, 720);
    x.moveTo(i * 34 + 6, 0);
    x.lineTo(i * 34 - 720 * 0.7 + 6, 720);
    x.stroke();
  }
  for (let j = 0; j < 31; j++)
    for (let i = 0; i < 17; i++) suit(x, 'star', 5 + i * 34 + (j % 2) * 17 - 8, 12 + j * 24.3, 6.6, PAPER);
  x.restore();
  line(x, c, 5, '#7d1a1d');
  const o = new Path2D();
  o.ellipse(256, 360, 132, 132, 0, 0, TAU);
  x.fillStyle = PAPER;
  x.fill(o);
  line(x, o, 6, '#7d1a1d');
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * TAU;
    line(
      x,
      poly(
        [256 + Math.cos(a) * 124, 360 + Math.sin(a) * 124],
        [256 + Math.cos(a) * 112, 360 + Math.sin(a) * 112],
      ),
      2,
      '#7d1a1d',
    );
  }
  drawMark(x, 256, 360, 206, {
    from: 2,
    tint: (c) => (c === BRAND.ivory.toUpperCase() || c === '#F4F0E6' ? PAPER : '#7d1a1d'),
  });
}
function joker(x) {
  // it lives under the edge of the table
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 512, 720);
  const L = new Path2D();
  L.rect(74, 40, 364, 640);
  line(x, L, 5);
  x.save();
  x.clip(L);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * TAU;
    x.fillStyle = i % 2 ? '#f0cf84' : '#f8ecca';
    x.beginPath();
    x.moveTo(256, 400);
    x.lineTo(256 + Math.cos(a) * 700, 400 + Math.sin(a) * 700);
    x.lineTo(256 + Math.cos(a + (TAU / 64) * 2) * 700, 400 + Math.sin(a + (TAU / 64) * 2) * 700);
    x.fill();
  }
  x.restore();
  for (let i = 0; i < 9; i++) {
    const a = PI * (0.12 + (i / 8) * 0.76),
      q = poly(
        [256 + Math.cos(a - 0.19) * 120, 430 + Math.sin(a - 0.19) * 120],
        [256 + Math.cos(a) * 214, 430 + Math.sin(a) * 214],
        [256 + Math.cos(a + 0.19) * 120, 430 + Math.sin(a + 0.19) * 120],
      );
    part(x, q, i % 2 ? RED : BLUE, { area: [40, 430, 432, 220], tone: () => 0.24, a: a + 0.4, gap: 5 });
    part(x, disc(256 + Math.cos(a) * 218, 430 + Math.sin(a) * 218, 10), GOLD, { w: 2.6 });
  }
  drawMark(x, 262, 372, 330, { from: 2 });
  part(x, svg('M150 300C120 230 96 220 90 160C130 170 170 190 190 268Z'), RED, {
    area: [90, 160, 100, 140],
    tone: (a) => 0.1 + clamp((a - 90) / 110) * 0.5,
    a: 1,
    gap: 5,
  });
  part(x, svg('M186 268C176 200 190 160 226 116C246 170 246 210 236 262Z'), BLUE, {
    area: [176, 116, 70, 152],
    tone: (a) => 0.1 + clamp((a - 180) / 70) * 0.5,
    a: 1.2,
    gap: 5,
  });
  for (const [a, b] of [
    [90, 156],
    [228, 110],
  ])
    part(x, disc(a, b, 13), GOLD, { area: [a - 13, b - 13, 26, 26], tone: round(a, b, 13), gap: 3.4 });
  for (const t of [0, 1]) {
    x.save();
    if (t) {
      x.translate(512, 720);
      x.rotate(PI);
    }
    suit(x, 'star', 38, 70, 24, RED);
    x.restore();
  }
}
function ace(x) {
  // the day job: something to look for things with
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 512, 720);
  for (const t of [0, 1]) {
    x.save();
    if (t) {
      x.translate(512, 720);
      x.rotate(PI);
    }
    x.fillStyle = BLUE;
    x.textAlign = 'center';
    x.font = font(66);
    x.fillText('A', 40, 84);
    suit(x, 'star', 40, 120, 20, BLUE);
    x.restore();
  }
  x.save();
  x.translate(256, 326);
  for (let i = 0; i < 40; i++) {
    x.save();
    x.rotate((i / 40) * TAU);
    line(x, svg('M0 -176C14 -190 14 -206 0 -220C-14 -206 -14 -190 0 -176'), 2.4, i % 2 ? BLUE : GOLD);
    x.restore();
  }
  x.restore();
  x.save();
  x.translate(256, 326);
  x.rotate(-0.75);
  part(x, svg('M-18 118H18L24 236Q0 256 -24 236Z'), RED, {
    tone: (a, b) => 0.1 + clamp((a + 24) / 48) * 0.6,
    a: PI / 2,
    gap: 4.4,
    box: [-60, 100, 120, 160],
  });
  part(x, svg('M-22 112H22V130H-22Z'), GOLD, {});
  x.restore();
  part(x, disc(256, 326, 122), GOLD, {
    area: [134, 204, 244, 244],
    tone: round(256, 326, 126),
    a: 0.8,
    w: 5,
  });
  part(x, disc(256, 326, 98), '#dbe6e4', {
    area: [158, 228, 196, 196],
    tone: (a, b) =>
      clamp(0.34 - Math.hypot(a - 286, b - 356) / 420 + clamp(Math.hypot(a - 256, b - 326) / 98 - 0.8) * 2),
    a: 0.5,
    gap: 4.6,
  });
  suit(x, 'star', 256, 326, 60, BLUE, 0.2);
  const p = new Path2D();
  p.arc(256, 326, 82, PI * 1.05, PI * 1.4);
  line(x, p, 8, '#ffffff');
  const t = words.project || '';
  let s = 62;
  do x.font = font(--s);
  while (x.measureText(t).width > 350 && s > 16);
  x.fillStyle = INK;
  x.textAlign = 'center';
  x.fillText(t, 256, 640);
}
function post(x, side) {
  x.fillStyle = '#f6eedb';
  x.fillRect(0, 0, 512, 720);
  const a = new Path2D();
  a.roundRect(20, 20, 472, 680, 16);
  line(x, a, 3, '#a3201f');
  const b = new Path2D();
  b.roundRect(28, 28, 456, 664, 12);
  line(x, b, 1.4, '#a3201f');
  const nx = side ? 100 : 256,
    ny = side ? 640 : 540,
    ns = side ? 0.5 : 1;
  x.save();
  x.translate(nx, ny);
  x.scale(ns, ns);
  if (side) x.rotate(-PI / 2);
  for (let i = 0; i < 28; i++) {
    x.save();
    x.rotate((i / 28) * TAU);
    line(x, svg('M0 -92C9 -102 9 -112 0 -122C-9 -112 -9 -102 0 -92'), 1.8, '#c98a5a');
    x.restore();
  }
  suit(x, 'nib', 0, 0, 66, '#a3201f');
  x.restore();
}
/* number cards */
const PIP = {
  1: [[0, 0]],
  2: [
    [0, -1],
    [0, 1],
  ],
  3: [
    [0, -1],
    [0, 0],
    [0, 1],
  ],
  4: [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ],
};
PIP[5] = [...PIP[4], [0, 0]];
PIP[6] = [...PIP[4], [-1, 0], [1, 0]];
PIP[7] = [...PIP[6], [0, -0.5]];
PIP[8] = [...PIP[7], [0, 0.5]];
PIP[9] = [-1, -1 / 3, 1 / 3, 1]
  .flatMap((y) => [
    [-1, y],
    [1, y],
  ])
  .concat([[0, 0]]);
PIP[10] = [-1, -1 / 3, 1 / 3, 1]
  .flatMap((y) => [
    [-1, y],
    [1, y],
  ])
  .concat([
    [0, -2 / 3],
    [0, 2 / 3],
  ]);
function number(x, s, n) {
  const k = ['heart', 'spade', 'diamond', 'club'][s],
    c = s % 2 ? INK : RED;
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 128, 180);
  for (const t of [0, 1]) {
    x.save();
    if (t) {
      x.translate(128, 180);
      x.rotate(PI);
    }
    x.fillStyle = c;
    x.textAlign = 'center';
    x.font = font(n === 10 ? 22 : 27);
    x.fillText(n === 1 ? 'A' : n < 11 ? n : 'JQK'[n - 11], 16, 28);
    suit(x, k, 16, 42, 9, c);
    x.restore();
  }
  if (n < 11)
    for (const [a, b] of PIP[n]) suit(x, k, 64 + a * 21, 90 + b * 55, n === 1 ? 26 : 11.5, c, b > 0 ? PI : 0);
  else {
    x.lineWidth = 2;
    x.strokeStyle = c;
    x.strokeRect(31, 20, 66, 140);
    x.fillStyle = ['#f0cf84', '#e3c37a', '#efd9a2'][n - 11];
    x.fillRect(33, 22, 62, 136);
    suit(x, 'star', 64, 66, 19, c, 0.2);
    suit(x, 'star', 64, 114, 19, c, 0.2);
    x.lineWidth = 6;
    x.strokeStyle = BLUE;
    x.beginPath();
    x.moveTo(32, 98);
    x.lineTo(96, 82);
    x.stroke();
  }
}
export { number, back };
export const FACE = {
  K: 0,
  Q: 1,
  J: 2,
  back: 3,
  joker: 4,
  ace: 5,
  post: 6,
  side: 7,
  number: (s, n) => 8 + s * 13 + n - 1,
  mark: (i) => 60 + i,
};
export function faces(x, W, H) {
  // 2048 by 2160: eight big cards, then sixty-four small ones
  x.save();
  x.scale(W / 2048, H / 2160);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, 2048, 2160);
  const big = [
    (x) => frame(x, 'plug', 'K', RED, engine),
    (x) => frame(x, 'brace', 'Q', BLUE, clock),
    (x) => frame(x, 'ruby', 'J', RED, ruby),
    back,
    joker,
    ace,
    (x) => post(x),
    (x) => post(x, true),
  ];
  big.forEach((f, i) => {
    x.save();
    x.translate((i % 4) * 512, (i >> 2) * 720);
    x.beginPath();
    x.rect(0, 0, 512, 720);
    x.clip();
    f(x);
    x.restore();
  });
  for (let i = 0; i < 52; i++) {
    x.save();
    x.translate((i % 16) * 128, 1440 + (i >> 4) * 180);
    x.beginPath();
    x.rect(0, 0, 128, 180);
    x.clip();
    number(x, (i / 13) | 0, (i % 13) + 1);
    x.restore();
  }
  for (let i = 0; i < 5; i++) {
    const k = 52 + i;
    x.save();
    x.translate((k % 16) * 128, 1440 + (k >> 4) * 180);
    x.fillStyle = '#000';
    x.fillRect(0, 0, 128, 180);
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.font = font(116);
    x.fillText(after[i] ?? '*', 64, 132);
    x.restore();
  }
  x.restore();
}
