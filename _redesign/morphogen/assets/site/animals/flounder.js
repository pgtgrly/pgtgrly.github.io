/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The flounder that lies in the pool when the app you ask for has nothing to spell. Its back grows the picture of that app.
import * as T from '../kit/three.min.js';
import { clamp, smooth } from '../kit/shape.js';
import { hide, body, eyeball, eyelids, V3 } from '../coat.js';
import { num, Blinker, breath, fin, fringe } from './parts.js';
import { draw } from '../marks.js';
import { FLAT } from '../forms/index.js';

const AWAY = 9; // how far off the edge he waits
export class Flounder {
  static form = 'flounder';
  constructor(d) {
    const plate = document.createElement('canvas');
    plate.width = plate.height = 192;
    this.x = plate.getContext('2d');
    const U = (this.U = {
      uGo: num(0),
      uScales: { value: new T.CanvasTexture(plate) },
      uFlash: num(0),
      uPearl: { value: new T.Color('#fcf8db') },
    });
    this.H = hide({
      key: 'flounder',
      own: ['uScales'],
      head: 'uniform sampler2D uScales;',
      gloss: 0.7,
      relief: 0.014,
      uniforms: U,
      pose: `p.z+=sin(uT*(2.6+uGo*7.)-p.x*2.4)*(.05+uGo*.2)*w.x;p.z+=sin(uT*7.+p.x*8.)*.03*w.y;p.z*=1.+uBreath*.06;p.y+=sin(uT*(1.9+uGo*7.)-p.x*1.4)*uGo*.12*w.x;`,
      coat: `vec2 g=grains(R,25.,.6,.5);h=smoothstep(.72,.36,g.x);float l=smoothstep(.48,.54,a)*k;c*=mix(.86,1.04,h);c=mix(c,vec3(.006,.02,.085)*mix(.8,1.3,h),l);
        // Pearly light along each scale sweeping across a band of spotted skin.
        vec2 uv=(R.xy-vec2(.12,.02))/1.71+.5;
        float ink=texture2D(uScales,uv).a;
        float band=1.-smoothstep(.39,.62,length(uv-.5));
        float shine=pow(max(0.,sin(R.x*4.+R.y*2.-uT*1.7)),8.);
        vec3 pearl=uPearl*(.86+.19*h+.14*g.y)+vec3(.36*shine);
        vec3 midnight=vec3(.005,.017,.066)*(.85+.17*h)+vec3(.02,.07,.09)*shine;
        c=mix(c,pearl,band*.97);
        c=mix(c,midnight,ink);
        ro=mix(ro,.22+.1*g.y,band);
        c+=vec3(.3,.85,1.)*pow(max(0.,1.-abs(uv.x+uv.y*.2-1.3+uFlash*1.6)),12.)*uFlash;`,
    });
    this.b = body(d, this.H);
    this.group = new T.Group();
    this.inner = new T.Group();
    this.group.add(this.inner);
    this.inner.add(this.b.group);
    this.eyes = FLAT.eyes.map((at, i) => {
      const e = eyeball(FLAT.r, {
        inner: '#ffd45c',
        outer: '#e8641a',
        white: '#fff3d8',
        iris: 0.82,
        pupil: 0.34,
        ring: '#3a1405',
      });
      e.position.set(...at);
      const l = eyelids({ at: [0, 0, 0], r: FLAT.r * 1.01, yaw: 0, tilt: 0, open: [0.97, 0.7, 0.75] }, 1, {
        edge: '#2a1a08',
        skin: '#eab35c',
        out: 1.5,
      });
      l.position.copy(e.position);
      this.inner.add(e, l);
      return { e, l, lid: new Blinker(2.6 + i * 1.3) };
    });
    const rim = (s) =>
      fringe(
        (u) => {
          const x = -1.12 + 2.5 * u;
          return [x, s * 0.94 * Math.sqrt(Math.max(0, 1 - ((x + 0.02) / 1.62) ** 2))];
        },
        (u) => [0.16 + 0.1 * u, s * 0.4 * Math.sin(Math.PI * clamp(0.08 + u * 0.92)) ** 0.6],
        '#ffb347',
        0.06,
      );
    this.tail = fin(-0.6, 0.6, 0.04, 0.72, '#ffb347', 0.07);
    this.tail.position.set(1.62, 0, 0);
    this.side = fin(-0.7, 0.5, 0.03, 0.5, '#ffc873', 0.05);
    this.side.position.set(-0.55, -0.32, 0.27);
    this.side.rotation.y = -0.5;
    this.fins = [rim(1), rim(-1), this.tail, this.side];
    this.inner.add(...this.fins);
    this.t = 0;
    this.in = 0; // 0 is out of sight, 1 is lying in the pool
    this.want = 0;
    this.look = V3();
  }
  paint(app, still) {
    const x = this.x;
    x.clearRect(0, 0, 192, 192);
    draw(x, app, 96, 96, 183);
    this.U.uScales.value.needsUpdate = true;
    this.U.uPearl.value.set(
      { pour: '#65f6ed', orbit: '#ffacee', attract: '#fae15d' }[app?.motion] || '#fcf8db',
    );
    this.U.uFlash.value = still ? 0 : 1;
  }
  update(dt, look, hot) {
    this.U.uFlash.value = Math.max(0, this.U.uFlash.value - dt * 1.5);
    this.t += dt;
    const t = this.t,
      was = this.in,
      k = Math.min(1, dt * 3);
    this.in = clamp(
      this.in + Math.sign(this.want - this.in) * Math.min(Math.abs(this.want - this.in), dt * 2.45),
    );
    const e = smooth(0, 1, this.in),
      go = clamp(Math.abs(this.in - was) / Math.max(dt, 1e-3));
    this.look.x += (look.x - this.look.x) * k;
    this.look.y += (look.y - this.look.y) * k;
    this.U.uGo.value += (Math.max(go, hot ? 0.35 : 0) - this.U.uGo.value) * k;
    this.H.U.uT.value = t;
    this.H.U.uBreath.value = breath(t, 3.1);
    this.away = this.in <= 0.01; // nothing to draw
    this.inner.position.set((1 - e) * AWAY, Math.sin(t * 0.9) * 0.05 + Math.sin(e * 3.14) * 0.3, 0);
    this.inner.rotation.set(
      -0.12 + this.look.y * 0.1,
      this.look.x * 0.14,
      Math.sin(t * 0.7) * 0.03 + this.U.uFlash.value * 0.14 * Math.sin(t * 8),
    );
    for (const { e: ball, l, lid } of this.eyes) {
      ball.rotation.set(clamp(-look.y * 0.5, -0.5, 0.5), clamp(look.x * 0.6, -0.6, 0.6), 0);
      l.shut(clamp(Math.max(lid.step(dt), 0.18)));
    }
    for (const f of this.fins) f.U.uT.value = t * (1 + this.U.uGo.value);
    this.tail.rotation.y = Math.sin(t * (2.6 + this.U.uGo.value * 7) - 3.4) * 0.4;
  }
}
