/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The fourth stop: the upper bunk. The train waits at a red signal beside a town in the snow, and you lie and look at who is still up.
import * as T from './kit/three.min.js';
import { at, ball, blob, box, can, geo, join, pipe, sheet, V } from './kit/geo.js';
import { noise, rng } from './kit/shape.js';
import { GLSL, stuff } from './kit/look.js';
import { Place } from './place.js';
import { rounded } from './stock.js';
import { MOST, Town } from './town.js';

const WIDE = 1.24;
const HIGH = 0.7;
const SILL = 0.17; // over the mattress
const MID = [0.36, SILL + HIGH / 2];
const DAY = { lit: 1.05, unlit: 1.9 }; // how much light the eye takes, with the reading lamp on and off

export class Bunk extends Place {
  constructor(stage) {
    super(stage);
    this.pace = 0;
    this.sway = 0;
    this.cam.far = 260;
    this.cam.near = 0.06;
    this.posts = [...document.querySelectorAll('#writing li a')].slice(0, MOST);
    this.town = new Town({ small: this.small });
    this.scene.add(this.town.group);
    this.berth();
    this.bed();
    this.shelf();
    this.window();
    this.snow();
    this.on = 1;
    this.lens = {
      ...this.lens,
      exposure: DAY.lit,
      focus: 9,
      blur: 0.055,
      ao: [0.12, 1.1, 5],
      vignette: 0.7,
      glow: 1.5,
    };
    this.town.group.visible = false;
    this.mirror([0, 0.6, 0.6], 0.6);
    this.town.group.visible = true;
  }

  frame(tall) {
    this.view = tall
      ? {
          at: [0.16, 0.68, 1.34],
          to: [0.3, 0.02, 0],
          fov: 57,
          drift: [0.12, 0.02, 0],
          turn: [0.05, 0.02, 0],
          lean: 0.03,
        }
      : {
          at: [-0.42, 0.6, 1.42],
          to: [-0.1, 0.47, 0],
          fov: 42,
          drift: [0.26, 0.02, 0],
          turn: [0.12, 0.02, 0],
          lean: 0.05,
        };
    this.move(0.0001, 0);
    // a house window counts when it can be seen through ours, well inside the frame
    const p = V();
    const eye = this.cam.position;
    this.town.light(this.posts.length, ([x, y, z]) => {
      p.set(x, y + this.town.base, z);
      const t = eye.z / (eye.z - p.z);
      const [gx, gy] = [eye.x + (p.x - eye.x) * t, eye.y + (p.y - eye.y) * t];
      if (Math.abs(gx - MID[0]) > WIDE / 2 - 0.07 || gy < SILL + 0.05 || gy > SILL + HIGH - 0.06) return null;
      p.project(this.cam);
      return Math.abs(p.x) < 0.93 && Math.abs(p.y) < 0.9 ? [p.x * this.cam.aspect * 0.5, p.y * 0.5] : null;
    });
  }

  /* walls of dark wood, a low ceiling that curves over you, and the window */
  berth() {
    const { wood, cream, brass, rubber } = this.stuff;
    const wall = new T.Shape();
    for (const [i, p] of [
      [-2.2, -0.6],
      [2.4, -0.6],
      [2.4, 1.25],
      [-2.2, 1.25],
    ].entries())
      i ? wall.lineTo(...p) : wall.moveTo(...p);
    wall.holes.push(
      new T.Path(
        rounded(WIDE, HIGH, 0.085)
          .getPoints(8)
          .map((p) => new T.Vector2(p.x + MID[0], p.y + MID[1])),
      ),
    );
    this.add(new T.ExtrudeGeometry(wall, { depth: 0.07, bevelEnabled: false }), wood, 0, 0, -0.05);
    const ring = rounded(WIDE + 0.07, HIGH + 0.07, 0.115);
    ring.holes.push(rounded(WIDE - 0.02, HIGH - 0.02, 0.075));
    this.add(
      new T.ExtrudeGeometry(ring, {
        depth: 0.022,
        bevelEnabled: true,
        bevelSize: 0.007,
        bevelThickness: 0.007,
        bevelSegments: 3,
        curveSegments: 10,
      }),
      brass,
      ...MID,
      0.02,
    );
    const seal = rounded(WIDE, HIGH, 0.085);
    seal.holes.push(rounded(WIDE - 0.03, HIGH - 0.03, 0.07));
    this.add(new T.ExtrudeGeometry(seal, { depth: 0.03, bevelEnabled: false }), rubber, ...MID, -0.03);
    this.add(
      sheet(2, 16, (u, w) => [
        (u - 0.5) * 4.6,
        1.13 + 0.42 * Math.sin((w * Math.PI) / 2),
        0.02 + 1.3 * (1 - Math.cos((w * Math.PI) / 2)),
      ]),
      cream.clone(),
    ).material.side = T.DoubleSide;
    this.add(box(4.6, 0.035, 0.03, 0.01), brass, 0, 1.13, 0.03);
    this.add(box(0.05, 2, 1.8), wood, -1.32, 0.4, 0.8);
    this.add(box(0.05, 2, 1.8), wood, 1.72, 0.4, 0.8);
    // the curtain, pushed to one side, on its little rail
    this.add(at(can(0.006, 0.006, 1.7, 10), MID[0], SILL + HIGH + 0.1, 0.075, 0, 0, Math.PI / 2), brass);
    const hang = (x0, w, n) =>
      sheet(70, 12, (u, v) => {
        const d = 1 - v;
        return [
          x0 + (u - 0.5) * w * (1 - 0.16 * Math.sin(d * 2.6)),
          SILL + HIGH + 0.095 - d * (HIGH + 0.13),
          0.075 + 0.021 * Math.sin(u * n + 1.3 * Math.sin(d * 3)) * (0.6 + 0.7 * d),
        ];
      });
    this.add(hang(MID[0] + WIDE / 2 + 0.05, 0.26, 52), this.stuff.drape);
    this.add(hang(MID[0] - WIDE / 2 - 0.06, 0.15, 34), this.stuff.drape);
    // the reading lamp: a small brass shell on the wall
    this.lampAt = [-0.5, 0.86, 0.13];
    const [lx, ly, lz] = this.lampAt;
    const shell = this.add(
      at(new T.CylinderGeometry(0.03, 0.062, 0.1, 30, 1, true), 0, 0, 0, 0.35, 0, 0.2),
      brass.clone(),
      lx,
      ly,
      lz,
    );
    shell.material.side = T.DoubleSide;
    shell.castShadow = false;
    this.add(
      join([
        pipe(
          [V(lx, ly + 0.05, lz - 0.01), V(lx - 0.01, ly + 0.09, 0.09), V(lx - 0.01, ly + 0.07, 0.02)],
          0.007,
          8,
          12,
        ),
        at(can(0.035, 0.035, 0.012, 24), lx - 0.01, ly + 0.07, 0.025, Math.PI / 2),
      ]),
      brass,
    );
    this.bulb = new T.MeshBasicMaterial({ color: new T.Color(20, 12, 5) });
    this.add(ball(0.021, 16, 12), this.bulb, lx, ly - 0.012, lz + 0.004).castShadow = false;
    this.lampLight = this.light([1, 0.6, 0.28], 1, [lx + 0.012, ly - 0.05, lz + 0.03], {
      shadow: this.small ? 512 : 1024,
    });
    this.lampLight.shadow.camera.near = 0.03;
    this.dim = this.fill([0.5, 0.55, 0.75], [0.35, 0.24, 0.16], 0.07);
    // snow light, coming in
    this.cold = new T.PointLight(0xffffff, 0.35, 0, 2);
    this.cold.color.setRGB(0.55, 0.72, 1);
    this.cold.position.set(MID[0], MID[1] + 0.1, -0.35);
    this.scene.add(this.cold);
  }

  /* a pillow, a sheet turned down over a wool blanket, and your feet under it at the far end */
  bed() {
    const { linen } = this.stuff;
    const white = linen.clone();
    white.onBeforeCompile = linen.onBeforeCompile;
    white.customProgramCacheKey = linen.customProgramCacheKey;
    white.color.setRGB(1.18, 1.2, 1.24);
    const crease = (x, z, s) =>
      0.5 * noise(x * 3.1 * s, 1, z * 5 * s) +
      0.28 * Math.abs(noise(x * 7 * s, 4, z * 11 * s)) +
      0.12 * noise(x * 19 * s, 7, z * 23 * s);
    const pillow = (x, y, z) => {
      const k = Math.abs(x / 0.36) ** 2.6 + Math.abs(z / 0.24) ** 2.6;
      const h = 0.105 * Math.max(0, 1 - k) ** 0.42;
      return Math.abs(y) - h - 0.012 * crease(x, z, 2.2) + 0.012;
    };
    const g = blob(pillow, [-0.4, -0.16, -0.28], [0.4, 0.16, 0.28], 0.0135);
    this.add(at(g, 0, 0, 0, 0.1, 0.12, 0.05), white, -0.84, 0.09, 0.5);
    // the bed itself, as one cloth
    const lay = (nx, nz, x0, x1, z0, z1, f) => {
      const P = [];
      const U = [];
      const I = [];
      for (let j = 0; j <= nz; j++)
        for (let i = 0; i <= nx; i++) {
          const [x, z] = [x0 + ((x1 - x0) * i) / nx, z0 + ((z1 - z0) * j) / nz];
          P.push(x, f(x, z), z);
          U.push(i / nx, j / nz);
        }
      for (let j = 0; j < nz; j++)
        for (let i = 0; i < nx; i++) {
          const a = j * (nx + 1) + i;
          I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2);
        }
      return geo(P, null, I, U);
    };
    const n = this.small ? 90 : 170;
    this.add(
      lay(n, n >> 1, -1.4, 1.7, 0.03, 1.6, (x, z) => 0.012 * crease(x, z, 1.6)),
      white,
    );
    const you = (x, z) => {
      // knees, shins, and two feet that hold the blanket up
      const leg = Math.exp(-(((z - 0.62) / 0.2) ** 2));
      const along = 0.13 * leg * (0.85 + 0.25 * Math.sin(x * 3.2 + 0.5));
      const feet = [0.53, 0.7].reduce(
        (s, f) => s + 0.115 * Math.exp(-(((x - 1.16) / 0.1) ** 2) - ((z - f) / 0.07) ** 2),
        0,
      );
      return along + feet;
    };
    const fold = (x, z) =>
      0.028 +
      you(x, z) +
      0.05 * crease(x, z, 0.8) * (0.7 + 0.6 * Math.exp(-((z - 0.6) ** 2) * 6)) +
      0.006 * Math.sin((x * 0.8 + z) * 40) * Math.exp(-(((x - 0.05) / 0.25) ** 2));
    const wool = this.look.tile({
      size: 512,
      height: 'vec2 q=p*110.;h=.012*max(abs(sin(q.x*3.1416)),abs(sin(q.y*3.1416)))+.014*tf(p,40.);',
      colour: 'c=vec3(.5)*(.7+.6*tf(p,48.));rough=.97;',
      bump: 0.8,
    });
    this.add(lay(n, n >> 1, -0.26, 1.7, 0.05, 1.6, fold), this.blanket(wool));
    // the sheet, turned down over its edge
    this.add(
      lay(
        n >> 1,
        n >> 1,
        -0.42,
        0.02,
        0.05,
        1.6,
        (x, z) =>
          fold(x, z) +
          0.016 +
          0.024 * Math.sqrt(Math.max(0, 1 - ((x + 0.2) / 0.22) ** 2)) -
          (x < -0.26 ? 0.03 * ((-0.26 - x) / 0.16) : 0),
      ),
      white,
    );
  }
  // deep green wool with bands of red and cream near the foot
  blanket(tile) {
    return stuff(tile, {
      scale: 3.2,
      sheen: [0.12, 0.13, 0.12],
      extra:
        'float b=W.x-.82;vec3 dye=vec3(.055,.165,.135);dye=mix(dye,vec3(.60,.50,.36),step(abs(b),.035));dye=mix(dye,vec3(.46,.060,.038),step(abs(b-.09),.035)+step(abs(b+.09),.035));c*=dye*2.;',
      key: 'blanket',
    });
  }

  /* a narrow shelf under the window, and what somebody puts there last thing at night */
  shelf() {
    const { wood, brass, leather, paper, china } = this.stuff;
    this.add(box(1.5, 0.022, 0.15, 0.008), wood, MID[0], SILL - 0.045, 0.09);
    this.add(box(1.5, 0.03, 0.008, 0.003), brass, MID[0], SILL - 0.03, 0.166);
    const y = SILL - 0.034;
    const book = new T.Group();
    this.add(box(0.15, 0.004, 0.104, 0.002), leather, 0, 0.028, 0, book);
    this.add(box(0.15, 0.004, 0.104, 0.002), leather, 0, 0.002, 0, book);
    this.add(box(0.144, 0.024, 0.098), paper, 0.001, 0.015, 0, book);
    this.add(box(0.012, 0.0015, 0.16), this.stuff.drape, 0.02, 0.03, 0.03, book);
    book.position.set(MID[0] - 0.36, y, 0.086);
    book.rotation.y = 0.2;
    this.scene.add(book);
    // spectacles, folded
    const specs = [-1, 1].flatMap((s) => [
      at(new T.TorusGeometry(0.0195, 0.0018, 8, 28), s * 0.026, 0.021, 0),
      pipe(
        [V(s * 0.047, 0.026, 0), V(s * 0.05, 0.022, -0.02), V(-s * 0.02, 0.006, -0.03 - s * 0.004)],
        0.0016,
        6,
        10,
      ),
    ]);
    this.add(
      join([...specs, pipe([V(-0.007, 0.024, 0), V(0, 0.028, 0.002), V(0.007, 0.024, 0)], 0.0016, 6, 8)]),
      brass,
      MID[0] - 0.12,
      y + 0.0,
      0.11,
    ).rotation.y = -0.3;
    // a watch and a cup
    this.add(
      join([
        at(can(0.036, 0.029, 0.066, 28, true), 0, 0.035, 0),
        at(can(0.033, 0.033, 0.003, 24), 0, 0.006, 0),
        pipe([V(0.034, 0.052, 0), V(0.058, 0.046, 0), V(0.053, 0.02, 0), V(0.031, 0.015, 0)], 0.0045, 8, 14),
      ]),
      china,
      MID[0] + 0.42,
      y,
      0.085,
    );
    this.add(
      at(can(0.034, 0.034, 0.002, 24), 0, 0.052, 0),
      new T.MeshStandardMaterial({ color: new T.Color(0.06, 0.02, 0.008), roughness: 0.1 }),
      MID[0] + 0.42,
      y,
      0.085,
    );
  }

  /* the glass: frost in the corners, and the lamp on it while that is lit */
  window() {
    this.pane = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.CustomBlending,
      blendEquation: T.AddEquation,
      blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
      uniforms: { uOn: { value: 1 }, uLamp: { value: V(...this.lampAt) }, uCold: { value: 1 } },
      vertexShader:
        'varying vec3 vW;varying vec2 vQ;void main(){vQ=position.xy;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `${GLSL.NOISE}uniform float uOn,uCold;uniform vec3 uLamp;varying vec3 vW;varying vec2 vQ;float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1)),f.x),f.y);}
// frost: feathers that grow in from the edges, each a stem with branches
float fern(vec2 p,float s){float f=0.;for(int k=0;k<3;k++){float a=float(k)*2.1+s;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p*(9.+3.*float(k))+sn(p*7.+s)*1.3;vec2 c=floor(q);q=fract(q)-.5;float r=h21(c+s*7.);q.x+=.22*(r-.5)+.18*q.y*q.y;float stem=smoothstep(.030,.004,abs(q.x));float tw=abs(fract(q.y*7.+abs(q.x)*6.5)-.5);float br=smoothstep(.16,.02,tw)*smoothstep(.34,.0,abs(q.x))*(.5+.5*r);f=max(f,max(stem*.8,br));}return f;}
void main(){vec2 e=abs(vQ)-vec2(${(WIDE / 2 - 0.07).toFixed(3)},${(HIGH / 2 - 0.07).toFixed(3)});float in1=length(max(e,0.))+min(max(e.x,e.y),0.);float n=sn(vQ*6.)*.6+sn(vQ*15.)*.4;float low=-vQ.y*.16;
float grow=smoothstep(-.155,.045,in1+low*.6+(n-.5)*.20);float f=fern(vQ,1.)*.75+.25*sn(vQ*90.);float ice=clamp(grow*grow*(.35+1.1*f)+smoothstep(.5,1.,grow)*.45,0.,1.);
vec3 V=normalize(vW-cameraPosition),R=reflect(V,vec3(0.,0.,1.));vec3 l=uLamp-vW;float d2=dot(l,l);float k=max(dot(R,l/sqrt(d2)),0.);
vec3 c=vec3(.075,.10,.15)*ice*(.45+.55*uCold)+vec3(1.,.60,.27)*uOn*(ice*(.05+.05*f)/(.05+d2)*.5+pow(k,1400.)*3.+pow(k,160.)*.12+pow(k,14.)*.016)+vec3(1.,.62,.32)*uOn*.0045;
gl_FragColor=vec4(c,ice*.80+uOn*.03);}`,
    });
    const g = this.add(new T.PlaneGeometry(WIDE, HIGH), this.pane, ...MID, -0.012);
    g.castShadow = false;
    g.renderOrder = 8;
  }

  /* big slow flakes between us and the houses */
  snow() {
    const n = this.small ? 260 : 620;
    const r = rng(3);
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const z = -0.5 - 15 * r();
      a.set([(r() - 0.5) * (2.5 - z * 1.3) + 0.4, r(), z, r()], i * 4);
    }
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    this.flakes = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 0 }, uNight: this.town.u.uNight },
      vertexShader:
        'attribute vec4 a;uniform float uT;varying vec2 vQ;varying float vK;void main(){vQ=position.xy;float H=1.6-a.z*.95,y=1.-fract(a.y+uT*(.20+.12*a.w)/H);vK=smoothstep(.1,1.6,-a.z);vec3 p=vec3(a.x+.25*sin(uT*.5+a.w*40.)+.06*sin(uT*1.7+a.w*90.),(y-.55)*H+.5,a.z);vec4 e=viewMatrix*vec4(p,1.);e.xy+=position.xy*(.010+.014*a.w);gl_Position=projectionMatrix*e;}',
      fragmentShader:
        'uniform float uNight;varying vec2 vQ;varying float vK;void main(){float d=length(vQ);gl_FragColor=vec4(vec3(.20,.235,.30)*uNight,smoothstep(1.,.25,d)*vK*.85);}',
    });
    const m = new T.Mesh(g, this.flakes);
    m.frustumCulled = false;
    m.renderOrder = 5;
    this.scene.add(m);
  }

  /* ---- what a hand can do ---- */
  lamp(on) {
    this.want = on ? 1 : 0;
  }
  point(i) {
    this.pointed = i;
    if (i >= 0) this.stage.sound('lamp', { gap: 0.2 });
    this.stage.redraw();
  }
  // which lit window is under the pointer?
  house(x, y) {
    if (x < 0) return -1;
    const p = V();
    let best = [46, -1];
    this.town.lit?.forEach((w, i) => {
      p.set(w[0], w[1] + this.town.base, w[2]).project(this.cam);
      const d = Math.hypot((p.x * 0.5 + 0.5) * innerWidth - x, (0.5 - p.y * 0.5) * innerHeight - y);
      if (d < best[0]) best = [d, i];
    });
    return best[1];
  }
  hover(x, y) {
    const i = this.house(x, y);
    if (i === this.under) return;
    this.under = i;
    document.documentElement.classList.toggle('can', i >= 0);
    this.posts.forEach((a, k) => a.classList.toggle('on', k === i));
  }
  touch(x, y) {
    const i = this.house(x, y);
    if (i >= 0) this.posts[i].click();
  }
  drop() {
    document.documentElement.classList.remove('can');
    this.posts.forEach((a) => a.classList.remove('on'));
    this.under = -1;
  }

  live(dt, v, dark) {
    const calm = this.stage.calm();
    this.on += ((this.want ?? 1) - this.on) * (1 - Math.exp(-dt * 9));
    this.lampLight.intensity = 0.085 * this.on;
    this.bulb.color.setRGB(20 * this.on + 0.05, 12 * this.on + 0.04, 5 * this.on + 0.03);
    this.pane.uniforms.uOn.value = this.on;
    this.pane.uniforms.uCold.value = 1 - dark;
    const to = DAY.unlit + (DAY.lit - DAY.unlit) * this.on;
    this.lens.exposure +=
      (to - this.lens.exposure) * (1 - Math.exp(-dt * (to < this.lens.exposure ? 6 : 1.8)));
    this.cold.intensity = 0.3 * (1 - dark);
    if (!calm) this.flakes.uniforms.uT.value += dt;
    const chosen = this.pointed >= 0 ? this.pointed : (this.under ?? -1);
    this.town.step(calm ? 0.0001 : dt, { chosen, night: 1 - dark });
  }
}
