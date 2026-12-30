/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


const BEGINS=800;

export function arrival(){
const view=document.getElementById('first-view'),
waited=!!window.loading?.on&&!!view?.querySelector('.l-art');
let opened=0;

const leave=()=>{
if(scrollY<12)return;
removeEventListener('scroll',leave);
view.animate({opacity:0},{duration:120,fill:'forwards'});
};

const settle=()=>{
for(const a of view.getAnimations({subtree:true})){
if(a.effect.getTiming().iterations!==Infinity||a.animationName==='l-floats')continue;
const on=a.effect.target,
now=getComputedStyle(on).transform;
a.cancel();
on.animate([{transform:now},{transform:'none'}],{duration:260,easing:'ease-out'});
}
};
if(waited)
window.loading.opened.then(()=>{
opened=performance.now();
settle();
addEventListener('scroll',leave,{passive:true});
setTimeout(()=>removeEventListener('scroll',leave),2*BEGINS);
leave();
});
return{

aim(v,{crown,R},seen){
if(!waited||!window.loading.on)return;
const put=(name,px)=>view.style.setProperty('--'+name,px.toFixed(2)+'px'),
at=(high,z)=>v.see(0,high*R-crown-3.3*R,(z-1)*R)[1];
put('r',R*seen);
put('crown',v.see(0,-crown,-R)[1]);
put('wall',at(0,-3.5));
put('shelf',at(1.98,-3.1));
put('pots',at(0,-1.5));
put('stand',at(0,0.55));
},
get over(){
return!waited||(opened>0&&performance.now()-opened>BEGINS);
},
};
}
