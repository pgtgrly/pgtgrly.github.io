/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt */
// The glass itself, one picture for the whole page: mist that takes its light from the street, what a finger has cleared, and drops that show the street upside down.
import { HEAD, NOISE } from './street.js';
import { FRAME, FRAME_WOOD, FRAME_SASH } from './frame.js';

const GLASS = `
uniform sampler2D uSharp,uClear,uSoft,uDrop,uBead,uFog,uText;
uniform vec2 uA,uRes,uPx,uRange;uniform vec4 uView,uThin;
uniform float uT,uLum,uFlash,uExpo,uWords,uGlow,uRain,uInk,uWarm;
uniform vec3 uFogA,uSunD;uniform vec4 uBig,uBigW;
const vec3 Y=vec3(.2126,.7152,.0722);
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 print(vec3 c){c*=uExpo;float g=dot(c,Y);c=max(mix(vec3(g),c,1.16),0.);c=pow(aces(c),vec3(1./2.2));return c+(h1(gl_FragCoord.xy+fract(uT)*61.)-.5)*.022;}
vec2 sight(vec2 u){return uView.xy+(u*2.-1.)*uView.zw;}
vec3 wide(vec2 d,float lod){return textureLod(uSharp,clamp(d/uRange*.5+.5,.004,.996),lod).rgb;}

// how high the water stands here, and the height times the radius of the drop it belongs to
vec2 field(vec2 u){vec2 d=texture(uDrop,u).rg,b=texture(uBead,u).rg;return d.x>b.x?d:b;}
vec3 slope(vec2 u,vec2 f,float R){float x1=field(u+vec2(uPx.x,0)).x,x0=field(u-vec2(uPx.x,0)).x,y1=field(u+vec2(0,uPx.y)).x,y0=field(u-vec2(0,uPx.y)).x;
 vec2 g=vec2(x1-x0,y1-y0)/(2.*uPx*vec2(uA.x,1.));float cap=mix(.97,.80,smoothstep(.008,.026,R));return normalize(vec3(-R*g*cap/(2.*sqrt(max(f.x,0.)+.04)),1.));}

// the colour of the street, spread out by the mist: near and wide
vec3 halo(vec2 u,out vec3 near_){near_=vec3(0);for(int i=0;i<6;i++){float a=float(i)*1.0472+.4;near_+=textureLod(uSoft,u+vec2(cos(a),sin(a)*uA.x)*.045,4.6).rgb;}near_/=6.;
 vec3 g=mix(near_,textureLod(uSoft,u,6.).rgb,.4);return g/(1.+.75*max(g.r,max(g.g,g.b)));}

// mist as thick as milk: a little light of its own, the colours behind it, and the lamps as discs
vec3 milk(vec2 u,vec2 p,vec3 near_,vec3 glow,vec3 soft,float words,float fresh,float cloud,float grain){
 float smear=fb(vec2(p.x*2.1+p.y*1.3,p.y*7.-p.x*2.6)+11.),lum=uLum*(.84+.14*u.y)*(.80+.26*cloud+.22*smear),gy=dot(glow,Y);
 vec3 m=uFogA*lum*(1.-.72*smoothstep(.02,.30,gy)*(1.-uSunD.z))+max(mix(vec3(gy),glow,1.9),0.)*(.62+.34*cloud)*uGlow;
 vec3 disc=max(soft-near_*1.1,0.);disc*=disc/max(.12,max(disc.r,max(disc.g,disc.b)));float hush=(1.-words)*(1.-.7*fresh);
 m+=disc*(.36+uFlash*2.2)*hush;m=mix(m,m*1.7+uFogA*uLum*1.3+.012,fresh);
 if(uSunD.z>0.){vec2 q=(u-(uSunD.xy-uView.xy)/uView.zw*.5-.5)*vec2(uA.x,1.);float d=length(q)*mix(1.6,1.,step(1.,uA.x));
  m*=mix(vec3(1.),mix(vec3(1.10,.96,.84),vec3(.80,.94,1.16),smoothstep(-.10,.42,q.y+.10)),uSunD.z);
  m+=uSunD.z*(vec3(1.,.55,.20)*.62*exp(-d*d*9.)+vec3(1.,.60,.30)*.20*exp(-d*3.))*(1.-.6*words);m*=1.-.30*uSunD.z*smoothstep(.12,.46,q.y);}
 float y=max(dot(m,Y),1e-3);m*=mix(1.,mix(min(1.,.088/y),max(1.,.25/y),uInk),words);
 return m*(.965+.07*grain);}

// the street through clear glass, a little bent by the film that a finger leaves, with the rain falling in front
vec3 through(vec2 u,vec2 p,float film){vec2 st=vec2(vn(p*vec2(80.,26.)),vn(p*vec2(30.,90.)+5.))-.5;
 vec3 c=texture(uClear,u+st*film*.0035).rgb;c=mix(c,c*c*2.4/(1.+c*.8),.30)*1.22;c+=c*film*(vn(p*vec2(50.,170.))-.5)*.30;
 vec2 q=vec2(p.x*260.+p.y*9.,p.y*13.+uT*24.);float k=floor(q.x);q.y+=h1(vec2(k,3.))*40.;float on=step(1.-.30*uRain,h1(vec2(k,floor(q.y))));
 return c+on*smoothstep(.5,.1,abs(fract(q.x)-.5))*smoothstep(0.,.6,fract(q.y))*(textureLod(uSoft,u,5.).rgb*.10+.005);}

// the water that a finger pushes aside stands up along what it cleared: dark above, bright below, like a very long drop
vec3 ridge(vec3 c,vec2 u,vec2 b,vec2 p,vec3 m,float trace,float dry){vec2 k1=vec2(.0015/uA.x,.0015),k2=k1*3.2;
 vec2 e1=vec2(texture(uFog,u+vec2(k1.x,0)).r-texture(uFog,u-vec2(k1.x,0)).r,texture(uFog,u+vec2(0,k1.y)).r-texture(uFog,u-vec2(0,k1.y)).r);
 vec2 e2=vec2(texture(uFog,u+vec2(k2.x,0)).r-texture(uFog,u-vec2(k2.x,0)).r,texture(uFog,u+vec2(0,k2.y)).r-texture(uFog,u-vec2(0,k2.y)).r);
 float w=smoothstep(.03,.3,trace),r1=length(e1)*w,r2=length(e2)*w;vec2 n=(e1+e2)/(length(e1+e2)+1e-3);float beady=.55+.75*vn(p*vec2(120.));
 c=mix(c,wide(sight(b)+n*.9,3.5)*1.2+m*(.25+.95*smoothstep(-.2,.9,n.y)),clamp(r1*1.15*beady,0.,.85)*(1.-.75*dry));
 return c*(1.-.42*clamp(r2-r1*.6,0.,1.)*smoothstep(.3,-.8,n.y));}

// a drop: the whole street again, upside down, dark at its upper edge and bright at the lower one
vec3 lens(vec2 b,vec3 N,float R,vec3 c,vec3 m,vec3 glow){float l=length(N.xy),px=R*uRes.y;vec2 d=sight(b)-N.xy*1.36;
 float lod=clamp(log2(380./max(px,1.)),0.,7.);vec3 r=wide(d,lod*mix(1.,.80,smoothstep(8.,22.,px)));r=r*2.3/(1.+.55*max(r.r,max(r.g,r.b)));
 float dn=smoothstep(.10,.86,-N.y),up=smoothstep(.15,.85,N.y),rim=smoothstep(.72,.97,l),tiny=max(smoothstep(.0040,.0015,R),smoothstep(5.,2.,px));
 r*=1.-.82*up;r+=(uFogA*uLum*1.15+glow*.5)*(dn*.95+.10);r=mix(r,r*.30,rim*(1.-dn*.9));r=mix(r,mix(c,vec3(0),.42*up)+m*.75*dn,tiny*.66);
 r+=smoothstep(.978,.992,dot(N,normalize(vec3(-.40,.50,.74))))*(1.-tiny*.5)*vec3(.95,1.,1.08)*(.55+.75*uLum)+uFlash*vec3(.7,.8,1.)*(.25+.75*dn);
 vec2 q=d-uSunD.xy;r=mix(r,r*vec3(.62,.50,.44),uSunD.z*(1.-dn));return r+uSunD.z*(vec3(1.,.66,.26)*exp(-dot(q,q)*20.)*1.5+vec3(1.,.90,.70)*exp(-dot(q,q)*170.)*9.);}

// the enormous drop. uBig: where, how large, how long; uBigW: how much it trembles, and when. Positive inside, 1 in the middle
float bulk(vec2 p){vec2 q=(p-uBig.xy)/uBig.z;float up=smoothstep(.75,-1.2,q.y);q.y=(q.y+.10)*(1.-uBig.w*.62*up)-.10;q.x*=.91+uBig.w*.72*up*up;float a=atan(q.y,q.x),s=sin(uBigW.y);
 float w=1.+uBigW.x*(s*cos(2.*a)+.6*sin(uBigW.y*1.7)*cos(3.*a+.6))+.030*sin(3.*a+1.)+.020*sin(4.*a+2.4)+.010*sin(7.*a+2.);return 1.-dot(q,q)/(w*w);}
float dome(vec2 p){return uBig.z*sqrt(max(bulk(p),0.)+.0008)*(1.+.28*(p.y-uBig.y)/uBig.z);}
vec3 huge(vec3 c,vec2 b,vec2 p,vec3 m,vec3 glow){float f=bulk(p),e=uPx.y*1.5;c*=1.-.45*smoothstep(-.32,.0,f);c+=(glow*.7+uFogA*uLum)*smoothstep(-.20,.0,f)*smoothstep(.3,1.1,(p.y-uBig.y)/uBig.z)*.9;if(f<=0.)return c;
 vec3 N=normalize(vec3(dome(p-vec2(e,0))-dome(p+vec2(e,0)),dome(p+vec2(0,e))-dome(p-vec2(0,e)),2.2*e));float l=length(N.xy);vec2 s=sight(b)*.3+vec2(0.,.03);float far=.98+.25*l*l;
 vec3 r=vec3(wide(s-N.xy*far*1.012,.6).r,wide(s-N.xy*far,.6).g,wide(s-N.xy*far*.988,.6).b);r=r*2.2/(1.+.5*max(r.r,max(r.g,r.b)));
 float dn=smoothstep(.35,.97,-N.y),top=smoothstep(.35,.98,N.y),rim=smoothstep(.86,.995,l);r*=1.-.70*top;r=mix(r,r*.25,rim*(1.-dn));r+=(uFogA*uLum*1.6+glow*1.1)*dn*(.35+.9*rim);
 // the lamp of this room, and the window frame in it
 vec2 h=(N.xy-vec2(-.46,.50))*mat2(.88,.47,-.47,.88);float lamp=smoothstep(.17,.13,abs(h.x))*smoothstep(.11,.07,abs(h.y))*smoothstep(.006,.016,abs(h.x));r+=lamp*vec3(1.,.84,.62)*.85;
 r+=vec3(1.,.8,.6)*.35*smoothstep(.05,.0,abs(l-.90))*smoothstep(.55,.95,dot(normalize(N.xy+1e-4),normalize(vec2(.62,-.78))));r+=uFlash*vec3(.7,.8,1.)*(.2+.8*dn);
 return mix(c,r,smoothstep(0.,.012,f));}
`;

const MAIN = `
void main(){vec2 u=uv,b=uv,p=vec2(uv.x*uA.x,1.-uv.y);float dry=0.,sash=0.,edges=1.;vec4 wood=vec4(0);vec3 veil=vec3(0);
FRAME_HERE
 vec4 T=texture(uText,u),F=texture(uFog,u);
 vec2 f=field(u);float R=f.y/max(f.x,1e-3),drop=smoothstep(.01,.13,f.x),words=T.g*uWords*(1.-sash)*smoothstep(.55,.25,T.b),fresh=max(smoothstep(.05,.75,F.b),T.r*uWords*(1.-sash));
 float grain=vn(p*760.)*.55+vn(p*330.)*.45,cloud=fb(p*vec2(3.4,4.6)+4.);
 // how thick the mist is here, in grains too small to see through; thinner where the lamps should show
 float thin=smoothstep(1.12,.52,length((p-uThin.xy)/uThin.zw)+(cloud-.5)*1.05)*(1.-smoothstep(.01,.30,words))*(1.-fresh);
 float fog=max(F.r*(1.-.80*thin)*(1.-dry),words*.97),edge=fog+(grain-.5)*.30*(1.-abs(2.*fog-1.));fog=clamp(mix(fog,smoothstep(.15,.85,edge),.55*(1.-thin)),0.,1.);
 vec3 near_,glow=halo(b,near_),soft=textureLod(uSoft,b,0.).rgb;{float k=max(soft.r,max(soft.g,soft.b));soft*=1.35*(1.-exp(-k*.80))/max(k,1e-4);}
 vec3 m=milk(b,p,near_,glow,soft,words,fresh,cloud,grain);
 vec3 c=mix(mix(through(b,p,(1.-F.r)*smoothstep(.02,.5,F.g)*(1.-dry)),soft,smoothstep(.02,.13,fog))+veil*(1.-fog),m,smoothstep(.16,.96,fog));
 {float wet=uWords*smoothstep(.3,.7,T.b);c*=1.-.62*T.r*wet*(1.-uInk);c=mix(c,vec3(.050,.026,.022)+c*.17/(1.+c),uInk*wet*.9*(1.-sash));}
 c=ridge(c,u,b,p,m,F.g,dry);
 if(drop>.001)c=mix(c,lens(b,slope(u,f,R),R,c,m,glow),drop);
 else{float under=field(u+vec2(0.,uPx.y*3.)).x,over=field(u-vec2(0.,uPx.y*3.)).x;c*=1.-.20*smoothstep(0.,.4,over)*fog;c+=m*.13*smoothstep(0.,.4,under)*fog;}
 if(uBig.z>0.)c=huge(c,b,p,m,glow);
 c+=uFlash*vec3(.52,.64,.98)*(.08+.36*fog);
 // the lamp in this room, faint in the glass, and the shade towards the edges
 vec2 v=b*2.-1.,w=(v-vec2(.80,.62))*vec2(1.8,1.2);c+=uWarm*vec3(1.,.62,.3)*.030*exp(-dot(w,w)*5.)*(1.-fog*.6);c*=1.-.34*pow(length(v*vec2(.62,.66)),3.)*(1.-words*.8)*edges;
 o=vec4(print(mix(c,wood.rgb,wood.a)),1.);}`;

export const PANE = HEAD + NOISE + GLASS + MAIN.replace('FRAME_HERE', '');
export const FRAMED = HEAD + NOISE + GLASS + FRAME + MAIN.replace('FRAME_HERE', FRAME_WOOD + FRAME_SASH);
