/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{eyeAt,seenBy,turned}from'./eye.js';
import{LINES}from'./tube.js';
import{stars,shine}from'./ground.js';
import{Name}from'./places/name.js';
import{Job}from'./places/job.js';
import{Talks}from'./places/talks.js';
import{Writing}from'./places/writing.js';
import{Studio}from'./places/studio.js';
import{Apps}from'./places/apps.js';
import{End}from'./places/end.js';
import{sheet,write}from'./letters.js';

const APART=80;
const STAYS=0.34;
const DARK=0.02;
const NEAR=1.9;
const PASSING=13;
const FITS={wide:1.4,slim:0.46};

const smooth=(a,b,x)=>{
const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
return t*t*(3-2*t);
};

export class Flight{

constructor(names,facts,slim){
const name=new Name(facts.name.split(' '),slim);
const make={
name:()=>name,
job:()=>new Job(slim,facts),
talks:()=>new Talks(slim,facts),
writing:()=>new Writing(slim,facts),
studio:()=>new Studio(slim),
apps:()=>new Apps(slim,facts),
end:()=>new End(slim,{name}),
};
this.fits=FITS[slim?'slim':'wide'];
this.names=names;
this.titles=facts.titles??{};
this.places=names.map((n)=>make[n]());
const studio=this.get('studio');
if(studio)studio.table=this.get('apps');
this.here=names.map(()=>0);
this.stars=stars(420,3);
}


get(name){
return this.places[this.names.indexOf(name)];
}

step(dt,u){
this.places.forEach((place,i)=>{
const near=Math.abs(u-i-STAYS/2)<0.75;
this.here[i]=near?this.here[i]+dt:0;
if(near||Math.abs(u-i)<1.5)place.step?.(dt,this.here[i]);
});
}


settle(){
this.here.fill(Infinity);
for(const place of this.places)place.settle?.();
}


pose(u,lean,alone){
const i=Math.min(this.places.length-1,Math.floor(u));
const[a,b]=[i,Math.min(i+1,this.places.length-1)].map((n)=>this.places[n].eye(lean,alone));
const k=i+1<this.places.length?smooth(STAYS,1,u-i):0;
const mix=(x,y)=>x+(y-x)*k;
const out={at:a.at.map((v,n)=>mix(v,b.at[n])+(n===2?(i+k)*APART:0))};
for(const n of['yaw','pitch','lens','lift','push','glass','unit'])
out[n]=mix(a[n]??0,b[n]??0);
if(!alone)return out;

out.push=0;
out.at[0]+=mix(
this.places[i].middle??0,
this.places[Math.min(i+1,this.places.length-1)].middle??0,
);
return out;
}


draw(tube,u,lean,now,{ratio,side=0}){
const alone=side!==0;
const p=this.pose(u,lean,alone);
p.lens*=Math.max(1,(this.fits*LINES)/(tube.w*ratio));
const eye=eyeAt({...p,way:turned(p.yaw,p.pitch),columns:tube.w,ratio,side});

const way=Math.sin(Math.PI*smooth(STAYS,1,u%1));
tube.begin(eye,DARK,NEAR+(PASSING-NEAR)*way);
shine(tube,this.stars);
const i=Math.floor(u);
for(const n of[i,i+1]){
const place=this.places[n];

if(!place||(n>i&&u-i<=STAYS))continue;
tube.eye={...eye,at:[eye.at[0],eye.at[1],eye.at[2]-n*APART]};
place.draw(tube,{...now,here:this.here[n]});
if(alone)this.title(tube,place,this.titles[this.names[n]]);
}
}


title(tube,{title},text){
if(!title||!text)return;
const{at,high,most,plate}=title;
const says=sheet(text,{high,most,cased:true});
write(tube,says,{at},4,{lit:true});
if(!plate)return;

const see=seenBy(tube.eye,{at});
const[x,y]=[says.wide/2+high,says.tall/2+high];
const edge=[
[-x,-y],
[x,-y],
[x,y],
[-x,y],
].map(([a,b])=>see([a,b,0.06]));
tube.face([edge],0,{lit:true});
edge.reduce((a,b)=>(tube.wire(a,b,2,{lit:true}),b),edge.at(-1));
}
}
