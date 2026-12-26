/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const sections=[...document.querySelectorAll('.stop')];
let was=null;
export function words(u){
const near=sections.map((_,i)=>Math.abs(u-i)<0.4);
const key=near.join();
if(key===was)return;
was=key;
sections.forEach((s,i)=>s.classList.toggle('here',near[i]));
}

const tall=new ResizeObserver((all)=>{
for(const{target}of all)target.style.setProperty('--tall',`${target.offsetHeight}px`);
});
document.querySelectorAll('.stop .text').forEach((t)=>tall.observe(t));

addEventListener('focusin',(e)=>{
const s=e.target.closest?.('.stop');
if(!s||!e.target.matches(':focus-visible')||!window.world)return;
const i=sections.indexOf(s);
if(Math.abs(window.world.u-i)>0.3)scrollTo({top:window.world.scrollFor(i),behavior:'instant'});
});
