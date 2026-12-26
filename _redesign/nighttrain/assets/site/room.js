/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The carriage behind you, built the other way round: a mirror's picture of a room is a room on the far side of the mirror.
// It is only drawn again when something in it changes.
import * as T from './kit/three.min.js';
import { rounded, stock } from './stock.js';
import { blob, box, mesh, pipe, sheet, V } from './kit/geo.js';
import { ball, bone, egg, smax, smin } from './kit/shape.js';
import { porter } from './crew.js';

export class Room {
  constructor(look, { small = false } = {}) {
    this.look = look;
    this.scene = new T.Scene();
    this.group = new T.Group();
    this.group.scale.z = -1;
    this.scene.add(this.group);
    this.stuff = stock(look, small);
    this.camera = new T.PerspectiveCamera();
    this.lights();
    this.far();
    this.table();
    this.you();
    this.book();
    this.sleeper();
    this.fresh = true;
    this.lens = look.mat(
      `uniform sampler2D tC,tD;uniform vec2 uNF,uPx;uniform vec3 uBlur;float far(vec2 u){float d=texture2D(tD,u).x;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
float circle(float z){return uBlur.x*abs(uBlur.y-1./z)*uBlur.z;}
void main(){float R=uBlur.x*uBlur.y*uBlur.z,z0=far(vUv);vec3 c=texture2D(tC,vUv).rgb;float w=1.;float turn=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.0058))))*6.28;
for(int i=0;i<48;i++){float k=sqrt((float(i)+.5)/48.)*R,a=float(i)*2.39996+turn;vec2 u=vUv+vec2(cos(a),sin(a))*k*uPx;float z=far(u),r=circle(z);if(z>z0+.05)r=min(r,circle(z0)*1.4);float m=smoothstep(k-1.,k+1.,r)/(1.+r*r*.02);c+=min(texture2D(tC,u).rgb,vec3(40.))*m;w+=m;}gl_FragColor=vec4(c/w,1.);}`,
      {
        tC: { value: null },
        tD: { value: null },
        uNF: { value: new T.Vector2(0.1, 12) },
        uPx: { value: new T.Vector2() },
        uBlur: { value: new T.Vector3() },
      },
    );
  }

  add(geometry, material, x = 0, y = 0, z = 0, parent = this.group) {
    const m = mesh(geometry, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  lights() {
    this.lamp = new T.PointLight(0xffffff, 1, 0, 2);
    this.lamp.color.setRGB(1, 0.6, 0.27);
    this.lamp.castShadow = true;
    this.lamp.shadow.mapSize.set(512, 512);
    this.lamp.shadow.camera.near = 0.06;
    this.lamp.shadow.radius = 5;
    this.lamp.shadow.bias = -0.002;
    this.wall = [-1.24, 1.17].map((x) => {
      const l = new T.PointLight(0xffffff, 1, 0, 2);
      l.color.setRGB(1, 0.62, 0.3);
      l.position.set(x, 0.42, 2.5);
      return l;
    });
    this.night = new T.HemisphereLight(0xffffff, 0xffffff, 1);
    this.night.color.setRGB(0.75, 0.6, 0.42);
    this.night.groundColor.setRGB(0.3, 0.2, 0.13);
    this.desk = new T.Group(); // your own table: its middle is the bulb of the reading lamp
    this.desk.add(this.lamp);
    this.group.add(this.desk, ...this.wall, this.night);
  }

  /* across the aisle: two seats face each other over a table, under a dark window with curtains */
  far() {
    const { cloth, drape, wood, linen, cream, brass, rubber, china, dark, leather, shade } = this.stuff;
    const Z = 2.76;
    this.add(box(4.4, 0.78, 0.04), wood, 0, -0.8, Z);
    this.add(box(4.4, 0.05, 0.07, 0.015), wood, 0, -0.41, Z - 0.03);
    this.add(box(4.4, 1.2, 0.04), cream, 0, 1.12, Z);
    for (const s of [-1, 1]) this.add(box(1.5, 0.95, 0.04), cream, s * 1.44, 0.06, Z);
    this.add(box(4.4, 0.03, 0.05, 0.01), brass, 0, 0.545, Z - 0.04);
    const pane = new T.ExtrudeGeometry(rounded(1.5, 1.02, 0.1), { depth: 0.03, bevelEnabled: false });
    this.add(pane, dark, 0, 0.06, Z - 0.03);
    const ring = rounded(1.5, 1.02, 0.1);
    ring.holes.push(rounded(1.4, 0.92, 0.07));
    this.add(
      new T.ExtrudeGeometry(ring, {
        depth: 0.045,
        bevelEnabled: true,
        bevelSize: 0.006,
        bevelThickness: 0.006,
        bevelSegments: 2,
      }),
      rubber,
      0,
      0.06,
      Z - 0.08,
    );
    // curtains, drawn back
    for (const s of [-1, 1]) {
      const g = sheet(60, 14, (u, v) => {
        const tie = 1 - 0.45 * Math.exp(-(((v - 0.3) / 0.16) ** 2));
        const x = (u - 0.5) * 0.36 * tie + 0.05 * (1 - tie);
        return [
          s * (0.72 - x),
          0.56 - (1 - v) * 1.0,
          Z - 0.13 + 0.028 * Math.sin(u * 44 + 2 * v) * (0.6 + 0.5 * v) + 0.01 * Math.sin(u * 17),
        ];
      });
      this.add(g, drape);
      this.add(box(0.2, 0.025, 0.09, 0.01), brass, s * 0.76, -0.14, Z - 0.13);
    }
    this.add(new T.CylinderGeometry(0.009, 0.009, 2.2, 10).rotateZ(Math.PI / 2), brass, 0, 0.575, Z - 0.13);
    // seats, seen from the side
    for (const s of [-1, 1]) {
      const back = new T.Shape();
      back.moveTo(0, -0.75);
      back.bezierCurveTo(-0.02, -0.4, 0.05, -0.2, 0.085, 0.02);
      back.bezierCurveTo(0.1, 0.12, 0.2, 0.15, 0.235, 0.05);
      back.bezierCurveTo(0.25, -0.2, 0.2, -0.5, 0.2, -1.1);
      back.lineTo(0, -1.1);
      const g = new T.ExtrudeGeometry(back, {
        depth: 1.0,
        bevelEnabled: true,
        bevelSize: 0.022,
        bevelThickness: 0.03,
        bevelSegments: 5,
        curveSegments: 16,
      });
      if (s < 0) g.applyMatrix4(new T.Matrix4().makeRotationY(Math.PI)).translate(0, 0, 1.0);
      this.add(g, cloth, s * 0.8, 0, 1.68);
      this.add(box(0.56, 0.17, 0.98, 0.06, 4), cloth, s * 0.62, -0.74, 2.2);
      // the wing beside your head, and the cloth over it
      this.add(box(0.21, 0.34, 0.05, 0.024, 4), cloth, s * 0.86, -0.07, 1.68);
      this.add(box(0.215, 0.2, 0.36, 0.03, 4), linen, s * 0.915, 0.045, 2.2);
      this.add(box(0.34, 0.05, 0.06, 0.02, 3), wood, s * 0.66, -0.47, 1.7);
    }
    // the table with somebody's things, and nobody there
    this.add(box(0.72, 0.028, 0.62, 0.012), wood, 0, -0.44, 2.42);
    this.add(box(0.73, 0.012, 0.012, 0.004), brass, 0, -0.44, 2.11);
    this.add(new T.CylinderGeometry(0.036, 0.026, 0.07, 28), china, -0.14, -0.39, 2.3);
    this.add(new T.CylinderGeometry(0.062, 0.04, 0.01, 28), china, -0.14, -0.424, 2.3);
    this.add(box(0.16, 0.03, 0.22, 0.004), leather, 0.17, -0.41, 2.32).rotation.y = 0.4;
    // wall lamps
    this.sconces = [-1.24, 1.17].map((x) => {
      this.add(new T.CylinderGeometry(0.008, 0.008, 0.12, 8), brass, x, 0.33, 2.62);
      return this.add(new T.CylinderGeometry(0.035, 0.058, 0.095, 28, 1, true), shade.clone(), x, 0.42, 2.6);
    });
    // the rack over the window, with one case in it
    this.add(box(4.2, 0.02, 0.34), brass, 0, 0.8, 2.56);
    this.add(new T.CylinderGeometry(0.012, 0.012, 4.2, 10).rotateZ(Math.PI / 2), brass, 0, 0.83, 2.38);
    this.add(box(0.62, 0.22, 0.3, 0.03, 3), leather, -0.35, 0.93, 2.56);
  }

  /* your own table by the window, with the reading lamp. Everything on it is measured from the bulb */
  table() {
    const { wood, brass, paper } = this.stuff;
    const put = (g, m, x = 0, y = 0, z = 0) => this.add(g, m, x, y, z, this.desk);
    put(box(0.62, 0.03, 0.42, 0.012), wood, -0.085, -0.275, -0.04);
    put(new T.CylinderGeometry(0.055, 0.062, 0.014, 40), brass, 0, -0.253, 0);
    put(pipe([V(0, -0.255, 0), V(0, -0.15, 0), V(0, -0.02, 0)], 0.0065, 12), brass);
    const pleats = sheet(180, 10, (u, v) => {
      const a = u * Math.PI * 2;
      const r = (0.071 - 0.032 * v) * (1 + 0.016 * Math.sin(a * 44));
      return [Math.cos(a) * r, 0.098 * v - 0.05, Math.sin(a) * r];
    });
    put(pleats, this.glowing()).castShadow = false;
    for (const [r, y] of [
      [0.0725, -0.05],
      [0.0395, 0.048],
    ])
      put(new T.TorusGeometry(r, 0.0016, 8, 60).rotateX(Math.PI / 2), brass, 0, y, 0);
    put(new T.SphereGeometry(0.013, 16, 12), this.stuff.bulb).castShadow = false;
    put(box(0.15, 0.022, 0.2, 0.004), paper, -0.25, -0.249, 0).rotation.y = -0.3;
  }
  // parchment with a bulb behind it: brightest at the height of the bulb, a little darker in each fold
  glowing() {
    return (this.shine = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: { uOn: { value: 1 } },
      vertexShader:
        'varying vec3 vP,vN;void main(){vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 vP,vN;uniform float uOn;void main(){float a=atan(vP.z,vP.x),f=.5+.5*sin(a*44.),e=.0032/dot(vP,vP)*(.72+.28*abs(vN.z));e*=mix(.62,1.12,f);gl_FragColor=vec4(vec3(1.,.55,.21)*e*uOn*9.+vec3(.020,.015,.010)*(.6+.4*f),1.);}',
    }));
  }

  /* you, in a wool hat and a scarf, looking out. The middle is between your eyes */
  you() {
    const { wool, scarf, skin } = this.stuff;
    this.self = new T.Group();
    this.group.add(this.self);
    const put = (f, min, max, cell, m) => this.add(blob(f, min, max, cell), m, 0, 0, 0, this.self);
    const face = (x, y, z) => {
      let d = egg(x, y, z, 0, 0.012, 0.075, 0.071, 0.102, 0.088);
      d = smin(d, egg(x, y, z, 0, -0.066, 0.045, 0.044, 0.05, 0.05), 0.035);
      d = smin(d, bone(x, y, z, 0, -0.004, -0.006, 0, -0.034, -0.026, 0.008, 0.012), 0.012);
      d = smin(d, bone(x, y, z, -0.012, -0.07, 0, 0.012, -0.07, 0, 0.007, 0.007), 0.012);
      for (const s of [-1, 1]) {
        d = smax(d, -ball(x, y, z, s * 0.029, 0, -0.026, 0.017), 0.016);
        d = smin(d, egg(x, y, z, s * 0.074, -0.012, 0.085, 0.009, 0.026, 0.017), 0.006);
      }
      return smin(d, bone(x, y, z, 0, -0.08, 0.085, 0, -0.19, 0.1, 0.052, 0.056), 0.03);
    };
    put(face, [-0.1, -0.2, -0.05], [0.1, 0.13, 0.18], 0.006, skin);
    const hat = (x, y, z) => {
      const rib = 0.0016 * Math.sin(Math.atan2(z - 0.08, x) * 46);
      let d = egg(x, y, z, 0, 0.04, 0.084, 0.083, 0.106, 0.098) - 0.004 - rib;
      d = smax(d, 0.036 + 0.16 * (z - 0.03) * 0.4 - y, 0.01);
      const band = Math.max(
        egg(x, y, z, 0, 0.04, 0.084, 0.089, 0.12, 0.104) - 0.004 - rib,
        Math.abs(y - 0.052 - 0.03 * z) - 0.022,
      );
      return smin(d, band, 0.008);
    };
    put(hat, [-0.11, 0, -0.04], [0.11, 0.17, 0.21], 0.0065, wool);
    const wrap = (x, y, z) => {
      const a = Math.atan2(z - 0.09, x);
      const ring = (h, r, t) =>
        Math.hypot(Math.hypot(x, z - 0.09) - r, (y - h - 0.012 * Math.sin(a * 2 + h * 60)) * 0.8) - t;
      return smin(ring(-0.145, 0.072, 0.027), ring(-0.19, 0.088, 0.032), 0.01);
    };
    put(wrap, [-0.14, -0.25, -0.05], [0.14, -0.1, 0.23], 0.008, scarf);
    const coat = (x, y, z) => {
      let d = bone(x, y, z, -0.15, -0.29, 0.11, 0.15, -0.29, 0.11, 0.072, 0.072);
      d = smin(d, bone(x, y, z, 0, -0.2, 0.11, 0, -0.7, 0.1, 0.1, 0.19), 0.08);
      for (const s of [-1, 1])
        d = smin(d, bone(x, y, z, s * 0.17, -0.3, 0.11, s * 0.25, -0.62, 0.05, 0.07, 0.056), 0.03);
      return d;
    };
    put(coat, [-0.36, -0.72, -0.14], [0.36, -0.14, 0.34], 0.018, wool);
  }
  /* the book you were reading, held low: from here only its cloth cover shows, and the light on its pages */
  book() {
    const { paper, brass, wool } = this.stuff;
    const g = (this.read = new T.Group());
    this.self.add(g);
    const cover = new T.MeshStandardMaterial({ color: new T.Color(0.03, 0.1, 0.11), roughness: 0.75 });
    for (const s of [-1, 1]) {
      const half = new T.Group();
      half.rotation.y = s * 0.24;
      this.add(box(0.132, 0.196, 0.003, 0.001), cover, s * 0.066, 0, 0, half);
      this.add(box(0.124, 0.186, 0.011, 0.002), paper, s * 0.062, 0, 0.007, half);
      const line = rounded(0.108, 0.17, 0.006);
      line.holes.push(rounded(0.104, 0.166, 0.005));
      this.add(
        new T.ExtrudeGeometry(line, { depth: 0.001, bevelEnabled: false }),
        brass,
        s * 0.066,
        0,
        -0.0026,
        half,
      );
      // fingers in gloves
      for (let i = 0; i < 4; i++)
        this.add(
          new T.CapsuleGeometry(0.0092, 0.034, 6, 14).rotateZ(Math.PI / 2 + s * 0.12),
          wool,
          s * 0.115,
          -0.066 + i * 0.0195,
          -0.008,
          half,
        );
      g.add(half);
    }
    this.add(box(0.016, 0.196, 0.012, 0.005, 3), cover, 0, 0, 0.004, g);
    for (const y of [-0.07, 0.07]) this.add(box(0.0165, 0.003, 0.013, 0.001), brass, 0, y, 0.0036, g);
    g.position.set(-0.05, -0.225, -0.19);
    g.rotation.set(-0.42, 0, 0.02);
  }
  /* somebody's dog sleeps on a suitcase across the aisle. He has a ticket, so it is allowed */
  sleeper() {
    const { leather, wool } = this.stuff;
    const p = (this.dog = porter());
    p.pose('sleep', { snap: true });
    p.group.scale.setScalar(0.3);
    p.group.position.set(0.76, -0.5, 1.98);
    p.group.rotation.y = Math.PI + 0.75;
    this.group.add(p.group);
    this.add(box(0.52, 0.14, 0.36, 0.03, 3), leather, 0.76, -0.6, 1.98);
    this.add(box(0.46, 0.035, 0.34, 0.016, 3), wool, 0.76, -0.515, 1.98);
  }
  /* where the bulb is, and where your eyes are */
  seat(lamp, eyes) {
    this.desk.position.set(...lamp);
    this.self.position.set(...eyes);
    this.fresh = true;
  }

  /* on: how bright the reading lamp is, 0 to 1. dim: the carriage's own lights */
  set(on, dim) {
    if (this.on === on && this.dim === dim) return;
    this.on = on;
    this.dim = dim;
    this.lamp.intensity = 7 * on;
    this.shine.uniforms.uOn.value = on;
    this.stuff.bulb.color.setRGB(60 * on + 0.02, 38 * on + 0.015, 16 * on + 0.01);
    // the lamp on the left has been switched off by somebody who got out
    [0.2, 6.5].forEach((k, i) => {
      this.wall[i].intensity = k * dim;
      this.sconces[i].material.color.setRGB(4 * k * dim + 0.03, 2.2 * k * dim + 0.02, 0.95 * k * dim + 0.01);
    });
    this.night.intensity = 7.5 * dim + 0.4 * on;
    this.fresh = true;
  }

  draw(raw, target, { eye, mid, span, open, focus }) {
    const { r } = this.look;
    const c = this.camera;
    const near = 0.1;
    const k = near / eye.z;
    c.position.copy(eye);
    c.near = near;
    c.far = 12;
    c.updateMatrixWorld();
    c.projectionMatrix.makePerspective(
      (mid[0] - span[0] / 2 - eye.x) * k,
      (mid[0] + span[0] / 2 - eye.x) * k,
      (mid[1] + span[1] / 2 - eye.y) * k,
      (mid[1] - span[1] / 2 - eye.y) * k,
      near,
      12,
    );
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    r.setRenderTarget(raw);
    r.setClearColor(0, 1);
    r.clear();
    r.render(this.scene, c);
    const u = this.lens.uniforms;
    u.tC.value = raw.texture;
    u.tD.value = raw.depthTexture;
    u.uPx.value.set(1 / raw.width, 1 / raw.height);
    u.uBlur.value.set(open, 1 / focus, ((raw.height / 2) * eye.z) / (span[1] / 2));
    this.look.blit(this.lens, target);
    this.fresh = false;
  }
}
