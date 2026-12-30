/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */



const root=document.documentElement,
lock=window.loading,
SCRIPTS=0.3;
let known=0,
whole;
lock?.wait(new Promise((go)=>(whole=go)));


export function kindle(k){
if(k<=known)return;
known=Math.min(1,k);
root.style.setProperty('--load',known.toFixed(3));
if(known>SCRIPTS)lock?.to((known-SCRIPTS)/(1-SCRIPTS));
if(known===1)whole?.();
}
export const kindled=()=>known;

export function built(){
kindle(0.94);
whole?.();
}
document.addEventListener('loading',({detail:k})=>k<0.5&&kindle(k*2*SCRIPTS));
lock?.opened.then(()=>kindle(1));


export function leave(){
kindle(1);
lock?.done();
}


export function shown(){
const edge=document.querySelector('.dusk b');
if(!edge)return known;
const css=getComputedStyle(edge),
[from,to]=['--from','--to'].map((name)=>parseFloat(css.getPropertyValue(name))),
now=(new DOMMatrixReadOnly(css.transform).m42/edge.offsetHeight)*100;
return Math.max(0,Math.min(1,(from-now)/(from-to)));
}
