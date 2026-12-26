/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{list,spelling}from'/remix/parts/words.js';
import{loops}from'/remix/parts/marks.js';
import{NUMBERS}from'./vapour.js';
import{Crowd}from'./crowd.js';
import{fill,word}from'./shapes.js';

const MOST=420;
const TALL=2.5;
const LETTERS=1.35;
const FUSE=1.25;
const RING=52;
const ROLLS=4.5;
const LIT=5;
const{sin,cos,PI,exp}=Math;

export class Show{

constructor(wide,calm){
this.wide=wide;
this.calm=calm;
this.crowd=new Crowd(MOST,8);
this.bomb={list:new Float32Array(80*NUMBERS),count:0};
this.ring={list:new Float32Array(RING*NUMBERS),count:0};
this.t=0;
this.lit=null;
this.since=99;
this.spelt=false;
this.there=0;
this.news=[];
if(list.length)this.show(list[0]);
this.crowd.settle();
this.there=this.wants?1:0;
}


show(app){
this.app=app;
this.lit=null;
this.spelt=false;
const{before,after}=spelling(app);
this.after=after;
if(after){
const free=word(after,1);
this.tall=Math.min(LETTERS,this.wide/free.wide);
this.word=word(after,this.tall);
this.spell(before.length);
const late=this.word.letters.slice(before.length);
const x=late.length?late.reduce((n,l)=>n+l.x,0)/late.length:this.word.wide/2+0.6;
this.spot=[Math.min(x,this.wide/2-0.35),0];
this.size=Math.min(0.62,this.tall*0.5);
}else this.crowd.become(fill(loops(app,3)).map(([x,y,r])=>[x*TALL,y*TALL,r*TALL]));
this.wants=!!after;
}

spell(many){
this.crowd.become(this.word.letters.slice(0,many).flatMap((l)=>l.puffs));
}


light(){
if(!this.after||(this.lit!==null&&this.lit<FUSE))return;
if(this.spelt){
this.spell(spelling(this.app).before.length);
this.spelt=false;
this.there=0;
}
this.lit=this.there<0.5?-0.9:0;
this.news.push('fuse');
}

bang(){
const[x,y]=this.spot;
this.crowd.burst(x,y,5.5);
this.crowd.become(
this.word.letters.flatMap((l)=>l.puffs),
{at:[x,y],slowly:2.4},
);
this.spelt=true;
this.since=0;
this.lit=null;
this.news.push('bang');
}

step(dt){
this.t+=dt;
this.since+=dt;
if(this.lit!==null){
this.lit+=dt;
if(this.lit>=FUSE)this.bang();
}
const goal=this.wants&&!this.spelt?1:0;
this.there+=
Math.sign(goal-this.there)*Math.min(Math.abs(goal-this.there),dt*(this.spelt?9:1.4));
this.crowd.step(dt);
this.write();
}


settle(){
this.crowd.settle();
this.there=this.wants&&!this.spelt?1:0;
this.since=99;
this.write();
}

get flash(){
return this.since<1.5?1.5*exp(-this.since*4.5):0;
}

write(){
this.bomb.count=this.ring.count=0;
if(this.there>0.01)this.cross();
if(this.since<ROLLS)this.roll();
}


cross(){
const{t,there,size:s,lit,spot}=this;
const shake=lit>0?0.03*sin(t*47)*lit:0;
const full=1+(lit>0?0.12*lit:0)+0.015*sin(t*2.1);
const add=(x,y,r,{heat=0,dark=0,flat=1,up=0}={})=>{
this.bomb.list.set(
[
spot[0]+shake+x*s*full,
spot[1]+y*s*full,
r*s*full*there,
up*s,
Math.min(1,there*1.4),
heat,
dark,
flat,
],
this.bomb.count++ *NUMBERS,
);
};
const red=lit>0?0.25*lit:0;
add(0,0,0.78,{heat:red});
for(let i=0;i<13;i++)
add(0.66*cos(i*0.483*PI),0.62*sin(i*0.483*PI),0.36+0.06*sin(i*3.1),{heat:red});

for(const k of[-1,1]){
for(let i=0;i<9;i++)add(k*(0.13+0.044*i),0.19+0.031*i,0.075,{dark:1,up:0.75});
add(k*0.28,0.05,0.11,{dark:1,up:0.75});
}
for(let i=-5;i<6;i++)add(i*0.046,-0.24-0.0068*i*i,0.066,{dark:1,up:0.75});
const burnt=lit>0?Math.min(1,lit/FUSE):0;
const wick=6*(1-burnt*0.85);
for(let i=0;i<wick;i+=0.5)add(0.12+0.02*i*i,0.92+0.12*i,0.075);
const n=Math.max(0,wick-0.5);
add(0.12+0.02*n*n,0.95+0.12*n,0.13+(lit>0?0.07*Math.abs(sin(t*31)):0),{
heat:lit>0?3:1.3+0.2*sin(t*3),
});
}


roll(){
const{since:q,spot}=this;
const wide=0.35+3.1*(1-exp(-q*0.95));
const gone=Math.min(1,q*5)*(1-(q/ROLLS)**2);
for(let i=0;i<RING;i++){
const a=(i/RING)*PI*2;
const own=sin(i*12.9)*0.5+0.5;
const turn=a*5+q*4+own*2;
const d=wide+0.1*cos(turn);
this.ring.list.set(
[
spot[0]+d*cos(a),
spot[1]+0.25*q+d*0.3*sin(a)+0.09*sin(turn),
0.15+0.07*own+0.05*q,
-0.4*sin(a),
gone,
1.4*exp(-q*2.6),
0,
1,
],
i*NUMBERS,
);
}
this.ring.count=RING;
}


groups(at,grow){
const warm=[0.62,0.23,0.05];
const flash=this.flash;
return[
{puffs:{list:this.crowd.list,count:MOST},at,grow,seed:0.31,lumps:1,lit:LIT,flash},
{
puffs:this.bomb,
at:[at[0],at[1],at[2]+0.02],
grow,
seed:0.62,
lumps:1.5,
lit:LIT,
glow:warm,
},
{
puffs:this.ring,
at:[at[0],at[1],at[2]+0.04],
grow,
seed:0.12,
lumps:1,
lit:LIT,
glow:warm,
flash,
},
];
}
}
