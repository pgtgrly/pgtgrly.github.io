/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is engraved on the paint: a name and a scale for every knob.
import * as T from './kit/three.min.js';
import { line, wide } from './signal.js';

export function engrave(tube, { VW, VH, cx, cy, knobs }, add) {
  const c = document.createElement('canvas'),
    k = tube.phone ? 70 : 90,
    W = VW * 1.1,
    H = VH * 1.06;
  c.width = W * k;
  c.height = H * k;
  const x = c.getContext('2d');
  x.setTransform(k, 0, 0, -k, c.width / 2 - cx * k, c.height / 2 + cy * k);
  x.strokeStyle = '#fff';
  x.lineCap = x.lineJoin = 'round';
  const draw = (s, cx, y, h, w = 0.041) => {
    x.lineWidth = w;
    for (const t of line(s, cx - wide(s, h) / 2, y, h)) {
      x.beginPath();
      t.p.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p));
      x.stroke();
    }
  };
  for (const q of knobs) {
    draw(q.label, q.x, q.y - q.r - (q.kind === 'knob' ? 0.5 : 0.62), tube.phone ? 0.3 : 0.26);
    if (q.kind !== 'knob') continue;
    const n = q.steps || 10;
    for (let i = 0; i <= n; i++) {
      const a = ((225 - (270 * i) / n) * Math.PI) / 180,
        l = q.steps || i % 5 === 0 ? 0.2 : 0.12;
      x.lineWidth = 0.03;
      x.beginPath();
      x.moveTo(q.x + Math.cos(a) * (q.r + 0.16), q.y + Math.sin(a) * (q.r + 0.16));
      x.lineTo(q.x + Math.cos(a) * (q.r + 0.16 + l), q.y + Math.sin(a) * (q.r + 0.16 + l));
      x.stroke();
    }
  }
  const t = (tube.print = new T.CanvasTexture(c));
  t.anisotropy = 8;
  const o = add(
    new T.PlaneGeometry(W, H),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      uniforms: { ...tube.u, t: { value: t } },
      vertexShader:
        'varying vec2 vUv;varying vec3 W;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:
        tube.lit +
        'uniform sampler2D t;varying vec2 vUv;varying vec3 W;void main(){float a=texture2D(t,vUv).a;if(a<.02)discard;vec3 c=vec3(.74,.78,.82);gl_FragColor=vec4(thrown(W,vec3(0.,0.,1.),c,1.,0.)*1.5+c*vec3(.72,.8,.92),a);}',
    }),
    false,
  );
  o.receiveShadow = false;
  o.position.set(cx, cy, 0.006);
}
