/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the eye keeps: the outline of a thing leaves the thing, drifts off and changes colour on the way. Last frame's outlines are fed into this one's. Brightness is kept; only the colour goes.
import * as T from './kit/three.min.js';
import { U } from './skin.js';
export function trails(look) {
  const S = () => ({ value: null }),
    u = {
      tShot: S(),
      tD: S(),
      tOld: S(),
      uPx: { value: new T.Vector2() },
      uNF: { value: new T.Vector2(0.05, 40) },
      uDt: { value: 0.016 },
      uAt: { value: new T.Vector3(0.5, 0.5, 0) },
      uGain: { value: 0 },
      uAsp: { value: 1.6 },
      uBeat: { value: 0 },
      uT: U.uT,
      uPal: U.uPal,
      uNz: U.uNz,
    };
  const feed = look.mat(
    `uniform sampler2D tD,tOld,uNz;uniform vec2 uPx,uNF;uniform float uDt,uGain,uAsp,uT,uBeat;uniform vec3 uAt,uPal[6];float z(vec2 o){float d=texture2D(tD,vUv+o*uPx).x;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
void main(){float c=z(vec2(0.)),e=0.;vec2 r=vec2(1.3,0.);float a=z(r.xy),b=z(-r.xy),f=z(r.yx),g=z(-r.yx);e=max(abs(a+b-2.*c),abs(f+g-2.*c))/max(c,.3);e=smoothstep(.05,.16,e);
vec2 n=texture2D(uNz,vUv*vec2(uAsp,1.)*.30+vec2(uT*.006,-uT*.004)).rg-.5,d=(vUv-uAt.xy);vec2 v=d*.055+n*.10+vec2(0.,.012);v.x/=uAsp;vec4 o=texture2D(tOld,vUv-v*uDt);
float k=exp(-uDt*.52);o*=k;vec3 h=uPal[int(mod(uBeat,6.))];float p=e*uGain*(.5+.5*cos(uBeat*6.2832));float w=smoothstep(.25,.85,p);o=mix(o,vec4(h,1.),w*(1.-exp(-uDt*9.)));gl_FragColor=o;}`,
    u,
  );
  const show = look.mat(
    `uniform sampler2D tShot,tOld;uniform vec2 uPx;uniform float uGain;float l(vec3 c){return dot(c*c,vec3(.2126,.7152,.0722));}void main(){vec3 c=texture2D(tShot,vUv).rgb;vec4 o=texture2D(tOld,vUv);float a=clamp(o.a,0.,1.);vec3 h=sqrt(max(o.rgb/max(o.a,.001),0.));h*=sqrt((l(c)+.03)/(l(h)+.03));gl_FragColor=vec4(mix(c,min(h,1.),smoothstep(.06,.75,a)*.80*uGain),1.);}`,
    u,
  );
  /* While the view moves, what was there a moment ago stays and melts into what is there now: one thing turns into the next instead of rushing past. uStick is how long it stays, in seconds. */
  const k = { tIn: S(), tWas: S(), uDt: u.uDt, uStick: { value: 0 }, uNew: { value: 1 } },
    ENC =
      'vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}vec3 enc(vec3 c){return mix(c*12.92,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}';
  const stick = look.mat(
    ENC +
      'uniform sampler2D tIn,tWas;uniform float uDt,uStick,uNew;void main(){vec3 c=texture2D(tIn,vUv).rgb;gl_FragColor=vec4(enc(mix(lin(texture2D(tWas,vUv).rgb),lin(c),max(uNew,1.-exp(-uDt/max(uStick,.001))))),1.);}',
    k,
  );
  /* The brake. The picture is watched in patches, sixty from top to bottom. A patch may take one big step in brightness and then no other for half a second: until then it is held near the brightness it had, and only its colours and shapes move on. So nothing here can flash, however fast somebody scrolls. Kept for each patch: brightness shown, its last peak or dip, which of the two, and how long to wait. */
  const g = {
      tIn: S(),
      tWas: S(),
      tNow: S(),
      uCell: { value: new T.Vector2(1 / 96, 1 / 60) },
      uDt: u.uDt,
      uEase: { value: 0 },
    },
    L =
      'uniform sampler2D tIn,tWas,tNow;uniform vec2 uCell;uniform float uDt,uEase;vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}';
  const patch = look.mat(
    L +
      'void main(){float s=0.;for(int j=0;j<10;j++)for(int i=0;i<10;i++)s+=lum(lin(texture2D(tIn,vUv+(vec2(i,j)-4.5)*.115*uCell).rgb));gl_FragColor=vec4(s*.01,0.,0.,1.);}',
    g,
  );
  const hold = look.mat(
    L +
      'void main(){float w=texture2D(tNow,vUv).x;vec4 s=texture2D(tWas,vUv);if(s.z==0.){gl_FragColor=vec4(w,w,1.,0.);return;}float o=mix(w,mix(s.x,w,1.-exp(-uDt*4.)),uEase),c=max(s.w-uDt,0.),n=c;const float K=.026;if(s.z>0.){if(o<s.y-K){if(c>0.)o=s.y-K;else{o=mix(s.x,o,1.-exp(-uDt*9.));if(o<s.y-K){s=vec4(o,o,-1.,0.);n=.98;}}}else s.y=max(s.y,o);}else{if(o>s.y+K){if(c>0.)o=s.y+K;else{o=mix(s.x,o,1.-exp(-uDt*9.));if(o>s.y+K){s=vec4(o,o,1.,0.);n=.98;}}}else s.y=min(s.y,o);}s.x=o;s.w=n;gl_FragColor=s;}',
    g,
  );
  const out = look.mat(
    L +
      'void main(){vec3 c=lin(texture2D(tIn,vUv).rgb);float k=clamp((texture2D(tWas,vUv).x+.004)/(texture2D(tNow,vUv).x+.004),.2,5.);vec3 o=c*k;float m=max(o.r,max(o.g,o.b));if(m>1.){float q=lum(o);o=mix(vec3(q),o,clamp((1.-q)/max(m-q,1e-4),0.,1.));}o=clamp(o,0.,1.);gl_FragColor=vec4(mix(o*12.92,1.055*pow(max(o,1e-6),vec3(1./2.4))-.055,step(.0031308,o)),1.);}',
    g,
  );
  let shot, mixed, A, B, C, D, E, F, G, O;
  const put = look.blit.bind(look),
    T2 = { depthBuffer: false };
  look.blit = (m, t) => {
    if (m !== look.mFinal || t) return put(m, t);
    put(m, shot);
    let now = shot;
    if (u.uGain.value > 0.004) {
      u.tShot.value = shot.texture;
      u.tD.value = look.main.depthTexture;
      u.tOld.value = A.texture;
      put(feed, B);
      [A, B] = [B, A];
      u.tOld.value = A.texture;
      put(show, mixed);
      now = mixed;
    }
    if (k.uStick.value > 0.012) {
      k.tIn.value = now.texture;
      k.tWas.value = F.texture;
      put(stick, G);
      [F, G] = [G, F];
      k.uNew.value = 0;
      now = F;
    } else k.uNew.value = 1;
    g.tIn.value = now.texture;
    put(patch, E);
    g.tNow.value = E.texture;
    g.tWas.value = C.texture;
    put(hold, D);
    [C, D] = [D, C];
    g.tWas.value = C.texture;
    put(out, O);
    g.tIn.value = O.texture;
    put(patch, E);
    put(out, null);
  }; // and once more, for what the first pass left over
  return {
    u,
    g,
    k,
    size() {
      for (const t of [shot, mixed, A, B, C, D, E, F, G, O]) t?.dispose();
      const f = { ...T2, type: T.HalfFloatType },
        R = (w, h, o) => new T.WebGLRenderTarget(w, h, o),
        w = Math.ceil(look.W / 2),
        h = Math.ceil(look.H / 2),
        rows = 60,
        cols = Math.max(12, Math.round((rows * look.W) / look.H));
      shot = R(look.W, look.H, T2);
      mixed = R(look.W, look.H, T2);
      F = R(look.W, look.H, f);
      G = R(look.W, look.H, f);
      O = R(look.W, look.H, f);
      k.uNew.value = 1;
      A = R(w, h, f);
      B = R(w, h, f);
      C = R(cols, rows, f);
      D = R(cols, rows, f);
      E = R(cols, rows, f);
      g.uCell.value.set(1 / cols, 1 / rows);
      u.uPx.value.set(1 / look.W, 1 / look.H);
      u.uAsp.value = look.W / look.H;
      this.clear();
    },
    clear() {
      k.uNew.value = 1;
      for (const t of [A, B, C, D]) {
        if (!t) continue;
        look.r.setRenderTarget(t);
        look.r.setClearColor(0, 0);
        look.r.clear();
      }
      look.r.setRenderTarget(null);
      look.r.setClearColor(0, 1);
    },
  };
}
