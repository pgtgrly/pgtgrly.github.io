/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */












import{Print}from'./gl.js';
import{clamp,join,move,smooth,turn}from'./sums.js';

const CUTTING=1.7;
const WASHING=2.6;
const ACT=1.5;
const FAR=900;

export class Sheet{
constructor(el,plate,press){
Object.assign(this,{el,plate,press,age:-1,items:[],rect:[0,0,1,1],turned:0});
this.prints=Array.from({length:plate.parts??1},()=>new Print(press.gl));
this.stale=this.prints.map(()=>'all');
}

measure(D,y,phone){
const b=this.el.getBoundingClientRect();
const snap=(v)=>Math.round(v*D)/D;
const n=this.prints.length;
const[w,h]=[b.width,b.height].map((v)=>Math.max(v,8));
const rect=[snap(b.left),snap(b.top+y),snap(w),Math.round((h*D)/n)*(n/D)];
const same=this.D===D&&rect[2]===this.rect[2]&&rect[3]===this.rect[3];
this.rect=rect;
this.D=Math.min(D,Math.sqrt(4.2e6/(rect[2]*(rect[3]/n))));
if(same&&this.items.length)return;

this.phone=phone;
this.due=true;
this.over=this.plate.over?.(phone)??0;
if(this.items.length)this.ready();
}

ready(all){
if(!this.due)return false;
const{needs}=this.plate;
const t0=performance.now();
while(needs?.length){
if(needs[0](this)!=='more')needs.shift();
if(!all)return this.took(t0);
}
this.due=false;
this.lay(this.phone);
this.took(t0);
if(this.finished)this.finish();
return true;
}
took(t0){
return(this.slow=Math.max(this.slow??0,performance.now()-t0))>=0;
}
lay(phone){
this.phone=phone;
const old=new Map(this.items.map((it)=>[it.name,it]));
this.items=this.plate.lay(this.rect[2],this.rect[3],phone,this);
for(const it of this.items){
const was=old.get(it.name);
it.spin=[0,0];
it.fall=[0,0];
it.t=was?.t??it.t??3;
it.act=0;
it.live=0;
it.delay??=0;
it.rot??=[0,0,0];
it.c??=[0,0,0];
this.pose(it);
this.time(it);
}
this.all();
}
pose(it){
const[x,y,z]=it.rot;
it.m=join(turn(x+it.spin[0],y+it.spin[1],z),move(...it.c.map((v)=>-v)));
if(it.lean)it.m=join(turn(0,0,it.lean),it.m);
}
time(it){
if(it.growing){

it.grow=clamp((this.age-it.delay)/it.growing)*1.02;
it.wet=clamp((this.age-it.delay-it.growing*0.3)/it.growing);
it.cut=1;
return;
}
it.cut=clamp((this.age-it.delay)/(it.cutting??CUTTING));
it.wet=clamp((this.age-it.delay-(it.cutting??CUTTING)*0.75)/WASHING);
}
get done(){
return this.age>99;
}
finish(){
this.finished=true;
this.age=100;
this.turned=1;
this.items.forEach((it)=>this.time(it));
this.all();
}
all(){
this.stale=this.prints.map(()=>'all');
}

spoil(box){
const each=this.rect[3]/this.prints.length;
this.stale=this.stale.map((old,i)=>{
if(old==='all'||!box)return'all';
if(box[1]>(i+1)*each||box[1]+box[3]<i*each)return old;
if(!old)return box;
const[x,y]=[Math.min(old[0],box[0]),Math.min(old[1],box[1])];
return[
x,
y,
Math.max(old[0]+old[2],box[0]+box[2])-x,
Math.max(old[1]+old[3],box[1]+box[3])-y,
];
});
}
touch(it,more=1){
if(it.act<=0)it.since=0;
it.live=Math.max(it.live,more);
it.touched?.(this,it);
}

who(x,y){
for(let i=this.items.length-1;i>=0;i--){
const it=this.items[i];
const b=it.hit??it.box;
if(it.still||it.hidden||!b)continue;
if(x>b[0]&&y>b[1]&&x<b[0]+b[2]&&y<b[1]+b[3])return it;
}
return null;
}
tick(dt){
if(this.due)return;
if(this.turned>0.3&&this.age<0)this.age=0;
if(this.age>=0&&this.age<99){
const last=Math.max(0,...this.items.map((it)=>it.delay+(it.cutting??CUTTING)))+WASHING+0.5;
this.age+=dt;
for(const it of this.items){
const[c,w,g]=[it.cut,it.wet,it.grow];
this.time(it);
if(it.cut!==c||it.wet!==w||it.grow!==g)this.spoil(wide(it));
}
if(this.age>last)this.age=100;
}
for(const it of this.items){
let moved=false;
if(it.since!==undefined&&it.since<(it.long??ACT)){
it.since+=dt;
const k=clamp(it.since/(it.long??ACT));
it.act=k<1?Math.sin(Math.PI*Math.pow(k,0.7)):0;
moved=true;
}
if(it.live>0){
it.live=Math.max(0,it.live-dt/2.4);
it.t+=dt*smooth(0,0.4,it.live)*(it.pace??1);
moved=true;
}
if(!it.held){
const far=Math.abs(it.spin[0])+Math.abs(it.spin[1]);
if(far>1e-3||Math.abs(it.fall[1])>1e-3){

for(const k of[0,1]){
const round=k?Math.round(it.spin[1]/(Math.PI*2))*Math.PI*2:0;
it.fall[k]+=((round-it.spin[k])*9-it.fall[k]*3.6)*dt;
it.spin[k]+=it.fall[k]*dt;
}
moved=true;
}else if(far)it.spin=[0,0];
}else if(it.pulled){
it.pulled=false;
moved=true;
}
if(moved){
this.pose(it);
this.spoil(wide(it));
}
}
if(this.plate.tick?.(dt,this))this.spoil(this.plate.area?.(this));
}

come(y){
return this.finished||(this.window&&y<this.window[1]&&y>this.window[0]);
}

cut(from,to){
const[,y,w,h]=this.rect;
const each=h/this.prints.length;
let much=0;
this.prints.forEach((print,i)=>{
const top=y+i*each;
if(top>to+FAR||top+each<from-FAR){
if(print.pictures){
print.free();
this.stale[i]='all';
}
return;
}
const over=i?0:this.over;
if(top-over>to||top+each<from||!this.stale[i])return;
const area=this.stale[i]==='all'?null:this.stale[i];
this.press.cut(print,this.items,{
wide:w,
tall:each+over,
D:this.D,
area,
from:[0,i*each-over],
});
this.stale[i]=null;
much++;
});
return much;
}
}

export function wide(it){
const[x,y,w,h]=it.box;
const k=it.room??0.3;
return[x-w*k,y-h*k,w*(1+2*k),h*(1+2*k)];
}
