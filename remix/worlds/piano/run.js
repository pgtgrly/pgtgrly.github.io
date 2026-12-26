/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'/remix/parts/kit/shape.js';
import{midi}from'./keys.js';

const BOUND=2.7,
FEET=[-1.2,-0.7,0.9,1.4];

export class Run{
constructor(w){
this.w=w;
this.on=false;
this.legs=[];
}
get edge(){
const{W,U}=this.w.p;
return Math.floor(W/U/2-1.5);
}

start({letters=false,wait=0.5}={}){
const{p,duo}=this.w,
home=clamp((p.PL+p.mar+(duo.at?.[1][0]??70)*p.pit-p.W/2)/p.U,-this.edge,this.edge);
this.x=home;
this.legs=[-this.edge,this.edge,home];
this.wait=wait;
this.letters=letters;
this.on=true;
this.feet=[];
this.next=home;
}
advance(dt){
if(!this.on)return;
if((this.wait-=dt)>0)return;
const{w}=this,
to=this.legs[0],
d=Math.sign(to-this.x),
fast=w.p.phone?9.5:17;

this.feet=this.feet.filter((f)=>{
if((f.wait-=dt)>0)return true;
this.#step(f.key);
return false;
});
this.x+=d*fast*dt;
if((this.next-this.x)*d<=0){
FEET.forEach((o,i)=>this.feet.push({key:Math.floor(this.next+o*d),wait:i*0.045}));
this.next+=d*BOUND;
}
this.#pass(d);
if((to-this.x)*d>0)return;
this.legs.shift();
this.next=this.x;
if(!this.legs.length)this.#home();
}
#step(k){
const{w}=this;
if(Math.abs(k)>this.edge+1)return;
w.keys.tap(midi(k),0.16,0.22);
w.sound.play('paw',{gap:0.03,pan:k/16});
}

#pass(d){
const{tiles}=this.w;
tiles.all.forEach((_,i)=>{
if(Math.abs(tiles.key(i)+0.5-this.x)>0.7)return;
if(this.letters&&d>0&&this.legs.length===2)tiles.land(i);
else tiles.hop(i);
});
}
#home(){
if(this.letters)this.w.tiles.all_down();
this.on=this.letters=false;
this.w.duo.back();
}
}
