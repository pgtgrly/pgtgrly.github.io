/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// An app's own sign, bent from one wire and dipped. It is what Fetch comes up with.
import * as T from '../kit/three.min.js';
import { V, at, ball, join, paint, pipe } from '../kit/geo.js';
import { draw, loops } from '../marks.js';
import { back, front, H0, u, uSoap, views } from './stage.js';
import { FILM, ROOM, THREAD } from './optics.js';
import { NOISE } from './noise.js';
import { wire } from './wire.js';
import { it } from './state.js';

const SIDE = 128;
const PAD = 8; // round the sign, in the same pixels
// how far each pixel is from the edge of the shape, in parts of its height: below zero is inside
function distances(app) {
  const c = Object.assign(document.createElement('canvas'), { width: SIDE, height: SIDE });
  const x = c.getContext('2d', { willReadFrequently: true });
  draw(x, app, SIDE / 2, SIDE / 2, SIDE - PAD * 2);
  const px = x.getImageData(0, 0, SIDE, SIDE).data;
  const far = (inside) => {
    const d = new Float32Array(SIDE * SIDE);
    for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 127 === inside ? 0 : 1e6;
    const line = new Float32Array(SIDE);
    for (const [step, row] of [
      [1, SIDE],
      [SIDE, 1],
    ])
      for (let j = 0; j < SIDE; j++) {
        for (let i = 0; i < SIDE; i++) line[i] = d[j * row + i * step];
        for (let i = 0; i < SIDE; i++) {
          let best = 1e6;
          for (let k = 0; k < SIDE; k++) if (line[k] < 1e6) best = Math.min(best, line[k] + (k - i) ** 2);
          d[j * row + i * step] = best;
        }
      }
    return d;
  };
  const out = far(true);
  const inn = far(false);
  const a = new Float32Array(SIDE * SIDE * 4);
  for (let j = 0; j < SIDE; j++)
    for (let i = 0; i < SIDE; i++) {
      const s = (SIDE - 1 - j) * SIDE + i; // the picture has its first row at the top
      a[(j * SIDE + i) * 4] = (Math.sqrt(out[s]) - Math.sqrt(inn[s])) / (SIDE - PAD * 2);
    }
  const t = new T.DataTexture(a, SIDE, SIDE, T.RGBAFormat, T.FloatType);
  t.minFilter = t.magFilter = T.LinearFilter;
  t.needsUpdate = true;
  return t;
}

export class Mark {
  constructor(size) {
    this.size = size;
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
void main(){float d=texture2D(uEdge,v).r;if(d>0.)discard;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);vec2 w=vec2(fb(v*5.+uTime*.16),fb(v.yx*5.-uTime*.13+4.))-.47;float y=clamp((v.y-.5)*uTop+.5,0.,1.),nm=720.*(texture2D(uSoap,v*.42+.24).r*.55+.14)*mix(1.5,.3,y)+14.;vec4 c=film(vW,normalize(N+vec3(w*.10,0.)),V,nm,.03);float g=-d/max(fwidth(d)*2.6,.0001);if(g<1.)c=over(thread(g,N),c);gl_FragColor=c;}`,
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
  bend(app) {
    this.app = app;
    if (!app) return;
    this.steel.geometry.dispose();
    const all = loops(app, 1.6);
    let foot = [0, 9];
    for (const l of all) for (const p of l) if (p[1] < foot[1]) foot = p;
    // the stem goes from the lowest point down and across to the mouth of whoever holds it
    const stem = [
      V(foot[0], foot[1], 0),
      V(foot[0], foot[1] - 0.1, 0),
      V(foot[0] * 0.5 + 0.08, -0.72, 0),
      V(0.22, -0.8, 0),
    ];
    this.grip = V(0.15, -0.8, 0);
    this.steel.geometry = join(
      [
        ...all.map((l) => wire(l, 0.013, true, 8)),
        pipe(stem, 0.014, 8, 26),
        at(ball(0.03, 12, 8), 0.22, -0.8, 0),
      ].map((g) => paint(g, '#c3ccd2', 0.16, 0.9, 26)),
    );
    this.film.material.uniforms.uEdge.value?.dispose();
    this.film.material.uniforms.uEdge.value = distances(app);
  }
  // mouth: where it is held
  place(mouth, seen) {
    const on = !!this.app && seen;
    this.steel.visible = this.film.visible = on;
    if (!on) return;
    const turn = 0.16 * Math.sin(it.t * 0.6);
    const lean = 0.05 * Math.sin(it.t * 0.9 + 1);
    for (const o of [this.steel, this.film]) {
      o.rotation.set(0, turn, lean, 'YXZ');
      o.position.copy(this.grip).multiplyScalar(-this.size).applyEuler(o.rotation).add(mouth);
    }
    this.film.material.uniforms.uTop.value = it.down;
  }
}
