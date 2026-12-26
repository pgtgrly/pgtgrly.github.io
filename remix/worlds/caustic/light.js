/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


import{calm}from'./page.js';
import{NX,NY,pair,solve}from'./solve.js';

const FLAT=new Float32Array(NX*NY*2),
LAMP=new Uint8Array([255,219,167,255]),
DONE=5;

export class Light{
constructor(w){
this.w=w;
this.made=new Map();
this.waiting=0;
this.none=this.#blank();
}
#blank(){
const{card}=this.w,
{gl,exact,colour}=card;
return{
now:new Float32Array(FLAT),
goal:null,
near:0,
stage:-1,

a:card.texture(NX,NY,{...exact,fmt:gl.RG32F,src:gl.RG,data:FLAT}),
b:card.texture(NX,NY,{fmt:gl.RG16F,src:gl.RG,type:gl.FLOAT,data:FLAT}),
c:card.texture(1,1,{...colour,data:LAMP}),
};
}

word(key,aspect,what,first=false){
const id=`${key}@${aspect.toFixed(2)}`;
if(!this.made.has(id)){
const word=this.#blank();
word.job={key:id,what,w:aspect,show:first};
this.made.set(id,word);
this.#ask([word.job]);
}
return this.made.get(id);
}
ready(key,aspect){
return this.made.get(`${key}@${aspect.toFixed(2)}`)?.stage===DONE;
}

#ask(jobs){
this.waiting+=jobs.length;
if(this.worker===undefined)this.#hire();
if(this.worker)this.worker.postMessage(jobs);
else this.#alone(jobs);
}
#hire(){
try{
this.worker=new Worker(new URL('./solve.js',import.meta.url),{type:'module'});
this.worker.onmessage=(e)=>this.#got(e.data);
this.worker.onerror=()=>{
this.worker=null;
this.#alone([...this.made.values()].filter((m)=>m.stage<DONE).map((m)=>m.job));
};
}catch{
this.worker=null;
}
}
#alone(jobs){
const job=jobs.shift();
if(!job)return;
setTimeout(()=>{
const r=solve(job.what,job.w);
this.#got({key:job.key,f:pair(r.exact,r.f),c:r.c,st:DONE,mean:r.mean});
this.#alone(jobs);
},20);
}
#got({key,f,c,st,mean}){
const word=this.made.get(key),
{w}=this,
{gl}=w.card;
if(!word)return;
if(st===DONE)this.waiting--;
Object.assign(word,{stage:st,goal:f,near:0,mean});
gl.bindTexture(gl.TEXTURE_2D,word.c);
gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,512,256,0,gl.RGBA,gl.UNSIGNED_BYTE,c);
if(!calm)return;
this.#settle(word,1);
w.redraw();
}
#settle(word,k){
const{gl}=this.w.card,
{now,goal}=word;
for(let i=0;i<now.length;i++)now[i]+=(goal[i]-now[i])*k;
word.near+=k;
if(k>=1||word.near>6){
now.set(goal);
word.goal=null;
}
gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
for(const t of[word.a,word.b]){
gl.bindTexture(gl.TEXTURE_2D,t);
gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NX,NY,gl.RG,gl.FLOAT,now);
}
}

advance(took){
for(const word of this.made.values())
if(word.goal)this.#settle(word,calm?1:1-Math.exp(-took*9));
}
}
