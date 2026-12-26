/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{LINES,LEVELS}from'./tube.js';

const ACROSS=3.4;
const LIVE=3;
const DRIFT=4;
const FALL=1.8;
const RISE=2.4;
const KEEP=[1,1,0.92,0.8,0.62,0.46,0.34,0.24,0.16,0.1,0.04];
const TRAIL=0.42;
const BRIGHT=0.6;
const PATTERN=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map((v)=>(v+0.5)/16);

const smooth=(a,b,x)=>{
const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
return t*t*(3-2*t);
};

export class Mirror{
constructor(columns){
this.w=columns;
this.last=Math.ceil(Math.log2(columns));
this.wanted=1;
this.at=0;
this.from=0;
this.weight=new Float32Array(columns).fill(1);
this.line=new Float32Array(columns);
this.held=new Uint8Array(columns*LINES);
this.shown=new Uint8Array(columns*LINES);
}


get speed(){
return 1-this.at/(this.last+1);
}


set(speed,from=this.from){
this.wanted=speed;
this.at=(1-speed)*(this.last+1);
this.from=from;
this.fresh=true;
}

step(dt){
const goal=(1-this.wanted)*(this.last+1);
const most=(goal>this.at?FALL:RISE)*dt;
this.at+=Math.max(-most,Math.min(most,goal-this.at));
const gap=2**Math.min(this.last,this.at);
const quick=smooth(DRIFT-1,DRIFT,this.at)*(1-smooth(this.last,this.last+1,this.at));
const was=this.from;
this.from+=(gap/ACROSS)*quick*dt;
this.weigh(this.from-was);
}


weigh(moved=0){
const{w,weight,line,at,last}=this;
const whole=Math.min(last,Math.floor(at));
const part=Math.min(1,at-whole);
const gap=2**whole;
const next=whole<last?gap*2:gap;
const keep=
KEEP.at(Math.min(KEEP.length-1,whole))*(1-part)+
KEEP.at(Math.min(KEEP.length-1,whole+1))*part;
const still=smooth(last,last+1,at);
const hangs=1-(1-BRIGHT)*smooth(DRIFT,DRIFT+2,at);
const span=2**last;
const start=this.from%span;
for(let x=0;x<w;x++){
const back=(((start-x)%span)+span)%span;
const near=back%gap;
const far=back%next;
const own=far<gap?1:1-part;
const long=Math.max(1,TRAIL*gap);
const hang=whole<DRIFT-1?0:Math.exp(-near/long)*own*hangs;
weight[x]=Math.max(near<1?own:0,keep,hang)*(near<1?1:1-still);
line[x]=near<Math.max(1,moved+1)&&own>0.5?1:0;
}
}


see(lamps){
const{w,held,shown,weight,line,at,last}=this;
if(at<=0){
shown.set(lamps);
held.set(lamps);
return shown;
}
const all=at<LIVE||this.fresh;
this.fresh=false;
const solid=smooth(last-0.4,last+0.9,at)*LEVELS;
for(let x=0;x<w;x++){
const now=all||line[x];
const k=weight[x];
const glow=line[x]&&at>DRIFT?1:0;
for(let y=0,i=x;y<LINES;y++,i+=w){
if(now)held[i]=lamps[i];
const v=held[i];
let s=k>0.995?v:Math.floor(v*k+PATTERN[(y&3)*4+(x&3)]*0.98);
if(glow&&v)s=Math.min(LEVELS,v+1);
if(glow&&solid>s)s=Math.round(solid);
shown[i]=s;
}
}
return shown;
}
}
