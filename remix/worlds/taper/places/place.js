/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import*as T from'/remix/parts/kit/three.min.js';
import{$,smooth}from'../page.js';
import{pillar}from'../wax/matter.js';

const LENS=(9*Math.PI)/180;
export class Place{
constructor(world,name){
Object.assign(this,{
world,
name,
group:new T.Group(),
el:$(`[data-stop="${name}"]`),
flames:[],
candles:[],
});
this.o=new T.Vector3();
this.front=0;
this.rise=5;
this.fall=[0,0,0];
this.pins=[];
this.key=8;
}
get kind(){
return this.world.tall?'tall':'wide';
}

get high(){
const f=this.frame;
return Math.max(f.high,f.wide/this.world.aspect);
}
get ppu(){
return this.world.h/this.high;
}

nearer([x,y,z]){
const{at,pitch,yaw=0}=this.frame;
const[p,q]=[(pitch*Math.PI)/180,(yaw*Math.PI)/180];
const d=
(x-at[0])*Math.sin(q)*Math.cos(p)+
(y-at[1])*Math.sin(p)+
(z-at[2])*Math.cos(q)*Math.cos(p);
const far=this.high/2/Math.tan(LENS);
return far/(far-d);
}

foot(z){
const{at,pitch}=this.frame;
const p=(pitch*Math.PI)/180;
const half=this.high/2/this.nearer([0,at[1]-this.high/2,z]);
return at[1]+((z-at[2])*Math.sin(p)-half)/Math.cos(p);
}

pin(el,wide,o,turn=0,flat=false){
if(!el)return null;
const long=flat?1/Math.sin((this.frame.pitch*Math.PI)/180):1;
const p={el,wide,place:this,o,turn,flat,long,show:1,ppu:this.ppu*this.nearer(o)};
el.style.width=`${Math.round(wide*p.ppu)}px`;
el.classList.add('pin');
p.high=(el.offsetHeight/p.ppu)*long;
this.pins.push(p);
return p;
}
flame(more){
const f=this.world.flames.add({owner:this,light:0,...more});
this.flames.push(f);
return f;
}

candle(id,spec,at,{give=1,size=1,from=null,...look}={}){
const c=pillar(this.world,`${this.name} ${id}`,spec,look);
c.mesh.position.set(...at);
this.group.add(c.mesh);
c.burning=[0,1,2].map(()=>this.flame({size:0}));
Object.assign(c,{give,size,from,burning:c.burning});
this.candles.push(c);
return c;
}

tend(c,{come,seen},time){
const{lump,mesh,mat,burning}=c;
lump.on=seen&&mesh.visible;
const{level,wicks,has}=lump;
const{x,y,z}=mesh.position;
const k=mesh.scale.x;
const{o}=this;
burning.forEach((f,i)=>{
const w=has===null||!mesh.visible?null:wicks.find((q)=>q.id===i);
const slot=mat.own.uWick.value[i];
f.size=w&&w.w>0.05?(0.35+0.65*w.w)*c.size:0;
if(!f.size){
slot.w=f.light=0;
return;
}
const top=o.y+y+level*k;
Object.assign(f,{x:o.x+x+w.x*k,y:top+0.035*c.size,z:o.z+z});
f.ready=(c.from===null?1:smooth(c.from,c.from+0.05,come))*(c.ready??1);

const live=
f.lit*(0.35+0.65*w.w)*(0.95+0.05*Math.sin(time*(2.1+(f.seed%1))+f.seed*40));
slot.set(f.x,top-0.02,f.z,live);
f.light=c.give*live;
});
}

goal(){
const f=this.candles[0]?.burning[0];
return f?.size?[f.x,f.y,f.z]:[this.o.x,this.o.y+1,this.o.z+1];
}

share(el){
const list=this.items??[];
const i=list.findIndex((q)=>q.contains(el));
return i<0?0:i/Math.max(1,list.length-1);
}

streams(){
return[{x:0,long:1}];
}
plan(){}
build(){}
step(){}
}
