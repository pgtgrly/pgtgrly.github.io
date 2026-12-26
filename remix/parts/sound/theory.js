/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */


const STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11};

export const midi=(n)=>{
if(typeof n==='number')return n;
const[,letter,bend,octave]=/^([A-G])([#b]?)(-?\d)$/.exec(n);
return STEP[letter]+(bend==='#'?1:bend==='b'?-1:0)+(Number(octave)+1)*12;
};
export const note=(n,up=0)=>midi(n)+up;
export const hz=(n)=>440*2**((midi(n)-69)/12);

export const SCALES={
major:[0,2,4,5,7,9,11],
minor:[0,2,3,5,7,8,10],
dorian:[0,2,3,5,7,9,10],
phrygian:[0,1,3,5,7,8,10],
lydian:[0,2,4,6,7,9,11],
mixolydian:[0,2,4,5,7,9,10],
harmonic:[0,2,3,5,7,8,11],
whole:[0,2,4,6,8,10],
pentatonic:[0,2,4,7,9],
minorPentatonic:[0,3,5,7,10],
hirajoshi:[0,2,3,7,8],
insen:[0,1,5,7,10],
hijaz:[0,1,4,5,7,8,10],
};

export const degree=(root,mode,n)=>{
const s=SCALES[mode]??mode;
return midi(root)+s[((n%s.length)+s.length)%s.length]+12*Math.floor(n/s.length);
};

export const chord=(root,mode,on,size=3)=>
Array.from({length:size},(_,i)=>degree(root,mode,on+i*2));

export const near=(notes,middle)=>{
const m=midi(middle);
return notes.map((n)=>n+12*Math.round((m-n)/12)).sort((a,b)=>a-b);
};

export const dice=
(seed=1)=>
()=>{
seed=(seed+0x6d2b79f5)|0;
let t=Math.imul(seed^(seed>>>15),1|seed);
t=(t+Math.imul(t^(t>>>7),61|t))^t;
return((t^(t>>>14))>>>0)/4294967296;
};
