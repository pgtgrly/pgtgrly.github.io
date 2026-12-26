/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


export{root,$,$$,Q,STOPS,HOLD,STUCK};

const root=document.documentElement,
$=(s,e=document)=>e.querySelector(s),
$$=(s,e=document)=>[...e.querySelectorAll(s)],
Q=new URLSearchParams(location.search);
const STOPS=[0,0.14,0.29,0.47,0.665,0.84,1],
HOLD=0.036,
STUCK=0.972;
