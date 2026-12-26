'use strict';
(()=>{
const root=document.documentElement, toggle=document.getElementById('theme-toggle');
function theme(value){
 const light=value==='light';root.dataset.theme=light?'light':'dark';toggle.setAttribute('aria-pressed',String(light));toggle.setAttribute('aria-label',light?'Activar modo oscuro':'Activar modo claro');toggle.querySelector('span').textContent=light?'Oscuro':'Claro';
}
try{theme(localStorage.getItem('vertice-theme')==='light'?'light':'dark')}catch{theme('dark')}
toggle.addEventListener('click',()=>{const v=root.dataset.theme==='light'?'dark':'light';theme(v);try{localStorage.setItem('vertice-theme',v)}catch{};queue()});
const canvas=document.getElementById('tesla-3d'),stage=document.getElementById('hero-car'),hero=document.querySelector('.hero');
const palette=[[.07,.09,.12],[.11,.12,.14],[.12,.13,.15],[.73,.75,.79],[.12,.13,.15],[.04,.08,.17],[.72,.025,.04],[.09,.11,.15],[.6,.018,.03],[.045,.055,.07],[.73,.035,.045],[.76,.028,.055],[.075,.11,.15],[.07,.085,.11],[.09,.12,.16],[.10,.12,.15]];
let pos,norm,ind,mat,ctx,renderer,modelReady=false,yaw=-.75,pitch=.18,raf=0,drag=null;
function queue(){if(!modelReady||raf)return;raf=requestAnimationFrame(()=>{raf=0;draw()})}
function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}}
function makeGPU(gl){
 const vs=`attribute vec3 aPos; attribute vec3 aNormal; uniform mat3 uRot; uniform float uAspect; varying vec3 n; varying vec3 v; void main(){vec3 p=uRot*aPos;n=normalize(uRot*aNormal);v=vec3(-p.x,-p.y,6.7-p.z);float d=6.7-p.z;float f=3.48;gl_Position=vec4(p.x*f/uAspect,p.y*f,1.0202*d-.20202,d);}`;
 const fs=`precision mediump float; varying vec3 n; varying vec3 v; uniform vec3 uColor; uniform float uPaint; void main(){vec3 N=normalize(n);vec3 V=normalize(v);vec3 L=normalize(vec3(-.52,.78,.78));vec3 R=normalize(vec3(.72,.48,-.2));float df=max(dot(N,L),0.);float fill=max(dot(N,R),0.);float gloss=pow(max(dot(N,normalize(L+V)),0.),24.);float strip=pow(max(dot(N,normalize(vec3(.15,1.,.32)+V)),0.),42.);float edge=pow(1.-max(dot(N,V),0.),3.);vec3 col=uColor*(.42+.78*df+.40*fill)+vec3(.55,.68,1.)*(gloss*.22+strip*.25+edge*.1)*uPaint+vec3(.18)*gloss;gl_FragColor=vec4(min(col,1.),1.);}`;
 function compile(t,s){const a=gl.createShader(t);gl.shaderSource(a,s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error('shader');return a}
 const pr=gl.createProgram();gl.attachShader(pr,compile(gl.VERTEX_SHADER,vs));gl.attachShader(pr,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('program');gl.useProgram(pr);
 function buffer(data,name){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const k=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,3,gl.FLOAT,false,0,0)}
 buffer(Float32Array.from(pos,v=>v/5000),'aPos');buffer(Float32Array.from(norm,v=>v/127),'aNormal');
 const groups=Array.from({length:palette.length},()=>[]);for(let i=0;i<mat.length;i++) groups[mat[i]]?.push(ind[i*3],ind[i*3+1],ind[i*3+2]);
 const eb=groups.map(a=>{const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(a),gl.STATIC_DRAW);return[b,a.length]});
 const r=gl.getUniformLocation(pr,'uRot'),a=gl.getUniformLocation(pr,'uAspect'),c=gl.getUniformLocation(pr,'uColor'),p=gl.getUniformLocation(pr,'uPaint');
 gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 return(rot)=>{gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix3fv(r,false,rot);gl.uniform1f(a,canvas.width/canvas.height);for(let i=0;i<eb.length;i++){gl.uniform3fv(c,palette[i]);gl.uniform1f(p,i===11?1:.22);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb[i][0]);gl.drawElements(gl.TRIANGLES,eb[i][1],gl.UNSIGNED_SHORT,0)}};
}
function makeCPU(c){
 const nv=pos.length/3,xs=new Float32Array(nv),ys=new Float32Array(nv),zs=new Float32Array(nv),ns=new Float32Array(nv),hs=new Float32Array(nv),nt=mat.length,order=new Array(nt);
 const L=[-.41,.65,.64],H=[-.22,.39,.89];const shades=palette.map((col,mi)=>Array.from({length:40},(_,k)=>{const z=k/39;const spec=Math.pow(z,14)*(mi===11?.23:.08);return 'rgb('+col.map((v,i)=>Math.round(Math.min(1,v*(.42+1.0*z)+spec*(i===2?1:.7))*255)).join(',')+')'}));
 return(rot)=>{
  const w=canvas.width,h=canvas.height,f=Math.min(h*1.74,w*1.13),midX=w/2,midY=h*.49;
  c.clearRect(0,0,w,h);
  for(let k=0;k<nv;k++){
   const i=k*3,x=pos[i]/5000,y=pos[i+1]/5000,z=pos[i+2]/5000,nx=norm[i]/127,ny=norm[i+1]/127,nz=norm[i+2]/127;
   const tx=rot[0]*x+rot[3]*y+rot[6]*z,ty=rot[1]*x+rot[4]*y+rot[7]*z,tz=rot[2]*x+rot[5]*y+rot[8]*z;
   const rx=rot[0]*nx+rot[3]*ny+rot[6]*nz,ry=rot[1]*nx+rot[4]*ny+rot[7]*nz,rz=rot[2]*nx+rot[5]*ny+rot[8]*nz;
   xs[k]=midX+f*tx/(6.7-tz);ys[k]=midY-f*ty/(6.7-tz);zs[k]=tz;
   ns[k]=Math.max(0,rx*L[0]+ry*L[1]+rz*L[2]);hs[k]=Math.max(0,rx*H[0]+ry*H[1]+rz*H[2]);
  }
  let len=0;
  for(let i=0;i<nt;i++){const a=ind[i*3],b=ind[i*3+1],d=ind[i*3+2];const cross=(xs[b]-xs[a])*(ys[d]-ys[a])-(ys[b]-ys[a])*(xs[d]-xs[a]);if(cross>=0)continue;order[len++]=i}
  order.length=len;order.sort((i,j)=>(zs[ind[i*3]]+zs[ind[i*3+1]]+zs[ind[i*3+2]])-(zs[ind[j*3]]+zs[ind[j*3+1]]+zs[ind[j*3+2]]));
  for(let q=0;q<len;q++){const i=order[q],a=ind[i*3],b=ind[i*3+1],d=ind[i*3+2];const light=(ns[a]+ns[b]+ns[d])/3,hg=(hs[a]+hs[b]+hs[d])/3;const bucket=Math.min(39,Math.round(39*Math.min(1,.18+light*.70+hg*.20)));c.fillStyle=shades[mat[i]]?.[bucket]||'#555';c.strokeStyle=c.fillStyle;c.lineWidth=.65;c.beginPath();c.moveTo(xs[a],ys[a]);c.lineTo(xs[b],ys[b]);c.lineTo(xs[d],ys[d]);c.closePath();c.fill();c.stroke()}
 };
}
function draw(){resize();const c=Math.cos(yaw),s=Math.sin(yaw),p=Math.cos(pitch),q=Math.sin(pitch);const rot=new Float32Array([c,-q*s,p*s,0,p,q,-s,-q*c,p*c]);renderer(rot)}
function rotate(diff){yaw+=diff;canvas.dataset.orbit=String(yaw);queue()}
canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x;const dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;if(e.pointerType==='mouse')pitch=Math.min(.48,Math.max(.04,pitch+dy*.003));rotate(dx*.009)});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null});
canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(e.key==='ArrowLeft'?-.45:.45)}});
document.getElementById('orbit-left').addEventListener('click',()=>rotate(-Math.PI/4));document.getElementById('orbit-right').addEventListener('click',()=>rotate(Math.PI/4));
window.addEventListener('resize',queue);
fetch('/automotora-demo/assets/tesla.mesh').then(r=>{if(!r.ok)throw Error('mesh');return r.arrayBuffer()}).then(b=>{
 const head=new DataView(b),nv=head.getUint32(0,true),nt=head.getUint32(4,true);let off=8;
 pos=new Int16Array(b,off,nv*3);off+=nv*6;norm=new Int8Array(b,off,nv*3);off+=nv*3;if(off%2)off++;ind=new Uint16Array(b,off,nt*3);off+=nt*6;mat=new Uint8Array(b,off,nt);
 let gl=null;try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:false})}catch{}
 if(gl){renderer=makeGPU(gl);canvas.dataset.renderer='webgl'}else{ctx=canvas.getContext('2d');if(!ctx)throw Error('canvas');renderer=makeCPU(ctx);canvas.dataset.renderer='canvas-3d'}
 modelReady=true;canvas.dataset.orbit=String(yaw);stage.classList.add('ready');hero.classList.add('has-3d');draw();
}).catch(()=>{stage.classList.remove('ready');hero.classList.remove('has-3d')});
})();
