/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import*as T from'/remix/parts/kit/three.min.js';
import{TAU,rng}from'/remix/parts/kit/shape.js';
import{at,box,can,join}from'/remix/parts/kit/geo.js';
import{whole}from'/remix/parts/kit/detail.js';
import{bomb as kitBomb}from'/remix/parts/kit/studio.js';
import{INK}from'../paint.js';
import{word}from'../alphabet.js';
import{dab,parasol,sign}from'./build.js';

export const LONG=5.4,
TOP=1.16,
MACHINE=-2.05,
MOUTH=[MACHINE,TOP+1.05,0],
LID=[MACHINE,TOP+1.13,0],
TILE=0.5;

export function stand(){
const out=[],
n=15,
w=LONG/n;
for(let i=0;i<n;i++)
out.push(
dab(
at(new T.BoxGeometry(w,1.06,0.9),(i-(n-1)/2)*w,0.53,0),
i%2?INK.cream:INK.coral,
0.1,
),
);
out.push(
dab(at(box(LONG+0.3,0.1,1.2,0.04),0,TOP-0.05,0.04),INK.cream,0.2,0.5),
dab(at(new T.BoxGeometry(LONG+0.1,0.12,1),0,0.06,0),INK.navy),
);
out.push(
dab(at(box(2.9,0.7,0.08,0.1),1,0.56,0.47),INK.teal,0.2,0.4),
...sign('SNACKS',0.42,1,0.34,0.5,INK.cream,0.04),
);
out.push(...parasol(INK.butter,INK.coral).map((g)=>at(g,1.75,0,-1.2,0,0,0,1.3)));

const crate=[LONG/2+0.75,0.2];
for(const y of[0.1,0.3])
for(const s of[-1,1])
out.push(
dab(at(new T.BoxGeometry(0.9,0.13,0.04),crate[0],y,crate[1]+s*0.3),INK.wood,0.2),
dab(at(new T.BoxGeometry(0.04,0.13,0.6),crate[0]+s*0.45,y,crate[1]),INK.wood,0.2),
);
for(let i=0;i<8;i++){
const x=crate[0]+((i%4)-1.5)*0.2,
z=crate[1]+(i>3?0.14:-0.14),
ink=[INK.leaf,INK.orange,INK.coral][i%3];
out.push(
dab(can(0.075,0.085,0.3,9).translate(x,0.2,z),ink,0.8,1),
dab(can(0.025,0.06,0.16,8).translate(x,0.43,z),ink,0.8,1),
);
}
return[...out,...machine()];
}

function machine(){
const x=MACHINE,
y=TOP,
r=rng(12),
out=[
dab(at(box(1.1,0.24,0.86,0.05),x,y+0.12,0),INK.coral,0.4,0.6),
dab(at(box(1.16,0.08,0.92,0.03),x,y+0.27,0),INK.butter,0.5,0.8),
dab(at(box(1.16,0.09,0.92,0.03),x,y+1.08,0),INK.butter,0.5,0.8),

dab(at(can(0.2,0.15,0.18,14),x,y+0.88,-0.05),INK.slate,0.8,1),
dab(at(new T.BoxGeometry(1.04,0.8,0.04),x,y+0.67,-0.41),INK.rose),
];
for(const a of[-1,1])
for(const b of[-1,1])
out.push(
dab(at(new T.BoxGeometry(0.05,0.8,0.05),x+a*0.52,y+0.67,b*0.4),INK.butter,0.4,0.8),
);

for(let i=0;i<90;i++){
const a=r()*TAU,
d=Math.sqrt(r());
out.push(
at(
flake(0.075+r()*0.03,0),
x+Math.cos(a)*d*0.42,
y+0.34+(1-d*d)*0.26*(0.6+r()*0.4),
Math.sin(a)*d*0.33+0.03,
),
);
}
return out;
}

export const lid=()=>
join([
dab(at(box(0.94,0.2,0.72,0.07),0,0.1,0),INK.coral,0.5,0.6),
dab(at(box(0.5,0.1,0.4,0.04),0,0.24,0),INK.butter,0.5,0.8),
]);


export function flake(s=0.09,detail=1){
const g=whole(
[
[0,0,0,1],
[0.7,0.35,0.1,0.72],
[-0.6,0.45,0.2,0.68],
[0.1,0.75,-0.4,0.62],
[0,-0.2,0.72,0.58],
].map(([x,y,z,r],i)=>
dab(at(new T.IcosahedronGeometry(r*0.62,detail),x,y,z),i===4?INK.butter:'#fffaf0',0.9),
),
);
return g.scale(s,s,s);
}


export function tile(letter){
const{shapes}=word(letter,0.31);
return join([
dab(at(box(TILE,TILE,0.13,0.05),0,TILE/2,0),INK.butter,0.5,0.5),
dab(at(box(TILE*0.86,TILE*0.86,0.02,0.01),0,TILE/2,0.062),INK.cream,0.2),
...shapes.map((g)=>dab(at(g,0,TILE/2-0.155,0.076),INK.coral)),
]);
}


export function bomb(){
const k=kitBomb({fine:0.7}),
size=0.25,
set=(g)=>at(g,0,size,0,0,-0.35,0,size);
return{
body:join([
dab(set(k.body),INK.navy,0.8,1),
dab(set(k.cap),INK.slate,0.5,0.8),
dab(set(k.fuse),INK.butter,0.5),
dab(set(k.crack),INK.cream,0.2),
]),
spark:dab(set(k.star),INK.coral),
};
}
