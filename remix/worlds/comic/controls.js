/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{printed}from'./story.js';
import{apps}from'/remix/parts/apps.js';
import{cutAlready}from'./panels/lettering.js';

const STILL=9;
const CHOICES=30;

export function controls(book,story,press,pinned){
let printNow=null;
const{box,hand}=book;
const again=()=>{
scrollTo({top:0,behavior:story.still?'auto':'smooth'});
if(story.still)return book.stale();
setTimeout(()=>book.views.forEach((v)=>(v.age=0)),500);
};
const plate=(button)=>{
const on=button.getAttribute('aria-pressed')!=='true';
button.setAttribute('aria-pressed',on);
press.U.uInk.value.setComponent(Number(button.dataset.ink),on?1:0);
book.stale();
};
document.addEventListener('click',(e)=>{
const button=e.target.closest('button');
if(button?.dataset.do==='fuse')story.choose(story.fuse==='out'?'lit':'out');
if(button?.dataset.do==='spin'){
printNow?.();
const v=book.find('studio');
v?.flip?.(story);
if(story.still&&v?.ready&&book.wide)book.settle(v,1,false);
}
if(button?.dataset.do==='again')again();
if(button?.dataset.ink)plate(button);
});

let down=[0,0];
addEventListener('pointerdown',(e)=>(down=[e.clientX,e.clientY]),{passive:true});
box.addEventListener('click',(e)=>{
const el=e.target.closest('[data-scene]');
if(!el||e.target.closest('a, button, h2, h3'))return;
if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>STILL)return;
const v=book.views.find((one)=>one.el===el);
if(!v?.ready)return;
printNow?.();
hand.tap(e);
v.scene.updateMatrixWorld(true);
v.tap(hand.through(v,e.clientX,e.clientY),story);
if(story.still)book.settle(v,14,false);
});
const spin=document.querySelector('[data-do="spin"]');
const setPrint=()=>{
document.documentElement.toggleAttribute('data-press',printed());
if(spin)spin.hidden=!printed();
};
setPrint();
apps.onFrame(({app})=>{
setPrint();
story.status.textContent='';


const run=()=>{
if(printNow!==run)return;
printNow=null;
if(book.closed||app!==apps.app)return;

for(const name of['studio','strip','finale','lens','stage','mail','splash']){
const v=book.find(name);
if(!v?.scene)continue;
v.turn?.(app,story);
v.fresh=false;
if(story.still){
if(v.ready&&book.near(v))book.settle(v,1);
else v.edition=true;
}
}
book.dirty=true;
};
printNow=run;
if(!pinned&&printed()&&!cutAlready(app))requestAnimationFrame(run);
else run();
});
return{

settle:()=>{
for(const v of book.views)
if(v.ready){
if(book.near(v))book.settle(v,CHOICES);
else{
v.age=0;
v.fresh=false;
}
}
},
};
}
