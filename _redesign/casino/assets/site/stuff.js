/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Everything that isn't felt, clay or card: walnut, brass, leather, enamel and print, all drawn by one shader so the card only has to learn it once.
import * as T from './kit/three.min.js';
import { TAU } from './kit/shape.js';
import { drawn, join, paint, at, geo } from './kit/geo.js';
import { drawMark, BRAND } from './kit/studio.js';
import { game, after } from './speller.js';
import { font } from './faces.js';
import { draw, loops } from './marks.js';
import { mat, U } from './mats.js';
export const PLAIN = 0,
  WOOD = 1,
  HIDE = 2,
  BRASS = 3,
  PRINT = 4,
  REEL = 5,
  REEL2 = 6,
  RESIN = 7,
  GLOW = 8;
// the letters on the machine: those of the word first, some others to fill the reels, and the studio's spark
export const STRIP = [...new Set(after + 'CATERSPOINDLUMG')].slice(0, 15).join('') + '*',
  REELS = Math.max(5, after.length),
  INK = '#1a1b1f',
  IVORY = '#efe4ca',
  RED = '#7f1a1d',
  GOLD = '#d09a45',
  ICE = '#6db9dc',
  NAVY = '#12284e';
U.uPrint = { value: null };
U.uTicket = { value: null };
U.uOther = { value: 0 };
U.uSpin = { value: new T.Vector2() };
// colour, roughness, metal, kind
export const as = (g, c, rough = 0.5, kind = PLAIN, metal = 0) => {
  paint(g, c, rough, metal, kind);
  return g;
};
export const brass = (g, c = '#c98f3c', rough = 0.24) => as(g, c, rough, BRASS, 1),
  wood = (g, c = '#6e3818') => as(g, c, 0.16, WOOD),
  enamel = (g, c, rough = 0.14) => as(g, c, rough);
// give a flat piece its place in the picture sheet. The sheet is 2048 by 2048; x, y, w, h in its pixels
export const cut = (g, x, y, w, h) => {
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++)
    u.setXY(i, (x + u.getX(i) * w) / 2048, 1 - (y + (1 - u.getY(i)) * h) / 2048);
  return g;
};
export const cell = (ch) => [STRIP.indexOf(ch) * 128, 128, 128, 128];
export const PLATE = [512, 256, 1024, 160],
  MARKED = [0, 512, 512, 512],
  LETTERS = 26;
function sheet(x) {
  x.fillStyle = INK;
  x.fillRect(0, 0, 2048, 2048);
  x.textAlign = 'center';
  x.textBaseline = 'alphabetic';
  for (let i = 0; i < LETTERS; i++) {
    const w = 2048 / LETTERS,
      a = i * w;
    x.fillStyle = i % 13 === 0 ? BRAND.orange : i % 2 ? '#8a1c1f' : '#141417';
    x.fillRect(a, 0, w + 1, 128);
    x.fillStyle = IVORY;
    x.font = font(74, 700);
    x.fillText(String.fromCharCode(65 + i), a + w / 2, 88);
  }
  const letter = (c, i, a, b) => {
    x.save();
    x.translate(0, b - 128);
    const g = '*S'.includes(c) || i % 3 === 2;
    x.fillStyle = '#fbf6e6';
    x.fillRect(a, 128, 128, 128);
    x.fillStyle = g ? '#f3c14b' : '#fdfaf0';
    x.beginPath();
    x.roundRect(a + 9, 137, 110, 110, 20);
    x.fill();
    x.lineWidth = 3;
    x.strokeStyle = g ? '#b9811c' : '#cfc6ac';
    x.stroke();
    if (c === '*') {
      x.strokeStyle = NAVY;
      x.lineWidth = 17;
      x.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        const q = (k * Math.PI) / 3 + Math.PI / 2;
        x.beginPath();
        x.moveTo(a + 64 - Math.cos(q) * 31, 192 - Math.sin(q) * 31);
        x.lineTo(a + 64 + Math.cos(q) * 31, 192 + Math.sin(q) * 31);
        x.stroke();
      }
    } else {
      x.fillStyle = NAVY;
      x.font = font(92, 700);
      x.fillText(c, a + 64, 224);
    }
    x.restore();
  };
  [...STRIP].forEach((c, i) => letter(c, i, i * 128, 128));
  // the reels carry eight letters each, one above the other. The one that has to come up is first
  for (let r = 0; r < REELS; r++) {
    const first = after[r] ?? '*',
      rest = [...STRIP].filter((c) => c !== first);
    for (let k = 0; k < 8; k++) letter(k ? rest[(r + k) % 15] : first, r + k, r * 128, 1024 + k * 128);
  }
  {
    const [a, b, w, h] = PLATE;
    x.fillStyle = NAVY;
    x.fillRect(a, b, w, h);
    x.strokeStyle = '#f3c14b';
    x.lineWidth = 5;
    x.strokeRect(a + 12, b + 12, w - 24, h - 24);
    x.fillStyle = '#fdf3d6';
    let s = 104;
    const t = game?.name ?? '';
    do x.font = font((s -= 3), 700);
    while (x.measureText(t).width > w - 90 && s > 20);
    x.fillText(t, a + w / 2, b + h / 2 + s * 0.34);
  }
  {
    const [a, b, w] = MARKED;
    x.fillStyle = BRAND.ivory;
    x.fillRect(a, b, w, w);
    drawMark(x, a + w / 2, b + w / 2, w - 6);
  }
}
// A single interchangeable sheet for the machine and wheel. No new
// materials, no upload of the big alphabet texture on a turn.
export function ticket(app) {
  U.uOther.value = +!!app;
  if (!app) return;
  const [felt, ink, trim] = {
    attract: ['#182c51', '#ff6041', '#ffcd56'],
    orbit: ['#351434', '#f4cd59', '#dc5088'],
    pour: ['#064448', '#9feacc', '#e6be66'],
  }[app.motion] ?? [NAVY, IVORY, GOLD];
  const print = (c) => {
    c.save();
    c.fillStyle = felt;
    c.fillRect(0, 0, 768, 384);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = IVORY;
    c.font = font(48, 700);
    c.fillText(app.name, 576, 48, 358);
    for (let i = 0; i < 3; i++) {
      const x = 384 + 128 * i;
      c.fillStyle = i === 1 ? trim : IVORY;
      c.fillRect(x, 112, 128, 128);
      c.fillStyle = felt;
      draw(c, app, x + 64, 176, 112);
    }
    // Enamel diamonds on the roulette pockets replace the alphabet.
    for (let i = 0; i < 2; i++) {
      c.fillStyle = i ? RED : INK;
      c.fillRect(384 + i * 192, 256, 192, 128);
      c.fillStyle = trim;
      c.beginPath();
      const x = 480 + i * 192;
      c.moveTo(x, 276);
      c.lineTo(x + 63, 320);
      c.lineTo(x, 364);
      c.lineTo(x - 63, 320);
      c.closePath();
      c.fill();
    }
    const glaze = c.createLinearGradient(58, 54, 309, 338);
    glaze.addColorStop(0, ink);
    glaze.addColorStop(0.46, IVORY);
    glaze.addColorStop(1, ink);
    c.fillStyle = glaze;
    // The usable face is round. Measure the farthest corner so even a
    // wide wave or a square mark clears the inlaid gold rim.
    let radius = 0.425;
    for (const path of loops(app, 2)) for (const [x, y] of path) radius = Math.max(radius, Math.hypot(x, y));
    draw(c, app, 192, 192, 164 / radius);
    c.strokeStyle = trim;
    c.lineWidth = 5;
    c.setLineDash([16, 12]);
    c.beginPath();
    c.arc(192, 192, 179, 0, TAU);
    c.stroke();
    c.restore();
  };
  if (U.uTicket.value === U.uPrint.value) U.uTicket.value = drawn(768, 384, print);
  else U.uTicket.value.repaint(print);
}
export function stuff(w) {
  const size = w.lean ? 1024 : w.phone ? 1536 : 2048;
  U.uPrint.value = drawn(size, size, (x) => {
    x.save();
    x.scale(size / 2048, size / 2048);
    sheet(x);
    x.restore();
  });
  if (w.lean) U.uPrint.value.anisotropy = 2;
  U.uTicket.value = U.uPrint.value;
  return mat('stuff', {
    vhead: 'attribute vec3 aM;varying vec3 vM,vC;varying vec2 vU;',
    vert: 'vM=aM;vC=color;vU=uv;',
    defines: { USE_COLOR: '' },
    head: `varying vec3 vM,vC;varying vec2 vU;uniform sampler2D uPrint,uTicket;uniform float uOther;uniform vec2 uSpin;
vec3 ticket(vec2 p){
  vec2 a = vec2(p.x,1.-p.y)*2048.;
  vec2 v;
  if(a.y<128.)v=vec2(384.+fract(13.*p.x)*384.,256.+a.y);
  else if(a.y>1023.)v=vec2(384.+mod(a.x,384.),112.+mod(a.y,128.));
  else if(a.y<512.)v=vec2(384.+(a.x-512.)*0.375,(a.y-256.)*0.6);
  else v=vec2(a.x,a.y-512.)*.75;
  return texture2D(uTicket,vec2(v.x/768.,1.-v.y/384.)).rgb;
}
vec3 burl(vec3 p){vec2 q=vec2(p.x+p.z*.13,p.z*.9+p.y*.6);vec2 a=vec2(fb(q*.55+3.),fb(q*.55+19.));float f=fb(q*vec2(.7,1.6)+a*5.2),g=.5+.5*sin((f*9.+a.x*7.)*2.4);float pore=smoothstep(.62,.9,n2(vec2(q.x*7.,q.y*52.)+a*20.));return mix(vec3(.022,.0088,.0035),vec3(.200,.088,.032),f*.75+g*.32)*(1.-.45*pore);}`,
    frag: `
int k=int(floor(vM.z+.5));vec3 c=vC;R=vM.x;M=vM.y;float g=n3(vO*7.3);glow=.18;
if(k==${WOOD}){c=burl(vO*.75)*(vC/vec3(.156,.040,.0093));c=min(c,vec3(.42,.2,.08));R=.13+.05*g;glow=.02;}
else if(k==${HIDE}){float a=fb(vO.xy*3.1+vO.z*2.7),b=n3(vO*vec3(8.,9.,9.)),d=n3(vO*23.);H=(a*.05+b*.012+d*.006)*(1.-smoothstep(.02,.16,fwidth(vO.x)));c*=.72+.5*a;R=.36+.2*b;glow=.03;}
else if(k==${BRASS}){R=vM.x+.10*fb(vO.xz*2.+vO.y*3.)-.03;c*=.86+.2*g;c=mix(c,c*vec3(.62,.5,.36),smoothstep(.55,.85,fb(vO.zx*1.3+vO.y)));glow=0.;}
else if(uOther>.5 && (k==${PRINT}||k==${REEL}||k==${REEL2})){c=ticket(vU);glow=.48;}
else if(k==${PRINT}){c=texture2D(uPrint,vU).rgb;glow=.5;}
else if(k==${REEL}||k==${REEL2}){float s=k==${REEL}?uSpin.x:uSpin.y;if(s<=.004)c=textureLod(uPrint,vec2(vU.x,fract(vU.y*2.)*.5),0.).rgb;else{c=vec3(0.);for(int i=0;i<7;i++){float v=vU.y+s*(float(i)/6.-.5);v=fract(v*2.)*.5;c+=textureLod(uPrint,vec2(vU.x,v),2.).rgb;}c/=7.;}glow=.8;}
else if(k==${RESIN}){vec2 q=vO.xz*.9;vec2 a=vec2(fb(q+3.),fb(q+9.));float f=fb(q*1.6+a*3.4),v=pow(1.-abs(f-.47)*2.,14.);c=mix(c*.42,c*1.35,f)+vec3(.55,.42,.25)*v*.35;R=.09;glow=.5;}
else if(k==${GLOW}){E=c*vM.x*8.;R=.6;}
else {c*=.94+.1*g;}
if(k!=${GLOW}&&k!=${HIDE})R+=.05*smoothstep(.55,.8,n3(vO*2.1));
diffuseColor.rgb=c;`,
  });
}
// a run of moulding along the table: [z, y] points, inside to outside
export function run(pts, x0, x1, n = 1) {
  const P = [],
    N = [],
    I = [],
    m = pts.length;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j < m; j++) {
      const a = pts[Math.max(0, j - 1)],
        b = pts[Math.min(m - 1, j + 1)],
        dz = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dz, dy) || 1;
      P.push(x0 + ((x1 - x0) * i) / n, pts[j][1], pts[j][0]);
      N.push(0, -dz / l, dy / l);
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j,
        b = a + m;
      I.push(a, b, a + 1, b, b + 1, a + 1);
    }
  return geo(P, N, I);
}
export function rail(x0, x1, z) {
  // seen from the felt: a brass lip, a walnut step, and a padded roll held down with brass nails
  const arc = (cz, cy, r, a, b, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      return [cz + Math.cos(t) * r, cy + Math.sin(t) * r];
    });
  const parts = [
    brass(
      run(
        [
          [z + 0.5, 0],
          [z + 0.5, 0.22],
          [z + 0.42, 0.3],
          [z + 0.1, 0.3],
        ],
        x0,
        x1,
      ),
    ),
    wood(
      run(
        [
          [z + 0.1, 0.1],
          [z + 0.1, 0.75],
          [z, 0.9],
          [z - 1.2, 1.0],
          [z - 1.3, 1.1],
        ],
        x0,
        x1,
        90,
      ),
    ),
    as(
      run(
        arc(z - 3.3, 1.5, 2.15, -34, 185, 20).map(([a, b]) => [a, b]),
        x0,
        x1,
        160,
      ),
      '#5a1311',
      0.4,
      HIDE,
    ),
  ];
  for (let x = x0 + 0.7; x < x1; x += 1.4)
    parts.push(
      brass(
        at(new T.SphereGeometry(0.17, 8, 4, 0, TAU, 0, Math.PI / 2), x, 1.02, z - 0.92, 0.5),
        '#e0a850',
        0.2,
      ),
    );
  return join(parts);
}
