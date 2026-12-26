/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The window round the glass, for the last stop only: old white paint, a sash that slides up, a sill outside. Three pieces of the pane's own program.
export const FRAME = `
uniform float uFrame,uEyeX;uniform vec4 uPane[3],uSash,uGuest[4];uniform vec2 uMid,uSunP,uSillY;
float box(vec2 p,vec4 r){vec2 d=abs(p-(r.xy+r.zw)*.5)-(r.zw-r.xy)*.5;return max(d.x,d.y);}
// old white paint in its own shadow, gold where the light comes round an edge. g: how far from the glass, k: across the grain
vec3 paint(vec2 f,float g,vec2 k){float br=fb(k*vec2(7.,300.))*.65+fb(k*vec2(3.,90.)+4.)*.35,sd=length(f-uSunP);vec3 c=mix(vec3(.082,.086,.112),vec3(.120,.118,.138),br);c*=1.-.28*smoothstep(.0,.9,f.y);
 float a=smoothstep(.0075,.0055,g),b=smoothstep(.0022,.0,abs(g-.0068)),d=smoothstep(.0055,.0,abs(g-.0125)),v=smoothstep(.0020,.0,abs(g-.0185));vec3 sun=vec3(1.,.58,.25);float near=exp(-sd*2.8);
 c=mix(c,vec3(.050,.050,.066)+sun*(.10+1.15*near)*(.8+.4*br)*mix(.45,1.,smoothstep(.006,.0,g)),a);c*=1.-.6*b;c+=(vec3(.055,.06,.085)+sun*.26*near)*d;c*=1.-.45*v;c+=sun*.07*exp(-sd*4.6)*(1.-a);
 return c*(1.-.5*smoothstep(.70,.73,fb(k*vec2(40.,150.)+8.))*smoothstep(.02,.0,g));}
// the board under the window, with the sun and the birds' shadows on it
vec3 board(vec2 f,vec4 S){float d=(f.y-uSillY.x-.016)/.07;float l=smoothstep(-.012,.012,-box(vec2(f.x+(f.x-uSunP.x)*-.10*d,(S.y+S.w)*.5),S)),l0=smoothstep(-.02,.02,-box(vec2(f.x,(uPane[0].y+uPane[0].w)*.5),uPane[0]));
 vec3 s=vec3(1.,.63,.33)*(.16*l0+l*(.22+.62*uSash.w)*(.55+.45*exp(-pow((f.x-uSunP.x)*2.6,2.))));
 for(int i=0;i<4;i++){vec4 w=uGuest[i];if(w.z>0.)s*=1.-.72*w.w*exp(-pow((f.x-(uEyeX+w.x/w.y)-(f.x-uSunP.x)*.10*d)/(w.z*.34),2.));}
 vec3 c=vec3(.50,.46,.44)*(.80+.30*fb(f*vec2(14.,190.)))*(s*1.35+vec3(.10,.105,.13));c*=.45+.55*smoothstep(0.,.10,d);return c+vec3(1.,.7,.4)*.20*l*smoothstep(.06,.0,abs(d-.03));}
// the brass handle on the lower rail
vec3 handle(vec3 c,vec2 f,vec4 S,float yb){vec2 h=(f-vec2((S.x+S.z)*.5,yb-uSash.z*.46))/uSash.z;h.x=abs(h.x);float r=length(vec2(max(h.x-.62,0.),h.y*1.05));
 if(r>=.34)return c*(1.-.5*smoothstep(.62,.30,length(vec2(max(h.x-.62,0.),(h.y-.16)*1.05))));
 float t=r/.34;vec3 n=normalize(vec3(h.x>.62?(h.x-.62)*2.6:0.,-h.y*2.7,.55));
 return (vec3(.42,.24,.075)*(.25+.55*max(n.y,0.))+vec3(1.,.68,.32)*(pow(max(n.y,0.),6.)*1.5+.5*smoothstep(.75,1.,t)*max(-n.y,0.)))*(1.-.4*smoothstep(.85,1.,t));}
`;

export const FRAME_WOOD = `
 if(uFrame>0.){edges=1.-.7*uFrame;vec2 at=p,g0=uMid+(p-uMid)/mix(3.4,1.,uFrame);float e=uPx.y*.8;vec4 S=uPane[1];bool air=false;
  vec2 sq=(b-((uSunD.xy-uView.xy)/uView.zw*.5+.5))*vec2(uA.x,1.);veil=uFrame*uSunD.z*vec3(1.,.60,.26)*(.26*exp(-dot(sq,sq)*30.)+.055*exp(-length(sq)*3.4));
  float g1=box(g0,S),g=min(box(g0,uPane[0]),min(g1,box(g0,uPane[2])));
  if(g>-e){vec2 k=abs(g-(g0.y<uPane[1].y||g0.y>uSillY.x?1e3:0.))<1e2&&uSillY.y<.5?g0.yx:g0;float a=smoothstep(-e,e,g);
   wood=vec4(g0.y>uSillY.x+.016?board(g0,S):paint(g0,max(g,0.),k),a);if(a>.995){o=vec4(print(wood.rgb),1.);return;}}`;

export const FRAME_SASH = `
  if(g1<e){sash=1.;float yb=S.w-uSash.x;
   if(g0.y>yb)air=true;
   else{float g2=min(min(g0.x-S.x,S.z-g0.x)-uSash.y,min(yb-g0.y-uSash.z,g0.y-S.y+uSash.x-uSash.y));
    if(g2<e){bool rail=yb-g0.y<uSash.z;vec2 k=g0+vec2(0.,uSash.x);vec3 c=paint(g0,max(-g2,0.),rail?k:k.yx)*mix(1.12,1.,smoothstep(0.,.02,-g1));c*=1.-.55*smoothstep(.012,.0,-g1)*(rail?0.:1.);
     if(rail)c=handle(c+vec3(1.,.62,.30)*.35*smoothstep(.0035,.0,yb-g0.y)*step(.001,uSash.x),g0,S,yb);
     float a=smoothstep(e,-e,g2);wood=vec4(mix(c,wood.rgb,wood.a),max(a,wood.a));if(wood.a>.995){o=vec4(print(wood.rgb),1.);return;}}
    // the sun dries the pane from where it stands
    float q=length((p+vec2(0.,uSash.x)-uSunP)*vec2(.92,1.)),ragged=fb(p*vec2(5.,6.)+vec2(0.,uSash.x*5.))*.34+fb(p*21.)*.05;
    dry=smoothstep(.0,.13,uSash.w*1.05-.16-q+ragged*.55)*step(.001,uSash.w);p.y+=uSash.x;u.y-=uSash.x;}
   if(air){vec3 c=through(b,at,0.)+veil;c*=.80+.20*smoothstep(.0,.05,at.y-yb);o=vec4(print(mix(c,wood.rgb,wood.a)),1.);return;}}}`;
