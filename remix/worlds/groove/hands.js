/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const SLOP=6;

export class Hands{

constructor(el,on){
this.id=null;
this.turning=false;
el.addEventListener('pointerdown',(e)=>{
if(e.button>0||this.id!==null)return;
this.id=e.pointerId;
this.from=this.at=[e.clientX,e.clientY];
this.turning=false;
});
addEventListener(
'pointermove',
(e)=>{
if(this.id===null&&e.target===el)on.over(e.clientX,e.clientY);
if(e.pointerId!==this.id)return;
const[x,y]=[e.clientX,e.clientY];
if(!this.turning&&Math.hypot(x-this.from[0],y-this.from[1])>SLOP){
this.turning=on.hold(...this.from);
if(this.turning&&e.pointerType==='mouse')document.documentElement.classList.add('turning');
}
if(this.turning)
on.drag({
dx:x-this.at[0],
dy:e.pointerType==='mouse'?y-this.at[1]:0,
x,
y,
was:this.at,
});
this.at=[x,y];
},
{passive:true},
);
const end=(e,lost)=>{
if(e.pointerId!==this.id)return;
this.id=null;
document.documentElement.classList.remove('turning');
if(this.turning)on.drop();
else if(!lost&&Math.hypot(e.clientX-this.from[0],e.clientY-this.from[1])<=SLOP)
on.tap(e.clientX,e.clientY);
this.turning=false;
};
addEventListener('pointerup',(e)=>end(e,false));
addEventListener('pointercancel',(e)=>end(e,true));
}
}
