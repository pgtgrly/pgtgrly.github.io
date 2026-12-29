/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Botch and Fetch, put together from cast pieces of wax: Botch has a wick for an antenna, and Fetch one for a tail.
import * as T from './kit/three.min.js';
import { material } from './light.js';
import { ease } from './page.js';
import { pillar } from './wax/matter.js';

const CELL = 0.021;
const GLASS = `uniform vec4 uEye;uniform vec2 uLook;uniform float uTwo;varying vec2 vQ;
float round1(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){vec3 p=vP,v=normalize(cameraPosition-p),n=normalize(vN);vec2 q=vQ;q.x=abs(q.x-uLook.x)-uEye.x;q.y-=uLook.y+uEye.y;
 // eyes: tall when awake, a line when they blink, an arch when he is glad
 float open=max(uEye.z,.08);float d=round1(q,vec2(uTwo*.30,uTwo*open),uTwo*.12);float glad=abs(length(q+vec2(0.,uTwo*.55))-uTwo*.8)-uTwo*.17;glad=max(glad,-(q.y+uTwo*.1));d=mix(d,glad,uEye.w);
 float in1=smoothstep(.006,-.006,d);vec3 o=vec3(.006,.008,.011)+gleam(p,n,v,.16,.05)*1.4+uDay*.10*(.5+.5*n.y);o+=vec3(.55,1.,.62)*(in1*1.15+.055*exp(-max(d,0.)*16.));
 gl_FragColor=vec4(o,1.);}`;
const GLASS_VERT = `varying vec3 vP,vN;varying float vUnder;varying vec2 vQ;uniform float uUnder;void main(){vQ=position.xy;vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;vN=normalize(mat3(modelMatrix)*normalize(vec3(position.xy*.8,1.)));vUnder=p.y-uUnder;gl_Position=projectionMatrix*viewMatrix*p;}`;

function pane(w, h, r) {
  const s = new T.Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h).absarc(w - r, -h + r, r, -Math.PI / 2, 0);
  s.lineTo(w, h - r).absarc(w - r, h - r, r, 0, Math.PI / 2);
  s.lineTo(-w + r, h).absarc(-w + r, h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-w, -h + r).absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5);
  return new T.ShapeGeometry(s, 8);
}

/* A joint is a group; a piece hangs on a joint. `at` counts from the joint above it. */
const BOTCH = {
  hip: { at: [0, 0.19, 0], piece: 'botch.body' },
  head: { on: 'hip', at: [0, 0.46, 0], piece: 'botch.head' },
  armL: { on: 'hip', at: [-0.235, 0.33, 0.02], piece: 'botch.arm' },
  armR: { on: 'hip', at: [0.235, 0.33, 0.02], piece: 'botch.arm' },
  footL: { at: [-0.12, 0.2, 0], piece: 'botch.foot' },
  footR: { at: [0.12, 0.2, 0], piece: 'botch.foot' },
};
const FETCH = {
  back: { at: [0, 0.44, 0], piece: 'fetch.body', tint: 'ivory' },
  head: { on: 'back', at: [0, 0.2, 0.4], piece: 'fetch.head', tint: 'ivory' },
  nose: { on: 'head', at: [0, 0.0, 0.375], piece: 'fetch.nose', tint: 'ink' },
  earL: { on: 'head', at: [-0.2, 0.17, -0.03], piece: 'fetch.ear', tint: 'teal' },
  earR: { on: 'head', at: [0.2, 0.17, -0.03], piece: 'fetch.ear', tint: 'teal' },
  collar: { on: 'back', at: [0, 0.075, 0.28], turn: [0.95, 0, 0], piece: 'fetch.collar', tint: 'honey' },
  tail: { on: 'back', at: [0, 0.07, -0.4], piece: 'fetch.tail', tint: 'teal' },
  legA: { at: [-0.1, 0.4, 0.2], piece: 'fetch.leg', tint: 'teal' },
  legB: { at: [0.1, 0.4, 0.2], piece: 'fetch.leg', tint: 'ivory' },
  legC: { at: [-0.1, 0.4, -0.28], piece: 'fetch.leg', tint: 'ivory' },
  legD: { at: [0.1, 0.4, -0.28], piece: 'fetch.leg', tint: 'teal' },
};
const FIZZ = {
  body: { at: [0, 0, 0], piece: 'fizz.body', tint: 'ink' },
  front: { on: 'body', at: [0, 0, 0], piece: 'fizz.front', tint: 'ivory' },
  beak: { on: 'body', at: [0, 0, 0], piece: 'fizz.beak', tint: 'honey' },
};

class Puppet {
  constructor(world, name, joints, { tint = 'honey' } = {}) {
    Object.assign(this, { world, name, group: new T.Group(), lumps: [], mats: [] });
    const cast = {};
    for (const [id, j] of Object.entries(joints)) {
      const g = (this[id] = new T.Group());
      g.position.set(...j.at);
      if (j.turn) g.rotation.set(...j.turn);
      (j.on ? this[j.on] : this.group).add(g);
      const key = `${j.piece} ${j.tint ?? tint}`;
      let c = cast[key];
      if (!c) {
        c = cast[key] = pillar(
          world,
          `${name} ${key}`,
          { name: j.piece, cell: CELL, seed: 3 },
          { kind: 'figure', tint: j.tint ?? tint, glow: 0.8, rough: 0.36 },
        );
        this.lumps.push(c.lump);
        this.mats.push(c.mat);
      }
      const m = new T.Mesh(c.lump.geo, c.mat);
      m.frustumCulled = false;
      g.add(m);
      this[`${id}Rest`] = { y: g.position.y, turn: g.rotation.clone() };
    }
    this.v = new T.Vector3();
  }
  face(on, size, at, eyes, turn = 0) {
    this.own = {
      uEye: { value: new T.Vector4(eyes.apart, eyes.up, 1, 0) },
      uLook: { value: new T.Vector2() },
      uTwo: { value: eyes.tall },
    };
    const m = new T.Mesh(pane(...size), material(GLASS, { uniforms: this.own, vert: GLASS_VERT }));
    m.position.set(...at);
    m.rotation.x = turn;
    on.add(m);
    Object.assign(this, { look: [0, 0], blink: 0, glad: 0, next: 2 });
  }
  // the eyes look at something, blink now and then, and laugh
  see(dt, time, look, glad) {
    this.look = this.look.map((v, k) => ease(v, look[k], dt, 8));
    this.glad = ease(this.glad, glad ? 1 : 0, dt, 12);
    if (time > this.next) {
      this.blink = 1;
      this.next = time + 1.6 + 3.4 * ((time * 7.13) % 1);
    }
    this.blink = Math.max(0, this.blink - dt * 7);
    const { uEye, uLook } = this.own;
    uEye.value.z = 1 - Math.sin(Math.min(1, this.blink) * Math.PI);
    uEye.value.w = this.glad;
    uLook.value.set(...this.look);
  }
  show(on, next) {
    // Show a whole puppet, even after a jump straight to the studio.
    this.group.visible = on && this.lumps.every((l) => l.has !== null);
    for (const l of this.lumps) {
      l.on = on;
      l.ahead = next && !on;
    }
  }
  // a place on one of its joints, on the whole scene
  where(joint, x, y, z) {
    return joint.localToWorld(this.v.set(x, y, z));
  }
  // its own flame shines into it
  glow(f, much) {
    for (const m of this.mats) m.own.uWick.value[0].set(f.x, f.y - 0.05, f.z, much * f.lit);
  }
}

export class Botch extends Puppet {
  constructor(world) {
    super(world, 'botch', BOTCH);
    this.face(this.head, [0.255, 0.17, 0.07], [0, 0.285, 0.252], { apart: 0.105, up: 0.0, tall: 0.088 });
  }
  wick() {
    return this.where(this.head, -0.12, 0.7, 0);
  }
}
export class Fetch extends Puppet {
  constructor(world) {
    super(world, 'fetch', FETCH, { tint: 'ivory' });
    this.face(
      this.head,
      [0.135, 0.075, 0.045],
      [0, 0.125, 0.187],
      { apart: 0.062, up: 0.0, tall: 0.05 },
      -0.06,
    );
  }
  wick() {
    return this.where(this.tail, 0, 0.41, -0.15);
  }
}
export class Fizz extends Puppet {
  constructor(world) {
    super(world, 'fizz', FIZZ, { tint: 'ink' });
    const dot = new T.SphereGeometry(0.021, 14, 10);
    const m = material(
      'void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);gl_FragColor=vec4(vec3(.01)+gleam(vP,n,v,.14,.06)*2.,1.);}',
    );
    for (const s of [-1, 1]) {
      const e = new T.Mesh(dot, m);
      e.position.set(s * 0.068, 0.55, 0.172);
      this.body.add(e);
    }
  }
}
