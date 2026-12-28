/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const SHARP=[2,1.6,1.3,1.05,0.85,0.7];
const LAST=SHARP.length-1;


export class Loop{
constructor({size,picture,rests,rest,best=false,budget}){
Object.assign(this,{size,picture,rests,rest,budget});
this.level=best?0:1;
this.tired=false;
this.then=0;
this.next=0;
this.slow=this.easy=this.late=0;
document.addEventListener('visibilitychange',()=>!document.hidden&&this.wake());
}
fit(){
const most=Math.sqrt(this.budget/(innerWidth*innerHeight));
this.size(Math.min(devicePixelRatio||1,SHARP[this.level],most));
}
wake=()=>{
cancelAnimationFrame(this.next);
this.next=requestAnimationFrame(this.tick);
};
judge(gap){
this.late=gap>200?this.late+1:0;
if(gap>400&&this.late<3)return;
this.slow=gap>200?this.slow+4:gap>22?this.slow+1:Math.max(0,this.slow-0.5);
this.easy=gap<14?this.easy+1:gap>18?0:this.easy;
let to=this.level;
if(this.late>12&&to===LAST)this.tired=true;
else if(this.slow>12)to=Math.min(LAST,to+1);
else if(this.easy>400)to=Math.max(0,to-1);
else return;
this.slow=this.easy=0;
if(to===this.level)return;
this.level=to;
this.fit();
}
tick=(now)=>{
if(document.hidden){
this.then=0;
return;
}
if(this.rests()){
this.then=0;
this.rest();
return;
}
this.wake();
const gap=this.then?Math.max(0,now-this.then):16;
this.then=now;
this.judge(gap);
this.picture(Math.min(0.05,gap/1000));
};
}
