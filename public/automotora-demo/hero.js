'use strict';
(()=>{
 const root=document.documentElement, toggle=document.getElementById('theme-toggle');
 function applyTheme(value){
  const light=value==='light';
  root.dataset.theme=light?'light':'dark';
  toggle.setAttribute('aria-pressed',String(light));toggle.setAttribute('aria-label',light?'Activar modo oscuro':'Activar modo claro');
  toggle.querySelector('span').textContent=light?'Oscuro':'Claro';
 }
 try{applyTheme(localStorage.getItem('vertice-theme')==='light'?'light':'dark')}catch{applyTheme('dark')}
 toggle.addEventListener('click',()=>{const next=root.dataset.theme==='light'?'dark':'light';applyTheme(next);try{localStorage.setItem('vertice-theme',next)}catch{}});
 const model=document.getElementById('tesla-3d'),stage=document.getElementById('hero-car'),hero=document.querySelector('.hero');
 function ready(){
  stage.classList.add('ready');hero.classList.add('has-3d');
 }
 model.addEventListener('load',ready);
 model.addEventListener('error',()=>{stage.classList.remove('ready');hero.classList.remove('has-3d')});
 const rotate=degrees=>{
  if(!model.loaded)return;
  const orbit=model.getCameraOrbit(); const theta=orbit.theta*180/Math.PI+degrees,phi=orbit.phi*180/Math.PI;
  model.cameraOrbit=theta+'deg '+phi+'deg '+orbit.radius+'m';
 };
 document.getElementById('orbit-left').addEventListener('click',()=>rotate(-40));
 document.getElementById('orbit-right').addEventListener('click',()=>rotate(40));
 customElements.whenDefined('model-viewer').then(()=>{if(model.loaded)ready()});
})();
