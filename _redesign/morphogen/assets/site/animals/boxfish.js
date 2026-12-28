/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Boxfish, one for each letter of the word the featured app is showing.
import * as T from '../kit/three.min.js';
import { clamp, mix, smooth } from '../kit/shape.js';
import { hide, body, eyeball, eyelids, V3 } from '../coat.js';
import { f4, num, Blinker, fin } from './parts.js';
import { box, berth, GAP } from '../forms/box.js';
import { tiles } from '../speller.js';

const N = tiles.length,
  EARLY = tiles.filter((q) => !q.late).length, // the rest turn up after the bang
  MOST = 8,
  ROOM = 2.3, // from one fish to the next
  LIDS = [0.3, 0.46, 0.36, 0.06, 0.24, 0.4, 0.12, 0.33], // bored, half asleep, suspicious, keen, out of breath …
  TILT = [0, 0.22, -0.3, 0.1, 0.16, -0.12, 0.26, -0.2];
export const letters = tiles.map((q) => q.letter).join('');
export class Boxfish {
  static form = 'box';
  static letters = letters;
  constructor(d) {
    const U = (this.U = {
      uAt: { value: Array.from({ length: MOST }, () => new T.Vector4()) },
      uSize: num(1),
    });
    this.f = box(letters).f;
    this.H = hide({
      key: 'box',
      gloss: 0.8,
      relief: 0.012,
      uniforms: U,
      own: ['uAt'],
      lib: `uniform vec4 uAt[${MOST}];`,
      pose: `float id=floor(w.x*7.+.5);vec4 q=uAt[int(id)];p.x-=id*${f4(GAP)}-${f4(berth(N - 1, N))};p.z+=sin(uT*9.+id*2.)*w.y*(p.x-.6)*.5;p.x-=w.z*(.5+.5*sin(uT*2.3+id*1.7))*.05;p*=1.+vec3(.02,.05,.06)*(.5+.5*sin(uT*1.7+id*1.1));float cy=cos(q.w),sy=sin(q.w);mat3 m=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy)*turn(vec3(0.,0.,1.),sin(uT*1.7+id*1.3)*.06);p=m*p*uSize+q.xyz;n=m*n;`,
      coat: `vec2 hq=abs(R.z)>.5||abs(R.y)<.45?R.xy:R.xz;vec2 hs=vec2(1.,1.732);hq*=5.2;vec2 ha=mod(hq,hs)-hs*.5,hb=mod(hq-hs*.5,hs)-hs*.5;vec2 hc=dot(ha,ha)<dot(hb,hb)?ha:hb;float he=.5-max(dot(abs(hc),vec2(.5,.866)),abs(hc.x));h=smoothstep(.0,.07,he);c*=mix(.84,1.02,h);sG-=vec3(hc,0.)*5.*(1.-smoothstep(.0,.3,he))*3.;float l=smoothstep(.5,.56,a)*k;c=mix(c,vec3(.006,.018,.075),l);`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.group.add(this.b.group);
    this.fish = tiles.map((_, i) => {
      const G = new T.Group();
      this.group.add(G);
      const e = eyeball(0.16, {
        inner: '#7fd0ff',
        outer: '#1b62c9',
        white: '#fff8ea',
        iris: 0.8,
        pupil: 0.42,
        ring: '#07163c',
      });
      e.position.set(-0.52, 0.3, 0.64);
      G.add(e);
      const l = eyelids({ at: [0, 0, 0], r: 0.162, yaw: 0, tilt: 0, open: [0.97, 0.74, 0.74] }, 1, {
        edge: '#0c1b45',
        skin: i % 2 ? '#f3e6cd' : '#eba91c',
        out: 1.5,
      });
      l.position.copy(e.position);
      l.rotation.z = TILT[i];
      G.add(l);
      const col = i % 2 ? '#ffd9a0' : '#ffb52e',
        p = fin(-0.5, 0.5, 0.03, 0.34, col, 0.05),
        t = fin(-0.62, 0.62, 0.03, 0.52, col, 0.06),
        u = fin(0.75, 1.5, 0.02, 0.36, col, 0.03),
        v = fin(-1.5, -0.75, 0.02, 0.34, col, 0.03);
      p.position.set(-0.06, -0.36, 0.68);
      p.rotation.y = -0.7;
      t.position.set(1.08, 0.03, 0);
      u.position.set(0.52, 0.62, 0);
      v.position.set(0.52, -0.6, 0);
      G.add(p, t, u, v);
      return {
        G,
        e,
        l,
        fins: [p, t, u, v],
        p,
        t,
        lid: new Blinker(3 + i * 0.7),
        x: 0,
        y: 0,
        z: 0,
        ry: 0,
        vx: 0,
        vy: 0,
      };
    });
    this.t = 0;
    this.join = 0; // 0: only the early ones, 1: the whole word
    this.off = 0; // 1: all of them have swum off, because another app is being looked at
    this.look = V3();
  }
  tap() {
    this.spin = 1;
  }
  // each has one eye, on whichever side can be seen
  see(q, back) {
    if (q.back === back) return;
    q.back = back;
    q.e.position.z = q.l.position.z = back ? -0.64 : 0.64;
    q.l.rotation.y = back ? Math.PI : 0;
  }
  // how big they are and how far apart when k of the late ones have joined
  fit(k) {
    const n = mix(EARLY, N, k);
    return Math.min(1, (this.room || 99) / (n * ROOM));
  }
  update(dt, look, hot, { more = 1, off = 0, snap = false } = {}) {
    this.t += dt;
    const t = this.t,
      U = this.U;
    this.H.U.uT.value = t;
    this.H.U.uBreath.value = Math.sin(t * 2);
    this.join += (more - this.join) * Math.min(1, dt * 1.8);
    this.off = clamp(this.off + Math.sign(off - this.off) * Math.min(Math.abs(off - this.off), dt * 2.4));
    this.spin = Math.max(0, (this.spin || 0) - dt * 0.7);
    const e = smooth(0, 1, this.join),
      size = (this.size = U.uSize.value = this.fit(e)),
      n = mix(EARLY, N, e),
      step = ROOM * size;
    this.away = this.off >= 1; // nothing left to draw
    this.fish.forEach((q, i) => {
      const early = !tiles[i].late,
        here = early ? 1 : clamp(this.join * (1 + 0.3 * (N - EARLY - 1)) - (i - EARLY) * 0.3),
        gone = smooth(0, 1, clamp(this.off * 1.6 - i * 0.08)),
        out = this.half + 3, // right of the picture
        away = Math.max((1 - smooth(0, 1, here)) * out, gone * (out + ((n - 1) / 2) * step)),
        x = (i - (n - 1) / 2) * step + away,
        y =
          Math.sin(t * 1.3 + i * 1.1) * 0.07 +
          Math.sin(this.spin * 3.14159) * 0.5 * (early ? 1 : 0) +
          gone * Math.sin(i * 2.1) * 0.5,
        r = Math.hypot(x - look.x * this.half, y - look.y * this.high);
      if (hot && r < 1.1) {
        q.z += (0.5 - q.z) * Math.min(1, dt * 6);
        q.ry += (Math.sin(t * 8) * 0.5 - q.ry) * Math.min(1, dt * 8);
      } else {
        q.z += (0 - q.z) * Math.min(1, dt * 3);
        q.ry += (look.x * 0.2 - x * 0.02 - q.ry) * Math.min(1, dt * 3);
      }
      if (this.spin && early) q.ry = (1 - this.spin) * 6.283;
      // off they go: turn round first
      if (off && gone > 0) q.ry = mix(0, 3.1416, smooth(0, 0.3, gone));
      // On returning to the featured app a still frame must show the lettered flank.
      if (snap && !off) q.ry = 0;
      this.see(q, Math.cos(q.ry) < 0);
      q.x = x;
      q.y = y;
      U.uAt.value[i].set(x, y, q.z, q.ry);
      q.G.position.set(x, y, q.z);
      q.G.scale.setScalar(size);
      q.G.rotation.set(0, q.ry, Math.sin(t * 1.7 + i * 1.3) * 0.06, 'YXZ');
      q.e.rotation.set(
        -clamp((look.y * this.high - y) * 0.3, -0.4, 0.4),
        clamp((look.x * this.half - x) * 0.3, -0.6, 0.5) + (q.back ? Math.PI : 0),
        0,
      );
      q.l.shut(clamp(Math.max(q.lid.step(dt), LIDS[i])));
      for (const w of q.fins) w.U.uT.value = t * 1.5 + i;
      q.t.rotation.y = Math.sin(t * 9 + i * 2) * 0.5;
      q.p.rotation.y = -0.7 + Math.sin(t * 11 + i) * 0.4;
      q.G.visible = here > 0;
    });
  }
  half = 5;
  high = 3;
}
