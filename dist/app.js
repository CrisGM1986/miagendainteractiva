import {bindRecall,validRecall} from './recall.js';
import {createEnhancements} from './enhancements.js';
import {recognitionView,bindRecognition} from './recognition.js';
let enhance=()=>{};
import {subjects,dayKey,date,add,days,nextClass,dueDate,priority,ordered,plan,studyPlan,recoveryProposal,applyRecoveryPlan,seed} from './core.js';
const KEY='mi-agenda-v1',app=document.querySelector('#app'),dialog=document.querySelector('#dialog');let today=dayKey(),selected=today,view='days',section='home',state,storageError=false,scheduleEditing=false,navCollapsed=false,openedExamId=null;
try{const raw=localStorage.getItem(KEY);state=raw?JSON.parse(raw):seed(today);if(state.version!==1||!Array.isArray(state.tasks)||!Array.isArray(state.exams)||!state.schedule||!state.ranks)throw Error('datos')}catch{state=seed(today);storageError=true}
section=state.startScreen==='agenda'?'agenda':'home';
const catalog=()=>state.subjectCatalog||subjects;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const subj=id=>catalog().find(s=>s.id===id)||{name:'Otra asignatura',color:'#ccc'};const fmt=(s,opts={day:'numeric',month:'short'})=>date(s).toLocaleDateString('es-ES',opts);const uid=()=>crypto.randomUUID();
function toast(s){document.querySelector('#notice').textContent=s;setTimeout(()=>document.querySelector('#notice').textContent='',4500)}
function save(){try{if(storageError)throw Error();localStorage.setItem(KEY,JSON.stringify(state));return true}catch{toast('No se ha podido guardar. Exporta una copia desde Ajustes antes de cerrar.');return false}}
function tag(demo){return demo?'<small class="example">Ejemplo</small>':''}
function reason(t){const p=priority(t,state,today),d=dueDate(t,state);return p===0?(d<today?'Entrega vencida':'Entrega hoy'):p===1?'Hay clase mañana':d?'Entrega '+fmt(d):'Sin fecha · revisa el horario'}
function task(t,compact=false){return `<div class="task ${t.done?'done':''}" style="--subject:${subj(t.subject).color}"><input type="checkbox" aria-label="Completar ${esc(t.title)}" data-complete="${t.id}" ${t.done?'checked':''}><div><span class="subject">${subj(t.subject).name} ${tag(t.demo)}</span><button class="task-title" data-edit="${t.id}">${esc(t.title)}</button>${!t.done && (t.workDate||today)<=today?`<button class="timer-button" data-tomorrow="${esc(t.id)}">Seguir mañana</button>`:''}<button class="timer-button" data-timer="${t.id}">${t.timerStarted?'■ Detener cronómetro':'▶ Iniciar cronómetro'}</button><small>${reason(t)}${t.duration?' · Estimación: '+t.duration+' min':''}${t.elapsed?' · Tiempo: '+Math.floor(t.elapsed/60)+' min':''}${t.workDate?' · Trabajo: '+fmt(t.workDate):''}</small></div>${!compact?`<button class="icon" data-edit="${t.id}" aria-label="Editar tarea">✎</button>`:''}</div>`}
function studyLabel(p){const ranges=p.ranges|| (p.pages?[{from:p.from,to:p.to}]:[]);return ranges.map(r=>r.from===r.to?String(r.from):`${r.from}–${r.to}`).join(', ')}
function sessionComplete(e,p){const marks=e.checks?.[p.key||p.date]||[];return marks.length>=3&&marks.slice(0,3).every(Boolean)}
function recoveryPrompt(e){const proposal=recoveryProposal(e,today);if(!proposal.missedPages.length)return '';const label=proposal.missedPages.length===1?'página pendiente':'páginas pendientes';if(proposal.status==='no-days')return `<aside class="recovery-alert"><b>Quedan ${proposal.remainingPages} ${proposal.remainingPages===1?'página':'páginas'} sin planificar.</b><span>No quedan días antes del examen para recolocarlas. Si todavía no se ha celebrado, edita la fecha del examen; si ya lo has estudiado, registra las sesiones en el plan.</span></aside>`;const overlaps=p=>state.exams.filter(other=>other.id!==e.id&&other.date>=today&&studyPlan(other).some(s=>s.date===p.date&&s.pages>0));return `<details class="recovery-proposal"><summary>Reorganizar ${proposal.missedPages.length} ${label} · ver propuesta</summary><p>El plan reserva las páginas ya completadas y distribuye el resto entre hoy y el día anterior al examen. La autoevaluación anterior se conservará en el historial.</p><div class="recovery-sessions">${proposal.sessions.map(p=>{const sameDay=overlaps(p);return `<div><b>${fmt(p.date)}</b><span>${p.review?'Repaso general':p.pages?'Páginas '+studyLabel(p):'Repaso libre'}</span>${sameDay.length?`<small>También hay estudio para ${sameDay.map(x=>esc(x.title)).join(', ')}.</small>`:''}</div>`}).join('')}</div><button type="button" class="primary" data-apply-replan="${e.id}">Aplicar este plan</button></details>`}
function historyMarkup(e){if(!e.studyHistory?.length)return '';return `<details class="study-history"><summary>Planes anteriores (${e.studyHistory.length}) · progreso conservado</summary>${e.studyHistory.map((h,index)=>`<section><b>Plan ${index+1} · reorganizado el ${fmt(h.date)}</b>${h.sessions.map(p=>{const marks=h.checks?.[p.key||p.date]||[];return `<p>${fmt(p.date)} · ${p.review?'Repaso':p.pages?'Páginas '+studyLabel(p):'Sin páginas'} · ${['Leído','Esquema','Me lo sé'].map((x,i)=>(marks[i]?'✓ ':'○ ')+x).join(' · ')}</p>`}).join('')}</section>`).join('')}</details>`}
function examStrip(){let exams=state.exams.filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date));return `<div class="exam-strip"><span>✦ PRÓXIMOS EXÁMENES</span>${exams.length?exams.map(e=>`<button data-exam="${e.id}">${subj(e.subject).name} <b>${days(today,e.date)===0?'Hoy':days(today,e.date)+' días'}</b></button>`).join(''):'<small>Sin exámenes próximos. Respira y organiza tu semana.</small>'}</div>`}
function profileButton(name){return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h7m5 0h6M3 12h2m5 0h11M3 18h10m5 0h3"/><circle cx="12.5" cy="6" r="2.5"/><circle cx="7.5" cy="12" r="2.5"/><circle cx="15.5" cy="18" r="2.5"/></svg>${name?`<span>${esc(name)}</span>`:''}`}
function header(){return `<header><a class="brand" href="#" data-section="home"><span class="brand-icon">▤</span><span>Mi agenda <em>interactiva</em></span></a><div class="header-right"><span class="live-clock" title="Hora local"><span aria-hidden="true">◷</span> <time id="current-clock">--:--</time></span><span class="local">● Solo en este navegador</span><button class="avatar" data-section="settings" aria-label="Personalizar la agenda" title="Personalizar la agenda">${profileButton(state.displayName)}</button></div></header>`}
function page(d){let tasks=ordered(state.tasks.filter(t=>(t.workDate||dueDate(t,state)||t.assigned)===d),state,today),sessions=state.exams.flatMap(e=>studyPlan(e).filter(p=>p.date===d).map(p=>({e,p})));return `<article class="paper"><div class="page-heading"><div><span class="eyebrow">${fmt(d,{weekday:'long'})}${d===today?' · HOY':''}</span><div class="daynumber">${date(d).getDate()} <span>${fmt(d,{month:'long'})}</span></div></div><span class="doodle">${d===today?'☀':'✧'}</span></div><div class="section-label">MIS DEBERES <button data-add-date="${d}" aria-label="Añadir deberes para ${fmt(d)}">＋</button></div>${tasks.length?tasks.map(t=>task(t)).join(''):'<textarea class="note" data-note="'+d+'" placeholder=""></textarea>'}${readingLines(d)}<div class="section-label">ESTUDIAR HOY</div>${sessions.length?sessions.map(({e,p})=>`<div class="study-note"><b>${subj(e.subject).name}</b><span>${p.review?'Repaso general':p.pages?'Páginas '+studyLabel(p):'Repaso libre'}</span><div class="micro-checks">${['📖 Leído','📝 Esquema','🧠 Me lo sé'].map((label,i)=>`<label><input type="checkbox" data-check="${e.id}|${p.key||p.date}|${i}" ${e.checks?.[p.key||p.date]?.[i]?'checked':''}>${label}</label>`).join('')}</div></div>`).join(''):'<p class="empty">Sin sesiones previstas para este día.</p>'}${state.exams.filter(e=>e.date===d).map(e=>`<button class="study-note" data-exam="${e.id}">✦ Examen: ${esc(e.title)}</button>`).join('')}<label class="section-label" for="note-${d}">PARA NO OLVIDAR</label><textarea id="note-${d}" class="note" data-note="${d}" placeholder="Una idea, algo que llevar a clase…">${esc(state.notes[d]||'')}</textarea><div class="stickers">${(state.stickers[d]||[]).map((s,i)=>`<button data-remove-sticker="${d}|${i}" aria-label="Quitar pegatina ${s}">${s}</button>`).join('')}<button class="add-sticker" data-sticker="${d}">＋ Pegatina</button></div><footer class="page-footer">MI AGENDA INTERACTIVA <span>${fmt(d)}</span></footer></article>`}
function calendar(){let start=date(selected);if(view==='week')start.setDate(start.getDate()-((start.getDay()+6)%7));else{start.setDate(1);start.setDate(start.getDate()-((start.getDay()+6)%7))}let count=view==='week'?7:42;return `<div class="calendar ${view}">${Array.from({length:count},(_,i)=>{let d=add(dayKey(start),i),tasks=state.tasks.filter(t=>(t.workDate||dueDate(t,state))===d),exams=state.exams.filter(e=>e.date===d);return `<article class="calendar-day ${d===today?'is-today':''} ${date(d).getMonth()!==date(selected).getMonth()?'muted':''}"><button class="date-link" data-day="${d}"><small>${fmt(d,{weekday:'short'})}</small><b>${date(d).getDate()}</b></button>${exams.map(e=>`<button class="calendar-item exam" data-exam="${e.id}">✦ ${subj(e.subject).name}</button>`).join('')}${tasks.map(t=>view==='week'?task(t,true):`<button class="calendar-item ${t.done?'done':''}" data-edit="${t.id}">${t.done?'✓':'•'} ${subj(t.subject).name}</button>`).join('')}${view==='week'?`<button class="text-button" data-add-date="${d}">＋ Deberes</button>`:''}</article>`}).join('')}</div>`}
function sidebar(){let pending=ordered(state.tasks.filter(t=>!t.done),state,today),monday=add(today,-((date(today).getDay()+6)%7)),weekTasks=state.tasks.filter(t=>(t.workDate||t.due||t.assigned)>=monday),done=weekTasks.filter(t=>t.done).length;return `<aside><div class="side-card"><span class="eyebrow">PASO A PASO</span><h2>Para hoy</h2>${pending.length?`<div class="next-task"><span class="eyebrow">01 · ${reason(pending[0])}</span><h3>${subj(pending[0].subject).name}</h3><p>${esc(pending[0].title)}</p><button class="primary" data-complete-button="${pending[0].id}">✓ Marcar como hecha</button></div>`:'<p>Todo terminado. ¡Buen trabajo!</p>'}<button class="text-button" data-section="pending">Ver pendientes (${pending.length}) →</button></div><div class="side-card progress-card"><span class="eyebrow">CADA PASO CUENTA</span><h2>${done}<small> / ${weekTasks.length} tareas esta semana</small></h2><progress max="${state.tasks.length||1}" value="${done}"></progress><p>Lo que ya has hecho también importa.</p></div><div class="quote">“No hace falta hacerlo todo.<br>Solo dar el siguiente paso.”<span>✿</span></div></aside>`}
function agenda(){if(view==="overview")return overview();return `<div class="toolbar"><div class="date-nav"><button data-move="-1" aria-label="Página anterior">←</button><h2>${fmt(selected,{month:'long',year:'numeric'}).replace(/\bde\b/gi,'de')}</h2><button data-move="1" aria-label="Página siguiente">→</button><button data-today>Hoy</button></div><div class="segments">${[['overview','Vista completa'],['days','Dos días'],['week','Semana'],['month','Mes']].map(([v,t])=>`<button data-view="${v}" aria-pressed="${view===v}">${t}</button>`).join('')}</div></div><div class="agenda-layout"><div class="book-shell"><div class="book ${view==='days'?'spread':''}" id="book">${view==='days'?page(selected)+page(add(selected,1)):calendar()}${view==='days'?'<div class="rings" aria-hidden="true">'+Array(7).fill('<i></i>').join('')+'</div>':''}</div>${view==='days'?'<button class="page-edge prev" data-move="-1" aria-label="Día anterior">‹</button><button class="page-edge next" data-move="1" aria-label="Día siguiente">›</button>':''}<div class="book-caption"><span></span></div></div>${sidebar()}</div>`}
function pending(){let tasks=ordered(state.tasks.filter(t=>!t.done),state,today);return `<div class="content-paper"><div class="section-top"><div><h1>Mis pendientes</h1></div></div><p>Primero vencidas y entregas de hoy; después, las asignaturas de mañana. Dentro de cada grupo, dificultad, fecha límite y antigüedad. Una entrega explícita posterior a mañana no se adelanta por tener clase mañana.</p>${[0,1,2].map((g)=>`<h2>${['Para atender hoy','Para la clase de mañana','Próximas entregas'][g]}</h2>${tasks.filter(t=>priority(t,state,today)===g).map(t=>task(t)).join('')||'<p class="empty">Nada pendiente en este grupo.</p>'}`).join('')}<details><summary>Completadas (${state.tasks.filter(t=>t.done).length})</summary>${state.tasks.filter(t=>t.done).map(t=>task(t)).join('')}</details></div>`}
function exams(){
 const orderedExams=[...state.exams].sort((a,b)=>b.date.localeCompare(a.date));
 const grades=orderedExams.filter(e=>e.grade!==undefined&&e.grade!==null&&e.grade!==''&&Number.isFinite(Number(e.grade))).map(e=>Number(e.grade));
 const average=grades.length?(grades.reduce((sum,n)=>sum+n,0)/grades.length).toFixed(1):null;
 return `<div class="content-paper exams-page"><div class="section-top"><div><span class="eyebrow">CON TIEMPO, PASO A PASO</span><h1>Exámenes y estudio</h1></div><button class="primary" data-new="exam">＋ Examen</button></div><p>Las páginas se reparten entre el inicio del plan y el día anterior al examen. Puedes reservar el último día para repasar.</p>
 <section class="exam-results"><div class="section-top"><div><h2>Notas de los exámenes</h2><small>Las notas inferiores a 5/10 se marcan para revisar.</small></div><div class="grade-average"><span>Media</span><b>${average??'—'}</b><small>${grades.length} ${grades.length===1?'nota registrada':'notas registradas'}</small></div></div>
 ${orderedExams.length?`<div class="exam-table-scroll"><table class="exam-table"><thead><tr><th>Asignatura</th><th>Fecha</th><th>Nota / 10</th><th>Seguimiento</th></tr></thead><tbody>${orderedExams.map(e=>{const hasGrade=e.grade!==undefined&&e.grade!==null&&e.grade!==''&&Number.isFinite(Number(e.grade)),low=hasGrade&&Number(e.grade)<5;return `<tr class="${low?'grade-row-low':''}"><th scope="row"><b>${esc(subj(e.subject).name)}</b>${tag(e.demo)}<small>${esc(e.title)}</small></th><td>${fmt(e.date,{day:'numeric',month:'short',year:'numeric'})}</td><td><label class="grade-cell"><input type="number" min="0" max="10" step="0.1" data-exam-grade="${e.id}" aria-label="Nota de ${esc(subj(e.subject).name)} · ${esc(e.title)}" value="${hasGrade?e.grade:''}" placeholder="—"><span>/ 10</span></label></td><td>${!hasGrade?'<span class="grade-pending">Pendiente</span>':low?'<span class="grade-needs-work">A mejorar</span>':'<span class="grade-ok">Va bien</span>'}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="empty">Todavía no hay exámenes. Añade uno para empezar a organizarte.</p>'}</section>
 <section class="exam-details"><h2>Planes de estudio</h2>${orderedExams.map(e=>`<details class="exam-card" data-exam-card="${e.id}" ${openedExamId===e.id?'open':''}><summary class="exam-summary"><span class="exam-summary-main"><span class="eyebrow">${esc(subj(e.subject).name)} ${tag(e.demo)} · ${fmt(e.date,{day:'numeric',month:'long',year:'numeric'})}</span><b>${esc(e.title)}</b><small>${days(today,e.date)<0?'Ya ha pasado':days(today,e.date)===0?'Hoy':days(today,e.date)+' días para el examen'}</small></span><span class="disclosure-hint">Ver plan y autoevaluación <span aria-hidden="true">⌄</span></span></summary><div class="exam-detail"><div class="exam-detail-actions"><span>Estudia las páginas ${e.first}–${e.last??(e.first+(e.pages||0)-1)}</span><button type="button" data-edit-exam="${e.id}">Editar examen</button><button data-recall-exam="${e.id}">Tapa y recuerda</button></div>${recoveryPrompt(e)}<div class="study-plan">${studyPlan(e).map(p=>`<div class="session ${p.date===today?'is-today':''}"><b>${fmt(p.date)}</b><span>${p.review?'Repaso general':p.pages?'Pág. '+studyLabel(p):'Repaso libre'}</span><div>${['Lo he leído','He hecho un esquema','Me lo sé'].map((label,i)=>`<label><input type="checkbox" data-check="${e.id}|${p.key||p.date}|${i}" ${e.checks?.[p.key||p.date]?.[i]?'checked':''}>${label}</label>`).join('')}</div></div>`).join('')||'<p>No hay días de estudio antes del examen. Edita sus fechas.</p>'}</div>${historyMarkup(e)}</div></details>`).join('')||'<p class="empty">No hay planes todavía.</p>'}</section></div>`
}
function schedule(){return `<div class="content-paper"><span class="eyebrow">LA BASE DE TU ORGANIZACIÓN</span><h1>Mi horario escolar</h1><p>Elige las asignaturas que tienes cada día y ordénalas como aparecen en clase. Esta configuración se conserva durante el curso y permite calcular la próxima clase.</p><details class="course-config"><summary>Configuración del curso · asignaturas</summary><p>Añade, elimina, cambia el nombre o ajusta el orden de las asignaturas disponibles.</p><button data-subject-edit>${state.editingSubjects?'Guardar cambios':'Editar asignaturas'}</button><ol class="subject-order">${catalog().map((s,i)=>`<li>${state.editingSubjects?`<input data-subject-name="${s.id}" value="${esc(s.name)}" maxlength="40"><button data-subject-move="${s.id}|-1" ${i===0?'disabled':''}>↑</button><button data-subject-move="${s.id}|1" ${i===catalog().length-1?'disabled':''}>↓</button><button data-subject-remove="${s.id}">−</button>`:`<span>${esc(s.name)}</span>`}</li>`).join('')}</ol>${state.editingSubjects?'<button data-subject-add>＋ Añadir asignatura</button>':''}</details><button class="primary" data-schedule-edit>${state.editingSubjects?'Guardar horario':'Editar horario'}</button><div class="schedule-grid">${['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((name,i)=>{let d=(i+1)%7;return `<fieldset><legend>${name}</legend>${(i<5||state.scheduleEnabled?.[d]||scheduleEditing)?catalog().map(s=>`<label><input type="checkbox" data-schedule="${d}|${s.id}" ${(state.schedule[d]||[]).includes(s.id)?'checked':''} ${scheduleEditing?'':'disabled'}>${s.name}</label>`).join(''):''}${i>=5?`<label class="optional-day"><input type="checkbox" data-weekend="${d}" ${state.scheduleEnabled?.[d]?'checked':''} ${scheduleEditing?'':'disabled'}>Horario opcional</label>`:''}</fieldset>`}).join('')}</div></div>`}
function paintClock(){const el=document.querySelector('#current-clock');if(el)el.textContent=new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit'}).format(new Date())}
function checkStudyReminder(){const cfg=state.studySchedule;if(!cfg?.enabled||!Array.isArray(cfg.days)||!('Notification'in window)||Notification.permission!=='granted')return;const now=new Date();for(let offset=0;offset<=1;offset++){const target=new Date(now);target.setHours(0,0,0,0);target.setDate(target.getDate()+offset);if(!cfg.days.includes(target.getDay()))continue;const [hour,minute]=(cfg.start||'16:00').split(':').map(Number);target.setHours(hour,minute,0,0);const reminder=new Date(target.getTime()-5*60*1000),key=dayKey(target);if(now>=reminder&&now<target&&cfg.lastNotified!==key){cfg.lastNotified=key;save();const title='En cinco minutos empieza el estudio';const body='Tu hora de estudio será de '+(cfg.start||'16:00')+' a '+(cfg.end||'18:00')+'.';const options={body,icon:'./icon.svg',tag:'study-reminder-'+key};if('serviceWorker'in navigator)navigator.serviceWorker.ready.then(reg=>reg.showNotification(title,options)).catch(()=>new Notification(title,options));else new Notification(title,options);toast(title+'. '+body);return}}}
function settings(){
 const palettes={white:['#ffffff','#302d2a','#56504a'],natural:['#F9F6F0','#5C4033','#78634d'],color:['#fffef5','#333258','#6053b4'],pastel:['#fff9fc','#59465f','#866798'],custom:[state.palette?.paper||'#F9F6F0',state.palette?.ink||'#5C4033',state.palette?.accent||state.custom||'#887298']};
 state.abbreviations??={M:'mat',MAT:'mat',B:'bio',BG:'bio',L:'len',F:'fra',I:'ing'};
 return `<div class="content-paper settings-page"><span class="eyebrow">A TU MANERA</span><h1>Personaliza tu agenda</h1>
 <nav class="settings-index" aria-label="Apartados de personalización"><a href="#appearance">Apariencia</a><a href="#study-reminders">Estudio</a><a href="#school-subjects">Asignaturas y OCR</a><a href="#backup">Copia de seguridad</a></nav>
 <section id="appearance" class="settings-section"><h2>Apariencia</h2><label class="start-screen-setting">Tu nombre (opcional)<input type="text" data-display-name maxlength="40" value="${esc(state.displayName)}"></label><label class="start-screen-setting">Al abrir la aplicación<select data-start-screen><option value="home" ${state.startScreen!=='agenda'?'selected':''}>Inicio · resumen del día</option><option value="agenda" ${state.startScreen==='agenda'?'selected':''}>Mi agenda · cuaderno</option></select></label><div class="themes">${[['white','Blanco','Fondo limpio'],['natural','Aesthetic / Papel','Crema y marrón'],['color','Vibrante / Pop','Resaltadores'],['pastel','Pastel','Rosa y lavanda'],['custom','Modo creador','Tu propia combinación']].map(([id,title,desc])=>`<button class="theme ${id} ${id==='custom'?'creator-theme':''}" data-theme="${id}" aria-pressed="${state.theme===id}" style="--sw-paper:${palettes[id][0]};--sw-ink:${palettes[id][1]};--sw-detail:${palettes[id][2]}"><span class="swatches"><i></i><i></i><i></i></span><b>${title}</b><small>${desc}</small></button>`).join('')}</div>
 ${state.theme==='custom'?`<div class="creator-panel"><h3>Tu combinación</h3><div class="creator-controls">${[['paper','Fondo'],['ink','Tinta'],['accent','Detalles']].map(([key,label])=>`<label class="creator-color">${label}<input type="color" aria-label="${label}" data-palette="${key}" value="${palettes.custom[key==='paper'?0:key==='ink'?1:2]}"></label>`).join('')}</div><article class="preview-card" style="--preview-paper:${palettes.custom[0]};--preview-ink:${palettes.custom[1]};--preview-accent:${palettes.custom[2]}"><div><small>VISTA PREVIA</small><b>Lengua · Para mañana</b><span>Leer página 24 y preparar el ejercicio</span></div><span class="preview-button">Ver detalle</span></article></div>`:''}</section>
 <section id="study-reminders" class="settings-section"><h2>Hora de estudio</h2><p>Elige cuándo suele estudiar. Si activas el aviso, la agenda recordará cinco minutos antes.</p><div class="study-schedule-panel"><div class="study-times"><label>Empieza a las<input type="time" data-study-time="start" value="${state.studySchedule?.start||'16:00'}"></label><span aria-hidden="true">–</span><label>Termina a las<input type="time" data-study-time="end" value="${state.studySchedule?.end||'18:00'}"></label></div><fieldset class="study-days"><legend>Días de estudio</legend><div>${[['L','Lunes',1],['M','Martes',2],['X','Miércoles',3],['J','Jueves',4],['V','Viernes',5],['S','Sábado',6],['D','Domingo',0]].map(([short,name,day])=>`<label title="${name}"><input type="checkbox" data-study-day="${day}" ${(state.studySchedule?.days||[1,2,3,4,5]).includes(day)?'checked':''}><span>${short}</span></label>`).join('')}</div></fieldset><div class="study-reminder-actions"><button type="button" class="primary" data-study-enable>${state.studySchedule?.enabled?'Desactivar aviso':'Activar aviso'}</button><span class="reminder-status">${!('Notification'in window)?'Este navegador no admite notificaciones.':Notification.permission==='granted'?'Permiso de notificación concedido.':Notification.permission==='denied'?'Permiso bloqueado en el navegador; cámbialo en sus ajustes.':'Al activarlo, el navegador pedirá permiso para mostrar avisos.'}</span></div><small class="reminder-limit">El aviso funciona mientras la agenda está abierta. Si cierras el navegador o el sistema suspende la página, puede no llegar; los avisos programados en segundo plano requieren notificaciones push, aún no conectadas.</small></div></section>
 <section id="school-subjects" class="settings-section"><h2>Asignaturas y OCR</h2><p>Configura nombre, color, abreviatura y dificultad habitual para el curso. La dificultad determina el orden automático de prioridad.</p><div class="subject-manager">${catalog().map(subject=>`<div class="subject-row"><label class="subject-name">Asignatura<input data-subject-name="${subject.id}" value="${esc(subject.name)}" maxlength="40"></label><label class="subject-color-label">Color<input type="color" data-subject-color="${subject.id}" value="${subject.color}"></label><label class="subject-code">Código OCR<input data-subject-code="${subject.id}" value="${Object.entries(state.abbreviations||{}).find(([code,id])=>id===subject.id)?.[0]||''}" maxlength="12" placeholder="Ej. M"></label><fieldset class="difficulty"><legend>Dificultad</legend><div>${[1,2,3,4,5,6].map(n=>`<button type="button" data-rank="${subject.id}" data-value="${n}" aria-pressed="${(state.ranks[subject.id]||subject.rank)===n}">${n}</button>`).join('')}</div></fieldset><button type="button" class="remove-subject" data-subject-remove="${subject.id}" aria-label="Quitar ${esc(subject.name)}">−</button></div>`).join('')}</div><button type="button" data-subject-add>＋ Añadir asignatura</button><p class="ocr-link"><small>Los códigos ayudan con el texto transcrito. La lectura automática de letra manuscrita aún no está disponible.</small></p></section>
 <section id="backup" class="settings-section"><h2>Copia de seguridad</h2><p>Los datos se guardan en este navegador. Exporta una copia antes de cambiar de dispositivo.</p><div class="actions"><button data-export>Exportar copia</button><label class="button">Importar copia<input type="file" id="import" accept="application/json,.json" hidden></label><button class="warning-button" data-clear-demo>Eliminar datos de ejemplo</button></div><h3>Servicios aún no conectados</h3><div class="future"><p><b>Sincronización</b><br>Los datos permanecen en este dispositivo.</p><p><b>Avisos programados</b><br>El aviso local funciona con la agenda abierta. Los avisos push en segundo plano aún no están conectados.</p></div></section></div>`
}
function render(){document.body.dataset.theme=state.theme;document.body.style.setProperty("--custom",state.custom);document.body.dataset.section=section;app.classList.toggle("nav-collapsed",navCollapsed);app.innerHTML=header()+`<div class="app-layout">${navigation()}<main id="main-content" tabindex="-1">${section==='recognition'?recognitionView(state,catalog(),selected):({home,agenda,pending,exams,schedule,settings,reading})[section]()}</main></div><footer class="app-footer"><span>Mi agenda interactiva</span></footer>`;enhance();paintClock()}
function home(){
 const tasks=ordered(state.tasks.filter(t=>!t.done),state,today).slice(0,3);
 const sessions=state.exams.flatMap(e=>studyPlan(e).filter(p=>p.date===today).map(p=>({e,p})));
 const upcoming=state.exams.filter(e=>e.date>=today).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 const day=date(today).getDay(),enabled=(day!==0&&day!==6)||state.scheduleEnabled?.[day];
 const scheduled=enabled?(state.schedule[day]||[]):[],order=state.dayOrder?.[day]||scheduled;
 const school=[...order.filter(id=>scheduled.includes(id)),...scheduled.filter(id=>!order.includes(id))];
 return `<section class="home-page" aria-labelledby="home-title"><div class="home-heading"><div><span class="eyebrow">${fmt(today,{weekday:'long',day:'numeric',month:'long'})}</span><h1 id="home-title">Tu día, de un vistazo</h1></div><button class="primary" data-open-today>Abrir la agenda de hoy</button></div>
 ${currentReadingCards()}<div class="home-grid"><section class="home-card home-priorities"><div class="home-card-heading"><h2>Por dónde empezar</h2><span class="home-symbol" aria-hidden="true">✓</span></div><p class="home-caption">Tus primeras tareas según la prioridad automática.</p>${tasks.length?tasks.map(t=>task(t,true)).join(''):'<p class="home-empty">No tienes deberes pendientes.</p>'}<button class="text-button" data-section="pending">Ver todos los pendientes</button></section>
 <section class="home-card home-study"><div class="home-card-heading"><h2>Estudiar hoy</h2><span class="home-symbol" aria-hidden="true">▤</span></div>${sessions.length?sessions.map(({e,p})=>`<article class="home-session"><button class="home-detail" data-exam="${e.id}"><b>${esc(subj(e.subject).name)} ${tag(e.demo)}</b><span>${esc(e.title)}</span><small>${p.review?'Repaso general':p.pages?'Páginas '+studyLabel(p):'Repaso libre'}</small></button><button data-recall-exam="${e.id}">Tapa y recuerda</button><div class="micro-checks">${['Leído','Esquema','Me lo sé'].map((label,i)=>`<label><input type="checkbox" aria-label="${label} · ${esc(e.title)}" data-check="${e.id}|${p.key||p.date}|${i}" ${e.checks?.[p.key||p.date]?.[i]?'checked':''}>${label}</label>`).join('')}</div></article>`).join(''):'<p class="home-empty">No hay sesiones previstas para hoy.</p>'}<button class="text-button" data-section="exams">Ver planes de estudio</button></section>
 <section class="home-card"><div class="home-card-heading"><h2>Próximos exámenes</h2><span class="home-symbol" aria-hidden="true">✦</span></div>${upcoming.length?upcoming.map(e=>`<button class="home-exam" data-exam="${e.id}"><span><b>${esc(subj(e.subject).name)} ${tag(e.demo)}</b><span>${esc(e.title)}</span><small>${fmt(e.date,{day:'numeric',month:'long'})}</small></span><strong>${days(today,e.date)===0?'Hoy':days(today,e.date)===1?'Mañana':days(today,e.date)+' días'}</strong></button>`).join(''):'<p class="home-empty">No hay exámenes próximos.</p>'}<button class="text-button" data-section="exams">Ver todos los exámenes</button></section>
 <section class="home-card"><div class="home-card-heading"><h2>Horario de hoy</h2><span class="home-symbol" aria-hidden="true">▦</span></div>${state.scheduleExample?'<p class="home-caption">Horario de ejemplo · personalízalo con tus clases.</p>':''}${school.length?`<ol class="home-schedule">${school.map(id=>`<li><span style="--subject:${subj(id).color}">${esc(subj(id).name)}</span></li>`).join('')}</ol>`:'<p class="home-empty">No hay clases configuradas para hoy.</p>'}<button class="text-button" data-section="schedule">Ver horario completo</button></section></div></section>`;
}
function navIcon(id){
 const paths={
 home:'M3 11 12 3l9 8 M5 10v11h5v-7h4v7h5V10',
 agenda:'M5 3h15v18H5z M3 7h4 M3 12h4 M3 17h4 M10 8h7 M10 12h5',
 pending:'M4 5h16v15H4z M7 12l3 3 6-7',
 exams:'M6 3h12v18H6z M9 8h6 M9 12h6 M9 16h3',
 reading:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 schedule:'M3 6h18v15H3z M7 3v5 M17 3v5 M3 11h18 M8 15h2 M14 15h2',
 settings:'M3 6h6m4 0h8 M3 12h12m4 0h2 M3 18h3m4 0h11 M9 4v4 M15 10v4 M7 16v4',
 menu:'M3 6h18 M3 12h18 M3 18h18'};
 return `<svg class="nav-glyph" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id]}"/></svg>`;
}
function navigation(){
 const links=[['home','⌂','Inicio'],['agenda','▤','Mi agenda'],['pending','✓','Pendientes'],['exams','✦','Exámenes'],['reading','▥','Lecturas'],['schedule','▦','Horario'],['settings','◌','Personalizar']];
 const button=([id,icon,label])=>`<button data-section="${id}" title="${label}" aria-label="${label}" aria-current="${section===id?'page':'false'}"><span aria-hidden="true">${navIcon(id)}</span><span class="nav-label">${label}</span></button>`;
 return `<aside class="app-sidebar"><button class="nav-toggle" data-toggle-nav aria-label="${navCollapsed?'Ampliar':'Plegar'} barra lateral" aria-expanded="${!navCollapsed}" aria-controls="desktop-navigation">${navIcon('menu')}<span class="nav-label">Secciones</span></button><nav id="desktop-navigation" aria-label="Secciones">${links.map(button).join('')}</nav><p class="nav-footnote">Tu espacio de cada día</p></aside><nav class="mobile-nav" aria-label="Navegación móvil">${links.slice(0,3).map(button).join('')}<button data-more aria-haspopup="dialog" aria-current="${['home','agenda','pending'].includes(section)?'false':'page'}" aria-label="Más secciones"><span aria-hidden="true">${navIcon('menu')}</span><span>Más</span></button></nav>`;
}
function options(value){return catalog().map(s=>`<option value="${s.id}" ${value===s.id?'selected':''}>${s.name}</option>`).join('')}
function openForm(type,id='',due=''){let t=(type==='task'?state.tasks:state.exams).find(t=>t.id===id);dialog.innerHTML=`<form id="editor" data-type="${type}" data-id="${id}"><div class="section-top"><h2>${t?'Editar': 'Añadir'} ${type==='task'?'deberes':'examen'}</h2><button type="button" data-close aria-label="Cerrar">✕</button></div><label>Asignatura<select name="subject">${options(t?.subject)}</select></label><label>${type==='task'?'¿Qué hay que hacer?':'Contenido del examen'}<input name="title" required maxlength="180" value="${esc(t?.title||'')}" placeholder="${type==='task'?'Página 48 · ejercicios 3 y 4':'La célula · tema 2'}"></label>${type==='task'?`<label>Fecha en que se mandan<input type="date" name="assigned" required value="${t?.assigned||today}"></label><label>Fecha límite explícita (opcional)<input type="date" name="due" value="${t?.due||due}"></label><label>Duración estimada en minutos<input type="number" name="duration" min="1" max="600" value="${t?.duration||30}"></label><p>Sin fecha explícita: siguiente clase tras la fecha en que se mandan. Si no hay esa asignatura en el horario, quedará sin fecha en pendientes.</p>`:`<label>Fecha del examen<input type="date" name="date" required value="${t?.date||due||add(today,5)}"></label><label>Inicio del estudio<input type="date" name="start" required value="${t?.start||(due&&due<today?due:today)}"></label><div class="form-row"><label>Primera página<input name="first" type="number" min="1" max="9999" required value="${t?.first||1}"></label><label>Última página<input name="last" type="number" min="1" max="9999" required value="${t?.last??((t?.first||1)+(t?.pages||10)-1)}"></label></div><label class="check-label"><input name="review" type="checkbox" ${t?.review?'checked':''}> Reservar el último día para repasar</label><p>Ambas páginas se incluyen y el reparto termina en la última página. Al cambiar el contenido o las fechas se reinicia la autoevaluación del plan.</p>`}<div class="actions"><button class="primary" type="submit">Guardar</button>${t?'<button type="button" data-delete="'+type+'|'+id+'">Eliminar</button>':''}<button type="button" data-close>Cancelar</button></div></form>`;dialog.showModal()}
document.addEventListener('click',e=>{let b=e.target.closest('button,a[data-section]');if(!b)return;let d=b.dataset;if('toggleNav'in d){navCollapsed=!navCollapsed;render();document.querySelector('[data-toggle-nav]')?.focus();return}if('more'in d){dialog.innerHTML='<div class="section-top"><h2>Más secciones</h2><button data-close aria-label="Cerrar">✕</button></div><nav class="more-sections" aria-label="Más secciones">'+[['exams','Exámenes y estudio'],['reading','Lecturas'],['schedule','Horario'],['settings','Personalizar']].map(([id,label])=>'<button data-section="'+id+'">'+label+'</button>').join('')+'</nav>';dialog.showModal();return}if('openToday'in d){section='agenda';selected=today;view='days';render();document.querySelector('main')?.focus();return}if(d.tomorrow){const t=state.tasks.find(item=>item.id===d.tomorrow);if(t&&!t.done){const previous=t.workDate;t.workDate=add(today,1);if(!save()){t.workDate=previous;return}render();toast('Deber pendiente en la página del '+fmt(t.workDate))}return}if(d.applyReplan){let ex=state.exams.find(x=>x.id===d.applyReplan);if(!ex||!applyRecoveryPlan(ex,today)){toast('No se puede aplicar esta reorganización. Revisa las fechas del examen.');return}save();render();toast('Plan reorganizado. Las marcas anteriores están en el historial.');return}if(d.section){e.preventDefault();if(dialog.open)dialog.close();section=d.section;openedExamId=null;if(d.section==='recognition')document.body.classList.remove('has-sticker-tray');render()}if(d.scanDate){selected=d.scanDate;dialog.close();section='recognition';render();document.querySelector('main')?.focus()}if('scheduleEdit'in d){scheduleEditing=!scheduleEditing;if(!scheduleEditing){state.scheduleExample=false;save()}render()}if(d.view){view=d.view;render()}if(d.move){let n=Number(d.move);if(view==='month'){let x=date(selected);x.setDate(1);x.setMonth(x.getMonth()+n);selected=dayKey(x)}else selected=add(selected,n*(view==='week'?7:view==='days'&&matchMedia('(max-width:650px)').matches?1:2));render();document.querySelector('#book')?.classList.add(n>0?'turn-next':'turn-back')}if('today'in d){selected=today;render()}if(d.day){selected=d.day;view='days';render()}if(d.new)openForm(d.new);if(d.addDate){dialog.innerHTML=`<div class="add-choice"><div class="section-top"><h2>Añadir a ${fmt(d.addDate,{weekday:'long',day:'numeric',month:'long'})}</h2><button type="button" data-close aria-label="Cerrar">✕</button></div><p>¿Qué quieres apuntar en esta página?</p><div class="add-choice-options"><button type="button" data-add-choice="task|${d.addDate}"><span aria-hidden="true">✓</span><b>Añadir deberes</b><small>Una tarea para recordar o completar</small></button><button type="button" data-scan-date="${d.addDate}"><span aria-hidden="true">▣</span><b>Escanear o dictar deberes</b><small>Usar una foto o la voz para este día</small></button><button type="button" data-add-choice="exam|${d.addDate}"><span aria-hidden="true">✦</span><b>Añadir examen</b><small>Una fecha y su plan de estudio</small></button></div><button type="button" data-close>Cancelar</button></div>`;dialog.showModal()}if(d.addChoice){let [type,day]=d.addChoice.split('|');dialog.close();openForm(type,'',day)}if(d.edit)openForm('task',d.edit);if(d.editExam)openForm('exam',d.editExam);if(d.exam){section='exams';openedExamId=d.exam;render();const card=[...document.querySelectorAll('[data-exam-card]')].find(el=>el.dataset.examCard===d.exam);card?.scrollIntoView({block:'start'});card?.querySelector('summary')?.focus()}if('close'in d)dialog.close();if(d.completeButton){state.tasks.find(t=>t.id===d.completeButton).done=true;save();render()}if('studyEnable'in d){let cfg=state.studySchedule??={start:'16:00',end:'18:00',days:[1,2,3,4,5],enabled:false};if(!('Notification'in window)){toast('Este navegador no admite notificaciones.');return}if(cfg.enabled){cfg.enabled=false;save();render();return}if(Notification.permission==='granted'){cfg.enabled=true;save();render();checkStudyReminder();return}if(Notification.permission==='denied'){toast('El permiso está bloqueado. Actívalo en los ajustes del navegador.');return}Notification.requestPermission().then(permission=>{if(permission==='granted'){cfg.enabled=true;save();render();checkStudyReminder()}else{toast('No se ha concedido permiso para las notificaciones.');render()}});return}if(d.rank){state.ranks[d.rank]=Number(d.value);save();render()}if(d.subjectAdd){let name=prompt('Nombre de la asignatura:');if(name?.trim()){let id='custom-'+crypto.randomUUID().slice(0,8);state.subjectCatalog=[...catalog(),{id,name:name.trim(),color:'#8b7898',rank:3}];state.ranks[id]=3;save();render()}}if(d.subjectRemove){let id=d.subjectRemove;if(state.tasks.some(t=>t.subject===id)||state.exams.some(x=>x.subject===id)){toast('No se puede quitar: aparece en deberes o exámenes.');return}state.subjectCatalog=catalog().filter(x=>x.id!==id);delete state.ranks[id];for(let arr of Object.values(state.schedule||{}))if(Array.isArray(arr)){let i=arr.indexOf(id);if(i>=0)arr.splice(i,1)}for(let [code,sid] of Object.entries(state.abbreviations||{}))if(sid===id)delete state.abbreviations[code];save();render()}if(d.theme){state.theme=d.theme;save();render()}if(d.timer){let t=state.tasks.find(x=>x.id===d.timer);if(t.timerStarted){t.elapsed=(t.elapsed||0)+Math.max(0,Math.floor((Date.now()-t.timerStarted)/1000));t.timerStarted=null}else t.timerStarted=Date.now();save();render()}if(d.delete){if(!confirm('¿Eliminar esta anotación?'))return;let [type,id]=d.delete.split('|'),key=type==='task'?'tasks':'exams';state[key]=state[key].filter(t=>t.id!==id);save();dialog.close();render()}if(d.sticker){dialog.innerHTML=`<h2>Un detalle para tu página</h2><p>${fmt(d.sticker)} · Pulsa una pegatina para añadirla. Después podrás tocarla para quitarla.</p><div class="sticker-picker">${['🌿','🌸','⭐','📚','🐱','🌈','☀️','💛'].map(s=>`<button data-pick="${d.sticker}|${s}">${s}</button>`).join('')}</div><button data-close>Cerrar</button>`;dialog.showModal()}if(d.pick){let [day,s]=d.pick.split('|');(state.stickers[day]??=[]).push(s);save();dialog.close();render()}if(d.removeSticker){let [day,i]=d.removeSticker.split('|');state.stickers[day].splice(Number(i),1);save();render()}if('export'in d){let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='mi-agenda-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}if('clearDemo'in d){if(!confirm('¿Eliminar las tareas y exámenes de ejemplo? Si el horario sigue siendo ficticio, también se vaciará. Tus anotaciones personales se conservan.'))return;state.tasks=state.tasks.filter(t=>!t.demo);state.exams=state.exams.filter(t=>!t.demo);if(state.scheduleExample)state.schedule={};state.scheduleExample=false;save();render()}});
document.addEventListener('change',async e=>{let el=e.target,d=el.dataset;if('displayName'in d){const name=el.value.trim().slice(0,40);const previous=state.displayName;state.displayName=name;if(!save()){state.displayName=previous;el.value=previous||'';return}el.value=name;document.querySelector('.avatar').innerHTML=profileButton(name);return}if('startScreen'in d){state.startScreen=el.value==='agenda'?'agenda':'home';save();toast('Pantalla de apertura guardada');return}if(d.studyTime){state.studySchedule??={start:'16:00',end:'18:00',days:[1,2,3,4,5],enabled:false};state.studySchedule[d.studyTime]=el.value;save()}if(d.studyDay){state.studySchedule??={start:'16:00',end:'18:00',days:[1,2,3,4,5],enabled:false};let day=Number(d.studyDay),set=new Set(state.studySchedule.days||[1,2,3,4,5]);el.checked?set.add(day):set.delete(day);state.studySchedule.days=[...set];save()}if(d.weekend){state.scheduleEnabled??={};state.scheduleEnabled[d.weekend]=el.checked;state.schedule[d.weekend]??=[];save();render()}if(d.complete){state.tasks.find(t=>t.id===d.complete).done=el.checked;save();render()}if(d.note){state.notes[d.note]=el.value;save()}if(d.schedule){let [day,s]=d.schedule.split('|');state.schedule[day]??=[];state.schedule[day]=el.checked?[...new Set([...state.schedule[day],s])]:state.schedule[day].filter(v=>v!==s);state.scheduleExample=false;save();render()}if(d.subjectName){let item=catalog().find(x=>x.id===d.subjectName);if(item&&el.value.trim()){item.name=el.value.trim();state.subjectCatalog=catalog();save();render()}}if(d.rank){state.ranks[d.rank]=Number(d.value||el.value);save();render()}if(d.subjectColor){let item=catalog().find(x=>x.id===d.subjectColor);if(item){item.color=el.value;state.subjectCatalog=catalog();save();render()}}if(d.subjectCode){let code=el.value.trim().toUpperCase();state.abbreviations??={};for(const [old,id] of Object.entries(state.abbreviations))if(id===d.subjectCode)delete state.abbreviations[old];if(code)state.abbreviations[code]=d.subjectCode;save()}if(d.examGrade){let ex=state.exams.find(x=>x.id===d.examGrade);ex.grade=el.value;save();render()}if(d.check){let [id,day,i]=d.check.split('|'),ex=state.exams.find(x=>x.id===id);ex.checks??={};ex.checks[day]??=[false,false,false];ex.checks[day][i]=el.checked;save();if(section==='exams')render()}if(el.id==='custom-color'){state.custom=el.value;state.theme='custom';save();render()}if(el.id==='import'){try{let incoming=JSON.parse(await el.files[0].text());if(!validBackup(incoming))throw Error();if(!confirm('¿Sustituir los datos actuales por esta copia? Exporta antes si quieres conservarlos.'))return;state=incoming;storageError=false;save();render();toast('Copia importada')}catch{toast('La copia no es válida. No se han cambiado tus datos.')}}});
document.addEventListener('submit',e=>{if(e.target.id!=='editor')return;e.preventDefault();let form=e.target,f=new FormData(form),type=form.dataset.type,key=type==='task'?'tasks':'exams',old=state[key].find(t=>t.id===form.dataset.id),item={...old,id:old?.id||uid(),subject:f.get('subject'),title:f.get('title').trim(),demo:false};if(!item.title)return;if(type==='task'){Object.assign(item,{assigned:f.get('assigned'),due:f.get('due'),created:old?.created||Date.now(),done:old?.done||false,duration:Number(f.get('duration'))||30,elapsed:old?.elapsed||0,timerStarted:old?.timerStarted||null});if(item.due&&item.due<item.assigned){toast('La entrega no puede ser anterior al día en que se mandan.');return}}else{const first=Number(f.get('first')),last=Number(f.get('last'));if(!Number.isInteger(first)||!Number.isInteger(last)||first<1||last<first||last-first+1>1000){toast('Revisa el rango: la última página debe ser igual o posterior a la primera (máximo 1.000 páginas).');return}Object.assign(item,{date:f.get('date'),start:f.get('start'),first,last,pages:last-first+1,review:f.has('review')});if(days(item.start,item.date)<0||days(item.start,item.date)>366){toast('El plan debe empezar como máximo el día del examen y hasta 366 días antes.');return}const oldLast=old?.last??(old?old.first+old.pages-1:null),samePlan=old&&old.date===item.date&&old.start===item.start&&old.first===item.first&&oldLast===item.last&&old.review===item.review;item.checks=samePlan?old.checks:{};if(!samePlan)delete item.recoveryPlan}if(old)state[key][state[key].indexOf(old)]=item;else state[key].push(item);save();dialog.close();render();toast('Anotación guardada')});
function validBackup(s){const str=v=>typeof v==='string',day=v=>str(v)&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(date(v)),sid=v=>(s.subjectCatalog||subjects).some(x=>x.id===v);return s?.version===1&&validBooks(s.books)&&['natural','color','pastel','custom','white'].includes(s.theme)&&/^#[0-9a-f]{6}$/i.test(s.custom)&&s.ranks&&subjects.every(x=>Number.isInteger(s.ranks[x.id])&&s.ranks[x.id]>=1&&s.ranks[x.id]<=6)&&s.schedule&&Object.entries(s.schedule).every(([k,v])=>/^[0-6]$/.test(k)&&Array.isArray(v)&&v.every(sid))&&Array.isArray(s.tasks)&&s.tasks.every(t=>str(t.id)&&/^[a-zA-Z0-9-]+$/.test(t.id)&&sid(t.subject)&&str(t.title)&&day(t.assigned)&&(!t.due||day(t.due))&&Number.isFinite(t.created)&&typeof t.done==='boolean')&&Array.isArray(s.exams)&&s.exams.every(t=>validRecall(t.recall)&&str(t.id)&&/^[a-zA-Z0-9-]+$/.test(t.id)&&sid(t.subject)&&str(t.title)&&day(t.date)&&day(t.start)&&days(t.start,t.date)>=0&&days(t.start,t.date)<=366&&Number.isInteger(t.first)&&t.first>0&&Number.isInteger(t.pages)&&t.pages>0&&t.pages<=1000&&(t.last===undefined||Number.isInteger(t.last)&&t.last>=t.first&&t.last-t.first+1===t.pages)&&t.checks&&Object.values(t.checks).every(v=>Array.isArray(v)&&v.every(x=>typeof x==='boolean')))&&(!s.palette||['paper','ink','accent'].every(k=>/^#[0-9a-f]{6}$/i.test(s.palette[k])))&&(!s.decorations||Object.entries(s.decorations).every(([d,items])=>day(d)&&Array.isArray(items)&&items.every(v=>/^[a-zA-Z0-9-]+$/.test(v.id)&&['important','deliver','trip','birthday','star','coffee','books','smile'].includes(v.type)&&Number.isFinite(v.x)&&v.x>=0&&v.x<=100&&Number.isFinite(v.y)&&v.y>=0&&v.y<=100&&Number.isFinite(v.rotation))))&&s.tasks.every(t=>(!t.workDate||day(t.workDate))&&(!t.duration||(Number.isFinite(t.duration)&&t.duration>0&&t.duration<=600))&&(!t.elapsed||(Number.isFinite(t.elapsed)&&t.elapsed>=0)))&&s.exams.every(e=>e.grade===undefined||(Number.isFinite(Number(e.grade))&&Number(e.grade)>=0&&Number(e.grade)<=10))&&s.notes&&Object.values(s.notes).every(str)&&s.stickers&&Object.values(s.stickers).every(v=>Array.isArray(v)&&v.every(x=>['🌿','🌸','⭐','📚','🐱','🌈','☀️','💛'].includes(x)))}
bindRecall({dialog,getExam:id=>state.exams.find(e=>e.id===id),save,render});
enhance=createEnhancements({getState:()=>state,save,render,getToday:()=>today,getSelected:()=>selected,getView:()=>view,getSection:()=>section,escape:esc});bindRecognition({getState:()=>state,save,render,catalog:()=>catalog(),toast,addToPage:(tasks,day)=>{
 const previous=state.tasks;
 state.tasks=[...previous,...tasks];
 if(!save()){state.tasks=previous;return}
 selected=day;view="days";section="agenda";render();
 toast("Deberes añadidos al "+fmt(day,{day:"numeric",month:"long"}));
}});
render();paintClock();checkStudyReminder();setInterval(()=>{paintClock();checkStudyReminder()},15000);if(storageError)toast('No se han podido leer tus datos. No se sobrescribirán. Revisa o importa una copia desde Ajustes.');else save();if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('Modo sin conexión no disponible en esta sesión.'));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&today!==dayKey()){today=dayKey();render()}});



// Each entry records the last page actually read on that date.
function validBooks(books){
 const validDate=value=>typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && dayKey(date(value))===value;
 return books===undefined || Array.isArray(books)&&books.every(book=>
  book && typeof book.id==='string' && /^[\w-]+$/.test(book.id) && typeof book.title==='string' &&
  typeof book.author==='string' && validBookCover(book.cover) && (book.rating===undefined||Number.isInteger(book.rating)&&book.rating>=0&&book.rating<=5) &&
  (book.review===undefined||typeof book.review==='string'&&book.review.length<=500) &&
  (book.wish===true ? Array.isArray(book.log)&&book.log.length===0&&book.pages===undefined : Number.isSafeInteger(book.pages)&&book.pages>0&&book.pages<=100000 &&
  validDate(book.start)&&(book.deadline===null||validDate(book.deadline)&&book.start<=book.deadline) &&
  Array.isArray(book.log)&&book.log.every((entry,i)=>entry&&validDate(entry.day)&&Number.isInteger(entry.page)&&entry.page>0&&entry.page<=book.pages&&
    (!i||entry.day>=book.log[i-1].day&&entry.page>=book.log[i-1].page))));
}
function readingRange(book,day){
 if(book.wish||!book.deadline)return null;
 const start=[book.start,today].sort().at(-1);
 if(day<start||day>book.deadline)return null;
 const previous=book.log.filter(entry=>entry.day<start).at(-1)?.page||0;
 const remaining=book.pages-previous, count=days(start,book.deadline)+1, offset=days(start,day);
 const before=n=>Math.floor(remaining/count)*n+Math.min(n,remaining%count);
 const first=Math.max(previous+before(offset)+1,(book.log.at(-1)?.page||0)+1);
 const last=previous+before(offset+1);
 return first<=last?{first,last}:null;
}
function readingLines(day){
 const lines=(state.books||[]).flatMap(book=>{
  const range=readingRange(book,day);
  return range?[`<button class="reading-line" data-section="reading">${esc(book.title)} · págs. ${range.first}–${range.last}</button>`]:[];
 });
 return lines.length?'<div class="section-label">LECTURA</div>'+lines.join(''):'';
}
var readingShelf;
function shelfButton(id,label,count,current){
 return `<button type="button" data-reading-shelf="${id}" aria-pressed="${id===current}" aria-controls="shelf-${id}"><span>${label}</span><b>${count}</b></button>`;
}
document.addEventListener('click',event=>{
 const tab=event.target.closest('button')?.dataset.readingShelf;
 if(!tab)return;
 readingShelf=tab;
 for(const panel of document.querySelectorAll('[data-shelf-panel]'))panel.hidden=panel.dataset.shelfPanel!==tab;
 for(const button of document.querySelectorAll('[data-reading-shelf]'))button.setAttribute('aria-pressed',String(button.dataset.readingShelf===tab));
});
function validBookCover(cover){
 return cover===undefined || typeof cover==='string' && cover.length<=180000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(cover);
}
function coverInput(){
 return '<label>Portada (opcional)<input type="file" name="cover" accept="image/png,image/jpeg,image/webp"></label>';
}
function coverCard(book){
 const img=book.cover?`<img class="book-cover" src="${esc(book.cover)}" alt="Portada de ${esc(book.title)}">`:'';
 return `<div class="book-cover-control">${img}<label class="cover-picker">${book.cover?'Cambiar portada':'Adjuntar portada'}<input type="file" data-cover-book="${book.id}" accept="image/png,image/jpeg,image/webp"></label></div>`;
}
async function resizeCover(file){
 if(file.size>24*1024*1024)throw Error('La imagen es demasiado grande. Prueba con una captura de menos de 24 MB.');
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=url;await image.decode();
  const scale=Math.min(1,480/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const cover=canvas.toDataURL('image/jpeg',.76);
  if(!validBookCover(cover))throw Error();
  return cover;
 }catch{throw Error('No se pudo leer la portada. Prueba con una captura PNG o JPEG.')}
 finally{URL.revokeObjectURL(url)}
}
document.addEventListener('change',async event=>{
 const input=event.target;
 if(!input.dataset.coverBook||!input.files?.length)return;
 input.disabled=true;
 try{
  const cover=await resizeCover(input.files[0]);
  if(!input.isConnected)return;
  const book=state.books?.find(item=>item.id===input.dataset.coverBook);
  if(!book)return;
  const previous=book.cover;book.cover=cover;
  if(!save()){book.cover=previous;return}
  input.closest('.book-cover-control').outerHTML=coverCard(book);
  toast('Portada guardada');
 }catch(error){toast(error.message)}
 finally{input.disabled=false;input.value=''}
});
function bookDeadlineFields(deadline=add(today,7)){
 const free=deadline===null;
 return `<label class="book-no-deadline"><input type="checkbox" name="noDeadline" ${free?'checked':''}>Sin plazo</label>
 <label>Leer hasta el día (incluido)<input type="date" name="deadline" min="${today}" value="${deadline||add(today,7)}" required ${free?'disabled':''}></label>`;
}
document.addEventListener('change',event=>{
 if(event.target.name==='noDeadline')event.target.form.elements.deadline.disabled=event.target.checked;
});
function currentReadingCards(){
 const active=(state.books||[]).filter(book=>!book.wish&&book.log.at(-1)?.page!==book.pages);
 if(!active.length)return '';
 return '<section class="current-reading"><h2>Estoy leyendo</h2><div>'+active.map(book=>{
  const page=book.log.at(-1)?.page||0,range=readingRange(book,today);
  return `<button data-current-book="${book.id}">${book.cover?'<img alt="" src="'+esc(book.cover)+'">':''}<span><b>${esc(book.title)}</b><small>${page} de ${book.pages} páginas</small><small>${range?'Hoy · págs. '+range.first+'–'+range.last:book.deadline?'Hasta el '+fmt(book.deadline):'Sin plazo'}</small></span></button>`;
 }).join('')+'</div></section>';
}
function bookGrid(books){
 return '<div class="book-grid">'+books.map(book=>{
  const cover=book.cover?`<img src="${esc(book.cover)}" alt="">`:`<span class="cover-fallback">${esc(book.title)}</span>`;
  return `<button data-book-detail="${book.id}" title="${esc(book.title)}" aria-label="Ver ficha de ${esc(book.title)}">${cover}<small>${book.pages?book.pages+' páginas':'Páginas sin indicar'}</small></button>`;
 }).join('')+'</div>';
}
document.addEventListener('click',event=>{
 const d=event.target.closest('button')?.dataset;
 if(!d)return;
 if(d.currentBook){section='reading';readingShelf='active';state.libraryView='list';save();render();document.getElementById('book-'+d.currentBook)?.focus();return}
 if(d.rankedBook){readingShelf='finished';state.libraryView='list';save();render();document.getElementById('book-'+d.rankedBook)?.focus();return}
 if(d.libraryView||d.bookDetail){
  state.libraryView=d.bookDetail?'list':d.libraryView;save();render();
  if(d.bookDetail)document.getElementById('book-'+d.bookDetail)?.focus();
 }
 if(d.finishBook){
  const book=state.books.find(b=>b.id===d.finishBook);
  if(!book||book.wish||book.log.at(-1)?.page===book.pages)return;
  book.log.push({day:today,page:book.pages});
  if(!save()){book.log.pop();return}
  readingShelf='finished';render();document.getElementById('book-'+book.id)?.focus();toast('Libro guardado en Leídos');
 }
});
function reading(){
 const books=state.books||[];
 const wishes=books.filter(book=>book.wish);
 const active=books.filter(book=>!book.wish&&book.log.at(-1)?.page!==book.pages);
 const finished=books.filter(book=>!book.wish&&book.log.at(-1)?.page===book.pages);
 const current=readingShelf||'active';
 const panel=id=>`id="shelf-${id}" data-shelf-panel="${id}" ${id===current?'':'hidden'}`;
 return `<section class="content-paper reading-page" data-display="${state.libraryView==='grid'?'grid':'list'}"><div class="library-heading"><span class="library-mark" aria-hidden="true">▤</span><h1>Mis lecturas</h1></div>
 <nav class="library-shelves" aria-label="Estantes de mi biblioteca">${shelfButton('active','Leyendo',active.length,current)}${shelfButton('wishes','Quiero leer',wishes.length,current)}${shelfButton('finished','Leídos',finished.length,current)}<button type="button" data-reading-shelf="stats" aria-controls="shelf-stats" aria-pressed="${current==='stats'}">Estadísticas</button></nav>
 <div class="library-views" aria-label="Vista de libros"><button data-library-view="grid" aria-pressed="${state.libraryView==='grid'}">Cuadrícula</button><button data-library-view="list" aria-pressed="${state.libraryView!=='grid'}">Lista detallada</button></div><section ${panel('active')}><h2>Estoy leyendo</h2><details class="library-add"><summary>＋ Añadir libro</summary><form id="new-book">
 <label>Título<input name="title" required maxlength="180"></label><label>Autor o autora (opcional)<input name="author" maxlength="160"></label>
 <label>Número de páginas<input type="number" min="1" max="100000" required name="pages"></label>
 ${bookDeadlineFields()}
 <label><input type="checkbox" name="finished"> Ya lo he leído</label>${coverInput()}<button class="primary">Guardar libro</button></form></details>
 ${bookGrid(active)}${active.map(book=>{
 const page=book.log.at(-1)?.page||0,range=readingRange(book,today);
 return `<article class="library-active library-row" tabindex="-1" id="book-${book.id}">${coverCard(book)}<div class="library-info"><div class="library-bookhead"><div class="library-ring" role="img" aria-label="${Math.round(page*100/book.pages)} por ciento leído" style="--read:${page*100/book.pages}%"><b>${Math.round(page*100/book.pages)}%</b></div><div><h3>${esc(book.title)}</h3><span>${esc(book.author)}</span><p>${page} de ${book.pages} páginas · ${book.deadline?'Hasta el '+fmt(book.deadline):'Sin plazo'}</p></div></div>
 <strong>${!book.deadline?'A tu ritmo':range?'Hoy · págs. '+range.first+'–'+range.last:book.deadline<today?'Plazo terminado. Puedes ampliar la fecha.':'Lectura de hoy completada'}</strong>
 <form data-progress-book="${book.id}"><label>Última página leída<input name="page" type="number" required min="${page+1}" max="${book.pages}" value="${range?.last||page+1}"></label><button>Guardar avance</button></form>
 <button data-finish-book="${book.id}">Marcar como leído</button><details><summary>Plan y fecha límite</summary><form data-deadline-book="${book.id}">${bookDeadlineFields(book.deadline)}<button>Actualizar plazo</button></form>
 ${Array.from({length:book.deadline?Math.max(0,Math.min(days(today,book.deadline)+1,7)):0},(_,i)=>{const d=add(today,i),r=readingRange(book,d);return r?`<p>${fmt(d)} · págs. ${r.first}–${r.last}</p>`:''}).join('')}</details></div></article>`;
 }).join('')||'<p>No tienes lecturas en curso.</p>'}
 </section><section ${panel('wishes')}><h2>Quiero leer (${wishes.length})</h2><details class="library-add"><summary>＋ Guardar un título</summary><form id="wish-book"><label>Título<input name="title" maxlength="180" required></label><label>Autor o autora (opcional)<input name="author" maxlength="160"></label>${coverInput()}<button>Guardar para después</button></form></details>
 ${bookGrid(wishes)}${wishes.map(book=>`<article class="library-row" tabindex="-1" id="book-${book.id}">${coverCard(book)}<div class="library-info"><h3>${esc(book.title)}</h3><span>${esc(book.author)}</span><details><summary>Empezar a leer</summary><form data-start-book="${book.id}"><label>Páginas<input type="number" min="1" max="100000" required name="pages"></label>${bookDeadlineFields()}<button>Crear plan de lectura</button></form></details></div></article>`).join('')}
 </section><section ${panel('finished')}><h2>Libros leídos (${finished.length})</h2>${bookGrid(finished)}${finished.slice().sort((a,b)=>b.log.at(-1).day.localeCompare(a.log.at(-1).day)).map(book=>`<article class="library-row" tabindex="-1" id="book-${book.id}">${coverCard(book)}<div class="library-info"><h3>${esc(book.title)}</h3>${esc(book.author)} · ${book.pages} páginas · Registrado el ${fmt(book.log.at(-1).day,{day:'numeric',month:'long',year:'numeric'})}<p class="library-score">${book.rating?'★'.repeat(book.rating)+'☆'.repeat(5-book.rating):'Sin valorar'}</p>${book.review?`<p class="library-review">${esc(book.review)}</p>`:''}<details><summary>${book.rating||book.review?'Editar valoración':'Valorar libro'}</summary><form data-review-book="${book.id}"><fieldset class="book-stars"><legend>Mi valoración</legend>${[1,2,3,4,5].map(n=>`<label title="${n} de 5"><input type="radio" name="rating" value="${n}" aria-label="${n} de 5 estrellas" ${book.rating===n?'checked':''}><span aria-hidden="true">★</span></label>`).join('')}<label class="unrated"><input type="radio" name="rating" value="0" ${!book.rating?'checked':''}>Sin valorar</label></fieldset><label>Mi impresión (opcional)<textarea name="review" rows="2" maxlength="500">${esc(book.review||'')}</textarea></label><button>Guardar valoración</button></form></details></div></article>`).join('')||'<p>Aquí aparecerán tus libros terminados.</p>'}</section><section ${panel('stats')}>${readingStatistics(active,wishes,finished)}</section></section>`;
}
document.addEventListener('submit',async event=>{
 const form=event.target;
 if(!['new-book','wish-book'].includes(form.id)&&!['progressBook','deadlineBook','startBook','reviewBook'].some(key=>form.dataset[key]))return;
 event.preventDefault();
 const data=new FormData(form);
 let cover;
 if(data.get('cover')?.size){
  if(form.dataset.saving)return;
  form.dataset.saving='1';
  try{cover=await resizeCover(data.get('cover'));if(!form.isConnected)return}
  catch(error){toast(error.message);return}
  finally{delete form.dataset.saving}
 }
 const previous=state.books||[],books=structuredClone(previous);
 if(form.id==='wish-book'){
  const title=data.get('title').trim();
  if(!title){toast('Escribe el título del libro');return}
  books.push({id:uid(),title,author:data.get('author').trim(),wish:true,log:[]});
 }else if(form.id==='new-book'){
  const title=data.get('title').trim(),pages=Number(data.get('pages'));
  if(!title){toast('Escribe el título del libro');return}
  books.push({id:uid(),title,author:data.get('author').trim(),pages,start:today,deadline:data.has('noDeadline')?null:data.get('deadline'),log:data.has('finished')?[{day:today,page:pages}]:[]});
 }else{
  const book=books.find(item=>item.id===(form.dataset.progressBook||form.dataset.deadlineBook||form.dataset.startBook||form.dataset.reviewBook));
  if(!book)return;
  if(form.dataset.startBook){
   if(!book.wish)return;
   delete book.wish;
   Object.assign(book,{pages:Number(data.get('pages')),start:today,deadline:data.has('noDeadline')?null:data.get('deadline')});
  }else if(form.dataset.reviewBook){
   book.rating=Number(data.get('rating'));
   book.review=data.get('review').trim();
  }else if(form.dataset.progressBook)book.log.push({day:today,page:Number(data.get('page'))});
  else book.deadline=data.has('noDeadline')?null:data.get('deadline');
 }
 if(cover)books.at(-1).cover=cover;
 if(!validBooks(books)){toast('Revisa las páginas y las fechas');return}
 state.books=books;
 if(!save()){state.books=previous;return}
 if(form.id==='wish-book')readingShelf='wishes';
 else if(form.dataset.reviewBook||data.has('finished')||books.some(b=>b.id===form.dataset.progressBook && b.log.at(-1)?.page===b.pages))readingShelf='finished';
 else readingShelf='active';
 render();
});
function overview(){
 function sheet(day){
  const tasks=ordered(state.tasks.filter(t=>(t.workDate||dueDate(t,state)||t.assigned)===day),state,today);
  const items=tasks.map(t=>`<button class="summary-row" data-edit="${esc(t.id)}">${t.done?'☑':'□'} ${esc(subj(t.subject).name)} · ${esc(t.title)}</button>`);
  for(const exam of state.exams){
   if(exam.date===day)items.push(`<button class="summary-row" data-exam="${exam.id}">Examen · ${esc(exam.title)}</button>`);
   for(const p of studyPlan(exam).filter(p=>p.date===day))items.push(`<button class="summary-row" data-exam="${exam.id}">Estudiar · ${esc(subj(exam.subject).name)} · ${p.pages?studyLabel(p):'Repaso'}</button>`);
  }
  for(const book of state.books||[]){const r=readingRange(book,day);if(r)items.push(`<button class="summary-row" data-section="reading">Leer · ${esc(book.title)} · ${r.first}–${r.last}</button>`)}
  if(state.notes[day])items.push(`<span class="summary-row">Nota · ${esc(state.notes[day])}</span>`);
  return `<article class="overview-sheet"><h2>${fmt(day,{weekday:'long',day:'numeric',month:'long'})}</h2><div class="overview-lines">${items.slice(0,6).join('')||'Sin anotaciones'}</div><button data-day="${day}">${items.length>6?'Ver '+(items.length-6)+' más':'Abrir página'}</button></article>`;
 }
 return `<section class="overview"><div class="overview-tools"><button data-over-step="-1" aria-label="Anterior">‹</button><button data-today>Hoy</button><button data-over-step="1" aria-label="Siguiente">›</button><button data-view="days">Salir de vista completa</button></div><div class="overview-book">${sheet(selected)+sheet(add(selected,1))}<div class="rings" aria-hidden="true">${'<i></i>'.repeat(6)}</div></div></section>`;
}
document.addEventListener('click',event=>{
 const direction=event.target.closest('button')?.dataset.overStep;
 if(direction){selected=add(selected,Number(direction)*(matchMedia('(max-width:650px)').matches?1:2));render()}
});

function readingStatistics(active,wishes,finished){
 const total=active.length+wishes.length+finished.length;
 if(!total)return '<h2>Estadísticas de lectura</h2><p>Añade tu primer libro a cualquiera de los tres estantes para ver aquí tus estadísticas.</p>';
 const rated=finished.filter(book=>book.rating>0);
 const mean=rated.length?(rated.reduce((sum,book)=>sum+book.rating,0)/rated.length).toLocaleString('es-ES',{maximumFractionDigits:1}):'—';
 const pages=[...active,...finished].reduce((sum,book)=>sum+(book.log.at(-1)?.page||0),0);
 const authors=new Map();
 for(const book of finished){
  const name=book.author.trim().replace(/\s+/g,' ');
  if(!name)continue;
  const key=name.toLocaleLowerCase('es');
  const author=authors.get(key)||{name,count:0};
  author.count++;authors.set(key,author);
 }
 const top=[...authors.values()].sort((a,b)=>b.count-a.count);
 const topNames=top.filter(author=>author.count===top[0].count).map(author=>esc(author.name)).join(', ');
 const months=Array.from({length:12},(_,i)=>{
  const d=date(today);d.setDate(1);d.setMonth(d.getMonth()-11+i);
  return {key:dayKey(d).slice(0,7),label:d.toLocaleDateString('es-ES',{month:'short'}),count:0};
 });
 for(const book of finished){
  const month=months.find(m=>m.key===book.log.at(-1).day.slice(0,7));
  if(month)month.count++;
 }
 const max=Math.max(1,...months.map(m=>m.count));
 const shelves=[['Leyendo',active.length,'#79539b'],['Quiero leer',wishes.length,'#60a99c'],['Leídos',finished.length,'#dfaa62']];
 let end=0;
 const stops=shelves.map(([,count,color])=>{const start=end;end+=count/total*100;return color+' '+start+'% '+end+'%'}).join(',');
 const metric=(label,value,detail)=>`<div><dt>${label}</dt><dd>${value}</dd><small>${detail}</small></div>`;
 return `<h2>Estadísticas de lectura</h2><dl class="reading-metrics">
 ${metric('Páginas leídas',pages.toLocaleString('es-ES'),'En libros en curso y terminados')}
 ${metric('Valoración media',mean+(rated.length?' ★':''),rated.length+' libros valorados')}
 ${metric('Autoría más leída',topNames||'—',top.length?top[0].count+' '+(top[0].count===1?'libro terminado':'libros terminados')+' por autor':'Aún sin autores registrados en Leídos')}</dl>
 <article><h3>Mis libros mejor valorados</h3>${rated.length?'<ol class="reading-ranking">'+[...rated].sort((a,b)=>b.rating-a.rating||a.title.localeCompare(b.title,'es')).map(book=>`<li><button data-ranked-book="${book.id}">${esc(book.title)}</button><span aria-label="${book.rating} de 5 estrellas">${'★'.repeat(book.rating)}</span></li>`).join('')+'</ol>':'<p>Valora un libro en Leídos para verlo aquí.</p>'}</article>
 <article><h3>Mi biblioteca</h3><div class="shelf-distribution"><div class="shelf-donut" style="background:conic-gradient(${stops})"><b>${total}<small>${total===1?'libro':'libros'}</small></b></div><ul>${shelves.map(([label,count,color])=>`<li><i style="background:${color}"></i>${label} <strong>${count}</strong></li>`).join('')}</ul></div></article>
 <article><h3>Libros terminados por mes</h3><p>${months[0].key} — ${months.at(-1).key} · Según la fecha de registro en Leídos.</p><ol class="reading-months">${months.map(m=>`<li aria-label="${m.key}: ${m.count} libros"><span>${m.count}</span><i style="height:${Math.max(2,m.count/max*64)}px"></i><small>${m.label}</small></li>`).join('')}</ol></article>`;
}
