/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export const RATE=24;
const STEP=1/120;
const TRIES=12;
const PUSH=0.5;

export class Tape{

constructor(world,bot){
this.world=world;
this.bot=bot;
this.shots=[{...world.shot(),news:[]}];
this.done=false;
this.begun=[0];
this.tries=0;
this.stuck=-1;
}


get long(){
return(this.done?this.shots.length-1:this.begun.at(-1))/RATE;
}


record(until,ms=Infinity){
const from=performance.now();
while(!this.done&&this.long<until&&performance.now()-from<ms){
const news=[];
for(let i=0;i<1/RATE/STEP;i++){
const want=this.bot.next(STEP);
if(!want){
if(this.bot.stuck&&this.#again())return this.record(until,ms-(performance.now()-from));
this.done=true;
break;
}
this.world.step(STEP,want,this.bot.second);
news.push(...this.world.happened);
this.world.happened.length=0;
}
this.shots.push({...this.world.shot(),news});
if(this.bot.i>this.stuck)this.tries=0;
while(this.begun.length<=this.bot.i)this.begun.push(this.shots.length-1);
}
}


#again(){
if(++this.tries>TRIES)return false;
this.stuck=Math.max(this.stuck,this.bot.i);
const i=Math.max(0,this.bot.i-Math.floor(this.tries/3));
const{robot,dog}=this.world.pair;
this.begun.length=i+1;
this.shots.length=this.begun[i]+1;
this.world.take(this.shots.at(-1));
this.bot.back(i,this.begun[i]/RATE);
const push=PUSH*this.tries*(this.tries%2?1:-1);
dog.vx+=push;
robot.vx-=push/2;
return true;
}


at(t){
const x=Math.max(0,Math.min(this.shots.length-1,t*RATE));
const i=Math.min(this.shots.length-1,Math.floor(x));
const s=this.shots[i];
const n=this.shots[i+1];
const f=x-i;
if(!n||f<1e-3)return s;
const between=(a,b)=>
Math.hypot(b.x-a.x,b.y-a.y)>1.6
?a
:{...a,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
return{
...s,
robot:between(s.robot,n.robot),
dog:between(s.dog,n.dog),
pieces:s.pieces.map((p,k)=>
p.held
?{
...p,
at:[p.at[0]+(n.pieces[k].at[0]-p.at[0])*f,p.at[1]+(n.pieces[k].at[1]-p.at[1])*f],
}
:p,
),
blocks:s.blocks.map((b,k)=>({...b,x:b.x+(n.blocks[k].x-b.x)*f})),
lifts:s.lifts.map((l,k)=>l+(n.lifts[k]-l)*f),
};
}


news(from,to){
const out=[];
for(
let i=Math.floor(from*RATE)+1;
i<=Math.min(this.shots.length-1,Math.floor(to*RATE));
i++
)
out.push(...this.shots[i].news);
return out;
}
}
