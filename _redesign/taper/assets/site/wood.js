/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The dark steps everything stands on: old waxed boards that give back the light of what is on them.
import * as T from './kit/three.min.js';
import { material } from './light.js';

// one board, and what shows of its grain. Baked once by the lens (kit/look.js)
export const bake = (look) =>
  look.tile({
    size: 1024,
    bump: 0.5,
    height: `vec2 q=p*vec2(1.,3.);float row=floor(q.y),y=fract(q.y);float sh=h11(row*7.3+.2);vec2 g=vec2(p.x+sh,p.y);
// along the grain every noise comes round with the picture, so that no board shows where it is repeated
float wob=tn(vec2(g.x*2.,g.y*3.),2.)*.09+tn(vec2(g.x*5.,g.y*6.),5.)*.03;float rings=sin((g.y*3.+wob*1.6+sh*5.)*46.+tn(g*vec2(3.,9.),3.)*3.);
float pore=tn(vec2(g.x*9.,g.y*220.),9.)*.6+tn(vec2(g.x*22.,g.y*420.),22.)*.4;float seam=smoothstep(.0,.012,y)*smoothstep(1.,.988,y);
h=(.02+.0016*rings+.0045*pore)*seam;id=vec3(rings*.5+.5,pore,sh);`,
    colour: `float w=id.x*.35+id.y*.65;c=mix(vec3(.018,.0085,.0045),vec3(.075,.034,.0155),w)*(.75+.5*id.z);c*=.5+.5*smoothstep(.0,.012,h);rough=.36+.2*id.y;`,
  });

const TOP = `uniform sampler2D uC,uN,uMirror;uniform mat4 uSeen;uniform float uGive,uEdge;uniform vec2 uGrain;
void main(){vec3 p=vP,v=normalize(cameraPosition-p),G=normalize(vN);bool flat1=G.y>.5;vec2 u=flat1?p.xz*vec2(.17,.17)+uGrain:vec2(p.x*.17,p.y*.17)+uGrain+.37;
 vec4 a=texture2D(uC,u),b=texture2D(uN,u);vec3 c=a.rgb*a.rgb;vec2 t=(b.xy*2.-1.);vec3 n=normalize(G+(flat1?vec3(t.x,0.,t.y):vec3(t.x,t.y,0.))*.55);
 vec3 o=vec3(0.);
 // the foot of a candle stands in its own shade: its flame can't see past the rim
 float s=0.;for(int i=0;i<FLAMES;i++){if(uFl[i].w<=0.)continue;vec3 l=uFl[i].xyz-p;float d2=dot(l,l),r=length(l.xz),h=max(l.y,.05),shade=mix(.10,1.,smoothstep(.25,1.,r/(h*.85+.12)));s+=uFl[i].w*max(dot(n,l/sqrt(d2)),0.)/(d2+.03)*(flat1?shade:1.)+uFl[i].w*.10*exp(-r*r*2.6)*(flat1?1./(1.+h*.6):0.);}
 vec3 k=uKey.xyz-p;o+=c*(FIRE*(s*1.5+uKey.w*max(dot(n,normalize(k)),0.)/(dot(k,k)+.5))+day(n,.15)*1.6);
 o+=gleam(p,n,v,a.a,.04)*.5*b.z;
 if(flat1){vec4 m=uSeen*vec4(p,1.);vec2 q=m.xy/m.w*.5+.5+t*.010;float lod=1.6+a.a*2.2;vec3 r=vec3(0.);for(int i=-2;i<=2;i++)r+=textureLod(uMirror,q+vec2(0.,float(i)*.012),lod).rgb*(i==0?.32:abs(i)==1?.22:.12);o+=r*fres(n,v,.055)*uGive*(.6+.4*b.z);}
 o*=b.z;gl_FragColor=vec4(o,1.);}`;

export function boards(tile, mirror, more = {}) {
  return material(TOP, {
    uniforms: {
      uC: { value: tile.c },
      uN: { value: tile.n },
      uMirror: { value: mirror.texture },
      uSeen: { value: mirror.seen },
      uGive: { value: 2.6 },
      uEdge: { value: 0 },
      uGrain: { value: new T.Vector2(0.13, 0.29) },
      ...more,
    },
  });
}

// boards that stand upright show no mirror picture
export const DULL = { texture: new T.DataTexture(new Uint8Array(4), 1, 1), seen: new T.Matrix4() };
DULL.texture.needsUpdate = true;

// what a shiny table shows: the same scene, seen from under it, small
export class Mirror {
  constructor(share = 0.34) {
    this.share = share;
    this.cam = new T.PerspectiveCamera();
    this.seen = new T.Matrix4();
    this.target = new T.WebGLRenderTarget(4, 4, {
      type: T.HalfFloatType,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: true,
    });
    this.texture = this.target.texture;
  }
  size(w, h) {
    this.target.setSize(Math.max(8, Math.round(w * this.share)), Math.max(8, Math.round(h * this.share)));
  }
  // height: of the table. hide: what is the table itself, and anything too small to matter
  draw(r, scene, cam, height, hide, under) {
    const c = this.cam;
    const e = cam.matrixWorld.elements;
    c.position.set(cam.position.x, 2 * height - cam.position.y, cam.position.z);
    c.up.set(e[4], -e[5], e[6]);
    c.lookAt(c.position.x - e[8], c.position.y + e[9], c.position.z - e[10]);
    c.projectionMatrix.copy(cam.projectionMatrix);
    c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    c.updateMatrixWorld();
    this.seen.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    const was = hide.map((o) => o.visible);
    for (const o of hide) o.visible = false;
    under.value = height;
    r.setRenderTarget(this.target);
    r.setClearColor(0, 1);
    r.clear();
    r.render(scene, c);
    under.value = -999;
    hide.forEach((o, i) => (o.visible = was[i]));
  }
}
