// A study sheet belongs to an exam. The photo is resized and stored only after saving.
export function validRecall(sheet){
 if(sheet===undefined)return true;
 return sheet && (sheet.image==='cell'||typeof sheet.image==='string'&&sheet.image.length<1800000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(sheet.image)) &&
  Array.isArray(sheet.masks)&&sheet.masks.length>0&&sheet.masks.length<=24&&sheet.masks.every(m=>
   m&&['x','y','w','h'].every(k=>Number.isFinite(m[k])&&m[k]>=0&&m[k]<=1)&&m.w>0&&m.h>0&&m.x+m.w<=1.00001&&m.y+m.h<=1.00001&&
   (m.again===undefined||typeof m.again==='boolean'));
}
export function cellSheet(){
 return {image:'cell',masks:[.18,.45,.72].map(y=>({x:.64,y,w:.33,h:.13}))};
}
export function bindRecall({dialog,getExam,save,render,notify}){
 let exam,draft,photo,turn=0,mode,order=[],cursor=0,revealed=false,request=0;
 const find=selector=>dialog.querySelector(selector);
 const note=text=>{const el=find('.recall-status');if(el)el.textContent=text};
 const button=(action,label)=>'<button type="button" data-recall-action="'+action+'">'+label+'</button>';
 function layout(title,content){
  dialog.innerHTML='<div class="section-top"><h2>'+title+'</h2>'+button('close','Cerrar')+'</div>'+content+'<p class="recall-status" role="status"></p>';
  if(!dialog.open)dialog.showModal();
 }
 function picture(){
  return draft.image==='cell'?'./cell-study.svg':draft.image;
 }
 function board(){
  return '<div class="recall-board"><img draggable="false" alt="'+(draft.image==='cell'?'Esquema de una célula animal con tres partes señaladas':'Apuntes para repasar')+'" src="'+picture()+'">'+draft.masks.map((m,i)=>{
   if(mode==='quiz'&&revealed&&order[cursor]===i)return '';
   return '<button type="button" class="recall-mask '+(mode==='quiz'&&order[cursor]===i?'current':'')+'" style="left:'+100*m.x+'%;top:'+100*m.y+'%;width:'+100*m.w+'%;height:'+100*m.h+'%" data-mask="'+i+'" aria-label="Zona '+(i+1)+'">'+(i+1)+'</button>';
  }).join('')+'</div>';
 }
 function editor(){
  mode='edit';
  layout('Preparar repaso', '<p>Toca las dos esquinas opuestas de cada respuesta para taparla. Toca una tapa para quitarla.</p>'+board()+'<div class="actions">'+button('save','Guardar y repasar')+button('choose','Elegir otra imagen')+'</div>');
 }
 function choose(){
  mode='choose';request++;photo=null;
  layout('Tapa y recuerda','<p>Elige qué quieres repasar.</p>'+button('cell','Probar la célula ilustrada')+'<label class="camera-upload">Usar una foto de mis apuntes<input type="file" id="recall-file" accept="image/*"></label>');
 }
 function adjustment(){
  mode='adjust';
  layout('Ajustar la foto','<p>Comprueba que se lee la palabra más pequeña. Si está borrosa, elige otra toma.</p><canvas id="recall-preview"></canvas>'+
   [['zoom','Acercar',1,3,.05,1],['x','Encuadre horizontal',0,100,1,50],['y','Encuadre vertical',0,100,1,50],['light','Luz',-60,80,2,0]].map(([id,label,min,max,step,v])=>'<label class="recall-slider">'+label+'<input type="range" id="recall-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"></label>').join('')+
   '<div class="actions">'+button('rotate','Girar 90°')+button('use','Usar este encuadre')+button('choose','Cambiar imagen')+'</div>');
  paint();
 }
 function paint(){
  const canvas=find('canvas'),sw=photo.naturalWidth,sh=photo.naturalHeight,rotated=turn%2;
  const w=rotated?sh:sw,h=rotated?sw:sh,zoom=Number(find('#recall-zoom').value);
  const scale=Math.min(1,1400/Math.max(w,h));
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.scale(canvas.width/w,canvas.height/h);
  ctx.translate(-(zoom-1)*w*find('#recall-x').value/100,-(zoom-1)*h*find('#recall-y').value/100);
  ctx.scale(zoom,zoom);ctx.translate(w/2,h/2);ctx.rotate(turn*Math.PI/2);ctx.drawImage(photo,-sw/2,-sh/2);
  const light=Number(find('#recall-light').value);
  if(light){const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),gamma=2**(-light/55);
   const lut=Array.from({length:256},(_,i)=>255*(i/255)**gamma);
   for(let i=0;i<pixels.data.length;i+=4)for(let k=0;k<3;k++)pixels.data[i+k]=lut[pixels.data[i+k]];
   ctx.putImageData(pixels,0,0)}
 }
 function start(){
  mode='quiz';order=draft.masks.map((_,i)=>i).sort((a,b)=>Number(!!draft.masks[b].again)-Number(!!draft.masks[a].again));
  cursor=0;revealed=false;quiz();
 }
 function quiz(){
  const i=order[cursor];
  layout('Tapa y recuerda',i===undefined?'<p>Repaso terminado.</p>'+button('start','Volver a practicar')+button('edit','Editar lámina'):
   '<p>Zona '+(i+1)+' · '+(cursor+1)+' de '+order.length+'</p>'+board()+'<div class="actions">'+(revealed?button('hard','Me cuesta')+button('easy','Me lo sé'):button('reveal','Destapar respuesta'))+button('edit','Editar lámina')+'</div>');
 }
 function persist(){
  const previous=exam.recall;exam.recall=structuredClone(draft);
  if(save())return true;
  exam.recall=previous;note('No se pudo guardar. Prueba con una foto más pequeña.');return false;
 }
 let corner=null;
 document.addEventListener('click',event=>{
  const target=event.target.closest('button');
  if(target?.dataset.recallExam){
   exam=getExam(target.dataset.recallExam);if(!exam)return;
   corner=null;draft=exam.recall?structuredClone(exam.recall):null;
   if(draft)start();else choose();return;
  }
  if(!dialog.open||!dialog.contains(event.target))return;
  const action=target?.dataset.recallAction;
  if(action==='close'){dialog.close();return}
  if(action==='choose')choose();
  if(action==='cell'){draft=cellSheet();corner=null;editor()}
  if(action==='rotate'){turn=(turn+1)%4;paint()}
  if(action==='use'){
   const canvas=find('canvas');const image=canvas.toDataURL('image/jpeg',.78);
   if(image.length>=1800000){note('Esta imagen ocupa demasiado. Elige otra foto.');return}
   draft={image,masks:[]};corner=null;editor();
  }
  if(action==='save'){if(!draft.masks.length){note('Tapa al menos una respuesta.');return}if(persist()){render();start()}}
  if(action==='start')start();
  if(action==='edit'){corner=null;editor()}
  const mask=target?.dataset.mask;
  if(mode==='quiz'&&(action==='reveal'||mask!==undefined&&Number(mask)===order[cursor])){revealed=true;quiz();return}
  if(action==='hard'||action==='easy'){draft.masks[order[cursor]].again=action==='hard';if(!persist())return;cursor++;revealed=false;quiz();return}
  if(mode!=='edit')return;
  if(mask!==undefined){draft.masks.splice(Number(mask),1);corner=null;editor();return}
  const area=event.target.closest('.recall-board');if(!area)return;
  if(draft.masks.length>=24){note('La lámina admite 24 tapas.');return}
  const rect=area.getBoundingClientRect(),x=Math.min(1,Math.max(0,(event.clientX-rect.left)/rect.width)),y=Math.min(1,Math.max(0,(event.clientY-rect.top)/rect.height));
  if(!corner){corner={x,y};note('Ahora toca la esquina opuesta.');return}
  const m={x:Math.min(x,corner.x),y:Math.min(y,corner.y),w:Math.abs(x-corner.x),h:Math.abs(y-corner.y)};corner=null;
  if(m.w<.02||m.h<.02){note('El área es muy pequeña. Marca de nuevo las dos esquinas.');return}
  draft.masks.push(m);editor();
 });
 dialog.addEventListener('input',event=>{if(mode==='adjust'&&event.target.type==='range')paint()});
 dialog.addEventListener('change',async event=>{
  if(event.target.id!=='recall-file')return;
  const file=event.target.files[0];if(!file)return;
  const token=++request,url=URL.createObjectURL(file),img=new Image();
  try{img.src=url;await img.decode();if(token!==request||!dialog.open)return;photo=img;turn=0;adjustment()}
  catch{note('No se pudo abrir la foto. Prueba con una imagen JPEG o PNG.')}
  finally{URL.revokeObjectURL(url)}
 });
 dialog.addEventListener('close',()=>{request++;photo=null;corner=null;draft=null;mode=null});
}
