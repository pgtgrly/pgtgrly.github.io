/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

import{loaded}from'/remix/parts/faces.js';
await loaded;

const root=document.documentElement,
canvas=document.querySelector('.book'),
band=canvas.dataset.book==='band',
q=new URLSearchParams(location.search),
reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
still=reduced||q.has('still'),
PI=Math.PI;

export{root,canvas,band,q,reduced,still,PI};

const sideways=matchMedia('(max-height: 519px) and (min-aspect-ratio: 19/20)');
export const beside=()=>!band&&sideways.matches;
export const live=new AbortController(),
{signal}=live;
export const spare=root.hasAttribute('data-low-power');
