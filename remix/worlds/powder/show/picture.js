/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clamp,mix,noise}from'/remix/parts/kit/shape.js';
import{M}from'../look/stuff.js';
import{draw}from'/remix/parts/marks.js';
import{pen,pixels,sheet}from'../world/letters.js';

const SAGS=0.07;
const POURS=0.36;


const SANDS={
attract:[40,225,2],
orbit:[86,223,3],
pour:[150,222,4],
};

export class Picture{
#t=-1;
constructor(grains,say){
Object.assign(this,{grains,say});
}
load(made,page){
Object.assign(this,{made,page});
this.#t=-1;
this.sands=null;
this.cells=this.mask=null;
this.phase=0;
}
get changing(){
return this.#t>=0;
}
show(app,symbol,atOnce){
if(!this.made)return 0;
const{rect,whole}=this.made;
this.app=app;
this.sands=symbol?(SANDS[app.motion]??SANDS.pour):null;
this.cells=symbol?this.#mark(app):whole;
this.grains.belongs(rect,this.cells,atOnce);
this.grains.picture.line=1e6;
this.#t=atOnce?-1:0;
if(!atOnce)this.say('pour-out',this.made.cx);
return this.sands?.[2]??1;
}
pour(){
if(!this.sands||!this.made)return;
this.phase=(this.phase+1)%4;
const{cx,cy,q}=this.made;
this.grains.act('box',cx,cy,25*q,M.air,1,0,25*q);
this.grains.wind(cx,cy,32*q,{out:true,long:0.26});
this.show(this.app,true,false);
}
#mark(app){
const{rect,blank,q,cx,cy}=this.made;
const[x0,y0,x1,y1]=rect;
const[w,h]=[x1-x0,y1-y0];
const size=38*q;
sheet(w,h);
pen.fillStyle='#fff';
draw(pen,app,cx-x0,cy-y0,size);
const ink=pixels();
const out=(this.mask??=blank.slice());
out.set(blank);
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
const t=u*7+this.phase*0.25;
if((t+2)%1<0.15)return pale;
return Math.max(1,base+Math.floor(t)*4-10);
}
step(dt){
if(this.#t<0)return false;
const{grains,made,page}=this;
this.#t+=dt;
const u=(this.#t-SAGS)/POURS;
if(u<0)return false;
const[x0,y0,x1,y1]=made.rect;
if(u>1.25){

grains.belongs(made.rect,this.cells,true);
grains.picture.line=1e6;
this.#t=-1;
return true;
}
grains.picture.line=mix(y1,y0-2,clamp(u));

if(u<0.9){
const[base,pale]=this.sands??[0,0];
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
