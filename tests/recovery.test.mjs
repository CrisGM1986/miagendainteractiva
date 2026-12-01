import {test} from 'node:test';
import assert from 'node:assert/strict';
import {add,plan,studyPlan,recoveryProposal,applyRecoveryPlan} from '../dist/core.js';

const exam={start:'2026-11-26',date:'2026-12-01',first:1,last:10,pages:10,review:false,checks:{}};
const checked=[true,true,true];

test('reorganiza páginas pendientes sin duplicar ni mover las ya completadas',()=>{
 const e={...exam,checks:{'2026-11-27':checked}};
 const p=recoveryProposal(e,'2026-11-29');
 assert.equal(p.status,'ready');
 assert.deepEqual(p.missedPages,[1,2,5,6]);
 assert.equal(p.remainingPages,8);
 assert.deepEqual(p.sessions.map(s=>s.pages),[4,4]);
 assert.deepEqual(p.sessions[0].ranges,[{from:1,to:2},{from:5,to:6}]);
 assert.deepEqual(p.sessions[1].ranges,[{from:7,to:10}]);
 const planned=p.sessions.flatMap(s=>s.ranges.flatMap(r=>Array.from({length:r.to-r.from+1},(_,i)=>r.from+i)));
 assert.equal(new Set(planned).size,planned.length);
 assert.ok(!planned.includes(3)&&!planned.includes(4));
});

test('aplicar archiva autoevaluaciones anteriores y crea marcas independientes',()=>{
 const e={...exam,checks:{'2026-11-27':checked,'2026-11-26':[true,false,false]}};
 const old=plan(e);
 assert.equal(applyRecoveryPlan(e,'2026-11-29'),true);
 assert.equal(e.studyHistory.length,1);
 assert.deepEqual(e.studyHistory[0].checks['2026-11-27'],checked);
 assert.deepEqual(e.checks['2026-11-27'],checked);
 assert.deepEqual(studyPlan(e).map(s=>s.date),['2026-11-29','2026-11-30']);
 assert.ok(studyPlan(e).every(s=>!e.checks[s.key]));
 assert.equal(old.length,5);
});

test('reserva el último día disponible para repaso si quedan varios',()=>{
 const e={...exam,date:'2026-12-02',review:true};
 const p=recoveryProposal(e,'2026-11-29');
 assert.equal(p.status,'ready');
 assert.deepEqual(p.sessions.map(s=>s.pages),[5,5,0]);
 assert.equal(p.sessions.at(-1).review,true);
 assert.equal(p.sessions.at(-1).date,add('2026-11-29',2));
});

test('avisa cuando el examen es hoy o ya pasó y no inventa días posteriores',()=>{
 const p=recoveryProposal(exam,'2026-12-01');
 assert.equal(p.status,'no-days');
 assert.equal(p.remainingPages,10);
 assert.deepEqual(p.sessions,[]);
 assert.equal(applyRecoveryPlan({...exam},'2026-12-01'),false);
});

test('no propone reorganizar cuando las sesiones pasadas están completas',()=>{
 const e={...exam,checks:Object.fromEntries(plan(exam).map(p=>[p.date,checked]))};
 const p=recoveryProposal(e,'2026-11-29');
 assert.equal(p.status,'not-needed');
 assert.equal(p.missedPages.length,0);
});
