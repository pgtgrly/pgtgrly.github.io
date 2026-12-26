/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What things on the desk are made of: oak, paper of every kind, whatever can be drawn on.
import { painted, mesh } from './kit/geo.js';
import { stuff } from './kit/look.js';
import { INK_HEAD, inkU } from './pen.js';

export function surfaces({ look, scene, soft, D }) {
  const paperT = (D.paperT = look.tile({
    size: soft ? 512 : 1024,
    bump: 0.5,
    dark: 0.5,
    height:
      'h=.5+.022*(tf(p,24.)-.5)+.03*(tf(p.yx,140.)-.5);vec2 q=p*40.;for(int i=0;i<3;i++){float fi=float(i);vec2 c=floor(q+fi*.37),f=fract(q+fi*.37)-.5;vec3 r=h23(mod(c,40.)+fi*9.);float a=r.x*6.283;f+=(r.yz-.5)*.5;float d=abs(dot(f,vec2(-sin(a),cos(a))))+max(abs(dot(f,vec2(cos(a),sin(a))))-.33,0.)*3.;h+=.012*smoothstep(.05,.0,d);}',
    colour: 'float s=tf(p+.3,60.);c=vec3(.95+.05*(s-.5));c-=.10*step(.9975,h21(floor(p*220.)));rough=.94;',
  }));
  const oak = look.tile({
    size: soft ? 1024 : 2048,
    bump: 0.5,
    dark: 0.3,
    head: 'float t2(vec2 p,vec2 N){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(mod(i,N)+N.x),h21(mod(i+vec2(1,0),N)+N.x),f.x),mix(h21(mod(i+vec2(0,1),N)+N.x),h21(mod(i+vec2(1),N)+N.x),f.x),f.y);}',
    height:
      'float b=floor(p.y*2.),y=fract(p.y*2.);float w=tf(vec2(p.x,p.y),3.);float r=sin((p.y*2.+w*.22)*37.7+b*7.+sin(p.x*6.283+b*2.)*1.8);float g=t2(p*vec2(7.,420.),vec2(7.,420.))*.6+t2(p*vec2(13.,900.),vec2(13.,900.))*.4;float pore=smoothstep(.66,.9,t2(p*vec2(34.,640.),vec2(34.,640.)))*smoothstep(.35,.75,t2(p*vec2(9.,70.),vec2(9.,70.)));h=.5+.002*r+.004*(g-.5)-.004*pore;h*=mix(.7,1.,smoothstep(.0,.004,min(y,1.-y)));id=vec3(r*.5+.5,pore,g);',
    colour:
      'float b0=floor(p.y*2.),b=fract(p.y*2.),v=tf(p,2.);c=mix(vec3(.36,.19,.082),vec3(.62,.39,.20),clamp(.18+.26*id.x+.40*id.z+.55*(v-.5),0.,1.));c*=.93+.12*b0;c*=1.-.30*id.y;c*=mix(.34,1.,smoothstep(.0,.005,min(b,1.-b)));rough=.42+.16*id.z+.15*id.y;',
  });
  const plain = (D.plain = look.tile({
    size: 256,
    bump: 0.16,
    dark: 0.3,
    height: 'h=.5+.05*(tf(p,40.)-.5);',
    colour: 'c=vec3(.96);rough=.5+.12*tf(p,20.);',
  }));
  // anything that can be drawn on. dark: 1 draws light lines. raw: keeps its own colour when the style changes
  D.drawn = ({
    tile = paperT,
    scale = 0.16,
    colour = [0.93, 0.92, 0.88],
    dark = 0,
    raw = 0,
    cell = 0.11,
    extra = '',
    head = '',
    uniforms = {},
    rough = 1,
    key = '',
    coat = 0,
    vary = 0.04,
    bump = 0.34,
    after = '',
    side,
    cellU = 0,
  } = {}) =>
    stuff(tile, {
      map: 'tri',
      scale,
      tint: colour,
      rough,
      vary,
      bump,
      coat,
      side,
      head: INK_HEAD + head,
      uniforms: { ...inkU(), ...uniforms },
      key: 'ink' + key,
      extra: `{${extra}inked(c,rough,glow,W,${cellU ? 'uKind.w,uKind.y,uKind.z' : `${cell.toFixed(3)},${dark.toFixed(1)},${raw.toFixed(1)}`});${after}}`,
    });
  const M = (D.M = painted({ coat: 0.5, key: 'gloss', vary: 0.06 })),
    dull = (D.dull = painted({ key: 'dull', vary: 0.1 }));
  M.envMapIntensity = 1;
  D.add = (g, m = M, o) => {
    const q = g.isMesh ? g : mesh(g, m, o);
    scene.add(q);
    return q;
  };
  return { oak, plain, M, dull };
}
