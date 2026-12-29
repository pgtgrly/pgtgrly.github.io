/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const root=document.documentElement,
spare=root.hasAttribute('data-low-power'),
canvas=document.querySelector('.pane'),
band=canvas.dataset.pane==='band',
query=new URLSearchParams(location.search),
reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
still=reduced||query.has('still'),
pinned=query.has('u'),
$=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)],
parts=$$('.part');

export const NAME=0,
JOB=1,
STUDIO=2,
TALKS=3,
WRITING=4,
HELLO=5;


export const now={
W:0,
H:0,
A:1,
t:0,
u:0,
flash:0,
dark:0,
};
export const tall=()=>now.W<now.H*0.95;
export const calm=()=>still||pinned;
