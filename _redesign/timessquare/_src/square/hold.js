/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Press and hold for a long exposure: the traffic turns to ribbons and the people melt away.
import * as T from '../kit/three.min.js';
export class Hold {
  constructor(w) {
    this.w = w;
    const { look } = w,
      r0 = look.render.bind(look);
    this.on = 0;
    this.n = 0;
    this.show = 0;
    look.render = (s, c) => {
      r0(s, c);
      this.after();
    };
    const mat = (f) =>
      look.mat('uniform sampler2D uA,uB;uniform float uK;void main(){' + f + '}', {
        uA: { value: null },
        uB: { value: null },
        uK: { value: 0 },
      });
    this.add = mat(
      'vec3 n=pow(texture2D(uA,vUv).rgb,vec3(2.2));vec4 o=texture2D(uB,vUv);vec3 m=mix(o.rgb,n,uK);gl_FragColor=vec4(m,1.);',
    );
    this.top = mat(
      'vec3 n=pow(texture2D(uA,vUv).rgb,vec3(2.2)),o=texture2D(uB,vUv).rgb;gl_FragColor=vec4(max(n,o),1.);',
    );
    this.end = mat(
      'vec3 m=texture2D(uA,vUv).rgb,t=texture2D(uB,vUv).rgb;vec3 c=max(m,t*smoothstep(.12,.8,dot(t,vec3(.33)))*.85);gl_FragColor=vec4(pow(c,vec3(1./2.2)),uK);',
    );
    this.end.transparent = true;
    this.end.blending = T.NormalBlending;
    addEventListener('contextmenu', (e) => {
      if (this.on) e.preventDefault();
    });
  }
  size() {
    const { look } = this.w,
      s = look.r.getDrawingBufferSize(new T.Vector2()),
      k = s.x + 'x' + s.y;
    if (this.k === k) return;
    this.k = k;
    for (const o of [this.live, ...(this.a || []), ...(this.b || [])]) o?.dispose();
    const t = (this.live = new T.DataTexture(null, s.x, s.y));
    t.isDataTexture = false;
    t.isFramebufferTexture = true;
    t.colorSpace = T.NoColorSpace;
    t.minFilter = t.magFilter = T.LinearFilter;
    t.generateMipmaps = false;
    t.needsUpdate = true;
    const mk = () => new T.WebGLRenderTarget(s.x, s.y, { type: T.HalfFloatType, depthBuffer: false });
    this.a = [mk(), mk()];
    this.b = [mk(), mk()];
  }
  after() {
    const { w } = this,
      m = w.mouse,
      { look } = w,
      now = performance.now();
    if (w.still) return;
    const held = m.held && m.down;
    if (!held) {
      this.since = 0;
      this.at = null;
    } else {
      this.since ||= now;
      if (this.at && Math.hypot(this.at[0] - m.x, this.at[1] - m.y) > 6) this.since = now;
      this.at = [m.x, m.y];
    }
    const go = held && now - this.since > 420;
    if (go && !this.on) {
      this.on = 1;
      this.n = 0;
      this.size();
      w.noise?.shutter(0);
      w.canvas.style.cursor = 'none';
    }
    if (!go && this.on) {
      this.on = 0;
      this.left = now + 1700;
      w.noise?.shutter(1);
      w.canvas.style.cursor = '';
      m.down = null;
    }
    w.fast = this.on ? 3 : 1;
    if (!this.on && !(now < this.left)) {
      this.show = 0;
      return;
    }
    if (this.on) {
      look.r.copyFramebufferToTexture(this.live);
      const step = (M, pair, k) => {
        M.uniforms.uA.value = this.live;
        M.uniforms.uB.value = pair[0].texture;
        M.uniforms.uK.value = k;
        look.blit(M, pair[1]);
        pair.reverse();
      };
      if (!this.n) {
        step(this.add, this.a, 1);
        step(this.add, this.b, 1);
      } else {
        step(this.add, this.a, 1 / Math.min(140, this.n + 1));
        step(this.top, this.b, 0);
      }
      this.n++;
      this.show = Math.min(1, this.show + 0.06);
    } else this.show = Math.min(1, (this.left - now) / 700);
    this.end.uniforms.uA.value = this.a[0].texture;
    this.end.uniforms.uB.value = this.b[0].texture;
    this.end.uniforms.uK.value = this.show;
    look.blit(this.end, null);
  }
}
