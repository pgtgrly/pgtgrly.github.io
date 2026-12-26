/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */




import{paintThing}from'./painter.js';

export const LEVELS={small:4,sharp:6};
const PAD={small:8,sharp:32};
const SMALL=[30,8];
const BUDGET=5;

const STARVED={gap:90,rest:6};
const SHARE=0.2;
const EASELS=3;
const AHEAD=3;


const pack=(list,size,top=0)=>{
const rows=[];
let end=top;
for(const it of[...list].sort((a,b)=>b.h-a.h)){
if(it.w>size)return false;
let best=null;
for(const r of rows)if(it.h<=r.h&&r.x+it.w<=size&&(!best||r.h<best.h))best=r;
if(!best){
best={y:end,h:it.h,x:0};
rows.push(best);
end+=it.h;
if(end>size)return false;
}
Object.assign(it,{x:best.x,y:best.y});
best.x+=it.w;
}
return end;
};
const sized=(t,dots,pad,size)=>{
const[x0,y0,x1,y1]=t.box;
const d=Math.min(dots,(size-2*pad)/Math.max(x1-x0,y1-y0));
const up=(v)=>Math.ceil((v*d+2*pad)/pad)*pad;
return{thing:t,dots:d,w:up(x1-x0),h:up(y1-y0)};
};


const asked=({thing:{recipe},dots,pad,w,h,levels,also})=>({
recipe,
dots,
pad,
w,
h,
levels,
also:also&&asked(also),
});

export class Pages{
constructor(glass,size){
Object.assign(this,{
glass,
size,
small:new Map(),
slots:[null,null],
queue:[],
done:[],
id:0,
easels:[],
focus:0,
rest:0,
});
glass.pages(size,3,LEVELS.sharp);
if(typeof OffscreenCanvas==='undefined'||!glass.trusts())return;
const many=Math.max(1,Math.min(EASELS,(navigator.hardwareConcurrency||4)-2));
for(let i=0;i<many;i++)this.easels.push(this.easel());
}
easel(){
const easel=new Worker(new URL('./easel.js',import.meta.url),{type:'module'});
easel.jobs=[];
easel.onmessage=({data})=>this.back(easel,data);

easel.onerror=()=>{
this.easels=this.easels.filter((e)=>e!==easel);
this.queue.unshift(...easel.jobs.flatMap((j)=>[j,j.also].filter(Boolean)));
this.next();
};
return easel;
}
close(){
this.easels.forEach((e)=>e.terminate());
Object.assign(this,{easels:[],queue:[],done:[]});
}

keepSmall(crew,things,dots){
const fit=(list,d)=>list.map((it)=>({...it,...sized(it.thing,d,PAD.small,this.size)}));
const people=fit(crew,dots);
const top=pack(people,this.size);
let[a,b]=SMALL;
const others=(d)=>fit(things,d);
let list=others(a);
if(!pack(list,this.size,top)){
for(let i=0;i<6;i++){
const d=(a+b)/2;
list=others(d);
if(pack(list,this.size,top))b=d;
else a=d;
}
list=others(b);
pack(list,this.size,top);
}
this.ask([...people,...list],0,this.small,LEVELS.small,PAD.small);
}

hold(n,wants){
const slot=n%2;
if(this.slots[slot]?.n===n)return;
const kept=new Map();
this.queue=this.queue.filter((j)=>j.page!==slot+1);
let[a,b]=[0.12,1];
let list=[];
for(let i=0;i<7;i++){
const f=i?(a+b)/2:1;
const now=wants.map((it)=>({
...it,
...sized(it.thing,it.dots*(it.sharp?f**0.35:f),PAD.sharp,this.size),
}));
if(pack(now,this.size)){
list=now;
a=f;
if(f===1)break;
}else b=f;
}
this.slots[slot]={n,kept,list};
this.ask(list,slot+1,kept,LEVELS.sharp,PAD.sharp);
}

legible(n){
const s=this.slots[n%2];
return(
s?.n===n&&
s.list.every((it)=>it.base>=0||s.kept.has(it.thing.key)||this.small.has(it.thing.key))
);
}
ask(list,page,into,levels,pad){
this.queue.push(...list.map((it)=>({...it,id:++this.id,page,into,levels,pad})));
this.turn(this.focus);
this.next();
}

turn(z){
this.focus=z;
for(const j of this.queue)j.rank=j.base+(j.z?Math.min(...j.z.map((v)=>Math.abs(v-z))):0);
this.queue.sort((a,b)=>a.rank-b.rank);
}

take(){
const job=this.queue.shift();
const i=job?.page?this.queue.findIndex((j)=>!j.page&&j.thing===job.thing):-1;
if(i>=0)[job.also]=this.queue.splice(i,1);
return job;
}
next(){
for(let n=0;n<AHEAD;n++)
for(const easel of this.easels){
if(easel.jobs.length>n||!this.queue.length)continue;
const job=this.take();
easel.jobs.push(job);
easel.postMessage(asked(job));
}
}
back(easel,{pictures,small}){
this.finished(easel.jobs.shift(),pictures,small);
this.next();
}
finished(job,pictures,small){
if(small)this.done.push({job:job.also,pictures:small});
this.done.push({job,pictures});
}

waits(gap){
if(this.rest-- >0)return true;
this.rest=gap>STARVED.gap&&!this.idle?STARVED.rest:0;
return false;
}

tick(time,gap=0,all=false){
const from=performance.now();
const budget=Math.max(BUDGET,gap*1000*SHARE);
do{
if(!this.easels.length&&!this.done.length&&this.queue.length){
const job=this.take();
const{pictures,small}=paintThing(asked(job));
this.finished(job,pictures,small);
}
const one=this.done.shift();
if(!one)return;
const{job,pictures}=one;

if(job.page&&this.slots[job.page-1]?.kept!==job.into)continue;
this.glass.put(job.page,job.x,job.y,pictures);
const{size}=this;
const{box,key}=job.thing;
const[bx,by]=[box[0]-job.pad/job.dots,box[1]-job.pad/job.dots];
job.into.set(key,{
page:job.page,
uv:[job.x/size,job.y/size,(job.x+job.w)/size,(job.y+job.h)/size],
box:[bx,by,bx+job.w/job.dots,by+job.h/job.dots],
dots:job.dots,
born:job.into.get(key)?.born??time,
});
}while(all||performance.now()-from<budget);
}
get idle(){
return!this.queue.length&&!this.done.length&&this.easels.every((e)=>!e.jobs.length);
}

find(t,dots){
const small=this.small.get(t.key);
if(small&&small.dots>=dots*0.8)return small;
const[a,b]=this.slots.map((s)=>s?.kept.get(t.key));
const best=a&&b?(a.dots>b.dots?a:b):(a??b);
return best??small??null;
}
}
