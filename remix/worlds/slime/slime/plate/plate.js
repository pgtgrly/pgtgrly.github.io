/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{above}from'../page.js';
export const MARGIN=48;

export const plate={
t:0,
W:0,
H:0,
top:0,
long:0,
net:null,
boxes:[],
shapes:[],
oats:[],
given:[],
salt:[],
dust:[],
bomb:null,
guest:null,
word:null,
sign:null,
tool:'oat',
ptr:null,
};

export const at=(el)=>{
const r=el.getBoundingClientRect();
return{x:r.left,y:r.top+(el.closest('.studio')?above():scrollY),w:r.width,h:r.height};
};
export const tight=(el)=>{
const r=document.createRange();
r.selectNodeContents(el);
return r.getBoundingClientRect();
};

export const splash=(
x,
y,
{n=7,fast=120,up=35,big=5,last=0.5,inks=[[1,0.72,0.1]]}={},
)=>{
for(let i=0;i<n;i++)
plate.dust.push({
x,
y,
z:4,
vx:(Math.random()-0.5)*fast,
vy:(Math.random()-0.5)*fast,
vz:up+Math.random()*up*1.2,
s:2.5+Math.random()*big,
a:0,
life:0.5+Math.random()*last,
c:inks[i%inks.length],
});
};
