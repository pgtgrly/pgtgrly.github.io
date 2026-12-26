/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The wok: beaten black iron, oiled inside, blue and brown where the heat has been at it.
import * as T from '../kit/three.min.js';
import { pipe } from '../kit/geo.js';
import { lit } from './light.js';

export const WOK = { rim: 20, deep: 8.6 };
const R = (WOK.rim ** 2 + WOK.deep ** 2) / (2 * WOK.deep); // it is a piece of a ball this big
const MIDDLE = R - WOK.deep;

// keep points of a strand inside the bowl
export function inside(at, was, n) {
  for (let k = 0; k < n; k++) {
    const i = k * 4,
      x = at[i],
      y = at[i + 1] - MIDDLE,
      z = at[i + 2],
      out = R - at[i + 3] - 0.03,
      d2 = x * x + y * y + z * z;
    if (at[i + 1] > 0.4 || x * x + z * z > WOK.rim * WOK.rim || d2 < out * out) continue;
    const f = out / Math.sqrt(d2);
    at[i] = x * f;
    at[i + 1] = y * f + MIDDLE;
    at[i + 2] = z * f;
    // it slides, but not for nothing
    for (let a = 0; a < 3; a++) was[k * 3 + a] += (at[i + a] - was[k * 3 + a]) * 0.35;
  }
}

const vertex = /* glsl */ `
varying vec3 vP, vN; varying vec2 vU;
void main(){ vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = uv; gl_Position = projectionMatrix * viewMatrix * p; }`;

const fragment = /* glsl */ `
uniform vec3 uEye; varying vec3 vP, vN; varying vec2 vU;
void main(){
  vec3 v = normalize(uEye - vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
  float r = length(vP.xz), inner = step(0., dot(n, vec3(-vP.x, 6., -vP.z)));
  // hammer marks: shallow round dents in rings
  vec3 q = vP * 1.05; vec3 i = floor(q), f = fract(q); float best = 9.; vec3 away = vec3(0.);
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { vec3 o = vec3(a, b, c), g = o + h3(i + o) - f; float d = dot(g, g); if (d < best) { best = d; away = g; } }
  n = normalize(n - (away - n * dot(away, n)) * .085 * smoothstep(.9, .1, best));
  n = normalize(n + (vec3(vn(vP * 9.), vn(vP * 9. + 40.), vn(vP * 9. + 80.)) - .5) * .022);
  float used = fbm(vP * .55), fine = fbm(vP * 3.1);
  // straw, then violet, then blue, as iron goes when it is heated; black where the oil has baked on
  float heat = smoothstep(9., 20.5, r + (used - .5) * 7.); vec3 blued = .62 * mix(vec3(.20,.17,.15), mix(vec3(.36,.22,.12), mix(vec3(.24,.14,.24), vec3(.12,.18,.30), smoothstep(.55, .9, heat)), smoothstep(.25, .6, heat)), smoothstep(.05, .35, heat));
  float baked = smoothstep(.35, .62, fine * .5 + used * .6); vec3 iron = mix(blued, vec3(.030,.024,.020), baked * .92);
  float oil = inner * smoothstep(20., 13., r + (fine - .5) * 5.), rough = mix(mix(.42, .30, inner), .10, oil) + baked * .10 * (1. - oil);
  vec3 to = reflect(-v, n); float lit_ = lamp(vP, n), sky = open_(vP, n), nv = max(dot(n, v), 0.); vec3 fr = iron + (vec3(1.) - iron) * pow(1. - nv, 5.) * .8;
  // the food above it, seen in the oil
  vec3 seen = vec3(0.); float clear_ = 1.; for (int k = 1; k < 9; k++) { float d = crowd(vP + to * (float(k) * 1.5 + .4)); seen += clear_ * d * vec3(.95, .55, .16) * .9; clear_ *= exp(-d * 2.2); }
  vec3 c = room(to, rough) * clear_ * fr * mix(.55, 1., sky) + seen * fr * mix(.5, 1.3, oil);
  vec3 h = normalize(uKey + v); c += uKeyCol * lit_ * ggx(max(dot(n, h), 0.), max(rough, .12)) * max(dot(n, uKey), 0.) * fr * .6;
  vec3 tf = uFireAt - vP; float far = length(tf); c += iron * uFireCol * max(dot(n, tf / far), 0.) * 260. / (far * far + 120.) * .5; c += iron * uKeyCol * lit_ * max(dot(n, uKey), 0.) * .16;
  gl_FragColor = vec4(c, 1.);
}`;

export function wok(eye) {
  const g = new T.Group(),
    pts = [],
    steps = 40,
    v2 = (r, y) => new T.Vector2(r, y);
  // inside from the middle out, over the rim, and back underneath
  const top = Math.asin(WOK.rim / R);
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * top;
    pts.push(v2(Math.max(0.001, Math.sin(a) * R), MIDDLE - Math.cos(a) * R));
  }
  for (let i = 1; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    pts.push(v2(WOK.rim + 0.2 - Math.cos(a) * 0.2, Math.sin(a) * 0.2));
  }
  for (let i = steps; i >= 0; i--) {
    const a = (i / steps) * top,
      b = R + 0.4;
    pts.push(v2(Math.max(0.001, Math.sin(a) * b), MIDDLE - Math.cos(a) * b));
  }
  const mat = lit(vertex, fragment, { uEye: eye }, { side: T.DoubleSide });
  g.add(new T.Mesh(new T.LatheGeometry(pts, 160), mat));
  for (const s of [-1, 1]) {
    const ear = Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI;
      return [s * (WOK.rim - 0.2 + Math.sin(a) * 3.4), -0.7 + Math.sin(a) * 1.5, Math.cos(a) * 3.6];
    });
    g.add(
      new T.Mesh(
        pipe(
          ear.map((p) => new T.Vector3(...p)),
          0.42,
          12,
        ),
        mat,
      ),
    );
  }
  const shadow = new T.MeshBasicMaterial({ side: T.DoubleSide });
  g.traverse((o) => o.isMesh && (o.userData.shadow = shadow));
  return g;
}
