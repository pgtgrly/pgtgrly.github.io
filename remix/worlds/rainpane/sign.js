/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{smooth}from'/remix/parts/kit/shape.js';
import{now,still}from'./page.js';

const SIZE=512,
LONG=7.5;

export class Sign{
constructor(gx){
this.gx=gx;
this.at=[0.3,0.13,0.19,0.19];
this.gain=0;
this.moving=false;
this.since=LONG;
const c=Object.assign(document.createElement('canvas'),{width:SIZE,height:SIZE}),
mark=new Image();
mark.src='/remix/parts/studio-mark.svg';
this.ready=mark.decode().then(
()=>{
c.getContext('2d').drawImage(mark,8,8,SIZE-16,SIZE-16);
gx.put(gx.signT,c,true);
gx.stale=true;
},
()=>{},
);
}

place(x,y,r){
const[vx,vy,vw,vh]=this.gx.view;
this.at=[((x/now.A)*2-1)*vw+vx,(1-y*2)*vh+vy,r*2*vh,r*2*vh];
this.spot=[x,y,r];
this.gx.stale=true;
}
short(){
this.since=0;
}
step(dt,near){
this.since=Math.min(LONG,this.since+dt);
const s=this.since,
out=still?0:smooth(0,0.8,s)*(1-smooth(2.4,LONG-1.5,s)),
own=still?1:1-smooth(0.05,0.6,s)+smooth(4,LONG,s),
gain=near*own;
now.dark=Math.round(out*24)/24;
this.moving=Math.abs(gain-this.gain)>0.01;
if(this.moving)this.gain=gain;
}
}
