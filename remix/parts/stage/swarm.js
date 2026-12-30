/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
























const STIFF=5.2,
GRIP=9,
UP=0.72,
SWAPS=9,
STEP=1/60;

export function swarm({most,near=0,turns=1,seed=1650}){
const list=()=>new Float32Array(most);
const x=list(),
y=list(),
vx=list(),
vy=list(),
gx=list(),
gy=list(),
motor=list().fill(1);

const CELLS=1024,
head=new Int16Array(CELLS),
next=new Int16Array(most);
const cell=(a,b)=>((a*73856093)^(b*19349663))&(CELLS-1);
let turn=0,
dice=seed;
const random=()=>((dice=(dice*48271)%2147483647)-1)/2147483646;

function apart(n,near,push){
head.fill(-1);
for(let i=0;i<n;i++){
const c=cell(Math.floor(x[i]/near),Math.floor(y[i]/near));
next[i]=head[c];
head[c]=i;
}
for(let i=turn;i<n;i+=turns){
const a=Math.floor(x[i]/near),
b=Math.floor(y[i]/near);
for(let p=a-1;p<=a+1;p++)
for(let q=b-1;q<=b+1;q++)
for(let j=head[cell(p,q)];j>=0;j=next[j]){
if(j===i)continue;
const dx=x[i]-x[j],
dy=y[i]-y[j],
d=Math.hypot(dx,dy);
if(d>=near||d<1e-5)continue;
const k=((near-d)/d)*push*motor[i];
vx[i]+=dx*k;
vy[i]+=dy*k;
}
}
turn=(turn+1)%turns;
}

const s={
most,
near,
n:most,
x,
y,
vx,
vy,
gx,
gy,
motor,
random,

goal(places,from=0){
const n=Math.min(places.length,s.n-from);
const mine=Array.from({length:n},(_,i)=>from+i);
const slant=(a,b)=>a+0.31*b;
mine.sort((a,b)=>slant(x[a],y[a])-slant(x[b],y[b]));
const to=places.slice(0,n).sort((a,b)=>slant(...a)-slant(...b));
const far=(i,p)=>(x[i]-p[0])**2+(y[i]-p[1])**2;
for(let k=n*SWAPS;k--;){
const a=Math.floor(random()*n),
b=Math.floor(random()*n);
const i=mine[a],
j=mine[b];
if(far(i,to[a])+far(j,to[b])<=far(i,to[b])+far(j,to[a]))continue;
[to[a],to[b]]=[to[b],to[a]];
}
mine.forEach((i,k)=>([gx[i],gy[i]]=to[k]));
},

step(dt,{fast=20,stiff=STIFF,grip=GRIP,push=9}={}){
const n=s.n;
for(let left=Math.min(dt,0.1);left>1e-4;left-=STEP){
const d=Math.min(left,STEP),
take=1-Math.exp(-grip*d);
if(s.near&&push)apart(n,s.near,push*d*1.2*turns);
for(let i=0;i<n;i++){
const top=fast*motor[i];
const a=Math.max(-top,Math.min(top,(gx[i]-x[i])*stiff)),
b=Math.max(-top*UP,Math.min(top*UP,(gy[i]-y[i])*stiff));
vx[i]+=(a-vx[i])*take;
vy[i]+=(b-vy[i])*take;
x[i]+=vx[i]*d;
y[i]+=vy[i]*d;
}
}
},

settle(){
x.set(gx);
y.set(gy);
vx.fill(0);
vy.fill(0);
},
};
return s;
}

const SQUARE={corners:[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],size:2};

export function quads(gl,{most,parts,shape=SQUARE}){
const stride=parts.reduce((a,b)=>a+b,0),
data=new Float32Array(most*stride);
const all=gl.createVertexArray(),
corners=gl.createBuffer(),
things=gl.createBuffer();
gl.bindVertexArray(all);
gl.bindBuffer(gl.ARRAY_BUFFER,corners);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(shape.corners),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0,shape.size,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ARRAY_BUFFER,things);
gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
let from=0;
parts.forEach((size,i)=>{
gl.enableVertexAttribArray(i+1);
gl.vertexAttribPointer(i+1,size,gl.FLOAT,false,stride*4,from*4);
gl.vertexAttribDivisor(i+1,1);
from+=size;
});
gl.bindVertexArray(null);
const points=shape.corners.length/shape.size;
return{
most,
data,
stride,

draw(n,again=false){
if(!n)return;
gl.bindVertexArray(all);
if(!again){
gl.bindBuffer(gl.ARRAY_BUFFER,things);
gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,Math.min(n,most)*stride);
}
gl.drawArraysInstanced(gl.TRIANGLES,0,points,Math.min(n,most));
gl.bindVertexArray(null);
},
putAway(){
gl.deleteVertexArray(all);
gl.deleteBuffer(corners);
gl.deleteBuffer(things);
},
};
}
