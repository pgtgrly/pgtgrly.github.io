/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{$,clamp}from'../page.js';
import{live}from'../live.js';
import{flour}from'../stage.js';
import{WAY}from'../way.js';


class Place{
constructor(id){
this.id=id;
this.el=$(`[data-at="${id}"]`);
this.frame=this.el&&$('.frame',this.el);
this.jobs=[];
this.z=0;
}
lay(){
const c=live.plan.cells[this.id];
this.x=c.x*live.U;
this.y=c.z*live.U;
this.w=c.w*live.U;
this.h=c.h*live.U;
this.S=live.W/this.w;
for(const job of this.jobs)if(!job.over)job.drop?.();
this.jobs=[];
this.seen=false;
}

box(e){
const r=(typeof e==='string'?$(e,this.el):e).getBoundingClientRect(),
S=this.S,
x=this.x+(r.left+r.width/2-live.W/2)/S,
z=this.y+(r.top+r.height/2-live.H/2)/S;
return{x,z,gz:z,w:r.width/S,h:r.height/S,l:r.left,t:r.top,pw:r.width,ph:r.height};
}
start(job){
job.t=0;
job.done=0;
this.jobs.push(job);
return job;
}

drop(kind){
for(const j of this.jobs)if(j.kind===kind&&!j.over)j.drop?.();
this.jobs=this.jobs.filter((j)=>j.kind!==kind);
}
run(dt,all){
for(const j of this.jobs){
if(j.over)continue;
j.t+=dt;
const k=all?1:clamp((j.t-(j.wait||0))/(j.time||0.001));
if(k<=0)continue;
flour.to(j.take);
j.go(j.done,k,this);
flour.send();
j.done=k;
if(k>=1){
j.over=true;
j.end?.();
}
}
if(this.jobs.length>40)this.jobs=this.jobs.filter((j)=>!j.over);
}
}
export const places=WAY.filter((n)=>n.id!=='all').map((n)=>new Place(n.id));
export const on=(id)=>places.find((p)=>p.id===id);

export const part=(id)=>live.plan.parts.find((p)=>p.id===id);
