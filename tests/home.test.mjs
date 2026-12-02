import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as core from '../dist/core.js';

// App-level checks with an isolated storage and minimal DOM boundary.
// These verify data/actions, not browser layout or accessibility.
const source=readFileSync(new URL('../dist/app.js',import.meta.url),'utf8')
 .replace(/^import .*$/gm,'');
function boot(saved){
 const handlers={},storage=new Map(saved?[['mi-agenda-v1',JSON.stringify(saved)]]:[]);
 const app={innerHTML:'',classList:{toggle(){}}};
 const dialog={open:false,innerHTML:'',close(){this.open=false},showModal(){this.open=true}};
 const notice={textContent:''};
 const document={body:{dataset:{},style:{setProperty(){}},classList:{remove(){}}},hidden:false,
  querySelector:q=>q==='#app'?app:q==='#dialog'?dialog:q==='#notice'?notice:null,
  querySelectorAll:()=>[],addEventListener:(type,fn)=>{(handlers[type]??=[]).push(fn)}};
 const context=vm.createContext({...core,document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  createEnhancements:()=>()=>{},bindRecognition(){},recognitionView:()=>'',navigator:{},location:{protocol:'file:'},
  setInterval(){},setTimeout(){},matchMedia:()=>({matches:false}),console});
 vm.runInContext(source,context);
 return {app,dialog,read:()=>JSON.parse(storage.get('mi-agenda-v1')),run:code=>vm.runInContext(code,context),
  click:dataset=>handlers.click.forEach(fn=>fn({target:{closest:()=>({dataset})},preventDefault(){}})),
  change:(dataset,value,checked)=>handlers.change.forEach(fn=>fn({target:{dataset,value,checked}}))};
}
const fixture=()=>{
 const s=core.seed(core.dayKey());
 s.tasks=[
  {id:'later',subject:'mat',title:'Entrega posterior',assigned:core.dayKey(),due:core.add(core.dayKey(),5),created:1,done:false},
  {id:'due',subject:'len',title:'Entrega de hoy',assigned:core.dayKey(),due:core.dayKey(),created:2,done:false},
  {id:'done',subject:'mat',title:'Ya completada',assigned:core.dayKey(),due:core.dayKey(),created:0,done:true},
 ];
 s.exams=[{id:'exam',subject:'mat',title:'Examen de prueba',start:core.dayKey(),date:core.add(core.dayKey(),3),first:1,last:6,pages:6,checks:{}}];
 return s;
};
test('Inicio usa prioridad real y excluye tareas completadas; completar persiste en Pendientes',()=>{
 const app=boot(fixture());
 assert.match(app.app.innerHTML,/Tu día, de un vistazo/);
 assert.ok(app.app.innerHTML.indexOf('Entrega de hoy')<app.app.innerHTML.indexOf('Entrega posterior'));
 assert.ok(!app.app.innerHTML.includes('Ya completada'));
 app.change({complete:'due'},'',true);
 app.click({section:'pending'});
 assert.equal(app.read().tasks.find(t=>t.id==='due').done,true);
 app.click({section:'home'});
 assert.ok(!app.app.innerHTML.includes('Entrega de hoy'));
});
test('Autoevaluación compartida entre Inicio, cuaderno y recarga',()=>{
 const app=boot(fixture()),day=core.dayKey();
 app.change({check:'exam|'+day+'|0'},'',true);
 app.click({openToday:''});
 assert.match(app.app.innerHTML,/id="book"/);
 assert.ok(app.app.innerHTML.includes('data-check="exam|'+day+'|0" checked'));
 const reloaded=boot(app.read());
 assert.ok(reloaded.app.innerHTML.includes('data-check="exam|'+day+'|0" checked'));
});
test('Examen abre su plan y Más permite salir del diálogo a una sección',()=>{
 const app=boot(fixture());
 app.click({exam:'exam'});
 assert.match(app.app.innerHTML,/data-exam-card="exam" open/);
 app.click({more:''});assert.equal(app.dialog.open,true);
 app.click({section:'schedule'});assert.equal(app.dialog.open,false);
 assert.match(app.app.innerHTML,/Mi horario escolar/);
});
test('Preferencia de apertura persiste sin perder datos y admite copias anteriores',()=>{
 const app=boot(fixture());
 app.change({startScreen:''},'agenda');
 const saved=app.read(),reloaded=boot(saved);
 assert.match(reloaded.app.innerHTML,/id="book"/);
 assert.equal(reloaded.read().tasks.length,3);
 reloaded.change({startScreen:''},'home');
 assert.match(boot(reloaded.read()).app.innerHTML,/Tu día, de un vistazo/);
});
test('Horario respeta orden por día y fines de semana desactivados',()=>{
 const app=boot(fixture());
 app.run("today='2026-12-02';state.schedule[3]=['mat','len'];state.dayOrder={3:['len','mat']};render()");
 const list=app.app.innerHTML.split('<ol class="home-schedule">')[1].split('</ol>')[0];
 assert.ok(list.indexOf('Lengua')<list.indexOf('Matemáticas'));
 app.run("today='2026-12-06';state.schedule[0]=['mat'];state.scheduleEnabled={0:false};render()");
 assert.match(app.app.innerHTML,/No hay clases configuradas para hoy/);
});
