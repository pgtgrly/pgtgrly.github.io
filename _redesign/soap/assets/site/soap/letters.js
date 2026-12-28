/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The name: wire letters on two rails, each with its own film that thins, bursts and is dipped again.
import { nameRows } from '../words.js';
import { it } from './state.js';
import { front, tall, soft, r, metal, steels, u, views, cam, any, say, still, drops } from './stage.js';
import { sign, shape, loops, wire } from './wire.js';
import * as T from '../kit/three.min.js';
import { Flow } from './flow.js';
import { clamp, mix, TAU } from '../kit/shape.js';
import { paint, join, V } from '../kit/geo.js';
import { NOISE } from './noise.js';
import { ROOM, FILM, THREAD } from './optics.js';

/* ---- the name ---- */
it.N = null;
const MAXL = 12;
// A toolbar appearing, or a desktop window growing wider, changes the scale of
// the sign. Only a change between the two layouts needs new wires or films.
function fitSign(S, small) {
  const hh = Math.tan((31 * Math.PI) / 360) * 3280 * Math.max(1, 1.5 / cam.aspect);
  return (
    (small
      ? 1130
      : Math.min(1.82 * hh * cam.aspect, ((it.H < 560 ? 1.14 : 1.36) * hh * S.width) / S.height)) / S.width
  );
}
export function name() {
  if (it.N?.small === tall()) {
    it.N.k = fitSign(it.N.S, it.N.small);
    it.N.g.scale.setScalar(it.N.k);
    return;
  }
  if (it.N) {
    it.N.flow.dispose();
    it.N.m.dispose();
    front.remove(it.N.g);
    it.N.g.traverse((o) => o.geometry?.dispose());
  }
  // One film per letter up to the shader's limit. Longer rows share panes.
  const lines = nameRows.filter(Boolean);
  const rows =
    lines.join('').length <= MAXL
      ? lines
      : lines.map((word) => {
          const count = Math.min(MAXL / 2, word.length);
          return Array.from({ length: count }, (_, i) =>
            word.slice(Math.round((i * word.length) / count), Math.round(((i + 1) * word.length) / count)),
          );
        });
  const small = tall(),
    wide = small ? 380 : 900,
    S = small
      ? sign(rows, wide, [0.58, 0.69], 24, 0.105)
      : sign(rows, wide, [0.98, 1], Math.max(20, wide * 0.026)),
    pad = 16,
    fw = S.width + pad * 2,
    fh = S.height + pad * 2,
    gw = small ? 300 : soft ? 400 : 560,
    gh = Math.round((gw * fh) / fw),
    g = new T.Group(),
    tex = shape(S, gw, gh, pad),
    flow = new Flow(r, gw, gh, tex, { rounds: soft ? 9 : 14 }),
    rad = small ? 1.55 : clamp(wide / 520, 1.7, 2.6),
    parts = [],
    top = S.height / 2,
    L = S.letters;
  L.forEach((l, i) => {
    for (const p of loops(l, small ? 2 : 3)) parts.push(metal(wire(p, rad, true, 8)));
    l.on = 1;
    l.life = 46 + ((i * 7) % 40) + 12;
    l.t = l.life * (0.42 + ((i * 0.37) % 1) * 0.5);
    l.hole = [0, 0, -1];
    l.front = -1e5;
    l.wait = 0;
    l.tilt = [0, 0];
  });
  // everything hangs from a rail on two threads
  const hang = (x, y0, y1) =>
      parts.push(
        metal(
          wire(
            [
              [x, y0, 0],
              [x, y1, 0],
            ],
            rad * 0.62,
            false,
            6,
          ),
        ),
      ),
    tops = (l) => {
      let x = (l.x0 + l.x1) / 2,
        best = 1e9;
      for (let k = l.x0 + l.hw * 0.4; k < l.x1; k += 2) {
        let yy = l.y1 + 4;
        while (yy > l.y0 && l.d(k, yy) > 0) yy -= 1;
        const e = l.y1 - yy + Math.abs(k - (l.x0 + l.x1) / 2) * 0.12;
        if (e < best) {
          best = e;
          x = k;
        }
      }
      let yy = l.y1 + 4;
      while (yy > l.y0 && l.d(x, yy) > 0) yy -= 1;
      return [x, yy];
    },
    lows = (x, l) => {
      let yy = l.y0 - 4;
      while (yy < l.y1 && l.d(x, yy) > 0) yy += 1;
      return yy;
    },
    r1 = top + (small ? 13 : 17),
    r2 = S.rows[1]
      ? S.letters.find((l) => l.row).y1 + (small ? 11 : Math.max(20, wide * 0.026) / 2)
      : -top - 15,
    half = S.width / 2;
  for (const [yy, a] of [
    [r1, half + 14],
    [r2, half - 4],
  ])
    parts.push(
      metal(
        wire(
          [
            [-a - 7, yy + 6, 0],
            [-a - 3, yy + 1, 0],
            [-a, yy, 0],
            [0, yy, 0],
            [a, yy, 0],
            [a + 3, yy + 1, 0],
            [a + 7, yy + 6, 0],
          ],
          rad * 0.9,
          false,
          8,
        ),
      ),
    );
  for (const l of L) {
    const [x, yy] = tops(l),
      R = l.row ? r2 : r1;
    hang(x, R, yy);
    if (!l.row) {
      let bx = null;
      for (let k = l.x0 + 3; k < l.x1 - 2; k += 3) {
        const e = lows(k, l);
        if (e < l.y0 + 3) {
          bx = k;
          break;
        }
      }
      if (bx != null) hang(bx, r2, l.y0);
    }
  }
  for (const s of [-1, 1])
    parts.push(
      paint(
        wire(
          [
            [s * half * 0.64, r1, 0],
            [s * half * 0.64, r1 + 1400, 0],
          ],
          0.9,
          false,
          5,
        ),
        '#7d8890',
        0.7,
      ),
    );
  const wires = new T.Mesh(join(parts), steels[0]);
  wires.renderOrder = 1;
  g.add(wires);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: T.CustomBlending,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: {
      ...u,
      ...views[0],
      uGain: { value: 7.2 },
      uHue: { value: 0.86 },
      S: { value: tex },
      uH: { value: null },
      uM: { value: null },
      uCell: { value: fw / gw },
      uPx2: { value: new T.Vector2(1 / gw, 1 / gh) },
      uSize: { value: new T.Vector2(fw, fh) },
      uHole: { value: Array.from({ length: MAXL }, () => new T.Vector4(0, 0, -1, -1e5)) },
      uTilt: { value: Array.from({ length: MAXL }, () => new T.Vector4()) },
      uMid: {
        value: Array.from({ length: MAXL }, (_, i) => {
          const l = L[i];
          return l
            ? new T.Vector4((l.x0 + l.x1) / 2, (l.y0 + l.y1) / 2, (l.y1 - l.y0) / 2, 0)
            : new T.Vector4(0, 0, 1, 0);
        }),
      },
    },
    vertexShader:
      'uniform sampler2D uM;varying vec2 v;varying vec3 vW,vP;varying mat3 vR;void main(){v=uv;vec3 p=position;p.z+=texture2D(uM,uv).x;vP=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vR=mat3(modelMatrix);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform sampler2D S,uH,uM;uniform float uCell;uniform vec2 uPx2;uniform vec4 uHole[${MAXL}];uniform vec4 uTilt[${MAXL}];uniform vec4 uMid[${MAXL}];varying vec2 v;varying vec3 vW,vP;varying mat3 vR;${NOISE}${ROOM}${FILM}${THREAD}
void main(){vec4 s=texture2D(S,v);float d=s.r*uCell;if(d>.5)discard;int k=int(s.g*16.+.5);vec4 o=uHole[k],a=uTilt[k];float hd=o.z<0.?1e5:distance(vP.xy,o.xy)-o.z,fd=vP.y-o.w;if(hd<0.||fd<0.||a.z<.5)discard;vec2 g=vec2(texture2D(uM,v+vec2(uPx2.x,0.)).x-texture2D(uM,v-vec2(uPx2.x,0.)).x,texture2D(uM,v+vec2(0.,uPx2.y)).x-texture2D(uM,v-vec2(0.,uPx2.y)).x)/(2.*uCell);float ed=smoothstep(-11.,0.,d);vec2 mid=(vP.xy-uMid[k].xy)/uMid[k].z;float wr=vn(vP.xy*.021+float(k)*5.+uTime*.22),wq=vn(vP.xy*.018+float(k)*9.-uTime*.19);vec3 n=normalize(vec3(-g*.8+a.xy+vec2(0.,.06)+mid*vec2(.19,.2)+(vec2(wr,wq)-.5)*.045,1.));float h=texture2D(uH,v).r;h*=mix(.05,1.,smoothstep(1.04,.50,mid.y+(h-.6)*.35+(wr-.5)*.16));h+=.35*ed*ed;if(uCast>.5&&s.r*uCell>-3.)discard;vec4 c=film(vW,normalize(vR*n),normalize(cameraPosition-vW),640.*h,.008);float e=min(-d-.4,min(hd,fd))/2.6-1.;if(e<1.)c=over(thread(e,n),c);gl_FragColor=c;}`,
  });
  const f = new T.Mesh(new T.PlaneGeometry(fw, fh, small ? 90 : 190, small ? 70 : 96), m);
  f.renderOrder = 3;
  f.frustumCulled = false;
  g.add(f);
  front.add(g);
  const k = fitSign(S, small);
  g.scale.setScalar(k);
  it.N = {
    S,
    L,
    g,
    k,
    flow,
    m,
    f,
    inv: new T.Matrix4(),
    fw,
    fh,
    gw,
    gh,
    pad,
    swing: 0,
    vs: 0,
    small,
  };
}
const inLetter = (x, y) =>
  it.N.L.findIndex(
    (l) => l.on && l.hole[2] < 0 && x > l.x0 && x < l.x1 && y > l.y0 && y < l.y1 && l.d(x, y) < -1,
  );
export const near = (l) => {
  let i = inLetter(l.x, l.y);
  if (i >= 0) return i;
  for (let R = 8; R < 62; R += 9)
    for (let k = 0; k < 14; k++) {
      const x = l.x + Math.cos(k * 0.449) * R,
        yy = l.y + Math.sin(k * 0.449) * R;
      i = inLetter(x, yy);
      if (i >= 0) {
        l.set(x, yy, 0);
        l.moved = true;
        return i;
      }
    }
  return -1;
};
export function popLetter(i, x, y) {
  const l = it.N.L[i];
  if (!l || !l.on || l.hole[2] >= 0) return;
  if (x == null) {
    for (let k = 0; k < 60; k++) {
      x = mix(l.x0, l.x1, any());
      y = mix(l.y0, l.y1, 0.5 + any() * 0.5);
      if (l.d(x, y) < -4) break;
    }
  }
  l.hole = [x, y, 0];
  l.seen = 0;
  say.pop(0.5);
  say.note(i);
}
export function letters(dt) {
  const { L, m, flow } = it.N,
    H0 = m.uniforms.uHole.value,
    A = m.uniforms.uTilt.value,
    g = it.N.g;
  for (const [i, l] of L.entries()) {
    const fr = flow.u.fresh.value;
    fr[i] = +flow.seeding;
    if (l.on) {
      l.t += dt;
      if (!still && l.t > l.life && l.hole[2] < 0) popLetter(i);
    }
    if (l.hole[2] >= 0) {
      const was = l.hole[2];
      l.hole[2] += dt * 1150;
      const span = Math.hypot(l.x1 - l.x0, l.y1 - l.y0);
      for (let k = 0; k < 22 * dt * 60 && drops.n; k++) {
        const a = any() * TAU,
          R = mix(was, l.hole[2], any()),
          x = l.hole[0] + Math.cos(a) * R,
          yy = l.hole[1] + Math.sin(a) * R;
        if (l.d(x, yy) < -2) {
          const p = V(x, yy, 0).applyMatrix4(g.matrixWorld);
          drops.add(
            p.x,
            p.y,
            p.z,
            Math.cos(a) * 460 + (any() - 0.5) * 260,
            Math.sin(a) * 460 + (any() - 0.5) * 260,
            (any() - 0.3) * 560,
            1.6 + any() * any() * 7,
            0.7 + any() * 1.2,
          );
        }
      }
      if (l.hole[2] > span) {
        l.on = 0;
        l.hole[2] = -1;
        l.wait = 1.2 + any() * 2.2;
      }
    } else if (!l.on) {
      l.wait -= dt;
      if (l.wait < 0) {
        l.on = 1;
        l.front = l.y1 + 4;
        l.t = 0;
        l.life = 50 + any() * 50;
        fr[i] = 1;
      }
    }
    if (l.front > -1e4) {
      l.front -= (dt * (l.y1 - l.y0)) / 0.85;
      if (l.front < l.y0 - 6) l.front = -1e5;
    }
    const w = still ? 0 : 1;
    l.tilt[0] = 0.045 * Math.sin(it.t * 0.37 + i * 1.7) * w + 0.05 * Math.sin(i * 2.9);
    l.tilt[1] = 0.035 * Math.sin(it.t * 0.29 + i * 2.3) * w + 0.04 * Math.cos(i * 1.7);
    H0[i].set(l.hole[0], l.hole[1], l.hole[2], l.front);
    A[i].set(l.tilt[0], l.tilt[1], l.on, 0);
    flow.u.age.value[i] = clamp(l.t / l.life);
  }
}
