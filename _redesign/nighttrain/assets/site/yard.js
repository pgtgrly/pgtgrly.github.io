/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The sorting yard at night: ten thousand wagons on a hundred tracks under floodlights, and a searchlight that finds the one that is meant.
import * as T from './kit/three.min.js';
import { at, box, can, join } from './kit/geo.js';
import { clamp, rng } from './kit/shape.js';
import { APART, EACH, GROUND, INSTANCE, LONG, LOOP, MAST, NEAR, OUT, ROW, TRACKS, WAGON } from './floods.js';
import { Shunt, free } from './shunt.js';

const KINDS = 4;
const MASTS = 9; // rows of floodlights, one behind the other

/* the shapes: a covered van, a tank, a hopper full of something, a flat one with a box on it, and an engine */
function shapes(small) {
  const frame = () => [
    at(box(13.6, 0.36, 2.3), 0, 1.02, 0),
    ...[-4.6, 4.6].flatMap((x) => [
      at(box(2.9, 0.62, 2.1), x, 0.52, 0),
      ...[-1, 1].map((s) => at(box(0.7, 0.5, 0.5), s * 6.95, 1.1, 0)),
    ]),
  ];
  const n = small ? 8 : 14;
  const roof = new T.ExtrudeGeometry(
    new T.Shape(
      [
        [-1.42, 0],
        [1.42, 0],
        [1.2, 0.34],
        [0.5, 0.56],
        [-0.5, 0.56],
        [-1.2, 0.34],
      ].map((p) => new T.Vector2(...p)),
    ),
    { depth: 13.7, bevelEnabled: false },
  );
  const hop = new T.ExtrudeGeometry(
    new T.Shape(
      [
        [-1.05, 0],
        [1.05, 0],
        [1.42, 0.9],
        [1.42, 2.3],
        [-1.42, 2.3],
        [-1.42, 0.9],
      ].map((p) => new T.Vector2(...p)),
    ),
    { depth: 12.6, bevelEnabled: false },
  );
  const heap = new T.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  return [
    join([...frame(), at(box(13.4, 2.35, 2.72), 0, 2.36, 0), at(roof, -6.85, 3.5, 0, 0, Math.PI / 2, 0)]),
    join([
      ...frame(),
      at(can(1.36, 1.36, 11.9, n), 0, 2.56, 0, 0, 0, Math.PI / 2),
      ...[-1, 1].map((s) => at(new T.SphereGeometry(1.36, n, 6), s * 5.95, 2.56, 0, 0, 0, 0, [0.42, 1, 1])),
      at(can(0.42, 0.42, 0.5, 10), 0, 3.95, 0),
    ]),
    join([
      ...frame(),
      at(hop, -6.3, 1.2, 0, 0, Math.PI / 2, 0),
      ...[-3, 3].map((x) => at(heap.clone(), x, 3.36, 0, 0, 0, 0, [3.2, 0.62, 1.36])),
    ]),
    join([...frame(), at(box(12.4, 2.55, 2.42), 0, 2.5, 0)]),
    join([
      ...frame(),
      at(box(6.4, 1.95, 1.9), 3.45, 2.18, 0),
      at(box(2.2, 1.7, 1.9), -5.6, 2.05, 0),
      at(box(3.1, 2.75, 2.72), -3.2, 2.55, 0),
      at(box(3.4, 0.16, 2.9), -3.2, 3.98, 0),
      at(can(0.2, 0.2, 0.5, 10), 4.4, 3.3, 0),
      ...[-1, 1].map((s) => at(box(13.4, 0.05, 0.05), 0, 2.1, s * 1.25)),
    ]),
  ];
}

/* the same four from far away, where only their outline is left */
function plain() {
  const base = () => at(box(13.8, 0.7, 2.2), 0, 0.85, 0);
  return [
    join([base(), at(box(13.6, 2.4, 2.76), 0, 2.38, 0), at(box(13.6, 0.4, 1.9), 0, 3.78, 0)]),
    join([base(), at(new T.CylinderGeometry(1.36, 1.36, 12.6, 7, 1), 0, 2.56, 0, 0, 0, Math.PI / 2)]),
    join([base(), at(box(12.8, 2.3, 2.7), 0, 2.35, 0), at(box(11.4, 0.36, 1.8), 0, 3.6, 0)]),
    join([base(), at(box(12.4, 2.55, 2.42), 0, 2.5, 0)]),
  ];
}

export class Yard {
  constructor({ small = false, origin }) {
    this.group = new T.Group();
    this.origin = origin;
    this.u = {
      uShift: { value: 0 },
      uOrigin: { value: new T.Vector3(...origin) },
      uFrom: { value: new T.Vector3(0, 30, 0) },
      uAim: { value: new T.Vector3(0, 2, -60) },
      uBeam: { value: 0 },
      uDark: { value: 1 },
      uTime: { value: 0 },
      uHead: { value: [new T.Vector4(), new T.Vector4()] }, // head lamps: along, across, which way, how bright
    };
    this.aim = null; // the wagon that is lit: [along, track]
    this.next = 0.4;
    const all = shapes(small);
    this.shunt = new Shunt(all, this.u);
    this.group.add(
      this.ground(),
      ...this.wagons([...all.slice(0, KINDS), ...plain()], small ? 17 : 22),
      this.shunt.group,
      ...this.masts(),
      this.beam(),
    );
    this.group.traverse((o) => (o.frustumCulled = false));
    this.arrive(80);
  }
  /* out of the tunnel: the next slanting track is just ahead. at: how far ahead of us the story begins, in metres */
  arrive(at) {
    this.start = at;
    this.far = at + 8 - OUT.x;
    this.shunt.start(0);
    this.clock = 0;
  }

  // close: up to which track they are worth all their details
  wagons(all, close) {
    const r = rng(71);
    const lists = Array.from({ length: KINDS * 2 }, () => []);
    let kind = 0;
    for (let j = 0; j < TRACKS; j++)
      for (let i = 0; i < EACH; i++) {
        // they stand in groups, as they were sorted
        if (r() < 0.16 || !i) kind = [0, 0, 0, 1, 2, 2, 3, 3][Math.floor(r() * 8)];
        const one = [i * LONG, -NEAR - j * APART, kind + r() * 0.98, r()];
        if (free(one[0], j)) lists[kind + (j > close ? KINDS : 0)].push(...one);
      }
    const m = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: `${INSTANCE}void main(){place(position,normal);}`,
      fragmentShader: WAGON,
    });
    return all.map((g, k) => {
      const h = new T.InstancedBufferGeometry();
      for (const name of ['position', 'normal']) h.setAttribute(name, g.attributes[name]);
      h.setIndex(g.index);
      h.setAttribute('a', new T.InstancedBufferAttribute(new Float32Array(lists[k]), 4));
      h.instanceCount = lists[k].length / 4;
      return new T.Mesh(h, m);
    });
  }

  ground() {
    const [ox, oy, oz] = this.origin;
    const deep = NEAR + TRACKS * APART + 500;
    const g = new T.PlaneGeometry(2400, deep);
    g.rotateX(-Math.PI / 2);
    g.translate(420, 0, -deep / 2 + 16);
    return new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: `uniform float uShift;varying vec3 vP,vE;void main(){vP=position-vec3(uShift,0.,0.);vec3 w=position+vec3(${ox},${oy},${oz});vE=w-cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
        fragmentShader: GROUND,
      }),
    );
  }

  /* the floodlights: thin towers, and the light round their heads in the cold air */
  masts() {
    const at4 = [];
    for (let j = 1; j <= MASTS; j++)
      for (let i = 0; i < ROW; i++) at4.push(i * MAST[0], -j * MAST[1], 0, i + j * ROW);
    const a = new T.InstancedBufferAttribute(new Float32Array(at4), 4);
    const make = (g) => {
      const h = new T.InstancedBufferGeometry();
      h.setAttribute('position', g.attributes.position);
      h.setAttribute('normal', g.attributes.normal);
      h.setIndex(g.index);
      h.setAttribute('a', a);
      h.instanceCount = at4.length / 4;
      return h;
    };
    const H = MAST[2];
    const poles = new T.Mesh(
      make(
        join([
          at(can(0.09, 0.26, H, 6), 0, H / 2, 0),
          at(box(3.4, 0.24, 0.3), 0, H + 0.1, 0),
          at(box(2.2, 0.2, 1.4), 0, H - 1.1, 0),
        ]),
      ),
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader: `${INSTANCE}void main(){place(position,normal);}`,
        fragmentShader: 'uniform float uDark;void main(){gl_FragColor=vec4(vec3(.010,.012,.016)*uDark,1.);}',
      }),
    );
    const quad = new T.PlaneGeometry(2, 2);
    const glow = new T.Mesh(
      make(quad),
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `attribute vec4 a;uniform float uShift;uniform vec3 uOrigin;varying vec2 vQ;varying float vW,vS;float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vQ=position.xy;vec2 k=vec2(mod(a.w,${ROW.toFixed(1)}),-floor(a.w/${ROW.toFixed(1)}));vW=step(.5,h21(k+3.));float x=mod(a.x+uShift+${(LOOP * 0.35).toFixed(1)},${LOOP.toFixed(1)})-${(LOOP * 0.35).toFixed(1)};vec4 e=viewMatrix*vec4(vec3(x,${H.toFixed(1)},a.y)+uOrigin,1.);float R=15.+.020*-e.z;vS=R;e.xy+=position.xy*R;gl_Position=projectionMatrix*e;}`,
        fragmentShader:
          'varying vec2 vQ;varying float vW,vS;uniform float uDark;void main(){float r=length(vQ);if(r>1.)discard;vec2 q=vQ*vS;float lamps=0.;for(int i=0;i<4;i++)lamps+=smoothstep(.42,.12,length(q-vec2(float(i)*.95-1.42,0.)));vec3 c=mix(vec3(.80,.91,1.),vec3(1.,.62,.27),vW);float halo=pow(1.-r,3.)*.085+exp(-r*r*46.)*.20;gl_FragColor=vec4(c*(halo+lamps*13.)*uDark,1.);}',
      }),
    );
    return [poles, glow];
  }

  /* the searchlight, as the haze shows it */
  beam() {
    const g = new T.CylinderGeometry(1, 0.04, 1, 40, 1, true);
    g.translate(0, 0.5, 0);
    return (this.cone = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        vertexShader:
          'varying vec3 vN,vV;varying float vY;void main(){vY=position.y;vec4 e=modelViewMatrix*vec4(position,1.);vV=normalize(e.xyz);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*e;}',
        fragmentShader:
          'varying vec3 vN,vV;varying float vY;uniform float uBeam,uDark;void main(){float f=pow(abs(dot(normalize(vN),vV)),2.4);gl_FragColor=vec4(vec3(1.,.90,.72)*f*uBeam*uDark*(.030+.16*pow(1.-vY,2.5)),1.);}',
      }),
    ));
  }

  /* the wagon under a ray, as [along, track], or nothing */
  under(ray) {
    const { origin: o, direction: d } = ray;
    const [ox, oy, oz] = this.origin;
    if (d.y > -1e-3) return null;
    const t = (oy + 2.4 - o.y) / d.y;
    const [x, z] = [o.x + d.x * t - ox - this.u.uShift.value, o.z + d.z * t - oz];
    const track = Math.round((z + NEAR) / -APART);
    if (track < 0 || track >= TRACKS || t > 900) return null;
    return [((Math.round(x / LONG) % EACH) + EACH) % EACH, track];
  }
  light(wagon) {
    if (this.aim && wagon[0] === this.aim[0] && wagon[1] === this.aim[1]) return false;
    this.aim = wagon;
    this.next = 7;
    return true;
  }
  /* where a wagon is now, seen from the yard's corner */
  where([i, j], y = 2.2) {
    const back = LOOP * 0.35;
    const x = ((((i * LONG + this.u.uShift.value + back) % LOOP) + LOOP) % LOOP) - back;
    return new T.Vector3(x, y, -NEAR - j * APART);
  }

  /* returns what can be heard */
  step(dt, moved, dark) {
    const { u, shunt, r = (this.r = rng(5)) } = this;
    this.far -= moved;
    u.uShift.value = this.far % LOOP;
    u.uDark.value = 1 - dark;
    u.uTime.value += dt;
    // `stay`: nothing moves in the yard but the light, for somebody who asked for that
    const left = shunt.watch(this.far, this.start);
    const heard = this.stay ? '' : shunt.step(dt, left);
    if (!this.stay) this.clock += dt;
    shunt.show(this.clock);
    // whoever turns the light has found the one that has to go, and stays with it until it is there. A visitor can borrow it
    const { story } = shunt;
    this.next = heard === 'found' ? 0 : Math.max(0, this.next - dt);
    const busy = !this.next && story.time >= 0 && (story.met < 0 || story.time < story.met + 1.2);
    // left alone, it looks for others, far out
    if (!busy && (!this.next || !this.aim)) {
      const track = 10 + Math.floor(r() * 14);
      const x = (NEAR + track * APART) * (0.45 + 0.75 * r());
      this.aim = [((Math.round((x - u.uShift.value) / LONG) % EACH) + EACH) % EACH, track];
      this.next = 5 + 3 * r();
    }
    const back = LOOP * 0.35;
    const seen = (x) => ((((x + this.far + back) % LOOP) + LOOP) % LOOP) - back;
    const to = busy ? new T.Vector3(seen(story.x), 2.4, shunt.path().z) : this.where(this.aim);
    if (!busy && to.x < -to.z * 0.12) this.next = Math.min(this.next, 0.3);
    // the beam swings over, and holds on to it while we go past
    this.now ??= to.clone();
    this.now.x -= moved;
    this.now.lerp(to, 1 - Math.exp(-dt * 6));
    const mast = new T.Vector3(
      Math.round((this.now.x - u.uShift.value) / MAST[0]) * MAST[0] + u.uShift.value,
      MAST[2] - 0.6,
      Math.min(-1, Math.round(this.now.z / MAST[1] - 0.5)) * MAST[1],
    );
    if (!this.mast || mast.distanceTo(this.mast) > 20) this.swap = 0.25;
    this.mast = mast;
    this.swap = Math.max(0, (this.swap ?? 0) - dt);
    u.uBeam.value += ((this.swap > 0 ? 0 : 1) - u.uBeam.value) * (1 - Math.exp(-dt * 9));
    const x = busy ? ((story.x % LOOP) + LOOP) % LOOP : this.aim[0] * LONG; // where the wagon is in its own yard
    u.uFrom.value.copy(mast).setX(x + mast.x - to.x);
    u.uAim.value.copy(this.now).setX(x + this.now.x - to.x);
    const [ox, oy, oz] = this.origin;
    const d = this.now.clone().sub(mast);
    this.cone.position.copy(mast).add(new T.Vector3(ox, oy, oz));
    this.cone.scale.set(6.6, d.length(), 6.6);
    this.cone.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
    this.near = clamp(1 - to.distanceTo(this.now) / 12);
    return heard;
  }
}
