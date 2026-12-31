/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{sin,cos,hypot}from'/remix/parts/paintbox.js';

export const cross=(a,b)=>[
a[1]*b[2]-a[2]*b[1],
a[2]*b[0]-a[0]*b[2],
a[0]*b[1]-a[1]*b[0],
];
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const unit=(a)=>{
const l=hypot(...a)||1;
return a.map((v)=>v/l);
};

export function camera(){
const eye={
at:[0,0,0],
near:0.12,
far:1400,

set(at,turn,lift,high,aspect,roll=0){
const front=[sin(turn)*cos(lift),sin(lift),-cos(turn)*cos(lift)];
let right=[cos(turn),0,sin(turn)],
up=cross(right,front);
if(roll){
const c=cos(roll),
s=sin(roll);
[right,up]=[right.map((v,i)=>v*c+up[i]*s),up.map((v,i)=>v*c-right[i]*s)];
}
const{near,far}=eye,
across=high*aspect,
a=(far+near)/(near-far),
b=(2*far*near)/(near-far);
const row=(v,k)=>[v[0]*k,v[1]*k,v[2]*k,-dot(v,at)*k];
const deep=row(front,1);
Object.assign(eye,{at,front,right,up,high,across});
eye.rows=[row(right,1/across),row(up,1/high),[-a*deep[0],-a*deep[1],-a*deep[2],-a*deep[3]+b],deep].flat();
return eye;
},

dot(p){
const d=p.map((v,i)=>v-eye.at[i]),
z=dot(d,eye.front);
return[dot(d,eye.right)/z/eye.across,dot(d,eye.up)/z/eye.high,z];
},

ray:(x,y)=>
unit(eye.front.map((v,i)=>v+eye.right[i]*x*eye.across+eye.up[i]*y*eye.high)),

place:(x,y,far)=>
eye.at.map(
(v,i)=>v+far*(eye.front[i]+eye.right[i]*x*eye.across+eye.up[i]*y*eye.high),
),
};
return eye;
}
