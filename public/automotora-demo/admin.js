'use strict';
(()=>{
 const I=window.VerticeInventory,$=id=>document.getElementById(id),esc=I.esc;
 const editor=$('editor'),form=$('vehicle-form'),list=$('inventory-list');
 let records=I.load(),editing=null;
 const currency=n=>'USD '+Number(n).toLocaleString('es-UY');
 const report=message=>{$('admin-feedback').textContent=message};
 function render(){
  const filter=$('admin-brand').value,term=$('admin-search').value.toLocaleLowerCase('es-UY').trim(),state=$('admin-status').value;
  const brands=[...new Set(records.map(c=>c.brand))].sort((a,b)=>a.localeCompare(b,'es'));
  $('admin-brand').replaceChildren(new Option('Todas ('+records.length+')',''));
  for(const brand of brands)$('admin-brand').append(new Option(brand+' ('+records.filter(x=>x.brand===brand).length+')',brand));
  $('admin-brand').value=brands.includes(filter)?filter:'';
  const visible=records.filter(c=>c.active).length;
  $('metric-total').textContent=records.length;$('metric-public').textContent=visible;$('metric-hidden').textContent=records.length-visible;$('metric-brands').textContent=brands.length;
  const chosen=$('admin-brand').value;
  const result=records.filter(c=>(!chosen||c.brand===chosen)&&(!term||(c.brand+' '+c.model+' '+c.version).toLocaleLowerCase('es-UY').includes(term))&&(!state||(state==='visible')===c.active));
  $('admin-count').textContent=result.length+' de '+records.length+' vehículos';
  list.innerHTML=result.length?result.map(c=>`<article class="inventory-row"><div class="row-car"><div class="row-thumb">${I.photo(c,'front',true)}</div><div><strong>${esc(c.brand+' '+c.model)}</strong><small>${esc(c.version)} · ${c.year}</small></div></div><div class="row-price">${currency(c.price)}</div><div class="row-km">${c.km.toLocaleString('es-UY')} km</div><div class="row-status"><span class="status ${c.active?'':'hidden'}">${c.active?'Publicado':'Oculto'}</span></div><div class="row-actions"><button data-edit="${c.id}" type="button">Editar</button><button data-toggle="${c.id}" type="button">${c.active?'Ocultar':'Publicar'}</button><button data-delete="${c.id}" class="danger" type="button" aria-label="Eliminar ${esc(c.brand+' '+c.model)}">Eliminar</button></div></article>`).join(''):'<div class="empty">No hay vehículos con esos filtros.</div>';
 }
 function commit(next,message){try{records=I.save(next);render();report(message);return true}catch(e){report(e.message);return false}}
 function open(car){
  editing=car||null;form.reset();$('form-error').textContent='';$('editor-title').textContent=car?'Editar vehículo':'Agregar vehículo';
  for(const key of ['brand','model','version','year','price','km','fuel','gear','color','description','active']){
   const el=$('car-'+key);if(car)el.value=String(car[key]??'');else if(key==='year')el.value=new Date().getFullYear();else if(key==='km')el.value=0;
  }
  $('front-label').textContent=car?(car.front?'Foto cargada':car.sheet?'Imagen de IA existente':'Sin foto'):'Opcional';
  $('rear-label').textContent=car?(car.rear?'Foto cargada':car.sheet?'Imagen de IA existente':'Sin foto'):'Opcional';
  if(!editor.open)editor.showModal();$('car-brand').focus();
 }
 // Native capture opens the phone camera; a separate picker keeps the gallery available.
 function selectedPhoto(view){return $('camera-'+view).files[0]||$('car-'+view).files[0]}
 for(const view of ['front','rear']){
  const camera=$('camera-'+view),gallery=$('car-'+view);
  for(const [input,other] of [[camera,gallery],[gallery,camera]]){
   input.addEventListener('change',()=>{
    const file=input.files[0];if(!file)return;
    other.value='';
    $(view+'-label').textContent=(input===camera?'Foto seleccionada: ':'Archivo seleccionado: ')+file.name;
   });
  }
 }
 for(const button of form.querySelectorAll('[data-photo-input]')){
  button.addEventListener('click',() => $(button.dataset.photoInput).click());
 }
 async function compress(file){
  if(!file)return '';
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('Usá una foto JPG, PNG o WebP de hasta 12 MB.');
  const url=URL.createObjectURL(file);
  try{const img=new Image();img.src=url;await img.decode();let w=img.naturalWidth,h=img.naturalHeight;if(!w||!h)throw Error('La foto no se pudo leer.');
   const canvas=document.createElement('canvas');let max=960,quality=.82;const ctx=canvas.getContext('2d');
   for(let i=0;i<8;i++){const factor=Math.min(1,max/Math.max(w,h));canvas.width=Math.max(1,Math.round(w*factor));canvas.height=Math.max(1,Math.round(h*factor));ctx.fillStyle='#e5e7ea';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);const encoded=canvas.toDataURL('image/jpeg',quality);if(encoded.length<250000)return encoded;max=Math.floor(max*.82);quality=Math.max(.55,quality-.05)}
   throw Error('La foto es demasiado grande; elegí una versión más liviana.');
  }finally{URL.revokeObjectURL(url)}
 }
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!form.reportValidity())return;const save=$('save-car');save.disabled=true;save.textContent='Guardando…';$('form-error').textContent='';
  try{
   const id=editing?.id||'demo-'+(crypto.randomUUID?.()||Date.now().toString(36)).toLowerCase();
   const data={...(editing||{}),id,active:$('car-active').value==='true'};
   for(const k of ['brand','model','version','fuel','gear','color','description'])data[k]=$('car-'+k).value;
   for(const k of ['year','km','price'])data[k]=Number($('car-'+k).value);
   for(const view of ['front','rear']){const file=selectedPhoto(view);if(file)data[view]=await compress(file)}
   const car=I.clean(data);if(!car)throw Error('Revisá los campos obligatorios y sus valores.');
   const next=editing?records.map(x=>x.id===id?car:x):[...records,car];
   records=I.save(next);editor.close();render();report(editing?'Cambios guardados.':'Vehículo agregado al catálogo demo.');
  }catch(err){$('form-error').textContent=err.message||'No se pudo guardar.'}finally{save.disabled=false;save.textContent='Guardar vehículo'}
 });
 $('add-car').addEventListener('click',()=>open(null));for(const id of ['close-editor','cancel-editor'])$(id).addEventListener('click',()=>editor.close());
 for(const id of ['admin-search','admin-brand','admin-status'])$(id).addEventListener(id==='admin-search'?'input':'change',render);
 list.addEventListener('click',e=>{const button=e.target.closest('button');if(!button)return;
  const id=button.dataset.edit||button.dataset.toggle||button.dataset.delete,car=records.find(x=>x.id===id);if(!car)return;
  if(button.dataset.edit)open(car);
  else if(button.dataset.toggle)commit(records.map(c=>c.id===id?{...c,active:!c.active}:c),car.active?'Vehículo ocultado.':'Vehículo publicado.');
  else if(button.dataset.delete&&confirm('¿Eliminar '+car.brand+' '+car.model+' de esta demo?'))commit(records.filter(c=>c.id!==id),'Vehículo eliminado.');
 });
 $('reset-demo').addEventListener('click',()=>{if(confirm('¿Restablecer el catálogo original de 65 autos? Se perderán los cambios guardados solo en este navegador.')){try{records=I.reset();$('admin-brand').value='';$('admin-search').value='';$('admin-status').value='';render();report('Catálogo original restaurado.')}catch(e){report('No se pudo restablecer la demo.')}}});
 window.addEventListener('storage',e=>{if(e.key===I.key||e.key===null){records=I.load();render()}});
 render();
})();
