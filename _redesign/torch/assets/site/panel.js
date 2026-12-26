/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the tomb is made of: flat sides that are really cut, solid things, and doorways into nothing. How bright they are is light.js's business.
import * as T from './kit/three.min.js';
import { LIGHT, light } from './light.js';

const V = (...a) => new T.Vector3(...a);
const AWAY = [9, 9, -9, -9];

/* A side of the tomb that has been carved or painted: walls, floors, ceilings, doors. The eye looks into its cuts, and the flame throws shadows out of them.
   origin, across, up: where its lower left corner is and which way it runs. crop: only this much of the sheet. holes: openings, [x0, y0, x1, y1].
   extra: { uniforms, head, paint, end } more shader for a wall that can do something. `paint` may change c (its colour) and wet; `end` may add to o (its light). */
export function panel(
  sheet,
  { origin, across, up, crop, relief = 0.06, small = false, grain = 0.8, gild = 1, holes = [], extra = {} },
) {
  const A = V(...across).normalize();
  const B = V(...up).normalize();
  const N = A.clone().cross(B);
  const [w, h] = crop ?? [sheet.w, sheet.h];
  const g = new T.PlaneGeometry(w, h);
  g.translate(w / 2, h / 2, 0);
  const m = new T.ShaderMaterial({
    uniforms: {
      ...light,
      tS: sheet.shape,
      tC: sheet.colour,
      uM: { value: new T.Vector2(sheet.w, sheet.h) },
      uO: { value: V(...origin) },
      uA: { value: A },
      uB: { value: B },
      uN: { value: N },
      uDeep: { value: relief },
      uHole: { value: [0, 1].map((i) => new T.Vector4(...(holes[i] ?? AWAY))) },
      ...extra.uniforms,
    },
    defines: { LOOK: small ? 12 : 20, CAST: small ? 16 : 28 },
    vertexShader:
      'varying vec2 vP;uniform vec3 uO,uA,uB;void main(){vP=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(uO+uA*position.x+uB*position.y,1.);}',
    fragmentShader: `${LIGHT}varying vec2 vP;uniform sampler2D tS,tC,uGrainC,uGrainN;uniform vec2 uM;uniform vec3 uO,uA,uB,uN;uniform float uDeep;uniform vec4 uHole[2];${extra.head ?? ''}
float H(vec2 p){return textureLod(tS,p/uM,0.).x;}
float dither(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){for(int i=0;i<2;i++)if(vP.x>uHole[i].x&&vP.x<uHole[i].z&&vP.y>uHole[i].y&&vP.y<uHole[i].w)discard;vec3 e=uEye-uO;e=vec3(dot(e,uA),dot(e,uB),dot(e,uN));vec3 v=normalize(vec3(vP,0.)-e);vec2 st=v.xy/max(-v.z,.08);
// look down into the cuts
vec2 p=vP;float hi=H(p),z=0.;if(hi<-.0015){float dz=uDeep/float(LOOK),pz=0.,ph=hi;z=0.;for(int i=0;i<LOOK;i++){pz=z;ph=hi;z-=dz;hi=H(vP+st*-z);if(hi>=z)break;}float a=ph-pz,b=hi-z;z=mix(pz,z,clamp(a/(a-b+1e-6),0.,1.));p=vP+st*-z;}
vec4 s=texture2D(tS,p/uM);vec4 k=texture2D(tC,p/uM);vec3 c=k.rgb*k.rgb;vec3 n=vec3(s.yz,0.);n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));float wet=0.;
${extra.paint ?? ''}
vec2 q=p*${grain.toFixed(2)};vec4 gn=texture2D(uGrainN,q);vec3 gc=texture2D(uGrainC,q).rgb;float leaf=k.a*${gild.toFixed(1)};n=normalize(n+vec3((gn.xy*2.-1.)*mix(.55,.95,leaf)*(1.-.7*wet),0.));c*=mix(.62+.76*gc.g*gc.g*2.,1.,leaf);float ao=s.w*mix(1.,gn.z,.6);
vec3 P=uO+uA*p.x+uB*p.y+uN*s.x;vec3 W=uTorch-P;vec3 l=vec3(dot(W,uA),dot(W,uB),dot(W,uN));float r2=dot(l,l),r=sqrt(r2);
// walk from here to the flame and see what stands in the way
float open=1.;if(l.z>.0){float s0=s.x+.0006,end=clamp((.006-s0)/(l.z-s0+1e-5),0.,1.),j=dither(gl_FragCoord.xy);if(end>.0005)for(int i=0;i<CAST;i++){float a=(float(i)+j)/float(CAST);a=a*a*end;float ray=mix(s0,l.z,a),h=H(p+l.xy*a);float w=max(FLAME*a/(1.-a),.0012);open=min(open,.5-.5*(h-ray)/w);if(open<=0.)break;}open=smoothstep(0.,1.,open);if(open>0.)open*=clear(P+uN*.015);}else open=0.;
l/=r;vec3 E=-v,hv=normalize(l+E);float nl=max(dot(n,l),0.),nh=max(dot(n,hv),0.);vec3 G=uA*n.x+uB*n.y+uN*n.z;
vec3 fire=uFire*fall(r2)*open;vec3 o=c*(1.-leaf)*(fire*nl+bounce(P,G)*ao);
o+=fire*nl*(pow(nh,24.)*.05)*(1.-leaf)+fire*wet*(pow(nh,60.)*.55+pow(nh,9.)*.06);
// gold: the flame spread over crumpled leaf, and the warm walls around it
if(leaf>.01){float f=pow(nh,18.)*1.5+pow(nh,140.)*9.;vec3 rf=reflect(v,n);float up=rf.y*.5+.5;o+=leaf*c*(fire*(f+.16*nl)+bounce(P,G)*ao*(1.4+2.2*pow(max(dot(rf,l),0.),2.)+.5*up)*2.2);}
o+=c*others(P,G)*ao;
${extra.end ?? ''}
gl_FragColor=vec4(o+air(P),1.);}`,
  });
  const mesh = new T.Mesh(g, m);
  mesh.frustumCulled = false;
  return mesh;
}

/* A thing with a shape of its own, painted by the colours on its corners. shine: glaze or wet paint. weave: turns of linen round it, per metre. */
export function solid(
  geometry,
  {
    shine = 0.03,
    tight = 30,
    grain = 1.2,
    weave = 0,
    side = T.FrontSide,
    casts = true,
    uniforms = {},
    move = '',
  } = {},
) {
  const m = new T.ShaderMaterial({
    side,
    uniforms: { ...light, ...uniforms },
    vertexColors: true,
    vertexShader: `varying vec3 vW,vN,vC,vL;${move ? 'uniform vec4 uMove;' : ''}void main(){vec3 q=position,qn=normal;${move}vL=q;
#ifdef USE_INSTANCING
vec4 w=modelMatrix*instanceMatrix*vec4(q,1.);vN=mat3(modelMatrix)*mat3(instanceMatrix)*qn;
#else
vec4 w=modelMatrix*vec4(q,1.);vN=mat3(modelMatrix)*qn;
#endif
vW=w.xyz;vC=color;
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${LIGHT}varying vec3 vW,vN,vC,vL;uniform sampler2D uGrainC,uGrainN;
void main(){vec3 G=normalize(vN);if(!gl_FrontFacing)G=-G;vec3 a=abs(G);vec2 q=(a.y>a.x&&a.y>a.z?vW.xz:a.x>a.z?vW.zy:vW.xy)*${grain.toFixed(2)};vec4 gn=texture2D(uGrainN,q);float gc=texture2D(uGrainC,q).g;vec3 T1=normalize(cross(G,vec3(.31,.9,.2))),T2=cross(G,T1);vec3 N=normalize(G+(T1*(gn.x*2.-1.)+T2*(gn.y*2.-1.))*.6);vec3 c=vC*(.55+.9*gc*gc*2.);
${
  weave
    ? `// strips of linen, one over the edge of the other, wound a little unevenly
float an=atan(vL.z,vL.x),tw=(vL.y+.035*sin(an+vL.y*3.)+.018*sin(an*2.+vL.y*9.))*${weave.toFixed(1)};float row=floor(tw),fr=tw-row;float lip=smoothstep(0.,.16,fr);c*=mix(.38,1.,lip)*(.86+.22*fract(sin(row*12.99)*43758.5));N=normalize(N+vec3(0.,(1.-lip)*-1.1+.25*(fr-.5),0.));`
    : ''
}
vec3 V=normalize(uEye-vW),l=uTorch-vW;float r2=dot(l,l);l/=sqrt(r2);vec3 h=normalize(l+V);float nl=max(dot(N,l),0.);vec3 fire=uFire*fall(r2);if(dot(G,l)>0.)fire*=clear(vW+G*.02);
vec3 o=c*(fire*nl+bounce(vW,N)*gn.z+others(vW,N))+fire*step(0.,dot(G,l))*pow(max(dot(N,h),0.),${tight.toFixed(1)})*${shine.toFixed(3)};
gl_FragColor=vec4(o+air(vW),1.);}`,
  });
  const mesh = new T.Mesh(geometry, m);
  if (casts) mesh.layers.enable(1); // shade.js draws these once more, as the flame sees them
  return mesh;
}

/* Where a doorway leads and nothing is lit: only the smoke in front of it can be seen. */
export function dark(w, h) {
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...light },
    vertexShader:
      'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `${LIGHT}varying vec3 vW;void main(){gl_FragColor=vec4(air(vW)*.8,1.);}`,
  });
  return new T.Mesh(new T.PlaneGeometry(w, h), m);
}

/* The thickness of a wall, seen in an opening w wide and h high. `at` is the opening's lower left corner on the wall; `edge` a plain sheet at least as big as each side. back: what closes it. */
export function opening(edge, { at, across, w, h, deep = 0.6, small, back = null }) {
  const g = new T.Group();
  const A = V(...across).normalize();
  const Y = V(0, 1, 0);
  const N = A.clone().cross(Y);
  const O = V(...at);
  const go = (a, y, n) =>
    O.clone().addScaledVector(A, a).addScaledVector(Y, y).addScaledVector(N, n).toArray();
  const list = (v) => v.toArray();
  g.add(
    panel(edge, {
      origin: go(0, 0, 0),
      across: list(N.clone().negate()),
      up: [0, 1, 0],
      crop: [deep, h],
      small,
    }),
    panel(edge, { origin: go(w, 0, -deep), across: list(N), up: [0, 1, 0], crop: [deep, h], small }),
    panel(edge, { origin: go(0, h, -deep), across, up: list(N), crop: [w, deep], small }),
  );
  if (back) g.add(panel(back, { origin: go(0, 0, -deep), across, up: [0, 1, 0], crop: [w, h], small }));
  else {
    const d = dark(w + 1.2, h + 1);
    d.position.set(...go(w / 2, h / 2, -deep));
    d.lookAt(d.position.clone().add(N));
    g.add(d);
  }
  return g;
}
