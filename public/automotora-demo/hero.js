'use strict';
(()=>{
 const root=document.documentElement, toggle=document.getElementById('theme-toggle');
 function theme(value){
  const light=value==='light';
  root.dataset.theme=light?'light':'dark';
  toggle.setAttribute('aria-pressed',String(light));
  toggle.setAttribute('aria-label',light?'Activar modo oscuro':'Activar modo claro');
  toggle.querySelector('span').textContent=light?'Oscuro':'Claro';
 }
 try{theme(localStorage.getItem('vertice-theme')==='light'?'light':'dark')}catch{theme('dark')}
 toggle.addEventListener('click',()=>{const v=root.dataset.theme==='light'?'dark':'light';theme(v);try{localStorage.setItem('vertice-theme',v)}catch{}});
})();
