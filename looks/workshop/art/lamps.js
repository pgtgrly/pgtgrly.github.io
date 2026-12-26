/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'./sheet.js';

export class Lamps{
constructor(sheet){
this.sheet=sheet;
this.all=[];
}


add(name,lights=[],on=false){
const{ox,oy}=this.sheet;
const lamp={
name,
i:this.all.length,
on,
px:new Map(),
lights:lights.map(([x,y,...rest])=>[x+ox,y+oy,...rest]),
box:[1e9,1e9,-1e9,-1e9],
};
this.all.push(lamp);
return lamp;
}


put(lamp,x,y,dark,lit){
const i=this.sheet.at(x,y);
if(i<0)return;
this.sheet.put(x,y,...(lamp.on?lit:dark));
lamp.px.set(i,[dark,lit]);
const[X,Y]=[(i/4)%this.sheet.w,Math.floor(i/4/this.sheet.w)];
const b=lamp.box;
lamp.box=[Math.min(b[0],X),Math.min(b[1],Y),Math.max(b[2],X+1),Math.max(b[3],Y+1)];
}

box(lamp,x,y,w,h,dark,lit){
for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.put(lamp,x+i,y+j,dark,lit);
}


settle(){
const{px}=this.sheet;
for(const lamp of this.all)
for(const[i,[dark,lit]]of lamp.px){
const[paint,light]=lamp.on?lit:dark;
if(px[i]!==paint||Math.abs(px[i+1]/32-clamp(light,0,7.96))>0.05)lamp.px.delete(i);
}
}

turn(lamp,on){
if(lamp.on===on)return false;
lamp.on=on;
const{px}=this.sheet;
for(const[i,[dark,lit]]of lamp.px){
const[paint,light]=on?lit:dark;
px[i]=paint;
px[i+1]=clamp(light,0,7.96)*32;
}
return true;
}
}
