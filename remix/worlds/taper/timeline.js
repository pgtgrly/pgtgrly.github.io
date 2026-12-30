/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{clamp}from'./page.js';

const STAY=0.9;
const GO=1.3;
const HOME=2;
const LEFT=0.25;
const ALONG=0.13;
const SHARE=0.25;

export class Timeline{
constructor(places){
this.parts=[];
let y=0;
places.forEach((p,i)=>{
const last=i===places.length-1;
const stay=(last?0.15:STAY)+Math.hypot(...p.fall)*ALONG+(p.extra??0)/p.world.h;
const go=last?0:i===places.length-2?HOME:GO;
this.parts.push({i,from:y,stay,go});
y+=stay+go;
});
this.long=y;
}

at(y){
const p=this.parts.findLast((q)=>y>=q.from)??this.parts[0];
const f=clamp((y-p.from)/p.stay);
const t=p.go?clamp((y-p.from-p.stay)/p.go):0;
return{i:p.i,f,t,u:p.i+(p.go?f*SHARE+t*(1-SHARE):0)};
}



rest(y,back=false){
const{i,t}=this.at(y);
if(!t)return y;
const p=this.parts[i];
return t<(back?1-LEFT:LEFT)?p.from+p.stay:this.parts[i+1].from;
}

scroll(u){
const p=this.parts[clamp(Math.floor(u),0,this.parts.length-1)];
const r=clamp(u-p.i);
return r<SHARE?p.from+(p.stay*r)/SHARE:p.from+p.stay+((r-SHARE)/(1-SHARE))*p.go;
}

stop(i,share=0){
const p=this.parts[i];
return p.from+p.stay*clamp(share,0.06,0.94);
}
}
