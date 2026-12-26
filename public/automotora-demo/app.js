'use strict';
const cars=[
 {id:'tesla-model-3',brand:'Tesla',model:'Model 3',version:'Highland · RWD',year:2026,km:0,price:34990,fuel:'Eléctrico',gear:'Automática',color:'Rojo metálico',img:'tesla',description:'Sedán eléctrico con diseño minimalista, respuesta inmediata y una experiencia de conducción centrada en la tecnología.'},
 {id:'toyota-corolla-cross',brand:'Toyota',model:'Corolla Cross',version:'Hybrid · XEI',year:2025,km:14000,price:32900,fuel:'Híbrido',gear:'Automática',color:'Blanco',img:'toyota',description:'SUV de uso diario con espacio para viajar, practicidad y propulsión híbrida.'},
 {id:'volkswagen-golf',brand:'Volkswagen',model:'Golf',version:'TSI · Comfortline',year:2023,km:42000,price:19900,fuel:'Nafta',gear:'Manual',color:'Negro',img:'golf',description:'Hatchback versátil de líneas deportivas, pensado para disfrutar tanto la ciudad como la ruta.'},
 {id:'byd-dolphin',brand:'BYD',model:'Dolphin',version:'Eléctrico · Comfort',year:2024,km:18000,price:22900,fuel:'Eléctrico',gear:'Automática',color:'Azul claro',img:'byd',description:'Compacto eléctrico con interior práctico, diseño moderno y agilidad para moverse por la ciudad.'}
];
const money=n=>'USD '+n.toLocaleString('es-UY'), km=n=>n.toLocaleString('es-UY')+' km';
const $=id=>document.getElementById(id);
const ids=['brand','model','price','year','km','fuel','gear','sort'];
const list=$('vehicle-list'),detail=$('detail-dialog'),inquiry=$('inquiry-dialog');
const asset=(car,view)=>'/automotora-demo/assets/'+car.img+'-'+view+'.webp';
const name=car=>car.brand+' '+car.model;
let lastFocus=null;
function render(){
 const f=Object.fromEntries(ids.map(id=>[id,$(id).value]));
 const result=cars.filter(c=>(!f.brand||c.brand===f.brand)&&(!f.model||name(c).toLowerCase().includes(f.model.trim().toLowerCase()))&&(!f.price||c.price<=Number(f.price))&&(!f.year||c.year===Number(f.year))&&(!f.km||c.km<=Number(f.km))&&(!f.fuel||c.fuel===f.fuel)&&(!f.gear||c.gear===f.gear));
 if(f.sort==='asc')result.sort((a,b)=>a.price-b.price);if(f.sort==='desc')result.sort((a,b)=>b.price-a.price);if(f.sort==='new')result.sort((a,b)=>b.year-a.year);
 $('result-count').textContent=result.length+' '+(result.length===1?'vehículo':'vehículos');
 list.innerHTML=result.length?result.map(c=>`<article class="vehicle"><div class="vehicle-image"><img src="${asset(c,'front')}" alt="${name(c)}" loading="lazy" width="768" height="432"><span class="tag ${c.fuel==='Eléctrico'?'electric':''}">${c.fuel}</span></div><div class="vehicle-body"><div class="vehicle-top"><div><h3>${name(c)}</h3><p class="subtitle">${c.version}</p></div><div class="price">${money(c.price)}</div></div><div class="specs"><span><small>Año</small>${c.year}</span><span><small>Kilometraje</small>${km(c.km)}</span><span><small>Transmisión</small>${c.gear}</span></div><div class="vehicle-actions"><button type="button" data-open="${c.id}" class="detail-link">Ver vehículo ↗</button><button type="button" data-car-inquiry="${c.id}">Consultar →</button></div></div></article>`).join(''):'<div class="empty"><h3>No hay vehículos con esos filtros.</h3><p>Probá otra combinación o limpiá la búsqueda.</p></div>';
}
$('filters').addEventListener('submit',e=>{e.preventDefault();render();$('catalogo').scrollIntoView({behavior:'smooth'});});
ids.forEach(id=>$(id).addEventListener(id==='model'?'input':'change',render));
$('reset').addEventListener('click',()=>{ids.forEach(id=>$(id).value=id==='sort'?'featured':'');render();});
function showDetail(car,updateHash=true){
 if(!car)return;
 lastFocus=document.activeElement;
 $('detail-content').innerHTML=`<div class="detail-inner"><div class="detail-gallery"><div class="detail-slide" tabindex="0" aria-label="Galería de ${name(car)}"><img src="${asset(car,'front')}" alt="${name(car)}, vista frontal" width="768" height="432"><img src="${asset(car,'rear')}" alt="${name(car)}, vista trasera" width="768" height="432"></div><button class="gallery-control prev" type="button" aria-label="Foto anterior">‹</button><button class="gallery-control next" type="button" aria-label="Foto siguiente">›</button><span class="gallery-count" aria-live="polite">1 / 2</span></div><div class="detail-heading"><div><h2 id="detail-title">${name(car)}</h2><p>${car.version}</p></div><span class="price">${money(car.price)}</span></div><div class="specs"><span><small>Año</small>${car.year}</span><span><small>Kilometraje</small>${km(car.km)}</span><span><small>Combustible</small>${car.fuel}</span><span><small>Transmisión</small>${car.gear}</span><span><small>Color</small>${car.color}</span></div><p>${car.description} Las imágenes y los datos son ilustrativos.</p><button type="button" class="button primary" data-car-inquiry="${car.id}">Consultar por WhatsApp ↗</button></div>`;
 const slide=detail.querySelector('.detail-slide'),counter=detail.querySelector('.gallery-count');const go=dir=>slide.scrollBy({left:dir*slide.clientWidth,behavior:'smooth'});
 detail.querySelector('.prev').onclick=()=>go(-1);detail.querySelector('.next').onclick=()=>go(1);slide.addEventListener('scroll',()=>{counter.textContent=(Math.round(slide.scrollLeft/slide.clientWidth)+1)+' / 2'});
 if(!detail.open)detail.showModal();
 if(updateHash)history.replaceState(null,'','#vehiculo/'+car.id);
}
detail.addEventListener('close',()=>{if(location.hash.startsWith('#vehiculo/'))history.replaceState(null,'','#catalogo');if(lastFocus&&lastFocus.isConnected)lastFocus.focus()});
function showInquiry(message){
 const full='[DEMO AUTOMOTORA] '+message;
 $('inquiry-message').textContent=full;
 $('wa-link').href='https://wa.me/59893817504?text='+encodeURIComponent(full);
 if(!inquiry.open)inquiry.showModal();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open)showDetail(cars.find(c=>c.id===b.dataset.open));
 if(b.dataset.close)$(b.dataset.close).close();
 if(b.dataset.carInquiry){const c=cars.find(x=>x.id===b.dataset.carInquiry);if(c)showInquiry('Hola, quiero consultar por el '+name(c)+' '+c.year+' ('+money(c.price)+').');}
 if(b.dataset.inquiry)showInquiry(b.dataset.inquiry);
});
for(const d of [detail,inquiry])d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
const menu=document.querySelector('.menu-toggle'),nav=$('nav-links');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'Abrir navegación':'Cerrar navegación');nav.classList.toggle('open',!open);});
nav.addEventListener('click',e=>{if(e.target.closest('a')){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Abrir navegación');nav.classList.remove('open')}});
function readHash(){const id=location.hash.match(/^#vehiculo\/([a-z0-9-]+)$/)?.[1];if(id)showDetail(cars.find(c=>c.id===id),false);else if(detail.open)detail.close();}
window.addEventListener('hashchange',readHash);render();readHash();
