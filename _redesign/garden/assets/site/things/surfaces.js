/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What the garden is made of: granite, slate, wood, bark and the green of the bushes. Moss and snow settle on them by themselves.
import { painted } from '../kit/geo.js';
import { stuff } from '../kit/look.js';

export function surfaces(w) {
  const { look } = w,
    S = w.sand.u,
    size = w.phone ? 512 : 768;
  const granite = look.tile({
    size,
    bump: 1,
    dark: 0.9,
    height:
      'vec3 k=cells(p,9.);h=.006*tf(p,5.)+.0022*tf(p+.3,40.)+.0012*tn(p*200.,200.)-.0016*smoothstep(.02,.0,k.x)*step(.55,k.z);id=vec3(tn(p*150.,150.),tf(p+.6,7.),tn(p*90.+3.,90.));',
    colour:
      'c=mix(vec3(.17,.165,.16),vec3(.40,.385,.36),smoothstep(.25,.75,id.y));c=mix(c,vec3(.60,.585,.55),step(.74,id.x)*.55);c=mix(c,vec3(.05,.05,.052),step(.77,id.z)*.65);rough=.86;',
  });
  const slate = look.tile({
    size,
    bump: 0.8,
    height:
      'h=.004*tf(p*vec2(1.,1.),4.)+.0016*tf(p+.3,24.)+.0007*tn(p*180.,180.);id=vec3(tf(p+.7,6.),tn(p*160.,160.),0.);',
    colour:
      'c=mix(vec3(.040,.044,.048),vec3(.115,.118,.116),smoothstep(.3,.7,id.x));c+=.05*step(.86,id.y);rough=.80+.15*id.y;',
  });
  const wood = look.tile({
    size,
    bump: 0.9,
    height:
      'float g=tf(vec2(p.x*1.,p.y*.0)+vec2(tf(p*vec2(1.,1.),2.)*.05,0.),40.);h=.0016*g+.0012*tf(vec2(p.x,p.y*.03),128.);id=vec3(g,tf(vec2(p.x,p.y*.02),90.),tf(p,3.));',
    colour:
      'c=mix(vec3(.42,.285,.165),vec3(.72,.54,.345),smoothstep(.25,.75,id.x));c*=.80+.40*id.y;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.06,1.,.92),.42);rough=.72+.2*id.y;',
  });
  const top = (moss, snow = 1) =>
      `{float up=G.y,q=wn(W*5.)*.6+wn(W*13.)*.4,m=${moss.toFixed(2)}*smoothstep(.42,.70,up*.55+q*.55-W.y*.25)*smoothstep(1.7,.2,W.y);vec3 g=mix(vec3(.05,.08,.016),vec3(.17,.22,.04),wn(W*21.));c=mix(c,g*(.6+.7*wn(W*60.)),m);n=normalize(n+(vec3(wn(W*70.),wn(W*70.+9.),wn(W*70.+17.))-.5)*.9*m);rough=mix(rough,.95,m);float s=${snow.toFixed(2)}*smoothstep(.0,.16,uSnow*1.25-.45+(up-.62)*.9+(q-.5)*.3)*smoothstep(.25,.6,up);c=mix(c,vec3(.80,.86,.94),s);n=normalize(mix(n,G,s*.7));}`,
    head = 'uniform float uSnow;',
    uniforms = { uSnow: S.uSnow };
  return {
    granite: stuff(granite, { map: 'tri', scale: 0.55, vary: 0.3, extra: top(1), head, uniforms, key: 'gr' }),
    pale: stuff(granite, {
      map: 'tri',
      scale: 0.7,
      tint: [3.1, 3.0, 2.8],
      vary: 0.12,
      extra: top(0, 0.5),
      head,
      uniforms,
      key: 'pale',
    }),
    slate: stuff(granite, {
      map: 'tri',
      scale: 0.62,
      vary: 0.22,
      tint: [0.3, 0.295, 0.285],
      bump: 0.8,
      extra: `{float e=smoothstep(.50,.85,wn(W*2.3)*.6+wn(W*7.)*.4)*(1.-smoothstep(.86,.985,G.y));c=mix(c,vec3(.07,.10,.02)*(.6+.8*wn(W*60.)),e);float s=smoothstep(.62,.8,wn(W*3.1+5.)*.6+wn(W*11.)*.4)*.5*smoothstep(.9,1.,G.y);c=mix(c,vec3(.13,.135,.11),s);}`,
      key: 'sl',
    }),
    boulder: stuff(slate, {
      map: 'tri',
      scale: 0.7,
      tint: [0.34, 0.34, 0.37],
      rough: 0.75,
      vary: 0.2,
      wet: 0.3,
      local: true,
      key: 'bo',
    }),
    wood: stuff(wood, { map: 'tri', scale: 0.7, tint: [0.7, 0.56, 0.42], vary: 0.24, key: 'wd' }),
    bush: stuff(granite, {
      map: 'tri',
      scale: 0.8,
      tint: [0.3, 0.55, 0.12],
      bump: 1.8,
      vary: 0.5,
      extra: `c*=.35+1.3*pow(wn(W*17.)*.5+wn(W*41.)*.5,1.6);n=normalize(n+(vec3(wn(W*23.),wn(W*23.+9.),wn(W*23.+17.))-.5)*1.5);${top(0, 1)}`,
      head,
      uniforms,
      key: 'bush',
    }),
    bar: stuff(wood, { map: 'tri', scale: 0.5, tint: [0.78, 0.66, 0.52], vary: 0.15, key: 'bar' }),
    bark: stuff(granite, {
      map: 'tri',
      scale: 0.9,
      tint: [0.42, 0.3, 0.24],
      bump: 1.6,
      extra: top(0.0, 1),
      head,
      uniforms,
      key: 'bk',
    }),
    plain: painted({ coat: 0.25 }),
    dull: painted({}),
  };
}
