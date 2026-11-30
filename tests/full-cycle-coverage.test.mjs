import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createModelDay,proposeModelCycle,reviewDue} from '../public/js/workout-models.js';
import {analyzeFullCycleCoverage,fullCycleFocus} from '../public/js/full-cycle-coverage.js';

const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../public/js/dados.js',import.meta.url),'utf8'),sandbox);
const catalogue=JSON.parse(JSON.stringify(sandbox.window.dictionaryData));
globalThis.window={dictionaryData:catalogue};
const gym={environment:'academia',allEquipment:true,durationTier:'full'};
const cycle=method=>Object.fromEntries(['A','B','C'].map(day=>[day,createModelDay(method,day,catalogue,gym)]));

test('os três ciclos no perfil completo cobrem as 26 ênfases e funções revisadas do catálogo',()=>{
    assert.equal(fullCycleFocus.length,26);
    for(const method of ['abc_tradicional','abc_sinergista','full_body']){
        const workouts=cycle(method),report=analyzeFullCycleCoverage(workouts,catalogue,gym);
        assert.equal(report.complete,true);assert.equal(report.covered,26);
        assert.equal(Object.values(workouts).flat().some(block=>block.exercises.some(ex=>ex.slotId==='lowerChest')),true);
        assert.equal(Object.values(workouts).flat().some(block=>block.exercises.some(ex=>ex.slotId==='lumbar')),true);
        assert.equal(Object.values(workouts).flat().some(block=>block.exercises.some(ex=>ex.slotId==='pelvic')),true);
        assert.equal(Object.values(workouts).flat().some(block=>block.exercises.some(ex=>ex.slotId==='stability')),true);
        assert.equal(workouts.C.find(block=>block.exercises.some(ex=>ex.slotId==='hip')).optional,undefined);
    }
});
test('lacuna, opcional e exclusão impedem declarar um ciclo completo',()=>{
    const workouts=cycle('abc_tradicional');
    workouts.A=workouts.A.filter(block=>block.exercises[0].slotId!=='lowerChest');
    assert.ok(analyzeFullCycleCoverage(workouts,catalogue,gym).missing.some(item=>item.id==='peitoral-inferior'));
    workouts.A=cycle('abc_tradicional').A;
    workouts.C.find(block=>block.exercises[0].slotId==='hip').optional=true;
    assert.ok(analyzeFullCycleCoverage(workouts,catalogue,gym).missing.some(item=>item.id==='gluteo-maximo'));
    const blocked=analyzeFullCycleCoverage(cycle('abc_tradicional'),catalogue,{...gym,blacklist:['Abdominal Infra no Solo']});
    assert.equal(blocked.complete,false);assert.ok(blocked.missing.some(item=>item.id==='core-retroversao'));
});
test('proposta troca somente por alternativas compatíveis e preserva a ficha de origem',()=>{
    const plan={id:'saved',schemaVersion:4,modelVersion:4,method:'abc_sinergista',workouts:cycle('abc_sinergista')};
    const before=JSON.stringify(plan),proposal=proposeModelCycle(plan,catalogue,gym);
    assert.equal(JSON.stringify(plan),before);assert.ok(proposal.changed.length>0);assert.ok(proposal.fixed.length>0);
    assert.equal(analyzeFullCycleCoverage(proposal.workouts,catalogue,gym).complete,true);
    assert.ok(proposal.fixed.some(item=>item.role==='pelvic'));
    assert.throws(()=>proposeModelCycle({...plan,modelVersion:99},catalogue,gym),/versão/);
    assert.throws(()=>proposeModelCycle(plan,catalogue,{...gym,blacklist:['Abdominal Infra no Solo']}),/requer/);
    const originals=new Set(Object.values(plan.workouts).flatMap(blocks=>blocks.flatMap(block=>block.exercises.map(ex=>ex.name))));
    const noAlternatives=catalogue.map(item=>({...item,selectable:originals.has(item.name)}));
    assert.throws(()=>proposeModelCycle(plan,noAlternatives,gym),/Não há exercícios alternativos/);
});
test('intervalo definido pelo usuário controla a proposta sem trocar plano automaticamente',()=>{
    const plan={method:'abc_tradicional',startDate:'2026-01-01T12:00:00Z',reviewIntervalDays:60};
    assert.equal(reviewDue(plan,Date.parse(plan.startDate)+59*86400000),false);
    assert.equal(reviewDue(plan,Date.parse(plan.startDate)+60*86400000),true);
    assert.equal(reviewDue({...plan,reviewedAt:'2026-03-01T12:00:00Z'},Date.parse('2026-03-02T12:00:00Z')),false);
    assert.equal(reviewDue({...plan,reviewIntervalDays:0},Date.parse(plan.startDate)+89*86400000),false);
});
