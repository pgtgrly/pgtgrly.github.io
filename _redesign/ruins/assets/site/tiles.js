/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The surfaces of the stones, painted by the graphics card before the first picture. Each needs a program for its heights and one
// for its colours. Look.tile() has them made one after the other, and everything waits. Here all of them are sent off at once,
// and the card works on them while the stones are being unpacked.
import * as T from './kit/three.min.js';
import { GLSL } from './kit/look.js';
import { compileScene } from './linking.js';

export function tiler(look) {
  const jobs = [],
    made = {},
    square = (size, type, mips) => {
      const t = new T.WebGLRenderTarget(size, size, {
        type,
        depthBuffer: false,
        wrapS: T.RepeatWrapping,
        wrapT: T.RepeatWrapping,
        minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter,
        magFilter: T.LinearFilter,
        generateMipmaps: mips,
      });
      t.texture.anisotropy = Math.min(8, look.r.capabilities.getMaxAnisotropy());
      return t;
    };
  // a surface that will be there once it's painted: { c: colour and roughness, n: slope, shade and height }
  function tile(name, { size, height, colour, head = '' }) {
    if (made[name]) return made[name];
    const c = square(size, T.UnsignedByteType, true),
      n = square(size, T.UnsignedByteType, true),
      t = { value: null };
    jobs.push({
      size,
      c,
      n,
      t,
      heights: look.mat(
        `${GLSL.TILE}${head}void main(){vec2 p=vUv;float h=0.;vec3 id=vec3(0.);${height}\ngl_FragColor=vec4(h,id);}`,
        {},
      ),
      colours: look.mat(
        `${GLSL.TILE}${head}uniform sampler2D t;void main(){vec2 p=vUv;vec4 a=texture2D(t,p);float h=a.x,rough=.8;vec3 id=a.yzw,c=vec3(.5);${colour}\ngl_FragColor=vec4(sqrt(clamp(c,0.,1.)),rough);}`,
        { t },
      ),
    });
    return (made[name] = { c: c.texture, n: n.texture });
  }
  const slopes = look.mat(
    'uniform sampler2D t;uniform float z;float H(vec2 o){return texture2D(t,vUv+o/z).x;}void main(){float s=z/2.2,h=H(vec2(0));vec2 g=vec2(H(vec2(1,0))-H(vec2(-1,0)),H(vec2(0,1))-H(vec2(0,-1)))*s;vec3 n=normalize(vec3(-g,1.6));float o=0.;for(int i=0;i<16;i++){float a=float(i)*2.4,r=2.+float(i)*1.6;o+=clamp((H(vec2(cos(a),sin(a))*r)-h)*z/r*1.1,0.,1.);}gl_FragColor=vec4(n.xy*.5+.5,clamp(1.-o/16.*1.5,0.,1.),clamp(h*9.+.45,0.,1.));}',
    { t: { value: null }, z: { value: 1 } },
  );
  return {
    tile,
    // send every program to the card. The promise is kept when they are ready
    prepare() {
      const { quad, qs, qc, r } = look,
        was = quad.material;
      quad.material = [slopes, ...jobs.flatMap((job) => [job.heights, job.colours])];
      const ready = compileScene(r, qs, qc);
      quad.material = was;
      return ready;
    },
    *paint() {
      for (const { size, c, n, t, heights, colours } of jobs) {
        const high = square(size, T.HalfFloatType, false);
        look.blit(heights, high);
        t.value = slopes.uniforms.t.value = high.texture;
        slopes.uniforms.z.value = size;
        look.blit(colours, c);
        look.blit(slopes, n);
        look.r.setRenderTarget(null);
        for (const it of [heights, colours, high]) it.dispose();
        yield;
      }
      slopes.dispose();
      look.quad.material = null;
      jobs.length = 0;
    },
  };
}
