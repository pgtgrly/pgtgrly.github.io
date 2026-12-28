/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The empty theatre round the page: boards, a brick wall, black drapes.
import * as T from './kit/three.min.js';
import { box, sheet } from './kit/geo.js';
import { piece, join, stock } from './wood.js';
import { beam, bag, coil, ladder, crate, tin, Mark, HANDWRITING } from './parts.js';
export class Room {
  constructor(ctx) {
    this.ctx = ctx;
    this.g = new T.Group();
    ctx.scene.add(this.g);
    this.mats = {
      floor: stock({
        key: 'floor',
        head: '',
        frag: `vec2 b=vec2(vO.x,vO.z);float rw=floor(b.x/.62),sd=fract(sin(rw*91.7)*43758.5),bl=floor((b.y+sd*9.)/5.2);vec3 gg=vec3(b.y+sd*30.+bl*7.,fract(b.x/.62)*.62,.2);float s2=fract(sin(rw*12.9+bl*78.2)*4375.85);c=pine(gg,s2,8.,vec3(.155,.085,.046),vec3(.06,.031,.018))*(.7+.6*s2);float e=min(fract(b.x/.62),1.-fract(b.x/.62))*.62,e2=abs(fract((b.y+sd*9.)/5.2)-.5);float gap=min(smoothstep(.004,.014,e),smoothstep(.4995,.497,e2));c*=.25+.75*gap;float wear=fb(vec3(b*.35,2.));rough=.42+.35*wear;c=mix(c,c*1.7+.012,smoothstep(.45,.62,wear)*.35);vec2 q=b*vec2(1.7,.8);c*=1.-.35*smoothstep(.76,.9,vn(vec3(q*vec2(3.,1.),4.)));hgt=hgt*.5+gap*2.;`,
      }),
      wall: stock({
        key: 'wall',
        uniforms: (this.u = { uWash: { value: new T.Vector2(9, 6) } }),
        head: 'uniform vec2 uWash;',
        frag: `vec2 p=vO.xy/vec2(.66,.23);p.x+=.5*mod(floor(p.y),2.);vec2 i=floor(p),f=fract(p);float r=hh(vec3(i,3.)),e=min(min(f.x,1.-f.x)*2.9,min(f.y,1.-f.y));float m=smoothstep(.05,.11,e+.03*(vn(vec3(vO.xy*14.,1.))-.5));c=mix(vec3(.12,.1,.085),mix(vec3(.2,.075,.045),vec3(.11,.045,.032),r),m);c*=.7+.5*fb(vec3(vO.xy*3.,r*9.));c=mix(c,vec3(.16,.14,.12),smoothstep(.55,.7,fb(vec3(vO.xy*.4,7.)))*.35);{float dy=uWash.x-vO.y,lx=(fract(vO.x/uWash.y+.5)-.5)*uWash.y,w=.35+max(dy,0.)*.3;float wash=exp(-lx*lx/(w*w))*smoothstep(-.3,.6,dy)*exp(-max(dy,0.)*2.1/uWash.x);c*=vec3(.3,.29,.31)+vec3(2.7,1.75,1.05)*wash;}rough=.92;hgt=m*2.+vn(vec3(vO.xy*22.,2.))*.5;`,
      }),
      drape: stock({ key: 'drape', side: T.DoubleSide, bump: 0.5 }),
    };
  }
  build({ W, H }) {
    // The three wood materials survive a refit. Boards, clock hands
    // and the canvas on the little 404 notice belong to this set.
    this.g.traverse((o) => {
      o.geometry?.dispose();
      if (o.material?.map) {
        o.material.map.dispose();
        o.material.dispose();
      }
    });
    this.g.clear();
    const add = (g, m) => {
        const x = new T.Mesh(g, m);
        x.receiveShadow = true;
        this.g.add(x);
        return x;
      },
      w = Math.max(W, 14),
      h = Math.max(H, 9);
    add(piece(box(90, 0.1, 60), { k: 'paint', c: '#fff' }).translate(0, -0.11, 0), this.mats.floor);
    add(piece(box(90, h * 2 + 14, 0.3), { k: 'paint' }).translate(0, h + 6.5, -13), this.mats.wall);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
        const x0 = s * (w * 0.62 + 1.2 + i * 0.9),
          z = -2.5 - i * 3.6;
        add(
          piece(
            sheet(120, 3, (a, b) => {
              const x = (a - 0.5) * 7;
              return [
                x0 + s * 3.4 + x,
                -0.06 + b * (h * 2 + 12),
                z + Math.sin(x * 5.2 + i) * 0.24 + Math.sin(x * 11.3 + i * 2) * 0.07,
              ];
            }),
            { k: 'paint', c: '#141216', rough: 0.97 },
          ),
          this.mats.drape,
        );
      }
    this.u.uWash.value.set(h * 1.04, w * 0.36);
    // what has collected along the back wall: other pages, face to the bricks, and the tools to mend them
    const g = [],
      hw = w / 2,
      z = -12.2,
      flat = (x, fw, fh, tilt, c) => {
        const y1 = fh * Math.cos(tilt),
          z1 = z + 0.2,
          z0 = z1 + fh * Math.sin(tilt),
          P = (a, b) => [x + a, b * y1, z0 + (z1 - z0) * b + 0.06];
        const q = piece(box(fw, fh, 0.06, 0.01, 1), { k: 'ply', rough: 0.9, c });
        q.rotateX(-tilt).translate(x, y1 / 2, (z0 + z1) / 2);
        g.push(q);
        for (const a of [-fw / 2 + 0.1, fw / 2 - 0.1]) g.push(beam(P(a, 0), P(a, 1), 0.17, 0.1));
        for (const b of [0.04, 0.5, 0.96]) g.push(beam(P(-fw / 2 + 0.2, b), P(fw / 2 - 0.2, b), 0.17, 0.1));
        g.push(beam(P(-fw / 2 + 0.2, 0.06), P(-fw / 2 + 1.1, 0.48), 0.1, 0.06));
        return P;
      };
    const P = flat(-hw * 0.78, 5.2, 5.6, 0.13, '#b7a48e');
    flat(-hw * 0.2, 3.1, 4.4, 0.16, '#cbb79d');
    flat(hw * 0.36, 4.4, 3.4, 0.2, '#a8957f');
    flat(hw * 0.98, 4.8, 6.3, 0.12, '#bfa98f');
    g.push(ladder(hw * 0.1, 0, 6.6, z + 1.1, 0.5).map((q) => q.rotateX(-0.1)));
    for (let i = 0; i < 7; i++)
      g.push(bag(hw * 0.62 + (i % 4) * 0.46 + (i > 3 ? 0.22 : 0), i > 3 ? 0.27 : 0, z + 1.5, 1.1, i));
    g.push(
      coil(-hw * 0.42, 0, z + 1.6, 2),
      coil(-hw * 0.42 + 1, 0, z + 1.9, 1.7),
      crate(-hw * 1.12, 0, z + 2, 0.9, 0.7, 0.7, 0.2),
      crate(-hw * 1.1, 0.7, z + 2, 0.7, 0.55, 0.6, -0.2),
      tin(hw * 0.2, 0, z + 1.8, '#f4f2ec', 1.7),
      tin(hw * 0.2 + 0.5, 0, z + 1.7, '#b3240f', 1.7),
    );
    add(join(g), this.ctx.hero.mats.stock).castShadow = true;
    // the clock on the wall tells your time
    const cx = Math.min(1.5, w * 0.06),
      cy = Math.min(h * 1.02, 9.4),
      R = 0.62,
      mat = this.ctx.hero.mats.stock,
      dot = (q, c) => piece(q, { k: 'paint', c, rough: 0.6 }),
      disc = (r, d) => new T.CylinderGeometry(r, r, 0.1, 44).rotateX(Math.PI / 2).translate(0, 0, d),
      clock = new T.Group();
    clock.position.set(cx, cy, z - 0.55);
    this.g.add(clock);
    clock.add(
      new T.Mesh(
        join([
          dot(disc(R, 0), '#17171a'),
          dot(disc(R * 0.89, 0.012), '#f4efe2'),
          ...Array.from({ length: 12 }, (_, i) =>
            dot(
              box(0.035, i % 3 ? 0.06 : 0.13, 0.02)
                .translate(0, R * 0.74, 0.07)
                .rotateZ((i * Math.PI) / 6),
              '#17171a',
            ),
          ),
        ]),
        mat,
      ),
    );
    this.hands = [
      [0.34, 0.055],
      [0.5, 0.035],
    ].map(([l, t], i) => {
      const m = new T.Mesh(dot(box(t, l, 0.02).translate(0, l / 2 - 0.06, 0.08 + i * 0.02), '#17171a'), mat);
      clock.add(m);
      return m;
    });
    this.tell();
    const m = new Mark(
      3,
      1.5,
      (x, w) => {
        x.textAlign = 'center';
        x.font = `700 1.05px ${HANDWRITING}`;
        x.fillText('404', w / 2, 0.95);
        x.font = `600 .3px ${HANDWRITING}`;
        x.fillText('nobody knows', w / 2, 1.34);
      },
      { px: 90 },
    );
    m.mesh.rotation.x = -0.13;
    const c = P(0.1, 0.27);
    m.mesh.position.set(c[0], c[1], c[2] + 0.03);
    this.g.add(m.mesh);
  }
  tell() {
    if (!this.hands) return;
    const d = new Date(),
      m = d.getMinutes() + d.getSeconds() / 60,
      h = (d.getHours() % 12) + m / 60;
    this.hands[0].rotation.z = (-h * Math.PI) / 6;
    this.hands[1].rotation.z = (-m * Math.PI) / 30;
  }
}
