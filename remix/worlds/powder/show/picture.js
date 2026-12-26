/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clamp,mix,noise}from'/remix/parts/kit/shape.js';
import{M}from'../look/stuff.js';
import{draw}from'/remix/parts/marks.js';
import{pen,pixels,sheet}from'../world/letters.js';

const SAGS=0.4;
const POURS=1.15;

const SANDS=[
[138,232],
[92,236],
[160,232],
[112,226],
];

export class Picture{
#t=-1;
constructor(grains,say){
Object.assign(this,{grains,say});
}
load(made,page){
Object.assign(this,{made,page});
this.#t=-1;
}
get changing(){
return this.#t>=0;
}

show(app,n,atOnce){
if(!this.made)return;
const{rect,whole}=this.made;
this.sands=n?SANDS[(n-1)%SANDS.length]:null;
this.cells=n?this.#mark(app):whole;
this.grains.belongs(rect,this.cells);
this.grains.picture.line=atOnce?-1:1e6;
this.#t=atOnce?SAGS+POURS:0;
if(!atOnce)this.say('pour-out',this.made.cx);
}
#mark(app){
const{rect,blank,q,cx,cy}=this.made;
const[x0,y0,x1,y1]=rect;
const[w,h]=[x1-x0,y1-y0];
const size=35*q;
sheet(w,h);
pen.fillStyle='#fff';
draw(pen,app,cx-x0,cy-y0,size);
const ink=pixels();
const out=blank.slice();
for(let y=0;y<h;y++)
for(let x=0;x<w;x++){
const n=(x+y*w)*4;
if(ink[n+3]<128)continue;
out[n]=M.pict;
out[n+1]=Math.random()*256;
out[n+3]=this.#layer(x,y-(cy-y0)+size/2,size);
}
return out;
}

#layer(x,y,size){
const[base,pale]=this.sands;
const u=y/size+noise((x/size)*2.2,3,1)*0.09+noise((x/size)*9,y*0.02,2)*0.014;
const t=u*7;
if(t%1<0.2)return pale;
return(base+Math.floor(t)*4)%256;
}
step(dt){
if(this.#t<0)return false;
const{grains,made,page}=this;
this.#t+=dt;
const u=(this.#t-SAGS)/POURS;
if(u<0)return false;
const[x0,y0,x1,y1]=made.rect;
if(u>1.25){
grains.picture.line=1e6;
this.#t=-1;
return true;
}
grains.picture.line=grains.picture.line<0?-1:mix(y1,y0-2,clamp(u));

if(u<0.9){
const[base,pale]=this.sands??[];
for(let i=0;i<4;i++){
const x=mix(x0,x1,0.22+Math.random()*0.56);
const y=made.cy-25*made.q;
const hue=Math.random()<0.25?pale:base+Math.random()*40;
grains.act('box',x,y,2.2*page.S,this.sands?M.sand:M.powder,0.6,hue%256,3);
}
this.say('grains',made.cx,{gap:0.09,gain:0.5});
}
return false;
}
}
