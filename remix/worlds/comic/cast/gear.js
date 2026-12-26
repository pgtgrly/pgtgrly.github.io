/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{blob}from'/remix/parts/kit/geo.js';
import{bone,smin}from'/remix/parts/kit/shape.js';
import{P,pen,tint}from'../pen.js';

export const INKS={
skin:tint(6,34,52),
hair:tint(70,45,10),
suit:tint(0,100,92),
glove:tint(0,6,28),
boot:tint(35,60,70),
scarf:tint(0,12,100),
steel:tint(26,8,6),
brass:tint(0,28,95),
glass:tint(48,0,8),
blue:tint(82,38,0),
sky:tint(50,4,0),
white:[0,0,0],
beak:tint(0,38,100),
orange:tint(0,72,100),
black:tint(45,40,25),
};
let plain;
export const PLAIN=()=>(plain||=pen({key:'plain'}));
export const solid=(g,m)=>{
const o=new T.Mesh(g,m||PLAIN());
o.frustumCulled=false;
return o;
};

export const carve=(f,lo,hi,cell,c,o)=>P(blob(f,lo,hi,cell),c,o);

export const lock=(x,y,z,pts,r)=>{
let f=1e9;
for(let i=0;i<pts.length-1;i++){
const u=i/(pts.length-1),
v=(i+1)/(pts.length-1);
f=smin(f,bone(x,y,z,...pts[i],...pts[i+1],r*(1-u)+0.006,r*(1-v)+0.006),0.02);
}
return f;
};
