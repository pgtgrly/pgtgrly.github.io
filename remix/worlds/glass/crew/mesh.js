/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{w}from'../world.js';
import{PLACE,CREW,CREW_SIEVE}from'../window/shaders.js';

const DEPTH=0.035;

export class Cutouts{

constructor(figures,sheet,stone){
const count=figures.reduce((n,f)=>n+f.parts.length,0),
g=new T.BufferGeometry(),
uv=[],
index=[];
this.figures=figures;
this.spots=new T.BufferAttribute(new Float32Array(count*12),3).setUsage(T.DynamicDrawUsage);
figures.forEach((f)=>
f.parts.forEach((p)=>{
const[a,b,c,d]=p.uv,
i=uv.length/2;
uv.push(a,b,c,b,c,d,a,d);
index.push(i,i+1,i+2,i,i+2,i+3);
}),
);
g.setAttribute('position',this.spots);
g.setAttribute('normal',new T.BufferAttribute(new Float32Array(count*12).fill(0),3));
g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
g.setIndex(index);
const uniforms={
...w.glassy,
...sheet.uniforms,
uHot:(this.hot={value:-1}),
uFine:{value:sheet.car.k/w.car.k},
uStone:{value:stone},
},
flat={depthWrite:false,side:T.DoubleSide,transparent:true};
this.mesh=new T.Mesh(
g,
new T.ShaderMaterial({...flat,uniforms,vertexShader:PLACE,fragmentShader:CREW}),
);
this.mesh.frustumCulled=false;
this.mesh.renderOrder=1;

this.light=new T.Scene();
const thrown=new T.Mesh(
g,
new T.ShaderMaterial({...flat,uniforms,depthTest:false,...CREW_SIEVE}),
);
thrown.frustumCulled=false;
this.light.add(thrown);
this.eye=new T.OrthographicCamera();
this.stale=true;
this.since=1;
}
shine(r,target){
r.setRenderTarget(target);
r.render(this.light,this.eye);
r.setRenderTarget(null);
}
tick(dt){
const at=this.spots.array,
{sill}=w.pl;
let i=0;
for(const f of this.figures){
const M=f.hang();
for(const p of f.parts){
const[x0,y0,x1,y1]=f.shown(p.name)?p.box:[0,0,0,0],
m=M[p.name];
for(const[x,y]of[
[x0,y0],
[x1,y0],
[x1,y1],
[x0,y1],
]){
at[i++]=m[0]*x+m[2]*y+m[4];
at[i++]=m[1]*x+m[3]*y+m[5]+sill;
at[i++]=DEPTH;
}
}
}
this.spots.needsUpdate=true;

if((this.since+=dt)>0.07){
this.since=0;
this.stale=true;
}
}
}
