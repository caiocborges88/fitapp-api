import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {
    modelVersion,DURATION_TIERS,isWorkoutModel,createModelDay,proposeModelCycle,
    estimateRoutineMinutes,applySessionDurationTier,roleCandidates,principalComplete,enabledBlock
} from '../public/js/workout-models.js';
import {analyzeFullCycleCoverage} from '../public/js/full-cycle-coverage.js';
import {analyzeModelContract} from '../public/js/model-coverage.js';
import {executeForgePlan} from '../public/js/forge.js';
import {newExerciseSet,completedSets} from '../public/js/domain.js';

const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../public/js/dados.js',import.meta.url),'utf8'),ctx);
const catalogue=JSON.parse(JSON.stringify(ctx.window.dictionaryData));
globalThis.window={dictionaryData:catalogue};
const gym={environment:'academia',allEquipment:true};

test('receita v5 oferece 3 modelos × 3 perfis de tempo com geração determinística e cobertura completa',()=>{
    assert.equal(modelVersion,5);
    assert.equal(DURATION_TIERS.length,3);
    for(const method of ['abc_tradicional','abc_sinergista','full_body']){
        assert.equal(isWorkoutModel(method),true);
        const byTier={};
        for(const tier of ['40m','60m','full']){
            const workouts=executeForgePlan(method,[],{...gym,durationTier:tier});
            byTier[tier]=workouts;
            const full=analyzeFullCycleCoverage(workouts,catalogue,{...gym,includeOptional:tier!=='full'});
            assert.equal(full.complete,true,`${method} ${tier} deveria fechar cobertura`);
            assert.equal(full.covered,26);
            if(tier==='full')assert.equal(full.activeCovered,26);
            else assert.ok(full.activeCovered<26,`${method} ${tier} deveria manter complementos opcionais`);
            for(const day of ['A','B','C']){
                const blocks=workouts[day];
                assert.ok(blocks.every(b=>b.modelVersion===5&&Number.isInteger(b.tier)));
                const contract=analyzeModelContract(blocks,catalogue,{...gym,days:[day]});
                assert.equal(contract.pending.length,0);
            }
        }
        // Estimated minutes strictly increase from 40m -> 60m -> full across A+B+C.
        const totalMin=tier=>['A','B','C'].reduce((sum,day)=>sum+estimateRoutineMinutes(byTier[tier][day]).center,0);
        assert.ok(totalMin('40m')<totalMin('60m'),`${method}: 40m deve ser menor que 60m`);
        assert.ok(totalMin('60m')<totalMin('full'),`${method}: 60m deve ser menor que full`);
    }
});

test('ordem biomecânica corrigida: Sinergista A faz supino reto antes de tríceps e Tradicional C faz elevação pélvica antes das panturrilhas',()=>{
    const sinA=createModelDay('abc_sinergista','A',catalogue,{...gym,durationTier:'60m'}).filter(enabledBlock);
    const sinSlots=sinA.flatMap(b=>b.exercises.map(e=>e.slotId));
    assert.ok(sinSlots.indexOf('flat')<sinSlots.indexOf('overhead'));
    assert.ok(sinSlots.indexOf('flat')<sinSlots.indexOf('triceps'));

    const tradC=createModelDay('abc_tradicional','C',catalogue,{...gym,durationTier:'60m'}).filter(enabledBlock);
    const cSlots=tradC.flatMap(b=>b.exercises.map(e=>e.slotId));
    assert.ok(cSlots.indexOf('hip')<cSlots.indexOf('calf'));
    assert.ok(cSlots.indexOf('hip')<cSlots.indexOf('soleus'));
});

test('ajuste rápido na sessão para ~40 min reduz somente a sessão, mantém conclusão principal e preserva séries já registradas',()=>{
    const original=createModelDay('abc_tradicional','A',catalogue,{...gym,durationTier:'60m'});
    const before=JSON.stringify(original);
    const reduced=applySessionDurationTier(original,'40m');
    assert.equal(JSON.stringify(original),before);
    assert.ok(estimateRoutineMinutes(reduced).center<estimateRoutineMinutes(original).center);
    for(const block of reduced.filter(enabledBlock))for(const ex of block.exercises){
        ex.setsData=Array.from({length:ex.sets},()=>({...newExerciseSet(ex),checked:true}));
    }
    assert.equal(principalComplete(reduced),true);
    assert.ok(completedSets(reduced).length>0);
    // If a tier-2 exercise already has a checked set, reducing preserves it.
    const withChecked=structuredClone(original);
    const tier2=withChecked.find(b=>b.tier===2);
    tier2.exercises[0].setsData=[{...newExerciseSet(tier2.exercises[0]),checked:true}];
    const reducedKeep=applySessionDurationTier(withChecked,'40m');
    assert.equal(reducedKeep.find(b=>b.id===tier2.id).optional,undefined);
});

test('papéis expandidos aproveitam agachamentos, remadas, puxadas e roscas revisadas do catálogo',()=>{
    const squats=roleCandidates({slotId:'squat'},catalogue,gym),squatAlts=roleCandidates({slotId:'squatAlt'},catalogue,gym);
    assert.ok(squats.length>=4&&squatAlts.length>=3);
    assert.equal(squats.some(m=>squatAlts.some(a=>a.id===m.id)),false);
    const rows=roleCandidates({slotId:'row'},catalogue,gym),rowAlts=roleCandidates({slotId:'rowAlt'},catalogue,gym);
    assert.ok(rows.length>=3&&rowAlts.length>=3);
    assert.equal(rows.some(m=>rowAlts.some(a=>a.id===m.id)),false);
    assert.ok(roleCandidates({slotId:'pull'},catalogue,gym).length>=5);
    assert.ok(roleCandidates({slotId:'hammer'},catalogue,gym).length>=3);
    assert.ok(roleCandidates({slotId:'lowerChest'},catalogue,gym).some(m=>m.name==='Crossover Polia Alta'));
    assert.deepEqual(roleCandidates({slotId:'lumbar'},catalogue,gym).map(m=>m.name),['Extensão Lombar no Solo']);
});

test('proposta de rotação funciona no Full Body e respeita durationTier salvo',()=>{
    const workouts=executeForgePlan('full_body',[],{...gym,durationTier:'40m'});
    const plan={id:'fb1',schemaVersion:5,modelVersion:5,method:'full_body',durationTier:'40m',workouts};
    const proposal=proposeModelCycle(plan,catalogue,gym);
    assert.equal(proposal.durationTier,'40m');
    assert.ok(proposal.changed.length>10);
    assert.equal(analyzeFullCycleCoverage(proposal.workouts,catalogue,{...gym,includeOptional:true}).complete,true);
});
