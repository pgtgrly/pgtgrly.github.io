// Small engravings for the sea and the ice: a compass, a ship, a whale, a lighthouse and Fizz. Ink on white; the white disappears when it is printed.
import { TAU } from '../kit/shape.js';
import { ink, write } from '../kit/strokes.js';
import { tiles } from '../words.js';
export const CELL = {
  rose: [0, 0, 512],
  ship: [512, 0, 256],
  ship2: [768, 0, 256],
  whale: [512, 256, 256],
  tail: [768, 256, 256],
  stand: [0, 512, 256],
  step: [256, 512, 256],
  slide: [512, 512, 256],
  cheer: [768, 512, 256],
  light: [0, 768, 256],
  serpent: [256, 768, 256],
  gull: [512, 768, 128],
};
const INK = '#2b2730',
  SEA = '#3c6f8c';
export const STAMP_V = `#version 300 es
precision highp float;in vec2 a;uniform vec4 uView,uBox,uCell;uniform vec2 uRes,uTurn;out vec2 uv;out float fall;void main(){vec2 c=clamp(a,-1.,1.);c=vec2(gl_VertexID==0||gl_VertexID==3||gl_VertexID==5?-1.:1.,gl_VertexID<2||gl_VertexID==3?-1.:1.);uv=(uCell.xy+(c*.5+.5)*uCell.z*vec2(uCell.w,1.))/1024.;fall=c.y*.5+.5;vec2 q=c*uBox.zw*.5,p=uBox.xy+vec2(q.x*uTurn.x-q.y*uTurn.y,q.x*uTurn.y+q.y*uTurn.x),s=(p-uView.xy)/uView.z;gl_Position=vec4(s.x/uRes.x*2.-1.,1.-s.y/uRes.y*2.,0.,1.);}`;
export const STAMP_F = `#version 300 es
precision highp float;in vec2 uv;in float fall;uniform sampler2D uArt;uniform float uAlpha,uCut;out vec4 o;void main(){vec3 c=texture(uArt,uv).rgb;float cut=step(1.-uCut,1.-fall*.0-step(uCut,fall));o=vec4(mix(vec3(1.),c,uAlpha*cut),1.);}`;
export function stamps() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1024;
  const x = cv.getContext('2d');
  x.fillStyle = '#fff';
  x.fillRect(0, 0, 1024, 1024);
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const cell = (n, f) => {
      const [a, b, s] = CELL[n];
      x.save();
      x.beginPath();
      x.rect(a, b, s, s);
      x.clip();
      x.translate(a, b);
      x.strokeStyle = x.fillStyle = INK;
      x.lineWidth = 2.4;
      f();
      x.restore();
    },
    path = (d, fill, w) => {
      const p = new Path2D(d);
      if (fill) {
        x.save();
        x.fillStyle = fill;
        x.fill(p);
        x.restore();
      }
      if (w !== 0) {
        x.save();
        if (w) x.lineWidth = w;
        x.stroke(p);
        x.restore();
      }
      return p;
    };
  const hatch = (d, step, ang, w = 1.3, c = INK, from = 0, to = 256) => {
    x.save();
    x.clip(new Path2D(d));
    x.strokeStyle = c;
    x.lineWidth = w;
    x.beginPath();
    for (let i = from; i < to; i += step) {
      x.moveTo(i, 0);
      x.lineTo(i + Math.tan(ang) * 256, 256);
    }
    x.stroke();
    x.restore();
  };
  // sixteen points, each half dark, with rings between
  cell('rose', () => {
    x.translate(256, 256);
    const ring = (r, w) => {
      x.lineWidth = w;
      x.beginPath();
      x.arc(0, 0, r, 0, TAU);
      x.stroke();
    };
    ring(196, 2.2);
    ring(188, 1.2);
    ring(120, 1.2);
    ring(114, 1.2);
    for (let i = 0; i < 72; i++) {
      x.save();
      x.rotate((i / 72) * TAU);
      x.lineWidth = i % 9 ? 1.2 : 2.6;
      x.beginPath();
      x.moveTo(0, -188);
      x.lineTo(0, i % 9 ? -181 : -174);
      x.stroke();
      x.restore();
    }
    for (const [n, off, r, w, c] of [
      [8, TAU / 16, 112, 13, SEA],
      [4, TAU / 8, 172, 24, SEA],
      [4, 0, 226, 32, INK],
    ])
      for (let i = 0; i < n; i++) {
        x.save();
        x.rotate(off + (i / n) * TAU);
        x.lineWidth = 1.8;
        x.fillStyle = '#fff';
        x.strokeStyle = INK;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(-w * 0.9, -w * 1.25);
        x.lineTo(0, -r);
        x.closePath();
        x.fill();
        x.stroke();
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(w * 0.9, -w * 1.25);
        x.lineTo(0, -r);
        x.closePath();
        x.fill();
        x.stroke();
        x.restore();
      }
    x.fillStyle = '#fff';
    x.lineWidth = 2;
    x.beginPath();
    x.arc(0, 0, 12, 0, TAU);
    x.fill();
    x.stroke();
    x.fillStyle = INK;
    x.beginPath();
    x.arc(0, 0, 4, 0, TAU);
    x.fill();
    x.strokeStyle = INK;
    ink(x, write(['N'], { height: 1 }), 0, -241, 20, 22, 3.6);
  });
  for (const n of ['ship', 'ship2'])
    cell(n, () => {
      const b = n === 'ship2' ? 5 : 0;
      path(
        'M46 164C70 172 170 174 206 156L214 150C210 178 196 200 180 206L84 206C62 200 50 184 46 164Z',
        '#fff',
      );
      hatch(
        'M46 164C70 172 170 174 206 156L214 150C210 178 196 200 180 206L84 206C62 200 50 184 46 164Z',
        7,
        0.2,
        1.8,
        INK,
        0,
        230,
      );
      path('M56 177C90 186 170 186 205 168', null, 3);
      for (const [mx, t] of [
        [88, 58],
        [134, 34],
        [176, 62],
      ]) {
        path(`M${mx} 168L${mx} ${t}`, null, 3.2);
        for (const [y0, h, w] of [
          [t + 10, 34, 30],
          [t + 50, 44, 38],
        ]) {
          const s = `M${mx - w / 2} ${y0}L${mx + w / 2} ${y0}C${mx + w / 2 + 12 + b} ${y0 + h * 0.4} ${mx + w / 2 + 11 + b} ${y0 + h * 0.7} ${mx + w / 2 + 4} ${y0 + h}L${mx - w / 2 + 2} ${y0 + h}C${mx - w / 2 + 11 + b} ${y0 + h * 0.6} ${mx - w / 2 + 9 + b} ${y0 + h * 0.3} ${mx - w / 2} ${y0}Z`;
          path(s, '#fff', 2.2);
          hatch(s, 5, -0.1, 1, INK, 0, mx + 2);
        }
        path(
          `M${mx} ${t}C${mx - 10} ${t - 8} ${mx - 14} ${t + 2 - b} ${mx - 26} ${t - 4 + b}L${mx - 25} ${t + 6}C${mx - 14} ${t + 10 - b} ${mx - 10} ${t + 2} ${mx} ${t + 9}Z`,
          '#a83a22',
          1.4,
        );
      }
      path('M206 156L240 132M240 132L176 66M46 164L88 60', null, 1.6);
      x.strokeStyle = SEA;
      path(
        'M20 210C40 202 56 214 78 208C100 202 120 214 142 208C164 202 186 214 206 207C220 203 232 208 240 207M44 222C66 216 84 226 106 221M140 222C160 216 178 226 200 220',
        null,
        2.2,
      );
    });
  cell('whale', () => {
    const d = 'M22 176C30 120 92 96 146 108C188 118 214 146 226 176Z';
    path(d, '#fff', 3);
    hatch(d, 6, 0.5, 2, INK, -120, 230);
    path('M52 160C64 150 82 150 92 158', null, 2.4);
    x.fillStyle = '#fff';
    x.beginPath();
    x.arc(64, 142, 6, 0, TAU);
    x.fill();
    x.stroke();
    x.fillStyle = INK;
    x.beginPath();
    x.arc(63, 143, 2.6, 0, TAU);
    x.fill();
    x.strokeStyle = SEA;
    path('M96 100C94 70 78 58 62 66M96 100C98 66 116 50 134 62M96 98L96 52', null, 3);
    path(
      'M4 180C24 172 40 186 62 179C86 172 108 186 130 179C152 172 176 186 198 179C218 173 236 184 252 178',
      null,
      2.6,
    );
  });
  cell('tail', () => {
    const d =
      'M118 178C124 140 118 116 104 96C80 98 58 84 48 58C76 56 104 64 122 86C136 62 164 48 196 52C188 80 166 96 142 98C136 120 142 146 150 178Z';
    path(d, '#fff', 3);
    hatch(d, 6, 0.3, 2, INK, 0, 256);
    x.strokeStyle = SEA;
    path('M60 182C80 172 96 188 118 180C140 172 160 188 180 180C192 176 204 184 214 181', null, 2.6);
  });
  const NAVY = '#17325f',
    BLUE = '#4aa3d8',
    PALE = '#eaf6fb',
    GOLD = '#f2b233';
  const fizz = (n, turn, y, wing, foot, eye) =>
    cell(n, () => {
      x.translate(128, 134 + y);
      x.rotate(turn);
      x.strokeStyle = NAVY;
      x.lineWidth = 5;
      for (const s of [-1, 1]) {
        x.save();
        x.fillStyle = GOLD;
        x.beginPath();
        x.ellipse(
          s * 26 + (s > 0 ? foot : 0),
          86 - (s > 0 ? Math.abs(foot) * 0.5 : 0),
          22,
          10,
          s * 0.15,
          0,
          TAU,
        );
        x.fill();
        x.stroke();
        x.restore();
      }
      for (const s of [-1, 1]) {
        x.save();
        x.translate(s * 50, -4);
        x.rotate(-s * wing);
        x.fillStyle = '#2f83bd';
        x.beginPath();
        x.ellipse(s * 8, 26, 13, 36, 0, 0, TAU);
        x.fill();
        x.stroke();
        x.restore();
      }
      path(
        'M0 -94C40 -94 58 -62 60 -14C64 40 52 84 0 86C-52 84 -64 40 -60 -14C-58 -62 -40 -94 0 -94Z',
        BLUE,
        5,
      );
      path(
        'M0 -46C14 -66 42 -58 42 -30C42 -14 38 -8 40 12C42 52 32 76 0 76C-32 76 -42 52 -40 12C-38 -8 -42 -14 -42 -30C-42 -58 -14 -66 0 -46Z',
        PALE,
        0,
      );
      path('M-6 -94C-14 -110 -2 -116 2 -106C6 -118 18 -112 8 -94Z', BLUE, 4);
      x.fillStyle = NAVY;
      for (const s of [-1, 1]) {
        if (eye) {
          x.beginPath();
          x.arc(s * 20, -30, 9, Math.PI, TAU);
          x.stroke();
        } else {
          x.beginPath();
          x.ellipse(s * 20, -32, 8, 10, 0, 0, TAU);
          x.fill();
          x.save();
          x.fillStyle = '#fff';
          x.beginPath();
          x.arc(s * 20 + 3, -36, 3, 0, TAU);
          x.fill();
          x.restore();
        }
      }
      path('M-13 -18C-6 -24 6 -24 13 -18C8 -4 -8 -4 -13 -18Z', GOLD, 4);
    });
  fizz('stand', 0, 0, 0.25, 0, 0);
  fizz('step', 0.1, -3, 0.5, 10, 0);
  fizz('slide', 1.35, 20, 1.2, 0, 1);
  fizz('cheer', -0.06, -14, 2.3, 0, 1);
  cell('light', () => {
    path('M70 214C90 196 170 194 190 214C180 222 82 222 70 214Z', '#fff', 2.6);
    hatch('M70 214C90 196 170 194 190 214C180 222 82 222 70 214Z', 6, 0.3, 2);
    const t = 'M112 204L120 84L142 84L152 204Z';
    path(t, '#fff', 2.8);
    for (const [a, b] of [
      [104, 124],
      [146, 166],
    ])
      path(
        `M${120 - (a - 84) * 0.067} ${a}L${142 + (a - 84) * 0.083} ${a}L${142 + (b - 84) * 0.083} ${b}L${120 - (b - 84) * 0.067} ${b}Z`,
        '#a83a22',
        1.4,
      );
    path('M114 84L148 84M121 84L121 64L141 64L141 84M117 64L131 48L145 64Z', '#fff', 2.8);
    x.fillStyle = '#f2b233';
    x.beginPath();
    x.arc(131, 74, 6, 0, TAU);
    x.fill();
    x.lineWidth = 1.6;
    for (const s of [-1, 1])
      for (const e of [-0.22, 0, 0.22]) {
        x.beginPath();
        x.moveTo(131 + s * 18, 74 + e * 18);
        x.lineTo(131 + s * 74, 74 + e * 90);
        x.stroke();
      }
    x.strokeStyle = SEA;
    path('M40 224C62 216 80 230 104 223C130 216 150 230 172 223C190 217 206 227 222 222', null, 2.6);
  });
  cell('serpent', () => {
    for (const d of [
      'M20 180C22 120 74 118 78 180L62 180C60 146 38 146 36 180Z',
      'M96 180C98 132 146 130 150 180L134 180C130 154 114 154 112 180Z',
    ]) {
      path(d, '#fff', 2.8);
      hatch(d, 6, 0.4, 1.8, INK, -100, 256);
    }
    const h =
      'M172 180C168 132 172 96 200 88C222 82 242 92 246 106C234 112 220 110 212 114C196 122 190 146 190 180Z';
    path(h, '#fff', 2.8);
    hatch(h, 6, 0.4, 1.8, INK, -100, 212);
    path('M190 90L186 70L200 84L206 66L212 84', '#a83a22', 2);
    x.fillStyle = INK;
    x.beginPath();
    x.arc(218, 98, 3.4, 0, TAU);
    x.fill();
    x.strokeStyle = SEA;
    path(
      'M6 184C26 176 44 190 66 183C90 176 112 190 134 183C156 176 180 190 202 183C222 177 238 188 250 182',
      null,
      2.6,
    );
  });
  cell('gull', () => {
    x.lineWidth = 5;
    path('M14 66C34 40 52 44 64 66C76 44 94 40 114 66', null, 5);
  });
  return cv;
}
// the letters, soft at the edge so the ground can rise along them
export function letterSoft() {
  const c = document.createElement('canvas');
  c.width = 128 * Math.max(1, tiles.length);
  c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  x.fillRect(0, 0, c.width, 128);
  x.lineCap = x.lineJoin = 'round';
  x.globalCompositeOperation = 'lighten';
  tiles.forEach(({ letter: ch, i }) => {
    const t = write([ch], { height: 60 });
    for (let w = 26; w >= 10; w -= 1) {
      x.strokeStyle = `rgb(${Math.round(((26 - w) / 16) * 255)} 0 0)`;
      x.lineWidth = w;
      for (const s of t.strokes) {
        x.beginPath();
        s.forEach((p, k) => x[k ? 'lineTo' : 'moveTo'](i * 128 + 64 + p[0], 64 - p[1]));
        x.stroke();
      }
    }
  });
  return c;
}
