/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Where the card stands: a wire rack in the window of a gift shop, with real sun on it. Nothing here is printed,
// so everything here leaves alpha at 0 and the press lets it through.
import * as T from './kit/three.min.js';
import { geo, join, pipe } from './kit/geo.js';
import { air } from './paint.js';

const behind = () =>
  new T.ShaderMaterial({
    depthWrite: false,
    uniforms: { ...air, uTilt: { value: new T.Vector2() } },
    vertexShader:
      'varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D tBrush; varying vec2 vP;
      float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float slab(vec2 p, vec2 a, vec2 b, float s) { vec2 q = smoothstep(a - s, a + s, p) * (1. - smoothstep(b - s, b + s, p)); return q.x * q.y; }
      void main() { vec2 p = vP / 100.; // the shop, far out of focus: shelves of things nobody needs
        vec3 c = mix(vec3(.80, .62, .43), vec3(.93, .82, .62), smoothstep(-1.4, 1.4, p.y - p.x * .3));
        for (int i = -3; i < 4; i++) { float y = float(i) * .62 + .1; c = mix(c, vec3(.42, .26, .18), slab(p, vec2(-4., y), vec2(4., y + .07), .05) * .75);
          for (int k = -5; k < 6; k++) { float s = h(vec2(float(i), float(k))), x = float(k) * .44 + s * .2; vec3 t = s < .2 ? vec3(.86, .36, .28) : s < .4 ? vec3(.20, .52, .53) : s < .6 ? vec3(.97, .85, .55) : s < .8 ? vec3(.66, .84, .74) : vec3(.98, .93, .84);
            c = mix(c, t, slab(p, vec2(x, y + .08), vec2(x + .16 + s * .16, y + .24 + .24 * h(vec2(s, 2.))), .055) * .85); } }
        // the sun through the panes
        float a = p.x * .82 + p.y * .57; float sun = slab(vec2(a, p.y), vec2(-1.2, -9.), vec2(-.32, 9.), .1) + slab(vec2(a, p.y), vec2(-.2, -9.), vec2(.72, 9.), .1);
        c *= mix(vec3(.62, .60, .68), vec3(1.16, 1.08, .92), sun);
        for (int k = 0; k < 14; k++) { vec2 q = vec2(h(vec2(float(k), 3.)) * 3.6 - 1.8, h(vec2(float(k), 9.)) * 2.4 - 1.2); float r = .05 + .05 * h(vec2(float(k), 5.)), d = length(p - q); c += vec3(1., .93, .78) * .16 * smoothstep(r, r - .02, d) * (.6 + .4 * smoothstep(r - .03, r, d)); }
        gl_FragColor = vec4(c, 0.); }`,
  });
const chrome = () =>
  new T.ShaderMaterial({
    uniforms: air,
    vertexShader:
      'varying vec3 vN, vP; void main() { vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vN, vP;
      vec3 room(vec3 d) { float a = atan(d.x, d.z), h = d.y;
        vec3 c = mix(vec3(.30, .20, .16), vec3(.72, .58, .44), smoothstep(-.5, .7, h));
        c = mix(c, vec3(.06, .05, .07), smoothstep(.0, -.12, h) * smoothstep(-.6, -.2, h) * .8);
        float w = smoothstep(.2, .32, abs(fract(a * 1.4) - .5) ) * smoothstep(-2.2, -1.9, a) * (1. - smoothstep(-.2, .1, a)) * smoothstep(-.1, .05, h);
        return mix(c, vec3(1.5, 1.42, 1.25), w); }
      void main() { vec3 n = normalize(vN), v = normalize(cameraPosition - vP), r = reflect(-v, n);
        vec3 c = room(r) * .92 + vec3(1.3, 1.2, 1.) * pow(max(dot(r, normalize(vec3(-.55, .6, .6))), 0.), 90.);
        gl_FragColor = vec4(min(c, 1.), 0.); }`,
  });

export function rack(s) {
  const group = new T.Group(),
    back = new T.Mesh(new T.PlaneGeometry(900, 700), behind());
  back.position.z = -150;
  back.renderOrder = -5;
  const w = s.w / 2,
    h = s.h / 2,
    wire = (pts, r = 0.62) => pipe(pts, r, 10, pts.length * 7),
    list = [];
  for (const k of [-1, 1]) {
    const x = k * (w * 0.62);
    // the two hooks that hold the card
    list.push(
      wire([
        [x, h * 3, -11],
        [x, 0, -11],
        [x, -h - 4, -11],
        [x, -h - 6.4, -8],
        [x, -h - 5.6, 1.4],
        [x, -h - 1.4, 2.4],
        [x, -h + 1.4, 2.4],
      ]),
    );
    list.push(
      wire([
        [x, -h - 6, -11],
        [x, -h * 3, -11],
      ]),
    );
    list.push(
      wire(
        [
          [k * (w + 9), h * 3, -13],
          [k * (w + 9), -h * 3, -13],
        ],
        0.9,
      ),
    );
  }
  list.push(
    wire(
      [
        [-w * 0.62, -h + 1.2, 2.4],
        [w * 0.62, -h + 1.2, 2.4],
      ],
      0.55,
    ),
  );
  for (const y of [h + 9, -h - 9])
    list.push(
      wire(
        [
          [-w - 40, y, -13],
          [w + 40, y, -13],
        ],
        0.8,
      ),
    );
  const wires = new T.Mesh(join(list), chrome());
  // the shadow of the card on the wires' side of things, and of the wire on the card
  group.add(back, wires);
  return { group, wires, back };
}
// other cards in the pockets round it: their pictures come from the same ten
export function neighbours(s, pics) {
  const group = new T.Group(),
    w = s.w * 0.98,
    h = s.h * 0.98;
  const one = (x, y, z, ry, i) => {
    const P = [],
      m = 3.4;
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      P.push((a * w) / 2, (b * h) / 2, 0);
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      P.push(a * (w / 2 - m), b * (h / 2 - m), 0.05);
    const g = geo(
      P,
      null,
      [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7],
      [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1],
    );
    g.setAttribute('aI', new T.BufferAttribute(new Float32Array([-1, -1, -1, -1, i, i, i, i]), 1));
    const card = new T.Mesh(
      g,
      new T.ShaderMaterial({
        uniforms: { tPics: pics.uniforms.tPics, uGrid: pics.uniforms.uGrid },
        side: T.DoubleSide,
        vertexShader:
          'attribute float aI; varying vec2 vU; varying float vI; varying vec3 vP; void main() { vU = uv; vI = aI; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: `uniform sampler2D tPics; uniform vec2 uGrid; varying vec2 vU; varying float vI; varying vec3 vP;
          void main() { vec3 c = vec3(.99, .95, .87); float i = floor(vI + .5); if (i > -.5) { vec2 g = vec2(mod(i, uGrid.x), floor(i / uGrid.x)); vec2 u = vec2(vU.x, .32 + vU.y * .5); vec3 q = vec3(0.); for (int k = 0; k < 5; k++) q += texture2D(tPics, (g + clamp(u + (vec2(mod(float(k), 2.), floor(float(k) / 2.)) - 1.) * .012, .01, .99)) / uGrid).rgb; c = q / 5.; }
            gl_FragColor = vec4(c * ${ry ? '.78' : '.86'}, 0.); }`,
      }),
    );
    card.position.set(x, y, z);
    card.rotation.y = ry;
    group.add(card);
  };
  one(-s.w - 5, 2, -34, 0.62, 3);
  one(s.w + 5, 2, -34, -0.62, 5);
  one(0, s.h + 11, -9, 0, 7);
  one(0, -s.h - 11, -9, 0, 2);
  one(-s.w - 5, -s.h - 11, -34, 0.62, 1);
  one(s.w + 5, s.h + 13, -34, -0.62, 4);
  return group;
}
