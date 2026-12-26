/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{rng,clamp}from'/remix/parts/kit/shape.js';

export const NEVER=1e9;

export const NEAR=[
[1,0],
[0,1],
[1,1],
[-1,1],
];

export function grid(W,H,g,seed){
const cols=Math.ceil(W/g)+1,
rows=Math.ceil(H/g)+1,
N=cols*rows,
roll=rng(seed),
point=()=>new Float32Array(N),
tube=()=>new Float32Array(N*4);
const m={
g,
cols,
rows,
N,
t:0,
turn:0,
food:[],
front:[],
hx:point(),
hy:point(),
x:point(),
y:point(),
wet:point().fill(NEVER),
kin:new Uint8Array(N),
shut:new Uint8Array(N),
bare:new Uint8Array(N),
quick:point(),
want:[point(),point()],
D:tube(),
Q:tube(),
L:tube(),
sore:tube(),
strong:tube(),
tie:new Uint8Array(N*4),
pin:new Uint8Array(N),
held:new Uint8Array(N),
ends:new Int32Array(N*4),
};
for(let j=0,n=0;j<rows;j++)
for(let i=0;i<cols;i++,n++){
m.hx[n]=m.x[n]=(i+(roll()-0.5)*0.72)*g;
m.hy[n]=m.y[n]=(j+(roll()-0.5)*0.72)*g;
m.quick[n]=0.55+roll()*0.9;
}
for(let n=0;n<N;n++)
for(let k=0;k<4;k++){
const i=(n%cols)+NEAR[k][0],
j=((n/cols)|0)+NEAR[k][1],
o=i<0||i>=cols||j>=rows?-1:j*cols+i;
m.ends[n*4+k]=o;
if(o>=0)m.L[n*4+k]=Math.hypot(m.hx[o]-m.hx[n],m.hy[o]-m.hy[n])/g;
}
return m;
}


export const round=({cols,rows},n)=>{
const out=[],
i=n%cols,
j=(n/cols)|0;
for(let b=-1;b<2;b++)
for(let a=-1;a<2;a++)
if((a||b)&&i+a>=0&&i+a<cols&&j+b>=0&&j+b<rows)out.push(n+a+b*cols);
return out;
};

export const incoming=({cols,rows,ends},n,f)=>{
for(let k=0;k<4;k++){
const i=(n%cols)-NEAR[k][0],
j=((n/cols)|0)-NEAR[k][1];
if(i<0||i>=cols||j<0||j>=rows)continue;
const o=j*cols+i;
if(ends[o*4+k]===n)f(o*4+k,o);
}
};
export const nearest=({cols,rows,g},x,y)=>
clamp(Math.round(x/g),0,cols-1)+cols*clamp(Math.round(y/g),0,rows-1);

export const free=({cols,rows,g,hx,hy,shut},x,y)=>{
let best=-1,
near=1e9;
const i0=Math.round(x/g),
j0=Math.round(y/g);
for(let j=j0-3;j<=j0+3;j++)
for(let i=i0-3;i<=i0+3;i++){
if(i<0||j<0||i>=cols||j>=rows)continue;
const n=j*cols+i,
q=(hx[n]-x)**2+(hy[n]-y)**2;
if(!shut[n]&&q<near){
near=q;
best=n;
}
}
return best;
};
