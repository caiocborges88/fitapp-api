import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {parseAndValidateBackup,applyRestoredBackup} from '../public/js/backup-restore.js';
import {executeForgePlan} from '../public/js/forge.js';

const ctx={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../public/js/dados.js',import.meta.url),'utf8'),ctx);
globalThis.window={dictionaryData:JSON.parse(JSON.stringify(ctx.window.dictionaryData))};

function memStore(initial={}){
    const map=new Map(Object.entries(initial));
    return {
        uid:'user-a',
        get:k=>map.get(k)??null,
        set:(k,v)=>map.set(k,String(v)),
        setMany:entries=>{for(const [k,v] of entries)map.set(k,String(v));}
    };
}

test('validador rejeita JSON inválido, formato desconhecido e versões futuras',()=>{
    assert.equal(parseAndValidateBackup('{').ok,false);
    assert.equal(parseAndValidateBackup(JSON.stringify({format:'other',version:1})).ok,false);
    assert.equal(parseAndValidateBackup(JSON.stringify({format:'fitapp-backup',version:1,plan:{schemaVersion:99,workouts:{A:[]}}})).ok,false);
});

test('restauração valida e mescla histórico, fichas e plano sem apagar registros locais existentes',()=>{
    const workouts=executeForgePlan('full_body',[],{environment:'academia',allEquipment:true,durationTier:'40m'});
    const backup={
        format:'fitapp-backup',version:1,exportedAt:'2026-11-30T15:00:00Z',
        history:[{_id:'s1',date:'2026-11-29',tipo:'A',data:[{exercise:'Leg Press 45º',set:1,kg:100,reps:10}]}],
        templates:[{id:'t1',name:'Ficha extra',routine:[{title:'Bloco',type:'traditional',exercises:[{name:'Supino Reto com Halteres',sets:3,target:'10 rep'}]}]}],
        plan:{id:'p1',schemaVersion:5,modelVersion:5,method:'full_body',durationTier:'40m',workouts},
        preferences:{blacklist:['Burpees']},
        campaignCount:3
    };
    const validated=parseAndValidateBackup(JSON.stringify(backup));
    assert.equal(validated.ok,true);
    assert.equal(validated.summary.historyCount,1);
    assert.equal(validated.summary.templatesCount,1);
    assert.equal(validated.summary.hasPlan,true);

    const store=memStore({
        fitapp_week_log:JSON.stringify([{_id:'local-old',date:'2026-11-20',tipo:'B',data:[{exercise:'RDL com Barra',set:1,kg:60,reps:8}]}]),
        fitapp_custom_workouts:JSON.stringify([{id:'local-tpl',name:'Minha ficha',routine:[]}])
    });
    const applied=applyRestoredBackup(store,validated);
    assert.equal(applied.historyCount,2);
    assert.equal(applied.templatesCount,2);
    assert.equal(applied.planRestored,true);
    assert.equal(store.get('fitapp_main_method'),'full_body');
    assert.equal(JSON.parse(store.get('fitapp_campaign_data')).durationTier,'40m');
});
