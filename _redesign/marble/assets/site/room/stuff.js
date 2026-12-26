/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// What everything is made of: walnut, steel, brass, ivory paint, and the old green boards of the wall.
import { stuff } from '../kit/look.js';
import { painted } from '../kit/geo.js';

export function stuffs({ look, phone }) {
  const sz = phone ? 512 : 1024,
    grain = (flip) =>
      look.tile({
        size: sz,
        bump: 0.5,
        height: `vec2 q=${flip ? 'p.yx' : 'p'};float a=tf(vec2(q.x,q.y*6.),4.);h=.012*tn(vec2(q.x*4.,q.y*150.+a*9.),256.)+.02*a;h-=.008*smoothstep(.75,.9,tn(vec2(q.x*26.,q.y*300.),512.));`,
        colour: `vec2 q=${flip ? 'p.yx' : 'p'};float g=tf(vec2(q.x,q.y*5.),3.),b=sin((q.y*9.+g*3.2)*6.283)*.5+.5;c=mix(vec3(.085,.032,.014),vec3(.30,.135,.058),b*.55+.45*tn(vec2(q.x*3.,q.y*90.),256.));c=mix(c,vec3(.05,.018,.008),.6*smoothstep(.7,.9,tn(vec2(q.x*26.,q.y*300.),512.)));rough=.42+.2*b;`,
      });
  const gx = grain(false),
    gy = grain(true),
    walnut = stuff(gx, { scale: 0.16, vary: 0.35, coat: 0.35 }),
    walnutV = stuff(gy, { scale: 0.16, vary: 0.35, coat: 0.35 }),
    slab = stuff(gx, { scale: 0.16, vary: 0.3, tint: [0.4, 0.33, 0.3], rough: 1.8, key: 'slab' });
  const scr = look.tile({
    size: 512,
    bump: 0.16,
    height: 'h=.01*tn(vec2(p.x*3.,p.y*200.),256.)+.006*tf(p,9.);',
    colour: 'c=vec3(.92)-.10*tf(p,8.);rough=.75+.7*smoothstep(.45,.8,tf(p,5.));',
  });
  const steel = stuff(scr, { scale: 0.5, metal: 1, tint: [0.82, 0.84, 0.86], rough: 0.2, vary: 0.06 }),
    brass = stuff(scr, {
      scale: 0.5,
      metal: 1,
      tint: [0.98, 0.62, 0.22],
      rough: 0.27,
      vary: 0.14,
      key: 'b',
    });
  const wall = stuff(
    look.tile({
      size: sz,
      bump: 0.75,
      height:
        'float b=abs(fract(p.x*3.)-.5);h=-.03*smoothstep(.485,.497,b)+.012*tf(p*vec2(1.,.25),12.)+.004*tn(vec2(p.x*220.,p.y*18.),256.);id.x=smoothstep(.70,.80,tf(p*vec2(2.,1.),16.)+.16*tn(p*90.,90.)+.10*smoothstep(.40,.5,b));h-=.006*id.x;',
      colour:
        'c=mix(vec3(.024,.080,.076),vec3(.036,.105,.098),tf(p,5.));c=mix(c,vec3(.20,.155,.10),id.x*.6);c*=.85+.3*tn(vec2(p.x*220.,p.y*12.),256.);rough=.62;',
    }),
    { scale: 0.075, vary: 0.35, extra: 'c*=mix(.62,1.12,smoothstep(.2,.8,wn(W*.05)));' },
  );
  // the rails darken where the wire goes behind a letter, so they carry their own colours
  const rail = stuff(scr, {
    scale: 0.5,
    metal: 1,
    tint: [0.86, 0.88, 0.9],
    rough: 0.18,
    vary: 0.05,
    colours: true,
    key: 'r',
  });
  return { walnut, walnutV, slab, steel, brass, wall, rail, glossy: painted({ coat: 1 }) };
}
