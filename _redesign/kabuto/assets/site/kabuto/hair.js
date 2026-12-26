/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Hair: every strand is a thin ribbon along a curve through three points, always turned to face the eye.
import * as T from '../kit/three.min.js';
import { LIGHT } from './light.js';
import { crowd } from './many.js';

const VERTEX = /* glsl */ `
attribute vec3 aA, aB, aC;
attribute vec4 aDye;
uniform float uWide;
varying vec3 vP, vT;
varying vec4 vDye;
varying float vAlong;
void main() {
  float t = uv.y, s = 1. - t;
  vec3 a = (modelMatrix * vec4(aA, 1.)).xyz, b = (modelMatrix * vec4(aB, 1.)).xyz, c = (modelMatrix * vec4(aC, 1.)).xyz;
  vec3 p = a * s * s + b * 2. * s * t + c * t * t;
  p += .5 * sin(t * 9. + aDye.a * 60.) * t * normalize(vec3(sin(aDye.a * 91.), cos(aDye.a * 53.), sin(aDye.a * 17.)));
  vT = normalize((b - a) * s + (c - b) * t);
  vec3 eye = normalize(cameraPosition - p);
  p += normalize(cross(vT, eye)) * (uv.x - .5) * uWide * (1. - .75 * t * t);
  vP = p;
  vDye = aDye;
  vAlong = t;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
}`;

const FRAGMENT = /* glsl */ `
${LIGHT}
varying vec3 vP, vT;
varying vec4 vDye;
varying float vAlong;
void main() {
  if (uShadowPass > .5) { gl_FragColor = vec4(1.); return; }
  vec3 t = normalize(vT), v = normalize(cameraPosition - vP), l = normalize(uFlame - vP), h = normalize(l + v);
  float tl = dot(t, l), th = dot(t, h), lit = seen(vP + v * .6, v);
  vec3 dye = vDye.rgb * (.55 + .75 * hash(vec2(vDye.a * 91., 5.))), e = arrives(vP) * lit;
  vec3 c = dye * e * sqrt(max(1. - tl * tl, 0.)) * .5 * mix(.3, 1., smoothstep(0., .25, vAlong));
  c += e * (vec3(.30) * pow(sqrt(max(1. - th * th, 0.)), 110.) + dye * .32 * pow(sqrt(max(1. - (th + .12) * (th + .12), 0.)), 18.));
  c += dye * vec3(.03, .037, .05) * uScreen;
  gl_FragColor = vec4(c + dye * uDawn * .5, 1.);
}`;

const strand = (steps) => new T.PlaneGeometry(1, 1, 1, steps);
const SHAPES = { usual: strand(10), plain: strand(5), dark: strand(3) };

export class Hair {
  constructor(flame, { wide = 0.3 } = {}) {
    this.list = [];
    this.uniforms = { ...flame.uniforms, uWide: { value: wide } };
  }
  add(a, b, c, { dye, seed }) {
    this.list.push([...a, ...b, ...c, ...dye, seed]);
  }
  mesh() {
    return crowd(
      SHAPES,
      [
        ['aA', 3],
        ['aB', 3],
        ['aC', 3],
        ['aDye', 4],
      ],
      this.list,
      new T.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: this.uniforms,
        side: T.DoubleSide,
      }),
    );
  }
}
