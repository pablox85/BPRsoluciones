'use strict';
const inventory=window.VerticeInventory;
const cars=inventory.load().filter(car=>car.active);
const escape=inventory.esc;
const {money,km,vehicleName:name,countBrands}=inventory;
const $=id=>document.getElementById(id);
const ids=['brand','model','price','year','km','fuel','gear','sort'];
const list=$('vehicle-list'),detail=$('detail-dialog'),inquiry=$('inquiry-dialog');
// Keep the featured order in the data; derive choices from the complete inventory.
const brandCounts=countBrands(cars);
$('brand').options[0].textContent='Todas ('+cars.length+')';
for(const [brand,count] of brandCounts){const option=document.createElement('option');option.value=brand;option.textContent=brand+' ('+count+')';$('brand').append(option)}
for(const year of [...new Set(cars.map(c=>c.year))].sort((a,b)=>b-a)){const option=document.createElement('option');option.value=year;option.textContent=year;$('year').append(option)}
const watermark=(car,view)=>'<span class="image-watermark">'+inventory.imageLabel(car,view)+'</span>';
const photo=inventory.photo;
function preparePhotos(root){
 for(const img of root.querySelectorAll('.vehicle-photo>img')){
  const frame=img.parentElement;
  const finish=()=>{frame.classList.remove('is-loading');frame.classList.toggle('image-error',!img.naturalWidth)};
  if(img.complete)finish();
  else{
   frame.classList.add('is-loading');
   img.addEventListener('load',finish,{once:true});
   img.addEventListener('error',finish,{once:true});
  }
 }
}
let lastFocus=null;
const featuredIds=new Set(['tesla-model-3','toyota-corolla-cross','volkswagen-golf','byd-dolphin']);
const fullPage=new URLSearchParams(location.search).get('catalogo')==='1';let fullCatalog=fullPage;
function render(){
 const f=Object.fromEntries(ids.map(id=>[id,$(id).value]));
 const modelQuery=f.model.trim().toLowerCase();
 const filtered=Boolean(f.brand||modelQuery||f.price||f.year||f.km||f.fuel||f.gear||f.sort!=='featured');
 const onlyFeatured=!fullCatalog&&!filtered;
 const result=cars.filter(c=>(!onlyFeatured||featuredIds.has(c.id))&&(!f.brand||c.brand===f.brand)&&(!modelQuery||name(c).toLowerCase().includes(modelQuery))&&(!f.price||c.price<=Number(f.price))&&(!f.year||c.year===Number(f.year))&&(!f.km||c.km<=Number(f.km))&&(!f.fuel||c.fuel===f.fuel)&&(!f.gear||c.gear===f.gear));
 if(f.sort==='asc')result.sort((a,b)=>a.price-b.price);if(f.sort==='desc')result.sort((a,b)=>b.price-a.price);if(f.sort==='new')result.sort((a,b)=>b.year-a.year);
 $('result-count').textContent=onlyFeatured?result.length+' destacados · '+cars.length+' disponibles':result.length+' '+(result.length===1?'vehículo':'vehículos');
 $('view-all').hidden=!onlyFeatured;
 list.innerHTML=result.length?result.map(c=>`<article class="vehicle"><div class="vehicle-image">${photo(c,'front',true)}${watermark(c,'front')}<span class="tag ${c.fuel==='Eléctrico'?'electric':''}">${escape(c.fuel)}</span><button type="button" class="photo-open" data-open="${c.id}" aria-label="Ver vehículo ${escape(name(c))}"></button></div><div class="vehicle-body"><div class="vehicle-top"><div><h3>${escape(name(c))}</h3><p class="subtitle">${escape(c.version)}</p></div><div class="price">${money(c.price)}</div></div><div class="specs"><span><small>Año</small>${c.year}</span><span><small>Kilometraje</small>${km(c.km)}</span><span><small>Transmisión</small>${escape(c.gear)}</span></div><div class="vehicle-actions"><button type="button" data-open="${c.id}" class="detail-link">Ver vehículo ↗</button><button type="button" data-car-inquiry="${c.id}">Consultar →</button></div></div></article>`).join(''):'<div class="empty"><h3>No hay vehículos con esos filtros.</h3><p>Probá otra combinación o limpiá la búsqueda.</p></div>';
 preparePhotos(list);
}
$('filters').addEventListener('submit',e=>{e.preventDefault();fullCatalog=true;render();$('catalogo').scrollIntoView({behavior:'smooth'});});
ids.forEach(id=>$(id).addEventListener(id==='model'?'input':'change',render));
$('reset').addEventListener('click',()=>{fullCatalog=fullPage;ids.forEach(id=>$(id).value=id==='sort'?'featured':'');render();});
function showDetail(car,updateHash=true){
 if(!car)return;
 lastFocus=document.activeElement;
 $('detail-content').innerHTML=`<div class="detail-inner"><div class="detail-gallery"><div class="detail-slide" tabindex="0" aria-label="Galería de ${escape(name(car))}">${photo(car,'front')}${photo(car,'rear')}</div><button class="gallery-control prev" type="button" aria-label="Foto anterior">‹</button><button class="gallery-control next" type="button" aria-label="Foto siguiente">›</button><span class="gallery-count" aria-live="polite">1 / 2</span>${watermark(car,'front')}</div><div class="detail-heading"><div><h2 id="detail-title">${escape(name(car))}</h2><p>${escape(car.version)}</p></div><span class="price">${money(car.price)}</span></div><div class="specs"><span><small>Año</small>${car.year}</span><span><small>Kilometraje</small>${km(car.km)}</span><span><small>Combustible</small>${escape(car.fuel)}</span><span><small>Transmisión</small>${escape(car.gear)}</span><span><small>Color</small>${escape(car.color)}</span></div><p>${escape(car.description)} Las imágenes y los datos son ilustrativos.</p><button type="button" class="button primary" data-car-inquiry="${car.id}">Consultar por WhatsApp ↗</button></div>`;
 preparePhotos(detail);
 const slide=detail.querySelector('.detail-slide'),counter=detail.querySelector('.gallery-count');const go=dir=>slide.scrollBy({left:dir*slide.clientWidth,behavior:'smooth'});
 detail.querySelector('.prev').onclick=()=>go(-1);detail.querySelector('.next').onclick=()=>go(1);slide.addEventListener('scroll',()=>{const index=Math.round(slide.scrollLeft/slide.clientWidth);counter.textContent=(index+1)+' / 2';detail.querySelector('.image-watermark').textContent=inventory.imageLabel(car,index===0?'front':'rear')});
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
async function closeDialog(dialog){
 if(!dialog.open||dialog.classList.contains('is-closing'))return;
 dialog.classList.add('is-closing');
 await dialog.getAnimations().find(a=>a.animationName==='modalSlideOut')?.finished.catch(()=>{});
 dialog.close();
 dialog.classList.remove('is-closing');
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open)showDetail(cars.find(c=>c.id===b.dataset.open));
 if(b.dataset.close)closeDialog($(b.dataset.close));
 if(b.dataset.carInquiry){const c=cars.find(x=>x.id===b.dataset.carInquiry);if(c)showInquiry('Hola, quiero consultar por el '+name(c)+' '+c.year+' ('+money(c.price)+').');}
 if(b.dataset.inquiry)showInquiry(b.dataset.inquiry);
});
for(const d of [detail,inquiry]){
 d.addEventListener('cancel',e=>{e.preventDefault();closeDialog(d)});
 d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog(d)});
}
const menu=document.querySelector('.menu-toggle'),nav=$('nav-links');
const menuOpen=()=>menu.getAttribute('aria-expanded')==='true';
function setMenu(open,{restoreFocus=false}={}){
 menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Cerrar navegación':'Abrir navegación');
 nav.classList.toggle('open',open);
 if(restoreFocus)menu.focus();
}
menu.addEventListener('click',()=>setMenu(!menuOpen()));
nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('pointerdown',e=>{
 if(menuOpen()&&!menu.contains(e.target)&&!nav.contains(e.target))setMenu(false);
},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menuOpen()){e.preventDefault();setMenu(false,{restoreFocus:true})}});
const mobileNav=window.matchMedia('(max-width:800px)');
mobileNav.addEventListener?.('change',()=>setMenu(false));
function readHash(){const id=location.hash.match(/^#vehiculo\/([a-z0-9-]+)$/)?.[1];if(id)showDetail(cars.find(c=>c.id===id),false);else if(detail.open)detail.close();}
window.addEventListener('hashchange',readHash);render();readHash();
const featuredHeroButton=document.querySelector('.hero-actions [data-open="tesla-model-3"]');if(featuredHeroButton&&!cars.some(c=>c.id==='tesla-model-3'))featuredHeroButton.hidden=true;

// Floating navigation snaps back to the original flush position at the top.
const stickyHeader=document.querySelector('.header');
function syncFloatingNav(){stickyHeader.classList.toggle('is-scrolled',window.scrollY>20)}
window.addEventListener('scroll',syncFloatingNav,{passive:true});
window.addEventListener('pageshow',syncFloatingNav);syncFloatingNav();

// A shared viewport observer reveals cards and limits parallax to visible images.
(()=>{
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const frames=new Set();let pending=0;
 const draw=()=>{pending=0;if(motion.matches)return;const vh=window.innerHeight;const updates=[];for(const frame of frames){if(!frame.isConnected)continue;const r=frame.getBoundingClientRect();if(r.bottom<0||r.top>vh)continue;const phase=Math.max(-1,Math.min(1,(vh/2-r.top-r.height/2)/((vh+r.height)/2)));updates.push([frame.querySelector('.vehicle-photo'),phase*r.height*.038])}for(const [photo,y] of updates)if(photo){const value=y.toFixed(1)+'px';if(photo.style.getPropertyValue('--parallax-y')!==value)photo.style.setProperty('--parallax-y',value)}};
 const queue=()=>{if(frames.size&&!motion.matches&&!pending)pending=requestAnimationFrame(draw)};
 const io='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  let stagger=0;
  for(const e of entries){
   e.target.classList.toggle('in-view',e.isIntersecting);
   if(!e.isIntersecting){frames.delete(e.target);continue}
   frames.add(e.target);
   const card=e.target.closest('.vehicle');
   if(card.classList.contains('awaiting-entry')){
    card.style.setProperty('--entry-delay',Math.min(stagger++,3)*80+'ms');
    card.classList.replace('awaiting-entry','card-enter');
   }
  }
  queue();
 }):null;
 function refresh(){
  if(io)io.disconnect();
  frames.clear();
  for(const frame of list.querySelectorAll('.vehicle-image')){
   if(io){
    const card=frame.closest('.vehicle');
    if(!card.classList.contains('card-enter'))card.classList.add('awaiting-entry');
    io.observe(frame);
   }else{frames.add(frame);frame.classList.add('in-view')};
  }
  queue();
 }
 new MutationObserver(refresh).observe(list,{childList:true});
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});motion.addEventListener?.('change',refresh);refresh();
})();

// Sync independently opened catalog tabs when the demo CMS saves.
window.addEventListener('storage',e=>{if(e.key===inventory.key||e.key===null)location.reload()});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

