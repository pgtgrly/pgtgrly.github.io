/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

export const root=document.documentElement,
query=new URLSearchParams(location.search),
spare=root.hasAttribute('data-low-power'),
calm=matchMedia('(prefers-reduced-motion: reduce)').matches,
still=query.has('still')||calm,
pin=query.has('u')?+query.get('u'):null,
canvas=document.querySelector('.stage'),
phone=Math.min(innerWidth,innerHeight)<560;
export const $=(s)=>document.querySelector(s);
