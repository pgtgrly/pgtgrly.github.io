/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What moves in the sorting yard: one wagon is found, rolls out by itself over the slanting track, runs up to a train and becomes its last wagon, and the train leaves. Meanwhile an engine goes about its work with its lamp on.
import * as T from './kit/three.min.js';
import { FULL, INSTANCE, LONG, LOOP, OUT, WAGON, across } from './floods.js';

const PLACES = 16; // of each kind of wagon
const TRAIN = [3, 0, 2, 0, 1, 3, 0, 4]; // the kinds in the train that waits, from its tail to its engine
const MINE = 0.675; // the found one is a covered van, painted orange
const GAP = 34; // metres from the end of the slanting track to the tail of the train
const HOLD = 2.4; // seconds the light stays on it before it goes
const ROLL = 8.6; // metres in a second
const SOON = 90; // metres before its place where a story takes over from the last one
const SHUNT = 1; // the track the engine is on

const ease = (t) => t * t * (3 - 2 * t);
const wrap = (x) => ((x % LOOP) + LOOP) % LOOP;

export class Shunt {
  /* shapes: one for each kind of wagon, the last is the engine. u: what the whole yard shares */
  constructor(shapes, u) {
    this.u = u;
    this.group = new T.Group();
    const m = new T.ShaderMaterial({
      uniforms: u,
      defines: { TURNS: 1 },
      vertexShader: `${INSTANCE}void main(){place(position,normal);}`,
      fragmentShader: WAGON,
    });
    this.sets = shapes.map((g) => {
      const h = new T.InstancedBufferGeometry();
      for (const name of ['position', 'normal']) h.setAttribute(name, g.attributes[name]);
      h.setIndex(g.index);
      const [a, more] = [4, 2].map((n) => {
        const b = new T.InstancedBufferAttribute(new Float32Array(PLACES * n), n);
        b.setUsage(T.DynamicDrawUsage ?? 35048);
        return b;
      });
      h.setAttribute('a', a);
      h.setAttribute('more', more);
      this.group.add(new T.Mesh(h, m));
      return { h, a, more, n: 0 };
    });
    this.lamps = this.glow();
    this.group.add(this.lamps);
    this.far = 0; // how far the yard has gone by
    this.start(0);
  }
  /* what a head lamp looks like from the side: a small sun and its haze */
  glow() {
    return new T.Mesh(
      (() => {
        const g = new T.InstancedBufferGeometry();
        const q = new T.PlaneGeometry(2, 2);
        g.setAttribute('position', q.attributes.position);
        g.setIndex(q.index);
        g.setAttribute('which', new T.InstancedBufferAttribute(new Float32Array([0, 1]), 1));
        g.instanceCount = 2;
        return g;
      })(),
      new T.ShaderMaterial({
        uniforms: this.u,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: `attribute float which;uniform vec4 uHead[2];uniform float uShift;uniform vec3 uOrigin;varying vec2 vQ;varying float vW;
void main(){vQ=position.xy;vec4 h=which<.5?uHead[0]:uHead[1];float x=mod(h.x+uShift+${(LOOP * 0.35).toFixed(1)},${LOOP.toFixed(1)})-${(LOOP * 0.35).toFixed(1)};vec3 p=vec3(x+h.z*.3,2.6,h.y)+uOrigin;vec3 to=normalize(cameraPosition-p);vW=h.w*(.35+.65*smoothstep(-.3,.6,to.x*h.z));vec4 e=viewMatrix*vec4(p+to*1.6,1.);e.xy+=position.xy*5.5;gl_Position=h.w>0.?projectionMatrix*e:vec4(2.,2.,2.,1.);}`,
        fragmentShader:
          'varying vec2 vQ;varying float vW;uniform float uDark;void main(){float r=length(vQ);if(r>1.)discard;gl_FragColor=vec4(vec3(1.,.84,.58)*vW*uDark*(pow(1.-r,3.)*.22+exp(-r*r*160.)*4.),1.);}',
      }),
    );
  }

  /* ---- the story. All its places are metres in the yard, along the tracks ---- */
  // n: which slanting track it happens on
  start(n) {
    this.n = n;
    this.story = this.new(n);
    this.then = this.new(n + 2); // the next one stands ready, far ahead
  }
  new(n) {
    const x = OUT.x + n * OUT.every;
    return { x0: x, x, v: 0, time: -1, met: -1, tail: x + OUT.long + GAP, off: 0, pull: 0 };
  }
  // far: how far the yard has gone by. at: how far ahead of us the wagon should be when it is found
  watch(far, at) {
    this.far = far;
    const next = Math.floor((at + SOON - far - OUT.x) / OUT.every);
    // every second one, so that a train that has left is out of sight before the next one is ready
    const even = next - (((next % 2) + 2) % 2);
    if (even !== this.n) this.start(even);
    return this.story.x0 + far - at;
  }
  path(s = this.story) {
    const t = Math.min(1, Math.max(0, (s.x - s.x0) / OUT.long));
    const [from, to] = [across(OUT.from), across(OUT.to)];
    return { z: from + (to - from) * ease(t), turn: -Math.atan((6 * t * (1 - t) * (to - from)) / OUT.long) };
  }
  /* seen: how many metres are left until it begins. Returns what can be heard: 'found', 'joined', 'leaves' */
  step(dt, seen) {
    const s = this.story;
    let heard = '';
    if (s.time < 0 && seen > 0) return heard;
    if (s.time < 0) heard = 'found';
    s.time = Math.max(0, s.time) + dt;
    if (s.time < HOLD) return heard;
    if (s.met < 0) {
      const left = s.tail - LONG - s.x;
      const want = left < 14 ? 2 + left * 0.42 : ROLL;
      s.v += Math.sign(want - s.v) * Math.min(Math.abs(want - s.v), dt * 2.4);
      s.x += s.v * dt;
      if (s.x >= s.tail - LONG) {
        s.x = s.tail - LONG;
        s.met = s.time;
        heard = 'joined';
      }
    } else if (s.time > s.met + 2.2) {
      if (!s.pull) heard = 'leaves';
      s.pull = Math.min(24, s.pull + dt * 1);
      s.off += s.pull * dt;
    }
    return heard;
  }

  /* ---- put everything where it is ---- */
  put(kind, x, track, paint, seed = 0.5, turn = 0, lamp = 0, z = across(track)) {
    const set = this.sets[kind];
    if (set.n >= PLACES) return;
    set.a.setXYZW(set.n, x, z, kind + paint, seed);
    set.more.setXY(set.n++, turn, lamp);
  }
  show(time) {
    for (const set of this.sets) set.n = 0;
    const lead = this.tell(this.story);
    this.tell(this.then);
    // and the engine at work: it comes towards us with two wagons behind it
    const x = this.near(time);
    this.put(4, x, SHUNT, 0.4, 0.5, Math.PI, 0);
    this.put(2, x + LONG, SHUNT, 0.35, 0.3);
    this.put(1, x + LONG * 2, SHUNT, 0.2, 0.99);
    const head = this.u.uHead.value;
    head[0].set(lead.x, across(OUT.to), 1, lead.power);
    head[1].set(x - 7, across(SHUNT), -1, 1);
    for (const set of this.sets) {
      set.h.instanceCount = set.n;
      set.a.needsUpdate = set.more.needsUpdate = true;
    }
  }
  /* the wagon and the train of one story. Returns the head lamp of the train */
  tell(s) {
    const base = wrap(s.x0) - s.x0; // yard metres, all in one loop
    const { z, turn } = this.path(s);
    const joined = s.met >= 0;
    const ready = (k) => (joined ? Math.min(1, Math.max(0, (s.time - s.met - 0.25 - k * 0.13) * 6)) : 0);
    this.put(
      0,
      s.x + s.off + base,
      0,
      MINE,
      joined ? 0.99 : 0.5,
      turn,
      joined ? ready(0) : s.time > 0.9 ? 1 : 0,
      z,
    );
    // the train gives a little when it is met
    TRAIN.forEach((kind, k) => {
      const t = joined ? s.time - s.met - k * 0.1 : -1;
      const give = t > 0 ? 0.42 * Math.exp(-t * 2.2) * Math.sin(Math.min(t * 5, 3.14)) : 0;
      const x = s.tail + k * LONG + s.off + give + base;
      this.put(kind, x, OUT.to, (0.13 + k * 0.29) % 0.95, !joined && !k ? 0.99 : 0.4, 0, ready(k + 1));
    });
    return {
      x: s.tail + (TRAIN.length - 1) * LONG + s.off + base + 7,
      power: 0.25 + 0.75 * ready(TRAIN.length),
    };
  }
  // the engine: seen from the seat it comes round every forty seconds or so
  near(time) {
    const seen = (((190 + this.far - 4.5 * time) % 530) + 530) % 530;
    return wrap(seen - 110 - this.far);
  }
}

/* is there room for a wagon that stays where it is? The slanting track, the train's track and the engine's are kept free */
export function free(x, track) {
  if (track > FULL) return true;
  const along = (((x - OUT.x) % OUT.every) + OUT.every) % OUT.every; // metres past the beginning of a slanting track
  if (track === FULL) return along > OUT.long + 20 && along < OUT.every - 4;
  if (track === OUT.to || track === SHUNT || track === 0) return false;
  return along > OUT.long + 40 && along < OUT.every - 40 && track > 1;
}
