import test from 'node:test';
import assert from 'node:assert/strict';
import {bindRecall,validRecall,cellSheet} from '../dist/recall.js';

test('La lámina se guarda con tres tapas y prioriza lo difícil al reabrir el examen',()=>{
 const events={},exam={id:'exam'},dialog={open:false,html:'',addEventListener(){},showModal(){this.open=true},contains(){return true}};
 globalThis.document={addEventListener:(name,fn)=>events[name]=fn};
 try{
  bindRecall({dialog,getExam:()=>exam,save:()=>true,render(){}});
  function click(dataset){const button={dataset,closest:q=>q==='button'?button:null};events.click({target:button})}
  click({recallExam:'exam'});click({recallAction:'cell'});click({recallAction:'save'});
  assert.ok(validRecall(exam.recall));assert.equal(exam.recall.masks.length,3);
  click({recallAction:'reveal'});click({recallAction:'easy'});
  click({recallAction:'reveal'});click({recallAction:'hard'});
  click({recallExam:'exam'});assert.match(dialog.innerHTML,/Zona 2 · 1 de 3/);
 }finally{delete globalThis.document}
});
test('Las copias antiguas y los límites de las tapas se validan',()=>{
 assert.ok(validRecall(undefined));
 const sheet=cellSheet();sheet.masks[0].w=1;assert.equal(validRecall(sheet),false);
});
