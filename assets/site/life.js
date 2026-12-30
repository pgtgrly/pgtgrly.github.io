/* © Pranav Garg. All rights reserved. No copying, reproduction or reuse without my explicit written permission. Licence: https://pranavgarg.in/LICENCE.txt. Not three.js, which is in this file too and stays under its MIT licence. */
var ut=[[[1,0],[2,1],[0,2],[1,2],[2,2]],[[1,0],[2,0],[0,1],[1,1],[1,2]],[[0,1],[1,1],[2,1],[1,0],[3,0],[0,2]],[[0,0],[1,0],[2,0],[2,1],[1,2]]];function lt(t,y,b=Math.random){let r=t*t,E=r*y,s=new Uint8Array(r),A=new Uint8Array(r),v=new Uint8Array(t),u=new Uint8Array(t);for(let n=0;n<t;n++)v[n]=n===0?t-1:n-1,u[n]=n+1===t?0:n+1;for(let n=0;n<r;n++)s[n]=b()<.24?1:0;let f=new Uint8Array(t),a=0;function R(){a=0;for(let h=0;h<t;h++){let M=v[h]*t,w=h*t,T=u[h]*t;for(let d=0;d<t;d++)f[d]=s[M+d]+s[w+d]+s[T+d];for(let d=0;d<t;d++){let S=w+d,L=f[v[d]]+f[d]+f[u[d]],B=L===3?1:L===4?s[S]:0;A[S]=B,a+=B}}let n=s;s=A,A=n}function F(n,h){let M=ut[Math.floor(b()*ut.length)],w=b()<.5?-1:1;for(let[T,d]of M){let S=(h+d+t)%t*t+(n+T*w+t)%t;s[S]||(s[S]=1,a++)}}let _=new Uint8Array(E*3),P=new Uint16Array(y),e={data:_,capacity:E,head:0,count:0,layer:0,newest:0,advance:i,plant:F,refresh:U};function l(){e.head=(e.head+E-a)%E,e.count+=a,P[e.layer]=e.newest=a;let n=e.head*3;for(let h=0,M=0;h<t;h++)for(let w=0;w<t;w++,M++)s[M]&&(_[n++]=w,_[n++]=h,_[n++]=e.layer,n===_.length&&(n=0))}function i(){if(R(),a<r*.05)for(let n=0;n<3;n++)F(Math.floor(b()*t),Math.floor(b()*t));e.layer=(e.layer+1)%y,e.count-=P[e.layer],l()}function U(){e.head=(e.head+e.newest)%E,e.count-=e.newest,l()}for(let n=0;n<y;n++)i();return e}var m=document.querySelector("[data-life]"),N=document.querySelector("[data-life-toggle]"),nt=.55,et=520,G=Math.tan(19*Math.PI/180),ht=[15/255,20/255,28/255],dt=`#version 300 es
layout(location=0) in vec3 cornerId;
layout(location=1) in vec3 cell;
uniform mat4 camera;
uniform vec3 shape;
uniform vec4 view;
uniform int latest;
uniform vec3 swatch[80];
flat out vec3 ink;
void main(){
  int age=latest-int(cell.z);
  if(age<0)age+=int(shape.y);
  vec2 at=cell.xy-shape.x;
  int face=int(cornerId.x);
  float u=cornerId.y;
  float v=cornerId.z;
  vec3 corner;
  int side;
  if(face==0){
    corner=vec3(u,1.,-v);
    side=1;
  }else if(face==1){
    float s=view.x<at.x?-1.:1.;
    corner=vec3(s,v,-u*s);
    side=s<0.?2:0;
  }else{
    float s=view.y<at.y?-1.:1.;
    corner=vec3(u*s,v,s);
    side=s>0.?3:0;
  }
  ink=swatch[age*4+side];
  float width=.43*(1.-float(age)*.018);
  corner*=vec3(width,shape.z*.46,width);
  if(age==0)corner*=view.w;
  vec3 centre=vec3(at.x,view.z-float(age)*shape.z,at.y);
  gl_Position=camera*vec4(centre+corner,1.);
}`,mt=`#version 300 es
precision highp float;
flat in vec3 ink;
uniform vec3 night;
out vec4 colour;
void main(){
  colour=vec4(mix(ink,night,smoothstep(40.,92.,1./gl_FragCoord.w)),1.);
}`;function pt(t){let y=a=>Math.pow((a/255+.055)/1.055,2.4),b=a=>a<=.0031308?a*12.92:1.055*Math.pow(a,.4166666666666667)-.055,r=[255,106,43].map(y),E=[79,138,124].map(y),s=[23,38,46].map(y),A=[255,241,224].map(y),v=[0,30,12,18],u=1.8/Math.hypot(12,30,18),f=new Float32Array(t*12);for(let a=0;a<t;a++){let R=a/(t-1),F=R<.12?r:E,_=R<.12?E:s,P=R<.12?R/.12:Math.min(1,(R-.12)/.5);for(let e=0;e<3;e++){let l=F[e]+(_[e]-F[e])*P;for(let i=0;i<v.length;i++){let U=.75+v[i]*u*A[e];f[12*a+3*i+e]=b(l*U/Math.PI)}}}return f}async function vt(t,y,b,r,E){let s=t.getExtension("KHR_parallel_shader_compile"),A=t.createProgram();function v(e,l){let i=t.createShader(e);t.shaderSource(i,l),t.compileShader(i),t.attachShader(A,i),t.deleteShader(i)}if(v(t.VERTEX_SHADER,dt),v(t.FRAGMENT_SHADER,mt),t.linkProgram(A),s)for(;!E()&&!t.getProgramParameter(A,s.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(E())return;if(!t.getProgramParameter(A,t.LINK_STATUS))throw t.deleteProgram(A),new Error("Could not link the Life shaders");t.useProgram(A),t.enable(t.DEPTH_TEST),t.enable(t.CULL_FACE),t.clearColor(...ht,1);let u=e=>t.getUniformLocation(A,e);t.uniform3fv(u("night"),ht),t.uniform3f(u("shape"),(y-1)/2,b,nt),t.uniform3fv(u("swatch[0]"),pt(b));let f=u("view"),a=u("camera"),R=u("latest");t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Int8Array([0,-1,-1,0,1,-1,0,-1,1,0,1,1,1,-1,-1,1,1,-1,1,-1,1,1,1,1,2,-1,-1,2,1,-1,2,-1,1,2,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,3,t.BYTE,!1,3,0),t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint8Array([0,1,2,2,1,3,4,5,6,6,5,7,8,9,10,10,9,11]),t.STATIC_DRAW),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,r.data.byteLength,t.DYNAMIC_DRAW),t.enableVertexAttribArray(1),t.vertexAttribDivisor(1,1);function F(e,l){t.bufferSubData(t.ARRAY_BUFFER,e*3,r.data,e*3,l*3)}function _(e,l){t.vertexAttribPointer(1,3,t.UNSIGNED_BYTE,!1,3,e*3),t.drawElementsInstanced(t.TRIANGLES,18,t.UNSIGNED_BYTE,0,l)}function P(e,l){let i=Math.min(e,r.capacity-r.head);i&&l(r.head,i),e>i&&l(0,e-i)}return P(r.count,F),{update(){P(r.newest,F)},draw(e,l,i,U,n){t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.uniformMatrix4fv(a,!1,e),t.uniform4f(f,l,i,U,n),t.uniform1i(R,r.layer),P(r.count,_)}}}function wt(){let t=m.getContext("webgl2"),y=m.hasAttribute("data-low-power"),b=y||Math.min(innerWidth,innerHeight)<700,r=b?40:60,E=b?12:20,s=lt(r,E),A=matchMedia("(prefers-reduced-motion: reduce)"),v=b?50:54,u=new Float32Array(16),f,a,R,F,_,P=.7,e=0,l=0,i=0,U=0,n,h,M,w,T,d=0,S=1,L,B=0,I=A.matches,K=!0,k=0,V=0,z=0,C=0,ot=-1/0,H=y?1.25:1.75,Y=0;function g(){if(f=m.clientWidth,a=m.clientHeight,!f||!a)return;let o=Math.min(devicePixelRatio||1,H,Math.sqrt((y?7e5:28e5)/(f*a))),c=Math.max(1,Math.floor(f*o)),p=Math.max(1,Math.floor(a*o));m.width!==c&&(m.width=c),m.height!==p&&(m.height=p),t.viewport(0,0,c,p),R=f/a;let x=getComputedStyle(m).position==="fixed";F=x?.48:0,_=x?0:.48}function q(o,c,p,x){u[o]=c/(R*G)+F*x,u[o+1]=p/G+_*x,u[o+2]=x*(200.1/199.9),u[o+3]=x}function O(){if(!L||!f||!a)return;let o=P+e*.25;n=Math.sin(o),h=Math.cos(o),T=30+l*4;let c=T+E*nt*.35,p=Math.hypot(c,v);M=c/p,w=v/p,q(0,n,-h*M,-h*w),q(4,0,w,-M),q(8,-h,-n*M,-n*w),q(12,0,v*M-T*w,v*w+T*M),u[14]-=40/199.9,L.draw(u,h*v,n*v,d,S)}function j(o){if(!L||!K||!f||o.target.closest("a, button"))return;let c=o.type==="pointermove";if(c&&(I||o.pointerType!=="mouse"))return;let p=m.getBoundingClientRect(),x=(o.clientX-p.left)/f*2-1,D=1-(o.clientY-p.top)/a*2;if(Math.abs(x)>1||Math.abs(D)>1)return;c&&(i=x,U=-D);let it=performance.now();if(c&&it-ot<140)return;let ct=(x-F)*G*R,st=(D-_)*G,X=(T-d)/(M-st*w);if(!(X>0))return;let ft=v-X*(w+st*M),$=Math.round((r-1)/2+ft*h+X*ct*n),tt=Math.round((r-1)/2+ft*n-X*ct*h);$<-2||$>=r+2||tt<-2||tt>=r+2||(s.plant($,tt),ot=it,c||(s.refresh(),L.update(),S=1,O()))}let J=1e3/(y?30:60);function at(o){if(C=requestAnimationFrame(at),o+1<z)return;z=Math.max(z+J,o+J*.5);let c=Math.max(0,o-V);V=o,Y=c>J*1.6?Y+Math.min(c,100):Math.max(0,Y-c),Y>1500&&H>.625&&(Y=0,H=Math.max(.625,Math.min(H,m.width/f)*.8),g());let p=Math.min(100,c);k+=p,k>=et&&(k-=et,s.advance(),L.update());let x=k/et;d=-nt*x,S=1-.65*Math.pow(1-Math.min(1,x*2.2),3),P+=p*5e-5;let D=1-Math.pow(.96,p*.06);e+=(i-e)*D,l+=(U-l)*D,O()}function W(){!L||I||!K||document.hidden?(C&&cancelAnimationFrame(C),C=0):C||(V=z=performance.now(),C=requestAnimationFrame(at))}function Q(o){I=o,N.textContent=I?"Play life":"Pause life",W()}function Z(){B++,L=null,W(),document.body.classList.remove("has-life"),N.parentElement.hidden=!0}async function rt(){let o=++B,c=()=>o!==B||t.isContextLost();try{let p=await vt(t,r,E,s,c);if(!p||c())return;L=p,document.body.classList.add("has-life"),g(),O(),document.querySelector(".life-opening")?.remove(),Q(I),N.parentElement.hidden=!1}catch{o===B&&Z()}}m.addEventListener("webglcontextlost",o=>{o.preventDefault(),Z()}),m.addEventListener("webglcontextrestored",rt),N.addEventListener("click",()=>Q(!I)),A.addEventListener("change",o=>Q(o.matches)),addEventListener("pointermove",j,{passive:!0}),m.addEventListener("click",j),document.querySelector("main")?.addEventListener("click",j),document.addEventListener("visibilitychange",W),new ResizeObserver(()=>{!L||f===m.clientWidth&&a===m.clientHeight||(g(),O())}).observe(m),new IntersectionObserver(([o])=>{K=o.isIntersecting,W()}).observe(m),t.isContextLost()?Z():rt()}m&&N&&document.body.classList.contains("has-life")&&wt();
