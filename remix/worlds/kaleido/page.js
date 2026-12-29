/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const query=new URLSearchParams(location.search);
export const root=document.documentElement,
spare=root.hasAttribute('data-low-power'),
canvas=document.querySelector('.tube'),
$=(what,from=document)=>[...from.querySelectorAll(what)],
band=canvas.dataset.tube==='band',
word=canvas.dataset.word||'',
reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,
pinned=query.has('u'),
still=reduced||query.has('still'),
stop0=+query.get('u'),
warm=+(query.get('warm')||10);
