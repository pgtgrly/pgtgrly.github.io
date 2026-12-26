/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{FOCUS}from'./place.js';
import{pushes,sinks}from'./places/shaft.js';

const STAY=0.42;
const GO=1.75;
const SINK=0.115;
const SHARE=0.25;

const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

export class Timeline{
constructor(places){
this.places=places;
this.parts=[];
let y=0;
places.forEach((p,i)=>{
const last=i===places.length-1;
const stay=(last?0.12:STAY)+p.fall*SINK;
this.parts.push({i,from:y,stay,go:last?0:GO});
y+=stay+(last?0:GO);
});
this.long=y;
}

at(y){
const p=this.parts.findLast((q)=>y>=q.from)??this.parts[0];
const f=clamp((y-p.from)/p.stay);
const t=p.go?clamp((y-p.from-p.stay)/p.go):0;
return{i:p.i,f,t,u:p.i+(p.go?f*SHARE+t*(1-SHARE):0),way:p.i+t};
}

scroll(u){
const p=this.parts[clamp(Math.floor(u),0,this.parts.length-1)];
const r=clamp(u-p.i);
return r<SHARE?p.from+(p.stay*r)/SHARE:p.from+p.stay+((r-SHARE)/(1-SHARE))*p.go;
}

stop(i,sunk=0){
const p=this.parts[i];
const{fall}=this.places[i];
return p.from+(fall?p.stay*clamp(sunk/fall,0.02,0.98):p.stay*0.4);
}
eye({i,f,t}){
const a=this.places[i];
const b=this.places[i+1];
const[x,y,z]=[a.o[0],a.o[1]-a.fall*f,a.o[2]-FOCUS];
if(!t||!b)return[x,y,z];
return[x+(b.o[0]-x)*pushes(t),y+(b.o[1]-y)*sinks(t),z+(b.o[2]-FOCUS-z)*pushes(t)];
}
}
