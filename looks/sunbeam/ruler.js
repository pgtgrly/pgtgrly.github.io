/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */

const LIGHT_YEAR=9.46e15;
const UNITS=[
[LIGHT_YEAR*1e9,'billion light years'],
[LIGHT_YEAR*1e6,'million light years'],
[LIGHT_YEAR,'light years'],
[1e12,'billion km'],
[1e9,'million km'],
[1e3,'km'],
[1,'m'],
[1e-2,'cm'],
[0,'mm'],
];


export function say(metres){
const[unit,name]=UNITS.find(([from])=>metres>=from),
v=metres/(unit||1e-3),
fine=10**(Math.floor(Math.log10(v))-1);
return`${(Math.round(v/fine)*fine).toLocaleString('en',{maximumSignificantDigits:2})} ${name}`;
}

export function width(known,k){
const i=Math.max(
1,
known.findIndex(([at])=>at>=k),
),
[[a,m],[b,n]]=[known[i-1],known[i]];
return m*(n/m)**Math.min(1,Math.max(0,(k-a)/(b-a)));
}
export function ruler(line){
let shown='',
seen=-1;
return(metres,alpha)=>{
if(Math.abs(alpha-seen)>0.01||!alpha!==!seen)line.style.opacity=seen=alpha;
const text=alpha?say(metres):shown;
if(text!==shown)line.textContent=shown=text;
};
}
