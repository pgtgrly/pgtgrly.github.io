/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{mould}from'./kinds.js';

const SPARE=1.25;
const SMALL=0.0012;

export class Lump{
constructor(id,spec){
Object.assign(this,{id,spec,want:0,has:null,busy:false,level:null,wicks:[],on:false});
this.geo=new T.BufferGeometry();
this.geo.boundingSphere=new T.Sphere(new T.Vector3(),1e4);
this.room=[-1,-1];
}
fill({pos,nor,idx,burnt,y,wicks}){
const{geo,room}=this;
if(pos.length>room[0]||idx.length>room[1]){
geo.dispose();
this.room=[3+Math.ceil((pos.length*SPARE)/3)*3,3+Math.ceil((idx.length*SPARE)/3)*3];
const make=(Kind,n,size)=>{
const a=new T.BufferAttribute(new Kind(n),size);
a.setUsage(T.DynamicDrawUsage);
return a;
};
geo.setAttribute('position',make(Float32Array,this.room[0],3));
geo.setAttribute('normal',make(Float32Array,this.room[0],3));

const Index=this.room[0]/3<=65535?Uint16Array:Uint32Array;
geo.setIndex(make(Index,this.room[1],1));
}
for(const[a,list]of[
[geo.attributes.position,pos],
[geo.attributes.normal,nor],
[geo.index,idx],
]){
a.array.set(list);
a.clearUpdateRanges();
a.addUpdateRange(0,list.length);
a.needsUpdate=true;
}
geo.setDrawRange(0,idx.length);
Object.assign(this,{has:burnt,level:y,wicks,busy:false});
this.filled?.(this);
}
}

export class Foundry{
constructor(){
this.lumps=new Map();
this.sent=new Map();
this.waiting=[];
this.next=[];
try{
this.worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'});
this.worker.onmessage=({data})=>this.take(data);
this.worker.onerror=()=>this.alone();
}catch{
this.alone();
}
}

alone(){
this.worker?.terminate();
this.worker=null;
this.sent.clear();
for(const go of this.waiting.splice(0))go();
this.own=new Map([...this.lumps.values()].map((l)=>[l.id,mould(l.spec)]));
for(const l of this.lumps.values())l.busy=false;
}


cast(id,spec,again=null){
const l=again||new Lump(id,spec);
if(again){
this.lumps.delete(l.id);
if(l.kept)this.worker?.postMessage({id:l.id,drop:true});
this.own?.delete(l.id);


Object.assign(l,{id,spec,has:null,kept:false,wicks:[],level:null});
l.geo.setDrawRange(0,0);
}
this.lumps.set(id,l);
if(!this.worker)this.own.set(id,mould(spec));
return l;
}
send(l){
l.busy=true;
this.sent.set(l.id,l);


this.worker.postMessage({id:l.id,spec:l.kept?undefined:l.spec,burnt:l.want});
l.kept=true;
}
stale(l){
return l.on&&!l.busy&&(l.has===null?9:Math.abs(l.want-l.has))>SMALL;
}

step(many=4){
const{next}=this;
next.length=0;
let busy=0;
for(const l of this.lumps.values()){
if(l.busy)busy++;
else if(this.stale(l))next.push(l);
}
if(busy>=many)return;
if(!next.length){
if(!busy)this.ahead();
return;
}
next.sort(
(a,b)=>
(b.has===null?9:Math.abs(b.want-b.has))-(a.has===null?9:Math.abs(a.want-a.has)),
);
for(const l of next){
if(busy++ >=many)break;
if(this.worker){
this.send(l);
}else{
l.fill({...this.own.get(l.id).at(l.want),burnt:l.want});
this.dirty=true;
break;
}
}
}


ahead(){
if(!this.worker||document.hidden)return;
for(const l of this.lumps.values())
if(l.ahead&&l.has===null&&!l.busy){
this.send(l);
return;
}
}
take(data){
const lump=this.sent.get(data.id);
if(!lump)return;
this.sent.delete(data.id);
if(data.id===lump.id)lump.fill(data);
else lump.busy=false;
if(lump.on)this.dirty=true;
for(const l of this.lumps.values())if(l.busy)return;
if(this.waiting.length){
for(const go of this.waiting.splice(0))go();
}else if(this.worker&&!document.hidden){


this.step();
}else if(!this.settled){


this.dirty=true;
}
}
get settled(){
for(const l of this.lumps.values())if(l.on&&(l.busy||this.stale(l)))return false;
return true;
}
close(){
this.worker?.terminate();
this.own?.clear();
this.lumps.clear();
this.sent.clear();
this.next.length=0;
for(const go of this.waiting.splice(0))go();
}

async rest(){
while(!this.settled){
this.step(99);
if(this.worker)await new Promise((go)=>this.waiting.push(go));
}
}
}
