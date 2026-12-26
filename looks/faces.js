/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */





const named=(name)=>
getComputedStyle(document.documentElement).getPropertyValue(name).trim().replace(/\s+/g,' ');

export const body=named('--body')||'sans-serif';
export const head=named('--head')||body;
export const font=(size,weight=400,family=head)=>`${weight} ${size}px ${family}`;


const files=[...document.fonts].filter((f)=>f.status!=='loaded').map((f)=>f.load().catch(()=>{}));
export const loaded=Promise.race([Promise.all(files),new Promise((done)=>setTimeout(done,1800))]);
