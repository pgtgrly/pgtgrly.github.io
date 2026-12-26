/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio wall, the light that comes through one tall window on to it, and the back of a picture.
import * as T from './kit/three.min.js';
import { at, box, ball, join, mesh, pipe, paint, painted, sheet, drawn, ring } from './kit/geo.js';
import { noise, rng } from './kit/shape.js';
import { drawMark } from './kit/studio.js';
import { U, WINDOW } from './panel.js';

export function wall(cx, cy, w, h) {
  const g = at(
    sheet(2, 2, (u, v) => [cx + (u - 0.5) * w, cy + (v - 0.5) * h, 0]),
    0,
    0,
    -0.12,
  );
  return mesh(
    paint(g, '#39463a', 0.8),
    painted({
      key: 'wall',
      uniforms: { uT: U.uT },
      head: `uniform float uT;${WINDOW}
float leafy(vec2 p){p.x=abs(p.x);float r=length(p),a=atan(p.x,p.y);float a1=r-(.30+.13*cos(a*6.)),a2=length(p-vec2(.27,-.46))-(.13+.05*cos(atan(p.x-.27,p.y+.46)*5.)),a3=length(p-vec2(.0,.52))-(.10+.05*cos(a*8.)),a4=abs(length(p-vec2(.52,.10))-.22)-.028;return min(min(a1,a2),min(a3,a4));}`,
      frag: `vec2 q=vWp.xy;float n=wn(q*.35)*.5+wn(q*1.7)*.3+wn(q*7.)*.2;vec2 c=q/vec2(1.55,2.1);float row=floor(c.y);c.x+=mod(row,2.)*.5;c=fract(c)-.5;float d=leafy(c*vec2(1.,1.35)*1.15);float m=smoothstep(.02,-.02,d)*(.35+.65*wn(q*.6+7.));float seam=smoothstep(.02,.0,abs(fract(q.x/6.9+.21)-.5)*6.9);
diffuseColor.rgb*=.72+.52*n;diffuseColor.rgb*=1.+.26*m;pr=mix(pr,.52,m);diffuseColor.rgb*=1.-.45*seam;diffuseColor.rgb*=.90+.16*wn(vec2(q.x*30.,q.y*3.));diffuseColor.rgb*=vec3(.33)+vec3(1.6,1.3,.84)*pane(q,uT);`,
    }),
    { cast: false },
  );
}

const grain = () =>
  painted({
    key: 'deal',
    head: WINDOW,
    frag: 'vec2 q=abs(vM.z)>.5?vO.yx:vO.xy;float a=wn(vec2(q.x*1.1,q.y*9.)+vM.z*17.),b=wn(vec2(q.x*3.,q.y*46.)+vM.z*31.);diffuseColor.rgb*=.62+.5*a+.22*b;diffuseColor.rgb*=.8+.35*wn(q*.8+3.);glowC=vec3(0.);',
  });
/* A picture seen from behind: raw linen on a wooden stretcher, tacks, wedges, a cord, and what people have stuck on it over the years */
export function back(W, H) {
  const G = new T.Group(),
    r = rng(6),
    pine = '#a57a46',
    old = '#6b4524',
    L = [],
    bw = 0.95,
    dir = (g, k) => {
      const m = g.attributes.aM;
      for (let i = 0; i < m.count; i++) m.setZ(i, k);
      return g;
    },
    fr = 1.15;
  for (const s of [-1, 1]) {
    L.push(
      dir(paint(at(box(W + fr * 2, fr, 0.42, 0.04), 0, s * (H / 2 + fr / 2), 0.12), old, 0.8), 0.1),
      dir(paint(at(box(fr, H, 0.42, 0.04), s * (W / 2 + fr / 2), 0, 0.12), old, 0.8), 0.9),
    );
    L.push(
      dir(paint(at(box(W - 0.12, bw, 0.3, 0.03), 0, s * (H / 2 - bw / 2 - 0.06), 0.4), pine, 0.75), 0.2),
      dir(
        paint(at(box(bw, H - bw * 2 - 0.16, 0.3, 0.03), s * (W / 2 - bw / 2 - 0.06), 0, 0.4), pine, 0.75),
        0.8,
      ),
    );
  }
  L.push(dir(paint(at(box(bw * 0.85, H - bw * 2 - 0.14, 0.24, 0.03), 0.2, 0, 0.36), pine, 0.75), 0.7));
  for (const a of [-1, 1])
    for (const b of [-1, 1])
      for (const k of [0, 1])
        L.push(
          dir(
            paint(
              at(
                box(k ? 0.42 : 0.16, k ? 0.16 : 0.42, 0.1, 0.02),
                a * (W / 2 - bw - (k ? 0.22 : 0.1)),
                b * (H / 2 - bw - (k ? 0.1 : 0.22)),
                0.46,
                0,
                0,
                a * b * (k ? 0.15 : -0.15),
              ),
              '#c79a5e',
              0.7,
            ),
            0.3,
          ),
        );
  G.add(mesh(join(L), grain()));
  const linen = sheet(60, 40, (u, v) => {
    const x = (u - 0.5) * (W - 0.5),
      y = (v - 0.5) * (H - 0.5);
    return [x, y, 0.17 + 0.03 * noise(x * 0.5, y * 0.5, 3)];
  });
  G.add(
    mesh(
      paint(linen, '#8d7148', 0.95),
      painted({
        key: 'linen',
        head: WINDOW,
        frag: 'vec2 q=vO.xy*17.;q+=.3*vec2(wn(q*.2),wn(q*.2+9.));vec2 f=fract(q)-.5,c=floor(q);float k=mod(c.x+c.y,2.);float t=mix(cos(f.x*3.14),cos(f.y*3.14),k);diffuseColor.rgb*=.50+.62*t;diffuseColor.rgb*=.62+.7*wn(vO.xy*.55)*(.6+.6*wn(vO.xy*2.3+5.));float st=wn(vO.xy*.45+31.);diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.40,.27),smoothstep(.56,.64,st)*(1.-.55*smoothstep(.66,.72,st)));',
      }),
    ),
  );
  const N = [];
  for (const s of [-1, 1]) {
    for (let x = -W / 2 + 0.4; x < W / 2; x += 0.62)
      N.push(at(ball(1, 10, 6), x + r() * 0.1, s * (H / 2 - 0.2), 0.56, 0, 0, 0, [0.07, 0.07, 0.035]));
    for (let y = -H / 2 + 0.5; y < H / 2; y += 0.62)
      N.push(at(ball(1, 10, 6), s * (W / 2 - 0.2), y + r() * 0.1, 0.56, 0, 0, 0, [0.07, 0.07, 0.035]));
  }
  const eye = (s) => at(ring(0.13, 0.035, 18, 6), s * (W / 2 - 0.52), H * 0.22, 0.66, Math.PI / 2, 0, 0);
  N.push(eye(-1), eye(1));
  G.add(mesh(paint(join(N), '#6d6257', 0.4, 0.9), painted({ key: 'nail' })));
  G.add(
    mesh(
      paint(
        pipe(
          [
            [-W / 2 + 0.52, H * 0.22, 0.68],
            [-W * 0.22, H * 0.1, 0.74],
            [0.1, H * 0.065, 0.76],
            [W * 0.22, H * 0.1, 0.74],
            [W / 2 - 0.52, H * 0.22, 0.68],
          ],
          0.035,
          6,
          50,
        ),
        '#c9b48a',
        0.9,
      ),
      painted({ key: 'cord' }),
    ),
  );
  // labels. The studio's is the only one still readable
  const tag = (w, h, x, y, a, f, curl = 0.05) => {
    const t = drawn(512, Math.round((512 * h) / w), (c, cw, ch) => {
        c.fillStyle = '#e8d8b0';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 500; i++) {
          c.fillStyle = `rgba(110,70,25,${r() * 0.07})`;
          c.beginPath();
          c.arc(r() * cw, r() * ch, r() * 22, 0, 7);
          c.fill();
        }
        f(c, cw, ch);
      }),
      m = mesh(
        sheet(16, 10, (u, v) => [
          (u - 0.5) * w,
          (v - 0.5) * h,
          0.02 + curl * (Math.pow(u, 5) * v + Math.pow(1 - u, 6) * (1 - v)),
        ]),
        new T.MeshStandardMaterial({ map: t, roughness: 0.95, side: T.DoubleSide }),
      );
    m.position.set(x, y, a[1]);
    m.rotation.z = a[0];
    G.add(m);
  };
  const squiggle = (c, x, y, l, s) => {
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < l; i += s)
      c.quadraticCurveTo(x + i + s * 0.3, y - s * (r() * 1.4 + 0.2), x + i + s, y + (r() - 0.5) * s * 0.4);
    c.stroke();
  };
  tag(
    2.7,
    2.7,
    -W * 0.24,
    0.35,
    [-0.05, 0.2],
    (c, cw, ch) => {
      c.strokeStyle = '#7a2a14';
      c.lineWidth = 6;
      c.strokeRect(20, 20, cw - 40, ch - 40);
      drawMark(c, cw / 2, ch / 2, cw * 0.36);
    },
    0.22,
  );
  tag(
    2.2,
    1.25,
    W * 0.27,
    -H * 0.19,
    [0.07, 0.2],
    (c, cw, ch) => {
      c.strokeStyle = 'rgba(40,24,12,.75)';
      c.lineWidth = 5;
      squiggle(c, 50, 90, 330, 34);
      squiggle(c, 50, 170, 260, 30);
      c.strokeStyle = '#5a3a1c';
      c.lineWidth = 2;
      c.strokeRect(14, 14, cw - 28, ch - 28);
    },
    0.3,
  );
  tag(
    1.5,
    0.62,
    -W * 0.3,
    H / 2 - 0.56,
    [-0.03, 0.57],
    (c, cw, ch) => {
      c.fillStyle = '#7d1c14';
      c.fillRect(0, 0, cw, 30);
      c.strokeStyle = 'rgba(40,24,12,.7)';
      c.lineWidth = 6;
      squiggle(c, 60, 130, 360, 40);
    },
    0.1,
  );
  {
    const t = drawn(256, 512, (c) => {
        c.strokeStyle = 'rgba(240,236,224,.85)';
        c.lineWidth = 20;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(128, 470);
        c.lineTo(132, 60);
        c.moveTo(56, 150);
        c.lineTo(132, 50);
        c.lineTo(204, 158);
        c.stroke();
      }),
      m = new T.Mesh(
        new T.PlaneGeometry(0.8, 1.6),
        new T.MeshStandardMaterial({
          map: t,
          transparent: true,
          roughness: 1,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }),
      );
    m.position.set(W * 0.3, H * 0.2, 0.215);
    G.add(m);
  }
  return G;
}
