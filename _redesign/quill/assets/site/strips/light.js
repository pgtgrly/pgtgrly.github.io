/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// One low lamp and a pale room. How paper answers to them: the strips and the card both use these lines.
export const LIGHT = `
uniform vec3 uLamp,uLampC,uRoom; // the way to the lamp, its light, and what comes from everywhere else
uniform highp sampler2DShadow uShade; uniform highp sampler2D uDeep; uniform mat4 uLampAll; uniform vec4 uGrain; // the shadow map: how far to step off a wall, how much nearer to read, the size of a dot of it, and how deep all of it is
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float soft(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float turned(){ return 6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
uniform vec4 uNear; // where the lamp's light is strongest, how wide it is, and how much less there is far off
float fall(vec2 p){ vec2 d=(p-uNear.xy)/uNear.z; return 1.-uNear.w*smoothstep(0.,1.6,length(d)); }
vec3 inLamp(vec3 p){ return (uLampAll*vec4(p,1.)).xyz*.5+.5; }
// a wall or an edge: how far off is what stands in the light, and then a few looks as wide as its shadow is soft
float lit(vec3 p,vec3 n){ vec3 c=inLamp(p+n*uGrain.x); c.z-=uGrain.y; float t=turned(),far=0.,m=0.; for(int i=0;i<4;i++){ float a=t+float(i)*1.571,d=texture(uDeep,c.xy+vec2(cos(a),sin(a))*uGrain.z*(1.+float(i))).r; if(d<c.z){ far+=c.z-d; m++; } }
  float r=clamp(m>0.?far/m*uGrain.w*.09:.6,.6,5.),s=0.; for(int i=0;i<LOOKS;i++){ float k=(float(i)+.5)/float(LOOKS),a=t+float(i)*2.4; s+=texture(uShade,vec3(c.xy+vec2(cos(a),sin(a))*sqrt(k)*uGrain.z*r,c.z)); } return s/float(LOOKS); }
// the card: the further off whatever stands in the light, the softer its shadow
float laid(vec3 p){ vec3 c=inLamp(p); c.z-=uGrain.y; float t=turned(),far=0.,n=0.; for(int i=0;i<LOOKS;i++){ float k=(float(i)+.5)/float(LOOKS),a=t+float(i)*2.4; float d=texture(uDeep,c.xy+vec2(cos(a),sin(a))*sqrt(k)*uGrain.z*7.).r; if(d<c.z){ far+=c.z-d; n++; } }
  float r=n>0.?clamp(far/n*uGrain.w*.075,.6,9.):.8,s=0.; for(int i=0;i<LOOKS+4;i++){ float k=(float(i)+.5)/float(LOOKS+4),a=t+2.+float(i)*2.4; s+=texture(uShade,vec3(c.xy+vec2(cos(a),sin(a))*sqrt(k)*uGrain.z*r,c.z)); } return s/float(LOOKS+4); }
`;
