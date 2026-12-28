/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{EMPTY,I,art,rare}from'./draft.js';

const LAY=0.1,
SOLID=new Set([I.night,I.frost]);

class Figure{

constructor(kind,k,top){
const[w,h]=kind.SIZE;
Object.assign(this,{kind,k,top,w:Math.ceil(w*k),h:Math.ceil(h*k)});
this.now=null;
this.next=null;
this.row=0;
}
frame(pose,i,j){
const{kind,k,w,h}=this,
px=art(
w,
h,
(x)=>{
x.scale(k,k);
kind.draw(x,pose,k);
},
kind.ONLY,
);
return{i:Math.round(i),j:Math.round(j),px};
}

get box(){
const all=[this.now,this.next].filter(Boolean);
if(!all.length)return null;
const i=Math.min(...all.map((f)=>f.i)),
j=Math.min(...all.map((f)=>f.j));
return{
i,
j,
w:Math.max(...all.map((f)=>f.i))+this.w-i,
h:Math.max(...all.map((f)=>f.j))+this.h-j,
};
}

over(i,j){
const f=this.now,
a=i-(f?.i??0),
b=j-(f?.j??0);
return!!f&&a>=0&&a<this.w&&b>=0&&b<this.h&&f.px[b*this.w+a]!==EMPTY;
}
lay(out,i0,j0,w,h,nx){
const b=this.box;
if(!b)return;
for(let j=Math.max(j0,b.j);j<Math.min(j0+h,b.j+b.h);j++){
const f=this.next&&j<b.j+this.row?this.next:this.now;
if(!f||f.gone||j<f.j||j>=f.j+this.h)continue;
for(let i=Math.max(i0,f.i,0);i<Math.min(i0+w,f.i+this.w,nx);i++){
const c=f.px[(j-f.j)*this.w+i-f.i];
if(c===EMPTY)continue;
const k=((j-j0)*w+i-i0)*4;
out[k+1]=c;
if(SOLID.has(c))out[k]=c;
out[k+2]=rare(i,j)?255:0;
out[k+3]=0;
}
}
}
}

export class Figures{
constructor(w){
this.w=w;
this.all=[];
this.patch=new Uint8Array(0);
}
add(kind,k,top=false){
const f=new Figure(kind,k,top);
this.all.push(f);
return f;
}
clear(){
this.all=[];
this.patch=new Uint8Array(0);
}

pose(f,pose,i,j,now=this.w.calm){
this.#finish(f);
f.next=pose?f.frame(pose,i,j):{i:f.now?.i??0,j:f.now?.j??0,px:f.now?.px,gone:true};
f.row=0;
if(now)this.#finish(f);
}
step(dt){
for(const f of this.all)if(f.next)this.#on(f,Math.ceil((f.box.h*dt)/LAY));
}
#on(f,rows){
const b=f.box,
from=f.row;
f.row=Math.min(b.h,from+rows);
this.send(b.i,b.j+from,b.w,f.row-from);
if(f.row<b.h)return;
f.now=f.next.gone?null:f.next;
f.next=null;
}
#finish(f){
if(f.next)this.#on(f,1e4);
}

send(i,j,wide,high){
const{D,spinner}=this.w,
a=Math.max(0,Math.floor(i)),
b=Math.max(0,Math.floor(j)),
w=Math.min(D.nx,Math.ceil(i+wide))-a,
h=Math.min(D.ny,Math.ceil(j+high))-b;
if(w<=0||h<=0)return;


const n=w*h*4;
if(this.patch.length<n)this.patch=new Uint8Array(n);
spinner.change(a,b,w,h,this.compose(a,b,w,h,false,this.patch));
}

compose(i0,j0,w,h,plain=false,out=new Uint8Array(w*h*4)){
const{D,mend}=this.w,
lay=(top)=>this.all.forEach((f)=>(f.top||!mend.torn)===top&&f.lay(out,i0,j0,w,h,D.nx));
for(let j=0;j<h;j++){
const k=((j0+j)*D.nx+i0)*4;
out.set(D.a.subarray(k,k+w*4),j*w*4);
}
if(plain){
for(const f of this.all)if(!f.top)f.lay(out,i0,j0,w,h,D.nx);
return out;
}
lay(false);
mend.over(out,i0,j0,w,h);
lay(true);
return out;
}
}
