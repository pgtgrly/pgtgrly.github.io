/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An app's own sign, bent from one wire and dipped. It is what Fetch comes up with.
import * as T from '../kit/three.min.js';
import { V, at, ball, join, paint, pipe } from '../kit/geo.js';
import { draw, loops, outline } from '../marks.js';
import { back, front, still, H0, u, uSoap, views } from './stage.js';
import { FILM, ROOM, THREAD } from './optics.js';
import { NOISE } from './noise.js';
import { wire } from './wire.js';
import { it } from './state.js';

const SIDE = 128;
const PAD = 8; // round the sign, in the same pixels
// how far each pixel is from the edge of the shape, in parts of its height: below zero is inside
function distances(app, x) {
  x.clearRect(0, 0, SIDE, SIDE);
  draw(x, app, SIDE / 2, SIDE / 2, SIDE - PAD * 2);
  const px = x.getImageData(0, 0, SIDE, SIDE).data;
  // The thread needs only the first few pixels either side of the wire.
  // Two chamfer passes replace a search across every row for every pixel.
  const mask = new Uint8Array(SIDE * SIDE);
  const field = new Float32Array(mask.length).fill(SIDE);
  for (let i = 0; i < mask.length; i++) mask[i] = px[4 * i + 3] > 127;
  for (const dir of [1, -1])
    for (let row = 1; row < SIDE; row++)
      for (let column = 1; column < SIDE - 1; column++) {
        const y = dir === 1 ? row : SIDE - 1 - row;
        const x = dir === 1 ? column : SIDE - 1 - column;
        const i = y * SIDE + x,
          side = i - dir,
          above = i - dir * SIDE;
        field[i] = Math.min(
          field[i],
          mask[side] !== mask[i] ? 0.5 : field[side] + 1,
          mask[above] !== mask[i] ? 0.5 : field[above] + 1,
          field[above - 1] + Math.SQRT2,
          field[above + 1] + Math.SQRT2,
        );
      }
  // Only the rim sees this gradient. In a single filtered byte we can
  // resolve a sixteenth of a pixel out to eight pixels on either side.
  const data = new Uint8Array(mask.length);
  for (let j = 0; j < SIDE; j++)
    for (let i = 0; i < SIDE; i++) {
      const at = (SIDE - 1 - j) * SIDE + i;
      data[j * SIDE + i] = Math.round(127.5 + (mask[at] ? -1 : 1) * Math.min(127.5, 16 * field[at]));
    }
  const t = new T.DataTexture(data, SIDE, SIDE, T.RedFormat, T.UnsignedByteType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export class Mark {
  constructor(size) {
    this.size = size;
    this.bent = new Map();
    this.paper = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE }).getContext(
      '2d',
      { willReadFrequently: true },
    );
    this.grip = V(-0.19, -0.89, 0);
    this.app = null;
    this.steel = new T.Mesh(new T.BufferGeometry(), H0.m);
    this.film = new T.Mesh(
      new T.PlaneGeometry(1 + (PAD * 2) / (SIDE - PAD * 2), 1 + (PAD * 2) / (SIDE - PAD * 2)),
      new T.ShaderMaterial({
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        blending: T.CustomBlending,
        blendSrc: T.OneFactor,
        blendDst: T.OneMinusSrcAlphaFactor,
        uniforms: {
          ...u,
          ...views[2],
          uGain: { value: 6.2 },
          uHue: { value: 0.88 },
          uSoap,
          uEdge: { value: null },
          uTop: { value: 1 },
        },
        vertexShader:
          'varying vec2 v;varying vec3 vN,vW;void main(){v=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader: `uniform sampler2D uSoap,uEdge;uniform float uTop;varying vec2 v;varying vec3 vN,vW;${NOISE}${ROOM}${FILM}${THREAD}
void main(){float d=texture2D(uEdge,v).r-.5;if(d>0.)discard;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);vec2 w=vec2(fb(v*5.+uTime*.16),fb(v.yx*5.-uTime*.13+4.))-.47;float y=clamp((v.y-.5)*uTop+.5,0.,1.),nm=720.*(texture2D(uSoap,v*.42+.24).r*.55+.14)*mix(1.5,.3,y)+14.;vec4 c=film(vW,normalize(N+vec3(w*.10,0.)),V,nm,.03);float g=-d/max(fwidth(d)*2.6,.0001);if(g<1.)c=over(thread(g,N),c);gl_FragColor=c;}`,
      }),
    );
    this.film.renderOrder = 4;
    for (const o of [this.steel, this.film]) {
      o.frustumCulled = false;
      o.visible = false;
      o.scale.setScalar(size);
    }
    back.add(this.steel);
    front.add(this.film);
  }
  // bend it into another app's sign, or put it away
  bend(app, d) {
    this.app = app;
    if (!app) return;
    this.turnAt = performance.now();
    this.dir = d;
    const m = this.film.material.uniforms;
    const shape = outline(app);
    if (!this.bent.has(shape)) {
      if (this.bent.size === 3) {
        const [key, old] = this.bent.entries().next().value;
        this.bent.delete(key);
        old.steel.dispose();
        old.edge.dispose();
      }
      this.bent.set(shape, this.shape(app));
    }
    const { steel, edge } = this.bent.get(shape);
    this.steel.geometry = steel;
    m.uEdge.value = edge;
    m.uHue.value = { attract: 0.26, pour: 0.74, orbit: 1.17 }[app.motion] ?? 0.88;
  }
  shape(app) {
    const all = loops(app, 1.6);
    let foot = [0, 9];
    for (const l of all) for (const p of l) if (p[1] < foot[1]) foot = p;
    // the stem goes from the lowest point down and across to the mouth of whoever holds it
    const stem = [
      V(foot[0], foot[1], 0),
      V(foot[0], foot[1] - 0.065, 0),
      // Sweep round the outside of the cheek so he can see through both eyes.
      V(foot[0] * 0.42 - 0.08, -0.525, 0),
      V(-0.29, -0.59, 0),
      V(-0.33, -0.77, 0),
      V(-0.24, -0.89, 0),
    ];
    const steel = join(
      [
        ...all.map((l) => wire(l, 0.013, true, 8)),
        pipe(stem, 0.014, 8, 26),
        at(ball(0.03, 12, 8), -0.24, -0.89, 0),
      ].map((g) => paint(g, '#c3ccd2', 0.16, 0.9, 26)),
    );
    return { steel, edge: distances(app, this.paper) };
  }
  // mouth: where it is held
  place(mouth, seen) {
    const on = !!this.app && seen;
    this.steel.visible = this.film.visible = on;
    if (!on) return;
    const a = still ? 0 : Math.max(0, 1 - (performance.now() - this.turnAt) / 610);
    const kick = this.dir * a * a;
    const turn = 0.14 * Math.sin(it.t * 0.6) + kick * (this.app.motion === 'attract' ? 0.93 : 0.26);
    const lean = 0.052 * Math.sin(it.t * 0.9 + 1) + kick * (this.app.motion === 'orbit' ? 0.64 : 0.14);
    const tip = this.app.motion === 'pour' ? 0.63 * kick : 0;
    for (const o of [this.steel, this.film]) {
      o.rotation.set(tip, turn, lean, 'YXZ');
      o.position.copy(this.grip).multiplyScalar(-this.size).applyEuler(o.rotation).add(mouth);
    }
    this.film.material.uniforms.uTop.value = it.down;
  }
}
