/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



const root=document.documentElement;
let known=0;


export function kindle(k){
if(k<=known)return;
known=Math.min(1,k);
root.style.setProperty('--load',known.toFixed(3));
if(known===1)root.classList.add('whole');
}
export const kindled=()=>known;


export function shown(){
const edge=document.querySelector('.dusk b');
if(!edge)return known;
const css=getComputedStyle(edge),
[from,to]=['--from','--to'].map((name)=>parseFloat(css.getPropertyValue(name))),
now=(new DOMMatrixReadOnly(css.transform).m42/edge.offsetHeight)*100;
return Math.max(0,Math.min(1,(from-now)/(from-to)));
}
