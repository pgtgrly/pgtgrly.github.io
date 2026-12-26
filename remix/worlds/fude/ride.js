/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{clamp,mix,smooth}from'./chance.js';

const NUMBERS=['fov','lift'];

export class Ride{

constructor(stops,keys){
this.stops=stops;
this.keys=keys.map((k)=>({lift:0,...k}));
this.way=0;
this.u=0;
this.speed=0;
this.measure();
}
measure(){
this.tops=this.stops.map((s)=>s.offsetTop);
this.spare=this.stops.map((s)=>Math.max(1,s.offsetHeight-innerHeight));
}

wanted(){
const y=scrollY;
const last=this.tops.length-1;
for(let i=last;i>=0;i--){
if(y<this.tops[i]-1&&i)continue;
const left=this.tops[i]+this.spare[i];
if(y<=left||i===last)return 2*i+clamp((y-this.tops[i])/this.spare[i]);
return 2*i+1+clamp((y-left)/(this.tops[i+1]-left));
}
return 0;
}

stay=(i)=>this.way-2*i;
pose(u){
const K=this.keys;
const i=clamp(
K.findLastIndex((k)=>k.u<=u),
0,
K.length-2,
);
const[a,b]=[K[i],K[i+1]];
const h=b.u-a.u;
const t=clamp((u-a.u)/h);

const lean=(n,get)=>
Number.isInteger(K[n].u)||!K[n-1]||!K[n+1]
?0
:(get(K[n+1])-get(K[n-1]))/(K[n+1].u-K[n-1].u);
const curve=(get)=>{
const[t2,t3]=[t*t,t*t*t];
return(
(2*t3-3*t2+1)*get(a)+
(t3-2*t2+t)*lean(i,get)*h+
(3*t2-2*t3)*get(b)+
(t3-t2)*lean(i+1,get)*h
);
};
const out={
at:[0,1,2].map((n)=>curve((k)=>k.at[n])),
to:[0,1,2].map((n)=>curve((k)=>k.to[n])),
};
for(const n of NUMBERS)out[n]=curve((k)=>k[n]);
return out;
}
settle(){
const i=Math.floor(this.way/2);
const k=this.way-2*i;
this.u=k<=1?i:i+smooth(0.02,0.98,k-1);
}
tick(dt,way=this.wanted()){
const was=this.u;
this.way=mix(this.way,way,1-Math.exp(-dt*5));
if(Math.abs(way-this.way)<0.0005)this.way=way;
this.settle();
this.speed=dt>0?(this.u-was)/dt:0;
}

jump(way){
this.way=way;
this.speed=0;
this.settle();
}
}
