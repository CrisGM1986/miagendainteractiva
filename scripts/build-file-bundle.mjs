import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../dist/', import.meta.url);
const read = name => readFileSync(new URL(name, dir), 'utf8');
const stripImports = source => source.replace(/^import\s+\{[^}]+\}\s+from\s+['"][^'"]+['"];?\s*/gm, '');
const stripExports = source => source.replace(/^export\s+(?=(?:const|let|var|function|class)\b)/gm, '');
const wrap = (name, source, prelude = '', exports = '') => `(function(global){\n${prelude}\n${stripExports(stripImports(source))}\n${exports ? `global.${name}={${exports}};` : ''}\n})(window);\n`;

const bundle = [
  wrap('AgendaRecall', read('recall.js'), '', 'bindRecall,validRecall'),
  wrap('AgendaCore', read('core.js'), '', 'subjects,dayKey,date,add,days,nextClass,dueDate,priority,ordered,plan,studyPlan,recoveryProposal,applyRecoveryPlan,seed'),
  wrap('AgendaEnhancements', read('enhancements.js'), 'const {add,nextClass,dueDate,ordered,subjects}=global.AgendaCore;', 'stickerTypes,stickerSVG,carryCandidates,rescheduleTask,createEnhancements'),
  wrap('AgendaRecognition', read('recognition.js'), '', 'recognitionView,bindRecognition'),
  wrap('', read('app.js'), 'const {bindRecall,validRecall}=global.AgendaRecall;const {createEnhancements}=global.AgendaEnhancements;\nconst {recognitionView,bindRecognition}=global.AgendaRecognition;\nconst {subjects,dayKey,date,add,days,nextClass,dueDate,priority,ordered,plan,studyPlan,recoveryProposal,applyRecoveryPlan,seed}=global.AgendaCore;'),
].join('\n');
writeFileSync(new URL('local-bundle.js', dir), bundle);
