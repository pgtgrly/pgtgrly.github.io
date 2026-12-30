/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

















export const STEP=1/30;
export const NUMBERS=8;
const SWEEP=0.6;
const LATEST=0.25;
const LEFT=90;

export const clamp=(v,a=0,b=1)=>(v<a?a:v>b?b:v);
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(v)=>(v=clamp(v))*v*(3-2*v);
export const turn=(a)=>Math.atan2(Math.sin(a),Math.cos(a));


export function dice(seed=1){
let s=(seed*2654435761)>>>0||1;
const roll=()=>{
s=(s+0x6d2b79f5)>>>0;
let t=Math.imul(s^(s>>>15),1|s);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
};
roll.between=(a,b)=>a+(b-a)*roll();
return roll;
}



const BUCKETS=512;
const first=new Int32Array(BUCKETS);
let after=new Int32Array(256);
export function apart(x,y,n,gap,firm=0.5,free=null){
if(after.length<n)after=new Int32Array(n*2);
first.fill(-1);
const at=(cx,cy)=>((cx*73856093)^(cy*19349663))&(BUCKETS-1);
for(let i=0;i<n;i++){
if(free&&!free(i))continue;
const b=at(Math.floor(x[i]/gap),Math.floor(y[i]/gap));
after[i]=first[b];
first[b]=i;
}
for(let i=0;i<n;i++){
if(free&&!free(i))continue;
const cx=Math.floor(x[i]/gap);
const cy=Math.floor(y[i]/gap);
for(let gx=cx-1;gx<=cx+1;gx++)
for(let gy=cy-1;gy<=cy+1;gy++)
for(let j=first[at(gx,gy)];j>=0;j=after[j]){
if(j<=i)continue;
const dx=x[j]-x[i];
const dy=y[j]-y[i];
const d2=dx*dx+dy*dy;
if(d2>=gap*gap)continue;
const d=Math.sqrt(d2)||1e-6;
const push=((gap-d)/d)*0.5*firm;
const px=d2?dx*push:gap*0.1*(i%2?1:-1);
const py=d2?dy*push:gap*0.1;
x[i]-=px;
y[i]-=py;
x[j]+=px;
y[j]+=py;
}
}
}

export class Toy{
constructor({room=[1,1],level='full',seed=1,most=240,after:old=null}={}){
this.level=level;
this.roll=dice(seed);
this.most=most;
this.now=new Float32Array(most*NUMBERS);
this.was=new Float32Array(most*NUMBERS);
this.shown=new Float32Array(most*NUMBERS);
this.order=new Uint16Array(most);
this.bodies=this.shown.subarray(0,0);
this.who=this.order.subarray(0,0);
this.events=[];
this.heard=[];
this.inside=false;
this.force=null;
this.rest=0;
this.age=0;
this.progress=0;
this.speed=0;
this.fit(room);
this.take(old);
}

fit([w,h]){
this.wide=w/h||1;
}

go(progress,speed=0){
this.progress=clamp(progress);
this.speed=clamp(speed,-6,6);
}

say(what,x,y,power=1){
(this.inside?this.events:this.heard).push({what,x,y,power});
}

step(dt){
this.events=this.heard;
this.heard=[];
this.inside=true;
this.rest+=clamp(dt,0,LATEST);
while(this.rest>=STEP){
this.rest-=STEP;
this.beat();
}
this.inside=false;
this.show(this.rest/STEP);
}

settle(n=this.telling??60){
this.inside=true;
for(let i=0;i<n;i++)this.beat();
this.inside=false;
this.events=[];
this.rest=0;
this.show(1);
}

beat(){
this.was.set(this.now);
this.age+=STEP;
if(this.leftFor>0)this.clear();
this.tick();
}


put(i,x,y,angle,size,kind,life=1,vx=0,vy=0){
const at=i*NUMBERS;
const n=this.now;
const fresh=!n[at+3]||n[at+4]!==kind;
n[at]=x/this.wide;
n[at+1]=y;
n[at+2]=angle;
n[at+3]=size;
n[at+4]=kind;
n[at+5]=life;
n[at+6]=vx/this.wide;
n[at+7]=vy;
if(fresh)this.was.set(n.subarray(at,at+NUMBERS),at);
}

drop(i){
this.now[i*NUMBERS+3]=0;
}


show(t){
const{now,was,shown,order}=this;
let n=0;
for(let i=0;i<this.most;i++)if(now[i*NUMBERS+3]>0)order[n++]=i;
this.who=order.subarray(0,n);
this.sort?.(this.who);
for(let k=0;k<n;k++){
const a=order[k]*NUMBERS;
const b=k*NUMBERS;
for(let j=0;j<NUMBERS;j++)shown[b+j]=was[a+j]+(now[a+j]-was[a+j])*t;
shown[b+4]=now[a+4];
}
this.bodies=shown.subarray(0,n*NUMBERS);
}


remains(){
return this.bodies;
}

take(old){
const had=old?old.remains():[];
const every=Math.max(1,Math.ceil(had.length/NUMBERS/LEFT));
const kept=[];
for(let i=0;i<had.length;i+=NUMBERS*every)kept.push(...had.slice(i,i+NUMBERS));
this.left=Float32Array.from(kept);
this.leftSize=this.left.filter((_,i)=>i%NUMBERS===3);
this.leftKind=old?.name??'';
this.leftFor=kept.length?SWEEP:0;
}

clear(){
this.leftFor=Math.max(0,this.leftFor-STEP);
const part=this.leftFor/SWEEP;
const b=this.left;
for(let i=0;i<b.length;i+=NUMBERS){
this.sweep(b,i,1-part);
b[i]+=b[i+6]*STEP;
b[i+1]+=b[i+7]*STEP;
b[i+2]+=(i%16?5:-5)*STEP;
b[i+3]=this.leftSize[i/NUMBERS]*smooth(part*2.5);
b[i+5]=part;
}
if(!this.leftFor)this.left=new Float32Array(0);
}


sweep(b,i){
b[i+7]+=2.2*STEP;
}
}
