/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The trolley: brass and dark wood on four wheels, with folded napkins that spell something, china, and one glass dome that has no cake in it.
import * as T from './kit/three.min.js';
import {
  at,
  ball,
  box,
  can,
  drawn,
  join,
  mesh,
  paint,
  painted,
  pipe,
  ring,
  sheet,
  turn,
  V,
} from './kit/geo.js';
import { BRAND, bomb } from './kit/studio.js';
import { clamp, smooth } from './kit/shape.js';
import { font } from './faces.js';
import { draw } from './marks.js';
import { mixed, tiles, game } from './speller.js';
import { china, TOP } from './china.js';

const LONG = 1.04;
const DEEP = 0.46;
const DOME = [0.29, TOP + 0.03, -0.07]; // where the glass dome stands
const bounce = (t) =>
  t < 0.55 ? (t / 0.55) ** 2 : 1 - 0.32 * Math.sin(((t - 0.55) / 0.45) * Math.PI) * (1 - t) * 1.6;

/* clear glass, seen by its edges and by the lamps in it */
export function crystal(lamps, { strong = 1 } = {}) {
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendEquation: T.AddEquation,
    blendSrc: T.OneFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: {
      uLamps: {
        value: Array.from(
          { length: 4 },
          (_, i) => new T.Vector4(...(lamps[i] ?? [0, 0, 0]), lamps[i] ? strong : 0),
        ),
      },
    },
    vertexShader:
      'varying vec3 vN,vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec4 uLamps[4];varying vec3 vN,vW;void main(){vec3 V=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,V)>0.)N=-N;vec3 R=reflect(V,N);float f=pow(1.-abs(dot(V,N)),2.6);vec3 c=vec3(.30,.22,.14)*f*.5;for(int i=0;i<4;i++){vec3 l=uLamps[i].xyz-vW;float k=max(dot(R,normalize(l)),0.);c+=uLamps[i].w*vec3(1.,.66,.36)*(pow(k,700.)*7.+pow(k,60.)*.10);}
c+=vec3(.06,.055,.05)*smoothstep(-.2,.9,R.y)*(.2+f);gl_FragColor=vec4(c,.05+.45*f*f);}`,
  });
}

export class Trolley {
  constructor(stuff, { lamps, small }) {
    this.group = new T.Group();
    this.stuff = stuff;
    this.lamps = lamps;
    this.small = small;
    this.phase = 'rest';
    this.clock = 0;
    this.times = 0; // how many bangs there have been
    this.frame();
    china(this);
    this.secret();
    this.napkins();
    this.porcelain();
    this.puffs();
  }
  add(g, m, x = 0, y = 0, z = 0, parent = this.group) {
    const o = mesh(g, m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  }

  frame() {
    const { wood, brass, rubber, linen } = this.stuff;
    this.add(box(LONG, 0.03, DEEP, 0.012), wood, 0, TOP, 0);
    this.add(box(LONG - 0.04, 0.024, DEEP - 0.04, 0.01), wood, 0, 0.32, 0);
    const [hx, hz] = [LONG / 2 - 0.03, DEEP / 2 - 0.03];
    const parts = [];
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        parts.push(
          at(can(0.0125, 0.0125, 0.86, 12), x * hx, 0.52, z * hz),
          at(ball(0.021, 14, 10), x * hx, 0.96, z * hz),
        );
        parts.push(
          at(can(0.02, 0.02, 0.03, 12), x * hx, 0.34, z * hz),
          at(can(0.02, 0.02, 0.03, 12), x * hx, TOP, z * hz),
        );
      }
    // a low rail round the top, higher at the back and at the ends
    for (const y of [0.87, 0.93])
      parts.push(at(can(0.0065, 0.0065, 2 * hx, 10), 0, y, -hz, 0, 0, Math.PI / 2));
    for (const x of [-1, 1])
      for (const y of [0.87, 0.93])
        parts.push(at(can(0.0065, 0.0065, 2 * hz, 10), x * hx, y, 0, Math.PI / 2));
    // the bar he pushes
    parts.push(
      pipe(
        [
          V(-hx, 0.5, -hz),
          V(-hx - 0.12, 0.55, -hz),
          V(-hx - 0.15, 0.55, -hz + 0.05),
          V(-hx - 0.15, 0.55, hz - 0.05),
          V(-hx - 0.12, 0.55, hz),
          V(-hx, 0.5, hz),
        ],
        0.012,
        10,
        50,
      ),
    );
    this.add(join(parts), brass);
    this.wheels = [-1, 1].flatMap((x) =>
      [-1, 1].map((z) => {
        const w = new T.Group();
        this.add(at(ring(0.068, 0.016, 28, 10), 0, 0, 0), rubber, 0, 0, 0, w);
        this.add(
          join([
            at(can(0.015, 0.015, 0.04, 12), 0, 0, 0, Math.PI / 2),
            ...[0, 1, 2, 3].map((k) => at(box(0.128, 0.008, 0.008), 0, 0, 0, 0, 0, (k * Math.PI) / 4)),
          ]),
          brass,
          0,
          0,
          0,
          w,
        );
        w.position.set(x * hx, 0.084, z * hz);
        this.group.add(w);
        return w;
      }),
    );
    // a cloth over the lower shelf's edge
    const hem = sheet(90, 10, (u, v) => {
      const x = (u - 0.5) * (LONG - 0.1);
      const d = 1 - v;
      return [
        x,
        0.337 - d * 0.15 + 0.006 * Math.sin(x * 19),
        DEEP / 2 - 0.018 + 0.012 * d * Math.sin(x * 46 + 2 * Math.sin(x * 9)),
      ];
    });
    this.add(hem, linen.clone(), 0, 0, 0).material.side = T.DoubleSide;
    this.add(box(LONG - 0.1, 0.005, DEEP - 0.05), linen, 0, 0.336, 0);
  }

  /* under the dome: the bomb, in front of an orange plate with an ivory rim */
  secret() {
    const { brass } = this.stuff;
    const [x, y, z] = DOME;
    this.cake = new T.Group();
    this.cake.position.set(x, y, z);
    this.group.add(this.cake);
    const stand = new T.MeshPhysicalMaterial({
      color: new T.Color(0.75, 0.71, 0.62),
      roughness: 0.22,
      clearcoat: 1,
    });
    this.add(
      turn(
        [
          [0, 0],
          [0.09, 0],
          [0.09, 0.008],
          [0.03, 0.02],
          [0.024, 0.05],
          [0.175, 0.062],
          [0.178, 0.07],
          [0, 0.07],
        ],
        48,
      ),
      stand,
      0,
      -0.016,
      0,
      this.cake,
    );
    const b = bomb();
    this.bomb = new T.Group();
    const m = painted({ coat: 0.8, key: 'bomb' });
    const S = 0.088;
    this.add(
      join([
        paint(b.body, BRAND.ink, 0.3),
        paint(b.cap, '#22242a', 0.35, 0.4),
        paint(b.crack, BRAND.ivory, 0.6),
        paint(b.fuse, '#8a7350', 0.95),
      ]),
      m,
      0,
      0,
      0,
      this.bomb,
    );
    this.star = new T.MeshStandardMaterial({
      color: new T.Color(BRAND.ivory),
      roughness: 0.5,
      emissive: new T.Color(1, 0.72, 0.4),
      emissiveIntensity: 0.12,
    });
    this.spark = this.add(at(b.star, -b.end.x, -b.end.y, 0), this.star, b.end.x, b.end.y, 0, this.bomb);
    this.bomb.scale.setScalar(S);
    this.bomb.position.set(-0.012, 0.054 + S, 0.03);
    this.bomb.rotation.y = -0.12;
    this.cake.add(this.bomb);
    const plate = new T.Group();
    this.add(
      at(can(0.128, 0.128, 0.008, 56), 0, 0, 0, Math.PI / 2),
      new T.MeshPhysicalMaterial({
        color: new T.Color(BRAND.orange).multiply(new T.Color().setRGB(1, 2.1, 1.6)),
        roughness: 0.3,
        clearcoat: 1,
      }),
      0,
      0,
      0,
      plate,
    );
    this.add(
      ring(0.131, 0.0095, 60, 12),
      new T.MeshPhysicalMaterial({ color: new T.Color(BRAND.ivory), roughness: 0.3, clearcoat: 1 }),
      0,
      0,
      0.002,
      plate,
    );
    plate.position.set(0, 0.185, -0.062);
    plate.rotation.x = -0.1;
    this.cake.add(plate);
    // the dome
    this.lid = new T.Group();
    const R = 0.17;
    const pts = [
      [R + 0.006, 0],
      [R, 0.004],
      [R, 0.17],
    ];
    for (let i = 1; i <= 12; i++)
      pts.push([R * Math.cos((i / 12) * 1.5708), 0.17 + 0.145 * Math.sin((i / 12) * 1.5708)]);
    const g = this.add(turn(pts, 56), crystal(this.lamps), 0, 0, 0, this.lid);
    g.castShadow = g.receiveShadow = false;
    g.renderOrder = 7;
    this.add(
      join([at(ball(0.017, 18, 12), 0, 0.345, 0), at(can(0.009, 0.012, 0.02, 14), 0, 0.325, 0)]),
      brass,
      0,
      0,
      0,
      this.lid,
    );
    this.lid.position.y = 0.055;
    this.cake.add(this.lid);
    this.glow = new T.PointLight(0xffffff, 0, 0, 2);
    this.glow.color.setRGB(1, 0.62, 0.28);
    this.glow.position.set(x + 0.1, y + 0.26, z + 0.12);
    this.group.add(this.glow);
  }

  /* folded napkins that stand up by themselves, one letter stitched on each */
  napkins() {
    const n = tiles.length;
    this.cloths = [];
    this.order = tiles.map((t) => t.i);
    this.open = false; // are the late ones here?
    if (!n) return;
    const wide = Math.min(0.132, (LONG - 0.08) / n);
    const high = Math.min(0.2, wide * 1.5);
    const step = Math.min(wide * 1.06, (LONG - 0.06) / n);
    this.high = high;
    const weave = this.stuff.linen;
    this.cloths = tiles.map((tile, i) => {
      const face = drawn(192, 288, (x, w, h) => {
        x.fillStyle = '#f3ecdf';
        x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgb(120 34 26)';
        x.lineWidth = 3;
        x.setLineDash([9, 5]);
        x.strokeRect(13, 13, w - 26, h + 40);
        x.setLineDash([]);
        // satin stitch: the letter in thread, with the threads showing
        x.font = font(212, 700);
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillStyle = 'rgb(134 32 24)';
        x.fillText(tile.letter, w / 2, h * 0.5);
        x.globalCompositeOperation = 'source-atop';
        x.globalAlpha = 0.16;
        for (let k = -h; k < h; k += 5) {
          x.fillStyle = k % 2 ? '#fff' : '#000';
          x.save();
          x.translate(w / 2, h / 2);
          x.rotate(0.5);
          x.fillRect(-w, k, w * 2, 2);
          x.restore();
        }
      });
      const m = new T.MeshStandardMaterial({ map: face, roughness: 0.95, side: T.DoubleSide });
      // a tent: the front leans back, the sides curl round, and the top is a soft point
      const g = sheet(18, 14, (u, v) => {
        const a = (u - 0.5) * 2;
        const top = 1 - 0.13 * a * a;
        const curl = 0.32 * a * a * wide * (1 - 0.5 * v);
        return [
          a * wide * 0.5 * (1 - 0.13 * v),
          v * high * top,
          wide * 0.32 * (1 - v) - curl * 0.8 + 0.004 * Math.sin(v * 6 + i),
        ];
      });
      const back = sheet(8, 6, (u, v) => [
        (0.5 - u) * wide * 0.8 * (1 - 0.2 * v),
        v * high * 0.97,
        -wide * 0.42 * (1 - v),
      ]);
      const one = new T.Group();
      this.add(g, m, 0, 0, 0, one);
      this.add(back, weave, 0, 0, 0, one).material = this.lined ??= Object.assign(weave.clone(), {
        side: T.DoubleSide,
        onBeforeCompile: weave.onBeforeCompile,
        customProgramCacheKey: weave.customProgramCacheKey,
      });
      this.group.add(one);
      return { one, tile, x: 0, to: 0, y: 0, air: 0, from: 0 };
    });
    this.step1 = step;
    this.line(true);
  }
  // where each one belongs, in the order they stand in now
  line(now = false) {
    const seen = this.order.filter((i) => this.open || !tiles[i].late);
    const all = this.open ? tiles.length : seen.length;
    this.cloths.forEach((c, i) => {
      const k = seen.indexOf(i);
      c.here = k >= 0;
      c.from = c.x;
      if (k >= 0) c.to = (k - (all - 1) / 2) * this.step1;
      if (now) c.x = c.from = c.to;
      c.one.visible = c.here && !this.away;
    });
    if (now) this.put(1);
  }
  put(t) {
    for (const c of this.cloths) {
      c.x = c.from + (c.to - c.from) * smooth(0, 1, clamp(t * 1.2 - 0.05));
      const drop = this.away ? 1 : 0;
      c.one.position.set(c.x, TOP + 0.016 + c.y - drop * 0.3, DEEP / 2 - 0.085);
    }
  }

  /* A collector's plate in a little brass stand, hand painted under the glaze. */
  porcelain() {
    const dish = new T.Group(),
      brass = this.stuff.brass;
    this.dish = dish;
    this.group.add(dish);
    this.design = drawn(384, 384, () => {});
    const front = new T.MeshPhysicalMaterial({
      map: this.design,
      clearcoat: 0.8,
      clearcoatRoughness: 0.19,
      roughness: 0.33,
      emissiveMap: this.design,
      emissive: 0x535156,
    });
    this.add(new T.CircleGeometry(0.219, 72), front, 0, 0, 0.008, dish);
    this.add(at(can(0.223, 0.174, 0.025, 72), 0, 0, -0.006, Math.PI / 2), this.stuff.china, 0, 0, 0, dish);
    this.add(
      join([at(ring(0.221, 0.0062, 72, 8), 0, 0, 0.01), at(ring(0.193, 0.002, 72, 6), 0, 0, 0.01)]),
      brass,
      0,
      0,
      0,
      dish,
    );
    const base = new T.Group();
    this.cradle = base;
    this.group.add(base);
    const wire = [-1, 1].map((i) =>
      pipe(
        [
          V(i * 0.141, 0.064, 0.132),
          V(i * 0.112, 0.033, 0.096),
          V(i * 0.11, 0.026, -0.017),
          V(i * 0.081, 0.214, -0.015),
        ],
        0.007,
        8,
        12,
      ),
    );
    this.add(join(wire), brass, 0, TOP, 0, base);
    this.roll(0);
  }
  roll(way) {
    this.spin = way;
    this.timePlaced = performance.now();
    this.tilt(way);
  }
  tilt(a) {
    const arc = this.motion === 'orbit' ? 1 : 0;
    const drop = this.motion === 'pour' ? 1 : 0;
    const slide = this.motion === 'attract' ? 1 : 0;
    this.dish.rotation.set(-0.12 + drop * 0.48 * a, a * 1.58, a * (1.05 + arc * 1.6));
    this.dish.position.set(
      a * (0.05 + 0.16 * slide),
      TOP + 0.256 + Math.abs(a) * (0.086 + 0.14 * drop + 0.11 * arc),
      0.054,
    );
  }
  /* flour and smoke: soft balls that swell, drift up and thin out */
  puffs() {
    const n = this.small ? 40 : 90;
    const a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const k = i / n;
      a.set(
        [
          Math.cos(i * 2.4) * Math.sqrt(k),
          0.25 + 0.75 * ((i * 0.618) % 1),
          Math.sin(i * 2.4) * Math.sqrt(k),
          (i * 0.37) % 1,
        ],
        i * 4,
      );
    }
    const g = new T.InstancedBufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('a', new T.InstancedBufferAttribute(a, 4));
    g.instanceCount = n;
    this.smoke = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uT: { value: 9 } },
      vertexShader:
        'attribute vec4 a;uniform float uT;varying vec2 vQ;varying float vK,vL;void main(){vQ=position.xy;vK=a.w;float t=uT*(.75+.5*a.w);vL=t;float go=1.-exp(-t*2.6);vec3 p=vec3(a.x*.85*go,.1+a.y*.62*go+.10*t,a.z*.5*go);float R=(.05+.26*go+.07*t)*(.6+.7*a.w);float c=cos(a.w*20.+t*.4),s=sin(a.w*20.+t*.4);vQ=mat2(c,s,-s,c)*vQ;vec4 e=modelViewMatrix*vec4(p,1.);e.xy+=position.xy*R;gl_Position=projectionMatrix*e;}',
      fragmentShader:
        'varying vec2 vQ;varying float vK,vL;void main(){float r=length(vQ)*(1.+.16*sin(atan(vQ.y,vQ.x)*5.+vK*30.));if(r>1.)discard;float a=pow(1.-r,1.4)*smoothstep(3.2,.5,vL)*smoothstep(0.,.05,vL)*.42;vec3 c=mix(vec3(.95,.55,.22),vec3(.52,.42,.32),smoothstep(0.,.45,vL))*(.62+.4*vK);gl_FragColor=vec4(c*.62,a);}',
    });
    const m = new T.Mesh(g, this.smoke);
    m.position.set(DOME[0], DOME[1] + 0.12, DOME[2]);
    m.frustumCulled = false;
    m.renderOrder = 9;
    m.visible = false;
    this.group.add((this.cloud = m));
  }

  /* ---- lift the lid, and see ---- */
  light() {
    if (this.away || this.phase !== 'rest') return false;
    this.phase = 'lift';
    this.clock = 0;
    return true;
  }
  serve(app, calm, way = 1) {
    // Put even a half-open lid back in its seat when the menu changes.
    this.phase = 'rest';
    this.clock = 0;
    this.cloud.visible = false;
    this.glow.intensity = 0;
    this.lid.position.set(0, 0.055, 0);
    this.lid.rotation.z = 0;
    this.bomb.position.y = 0.142;
    this.bomb.scale.setScalar(0.088);
    for (const c of this.cloths) {
      c.y = 0;
      c.one.rotation.z = 0;
    }
    this.away = !app || app !== game || !tiles.length;
    this.cake.visible = !this.away;
    this.line(true);
    this.dish.visible = this.cradle.visible = Boolean(this.away && app);
    if (!this.dish.visible) return;
    this.motion = app.motion;
    const ink = { attract: '#a42520', orbit: '#3b2f92', pour: '#006586' }[this.motion] ?? '#75382d';
    this.design.repaint((x, w, h) => {
      x.save();
      x.fillStyle = '#fff5e7';
      x.fillRect(0, 0, w, h);
      x.translate(w / 2, h / 2);
      x.beginPath();
      x.strokeStyle = ink;
      x.lineWidth = 4;
      for (let i = 0; i < 32; i++) {
        x.moveTo(171, 0);
        x.quadraticCurveTo(190, -17, 182, 0);
        x.quadraticCurveTo(188, 15, 171, 0);
        x.rotate((2 * Math.PI) / 32);
      }
      x.stroke();
      x.fillStyle = '#b88642';
      draw(x, app, 0, 2, 367);
      x.fillStyle = ink;
      draw(x, app, 0, -2, 361);
      x.restore();
    });
    // Keep the painted face legible from the first frame. A tap can give it a full spin.
    this.roll(calm ? 0 : way * 0.43);
  }
  step(dt, { rolled = 0, sound, calm }) {
    for (const w of this.wheels) w.rotation.z -= rolled / 0.084;
    if (this.away) {
      if (this.spin) {
        const t = calm
          ? 1
          : clamp((performance.now() - this.timePlaced) / (Math.abs(this.spin) < 1 ? 460 : 720));
        this.tilt(this.spin * (1 - t) ** 3 * Math.cos(t * 7));
        if (t === 1) this.spin = 0;
      }
      return;
    }
    this.clock += dt;
    const t = this.clock;
    const { lid, bomb: b } = this;
    if (this.phase === 'lift') {
      const k = smooth(0, 0.8, t);
      lid.position.set(-0.05 * k, 0.055 + 0.4 * k, 0.03 * k);
      lid.rotation.z = 0.5 * k;
      if (t > 0.8) {
        this.phase = 'fuse';
        this.clock = 0;
        sound('wick');
      }
    } else if (this.phase === 'fuse') {
      this.star.emissiveIntensity = 2.2 + 1.2 * Math.sin(t * 9);
      this.glow.intensity = 0.05 + 0.02 * Math.sin(t * 11);
      this.spark.rotation.z += dt * 5;
      b.scale.setScalar(0.088 * (1 + 0.03 * smooth(0.8, 2.1, t) * (1 + Math.sin(t * 16))));
      if (t > 2.1) {
        this.phase = 'bang';
        this.clock = 0;
        this.times++;
        if (this.times === 1) this.open = true;
        else this.order = mixed(this.times - 1);
        this.line();
        this.cloud.visible = !calm;
        sound('bang');
        this.onbang?.();
      }
    } else if (this.phase === 'bang') {
      this.smoke.uniforms.uT.value = t;
      this.glow.intensity = 0.9 * Math.exp(-t * 5);
      this.star.emissiveIntensity = 0.12 + 3 * Math.exp(-t * 4);
      b.scale.setScalar(0.088 * (0.2 + 0.8 * smooth(0.9, 1.5, t)));
      b.position.y = 0.142 - 0.09 * (1 - smooth(0.9, 1.5, t));
      // up they go, change places, and come down again
      const k = clamp(t / 1.15);
      for (const c of this.cloths) {
        const late = c.tile.late && this.times === 1;
        c.y = late ? (1 - bounce(k)) * 1.1 : 0.42 * 4 * k * (1 - k) * (0.8 + 0.3 * Math.sin(c.tile.i * 2.1));
        c.one.rotation.z = Math.sin(k * Math.PI * 2 + c.tile.i) * 0.5 * (1 - k);
      }
      this.put(k);
      const down = smooth(2.1, 3.0, t);
      lid.position.set(
        -0.05 * (1 - down),
        0.055 + (0.4 + 0.16 * Math.sin(Math.min(1, t * 1.6) * Math.PI)) * (1 - down),
        0.03 * (1 - down),
      );
      lid.rotation.z = t < 1 ? 0.5 + 6.283 * smooth(0, 1, t) : 0.5 * (1 - down);
      if (t > 3.4) {
        this.phase = 'rest';
        this.cloud.visible = false;
        lid.rotation.z = 0;
      }
    } else {
      this.spark.rotation.z += dt * 0.25;
      this.star.emissiveIntensity = 0.12;
      this.glow.intensity = 0;
    }
  }
}
