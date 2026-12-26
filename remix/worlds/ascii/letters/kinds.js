/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const KIND={
blank:0,
words:1,
water:2,
grass:3,
leaf:4,
solid:5,
rune:6,
dots:7,
sky:8,
beam:9,
block:10,
figure:11,
};
export const OUTSIDE=15;
export const SQUARES=128;
export const CUT=7;
export const SLOTS=64;
export const LINES=128;

export const PAGE={about:0,sea:1,sun:2,sky:3,light:4};

export const HASH=`float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;
