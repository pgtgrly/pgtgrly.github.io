/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What is engraved on the paint: a name and a scale for every knob.
import * as T from './kit/three.min.js';
import { line, wide } from './signal.js';

// The dials occupy one strip, beside or below the glass.
// Give the markings their full density only in that strip.
function strip(knobs, h, k) {
  let l = Infinity,
    r = -Infinity,
    t = -Infinity,
    b = Infinity;
  for (const q of knobs) {
    const reach = Math.max(q.r + 0.45, wide(q.label, h) / 2 + 0.12);
    l = Math.min(l, q.x - reach);
    r = Math.max(r, q.x + reach);
    t = Math.max(t, q.y + q.r + 0.45);
    b = Math.min(b, q.y - q.r - 0.86);
  }
  return { cx: (l + r) / 2, cy: (t + b) / 2, w: Math.ceil((r - l) * k), h: Math.ceil((t - b) * k) };
}

export function engrave(tube, { knobs }, add) {
  if (!knobs.length) return;
  const k = tube.phone ? 70 : 90,
    height = tube.phone ? 0.3 : 0.26,
    { cx, cy, w, h } = strip(knobs, height, k),
    c = tube.print?.image ?? document.createElement('canvas');
  // Keep the canvas and shaders when the window changes shape.
  // Only textures whose storage no longer fits need replacing.
  if (!tube.print || c.width !== w || c.height !== h) {
    tube.print?.dispose();
    c.width = w;
    c.height = h;
    tube.print = new T.CanvasTexture(c);
    tube.print.anisotropy = 8;
  }
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, w, h);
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
    draw(q.label, q.x, q.y - q.r - (q.kind === 'knob' ? 0.5 : 0.62), height);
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
  tube.print.needsUpdate = true;
  const ink = (tube.ink ??= new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    uniforms: { ...tube.u, t: { value: null } },
    vertexShader:
      'varying vec2 vUv;varying vec3 W;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:
      tube.lit +
      'uniform sampler2D t;varying vec2 vUv;varying vec3 W;void main(){float a=texture2D(t,vUv).a;if(a<.02)discard;vec3 c=vec3(.74,.78,.82);gl_FragColor=vec4(thrown(W,vec3(0.,0.,1.),c,1.,0.)*1.5+c*vec3(.72,.8,.92),a);}',
  }));
  ink.uniforms.t.value = tube.print;
  const o = add(new T.PlaneGeometry(w / k, h / k), ink, false);
  o.receiveShadow = false;
  o.position.set(cx, cy, 0.006);
}
