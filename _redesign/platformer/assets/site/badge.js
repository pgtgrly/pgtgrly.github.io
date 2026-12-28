/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The studio's badge as a beer mat: orange card, a bomb with a crack in it, and a cron asterisk for a spark.
import * as T from './kit/three.min.js';
import { at, can, mesh } from './kit/geo.js';
import { reverse } from './enamel.js';
const { PI } = Math;

export function badge({ scene, D, X, Y, R, u, top }) {
  const tip = { value: new T.Vector2(0, 1) },
    lit = { value: 0 }, // the spark
    away = { value: 0 }, // 1 when the bomb has gone off
    body = { value: 1 }, // how much of the bomb is there
    m = D.drawn({
      tile: D.plain,
      scale: 0.3,
      colour: [1, 1, 1],
      raw: 1,
      key: 'badge',
      cell: 0.11,
      coat: 0.5,
      rough: 0.9,
      uniforms: { uLit: lit, uAway: away, uBody: body, uTip: tip },
      head: 'uniform vec2 uTip; uniform float uLit,uAway,uBody;float cap(vec2 p,vec2 a,float r){float h=clamp(dot(p,a)/dot(a,a),0.,1.);return length(p-a*h)-r;}',
      extra: `vec2 q=(W.xy-vec2(${X.toFixed(3)},${Y.toFixed(3)}))/${u.toFixed(5)};q.x=(q.x-uTip.x/${u.toFixed(5)})*uTip.y;q.y=-q.y;vec2 s=q-vec2(15.,-16.5);float d=length(q),e=1e3;for(int i=0;i<3;i++){float a=1.5708+float(i)*1.0472;vec2 v=vec2(cos(a),sin(a))*7.2;e=min(e,min(cap(s,v,1.8),cap(s,-v,1.8)));}c=mix(vec3(1.,.125,.018),vec3(.905,.87,.79),smoothstep(25.8,26.3,d));float on=1.-uAway;vec3 k=vec3(.012,.012,.016);c=mix(c,k,smoothstep(1.9,1.5,e)*on);c=mix(c,vec3(.905,.87,.79),smoothstep(.2,-.2,e)*on);c=mix(c,vec3(1.,.125,.018),smoothstep(1.9,1.5,length(s))*on);glow+=vec3(1.,.42,.08)*uLit*(smoothstep(.6,-.8,e)*2.2+exp(-max(e,0.)*.55)*.5)*on;vec2 b=q-vec2(-3.5,4.);float cr=1e3;{float bd=length(b)+(wn(vec3(q*.9,3.))-.5)*.7;c=mix(c,k*1.3+vec3(.10,.10,.12)*smoothstep(.62,.68,bd/16.6)*smoothstep(.84,.78,bd/16.6)*smoothstep(.45,.75,dot(normalize(b),normalize(vec2(-.62,-.78)))-.15),smoothstep(16.5,15.9,bd)*uBody);vec2 nd=vec2(.5532,-.8330),nm=vec2(dot(b,nd),dot(b,vec2(.8330,.5532)));c=mix(c,k*1.3,smoothstep(.25,-.25,max(abs(nm.x-18.2)-2.9,abs(nm.y)-5.4)+(wn(vec3(q*1.3,7.))-.5)*.5)*uBody);}{vec2 z[5];z[0]=vec2(8.9,-5.6);z[1]=vec2(6.0,-2.4);z[2]=vec2(2.6,-2.1);z[3]=vec2(.3,1.6);z[4]=vec2(-1.6,2.0);for(int i=0;i<4;i++){vec2 v=z[i+1]-z[i];cr=min(cr,cap(q-z[i]-vec2(-.6,-.2),v,mix(.95,.25,float(i)/4.)));}}c=mix(c,vec3(.905,.87,.79),smoothstep(.25,-.1,cr)*on);`,
    });
  const disc = mesh(
    at(can(R, R - 0.05, 0.42, 96), 0, 0, 0, PI / 2),
    new T.MeshStandardMaterial({ color: '#b98d5c', roughness: 0.95 }),
  );
  disc.position.set(X, Y, 0.3 + 0.21);
  scene.add(disc);
  const face = mesh(new T.CircleGeometry(R - 0.02, 96), m, { cast: false });
  face.position.set(X, Y, top + 0.004);
  scene.add(face);
  return { lit, away, body, ...reverse({ scene, disc, face, X, R, tip }) };
}
