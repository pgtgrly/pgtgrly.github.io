/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{fbm,noise,rng,smin,smooth}from'/remix/parts/kit/shape.js';
import{distance}from'/remix/parts/kit/strokes.js';
import{skin}from'./skin.js';
import{CLEAR,Volume,clamp}from'./volume.js';

const SET=0.02;


export class Lake{

constructor(spec){
Object.assign(this,spec);
const v=(this.v=new Volume(spec.box,spec.cell));
this.lines=new Float32Array(v.nx*v.nz).fill(CLEAR);


this.wave=new Float64Array(v.nx*v.nz);
this.speckle=new Float64Array(v.nx*v.nz);
const far=spec.strokes&&distance(spec.strokes);
for(let k=0,n=0;k<v.nz;k++)
for(let i=0;i<v.nx;i++,n++){
const[x,z]=[v.min[0]+i*v.cell,v.min[2]+k*v.cell];
this.wave[n]=fbm(x*2.1,z*2.1,3,3);
this.speckle[n]=0.012*noise(x*3,z*3,9);
if(far)this.lines[n]=far(x,z)-spec.pen*(1+0.22*noise(x*2.3,z*2.3,1));
}
}
at(burnt){
const{v,feet,thick,lines}=this;
const{nx,ny,nz,cell,min,g}=v;
const grown=Math.min(1,burnt);
const drawn=smooth(1,2,burnt);
for(let k=0;k<nz;k++)
for(let i=0;i<nx;i++){
const[x,z]=[min[0]+i*cell,min[2]+k*cell];
const wave=this.wave[i+k*nx];
let d=CLEAR;
for(const[fx,fz,much,late]of feet){
const r=much*Math.sqrt(clamp((grown+0.14-late)/(1.14-late)));
if(r>0.02)d=smin(d,Math.hypot((x-fx)*0.8,z-fz)-r,0.22);
}
d+=0.09*wave;
if(drawn>0)
d=d*(1-drawn)+Math.min(lines[i+k*nx]+0.02*wave,d+drawn*0.5)*drawn;

const high=thick*(1+drawn*0.35);
const h=d<0?high*(1-Math.exp(d*9*(1+drawn)))+this.speckle[i+k*nx]:-d;
for(let j=0;j<ny;j++){
const y=min[1]+j*cell;
g[i+(j+k*ny)*nx]=d<0?Math.max(y-h,d*0.7):Math.hypot(d,Math.max(y,0))+0.004;
}
}
return{...skin(v),y:0,wicks:[]};
}
}


export class Fall{


constructor(spec){
Object.assign(this,{back:0.5,front:[[0,0]],...spec});
this.v=new Volume(spec.box,spec.cell);
const any=rng(spec.seed);
this.runs=spec.streams.map((s)=>({...s,seed:any()*99,path:this.path(s,any()*99)}));
}
face(y){
const{front}=this;
let i=0;
while(i<front.length-1&&y<front[i+1][0])i++;
const[a,b]=[front[i],front[Math.max(0,i-1)]];
return b[1]+(a[1]-b[1])*smooth(0,0.06,a[0]-y);
}
path({x,long,wild=0.12,foot=0},seed){
const out=[];
const step=this.cell*0.6;
for(let s=-this.back;s<0;s+=step)
out.push([x+0.05*noise(s*3,seed,1),0.012,s+this.face(0)-0.03]);
for(let s=0;s<long;s+=step){
const sway=wild*noise(s*0.9,seed,2)*smooth(0,0.6,s);

const turn=Math.min(1,s/0.07);
out.push([x+sway,0.012-s+0.03*(1-turn),this.face(-s)-0.03*(1-turn)]);
}

const[ex,ey,ez]=out.at(-1);
for(let s=0;s<foot;s+=step)out.push([ex+0.2*noise(s*2,seed,7),ey,ez+s]);
return out;
}

head(burnt){
const r=this.runs[0];
const t=clamp((burnt-r.born)/r.lasts);
return r.path[Math.round(t*(r.path.length-1))];
}
at(burnt){
const{v}=this;
v.run.fill(CLEAR,0,v.length);
for(const r of this.runs){
const t=(burnt-r.born)/r.lasts;
if(t<=0)continue;
const far=Math.min(1,t)*(1+SET)*(r.path.length-1);
for(let i=0;i<=Math.min(far,r.path.length-1);i++){
const[x,y,z]=r.path[i];
const head=Math.exp(-(((far-i)/7)**2));

const w=
r.fat*(0.74+0.3*noise(i*0.045,r.seed,0)+0.12*noise(i*0.2,r.seed,5)+0.42*head);
v.ball(x,y,z-w*0.16,w);
}
}
const{nx,ny,nz,run,g}=v;
for(let n=0,all=nx*ny*nz;n<all;n++)g[n]=run[n]>0.1?0.1:run[n];
return{...skin(v),y:0,wicks:[]};
}
}
