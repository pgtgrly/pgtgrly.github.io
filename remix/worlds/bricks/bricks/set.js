/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{rng}from'/remix/parts/kit/shape.js';
import words from'/remix/parts/words.js';
import{heap}from'./plastic.js';
import{PAINT}from'./pieces.js';
import{boxOfBricks}from'./box.js';
import{shown}from'./apps.js';
import{LAST,STUDIO,now,phone,state}from'./now.js';
import{mat,scene}from'./room.js';

export let box,N,sets;
export let P,Q,C;
export let p0,q0;
export let vel,spin,rest;
export let slotIn;
export let here;
let heaps=[],
kindOf=null;
export const trips=new Map();
const palette=PAINT.map((c)=>new T.Color(c)),
[first='A',last=first]=String(words.name||'')
.toUpperCase()
.split(/\s+/)
.filter(Boolean)
.slice(0,2);

export function unpack(){
now.tall=innerWidth/innerHeight<0.9;
for(const h of heaps){
scene.remove(h.mesh,h.cast);
h.mesh.geometry.dispose();
h.cast.geometry.dispose();
h.cast.customDepthMaterial.dispose();
}
box=boxOfBricks({tall:now.tall,first,last,apps:shown});
N=box.N;
sets=box.sets;
[P,Q,C,q0]=[0,1,2,3].map(()=>new Float32Array(N*4));
[p0,vel,spin]=[0,1,2].map(()=>new Float32Array(N*3));
P.fill(1);
rest=new Uint8Array(N);
here=new Uint8Array(N);
slotIn=new Float32Array(N);
const r=rng(3);
for(let i=0;i<N;i++){
slotIn[i]=r()*0.97+0.01;
const c=palette[box.C[i]];
C.set([c.r,c.g,c.b,slotIn[i]],i*4);
}
heaps=box.range
.map(
([a,b],t)=>b>a&&heap(scene,mat,t,...[P,Q,C].map((A)=>A.subarray(a*4,b*4)),phone),
)
.filter(Boolean);
trips.clear();
kinds(sets[0],true);
Object.assign(now,{alt:null,trip:null,fall:null,held:null,land:null});
state.head=null;
state.swap=false;
}

export function kinds(S,force){
if(kindOf===S&&!force)return;
kindOf=S;
for(let b=0;b<N;b++)C[b*4+3]=S.K[b]+slotIn[b];
for(const h of heaps)h.colour();
}
export const touch=()=>{
for(const h of heaps)h.touch();
};

export const current=(i=Math.round(now.u))=>now.alt||sets[i];
export const studio=(S)=>(sets[STUDIO]=S);
export const isStudio=()=>Math.round(now.u)===STUDIO;
export const isLast=()=>Math.round(now.u)===LAST;
export const turnTo=(A,i,q)=>{
q[0]=A[i*4];
q[1]=A[i*4+1];
q[2]=A[i*4+2];
q[3]=A[i*4+3];
return q;
};
