/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


let parts=1,
done=0;
document.addEventListener('loading',(e)=>
document.documentElement.style.setProperty('--ready',e.detail.toFixed(3)),
);

export const expect=(n)=>(parts=n);

export const lamp=()=>window.loading?.to(++done/parts);

export const held=()=>!!window.loading?.on;
