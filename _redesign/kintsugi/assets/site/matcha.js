/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// Under the meniscus the powdered tea is opaque. A finger leaves
// a travelling group of rings that bends the reflected window.
export const matcha = `
vec3 liquid(){
 vec2 center=local.xz;
 float radius=length(center);
 vec2 to=center-repair.xy;
 float d=length(to);
 float t=repair.z;
 float k=1.81*t-d;
 float u=1.18-abs(k*.81);
 float wave=smoothstep(0.,.14,k)*smoothstep(.02,.95,u)*exp(-1.21*t);
 float slope=(sin(k*37.)*.435+sin(k*76.+.38)*.095)*wave;
 float live=light.w*.55;
 vec2 jitter=vec2(sin(center.x*7.3+live)+cos(center.y*9.22-live),sin(center.y*4.61-live))*.008;
 vec2 tilt=slope*to/max(.001,d)+jitter+center*.187*smoothstep(.82,.89,radius);
 vec3 n=normalize(N+vec3(tilt.x,-tilt.y*.56,tilt.y*.856));
 vec3 sight=normalize(vec3(0.,0.,5.4)-P);
 vec3 ray=reflect(-sight,n);
 float cloud=fleck(center*5.-tilt*2.)*.57+.43*fleck(center*15.+tilt*2.);
 float edge=1.-smoothstep(.696,.885,radius);
 float bank=smoothstep(-.63,.41,center.y+.33*center.x+.26*cloud);
 vec3 tea=mix(vec3(.124,.169,.036),vec3(.514,.689,.187),bank*.47+.42*cloud+.121*edge);
 float f=1.-max(dot(n,sight),.0);
 tea*=.617+.383*edge;
 tea+=vec3(.119,.126,.032)*f;
 tea+=vec3(.19,.222,.26)*smoothstep(.7,1.,ray.y);
 tea+=vec3(.15,.131,.037)*slope;
 float glint=pow(max(0.,dot(ray,normalize(vec3(-.24,.964,.13)))),34.);
 tea+=vec3(1.,.965,.764)*(.28*glint+.37*pane(ray));
 // A wavering band reflected from the inside wall.
 float gold=1.-smoothstep(.001,.013,abs(.844-radius-dot(tilt,center)*.094));
 tea=mix(tea,vec3(.99,.873,.497),gold*(.32+.27*sin(center.x*7.41)));
 float dust=fleck(center*260.);
 tea+=vec3(.11,.138,.041)*(dust-.5);
 // Foam breaks up near the edge and catches small points of light.
 vec2 q=(center+tilt*.12)*54.;
 float foam=speck(floor(q));
 float bub=length(fract(q)-.5);
 float ring=1.-smoothstep(.03,.14,abs(bub-.29));
 tea+=vec3(.4,.37,.208)*ring*smoothstep(.561,.889,radius+.04*cloud)*smoothstep(.63,.84,foam);
 return tea;
}
`;
