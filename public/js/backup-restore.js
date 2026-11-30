import {SUPPORTED_MODEL_VERSIONS,SUPPORTED_SCHEMA_VERSIONS,mergeHistory,newId,normalizeRoutine,readJSON} from './domain.js';
import {routineForTemplate} from './editor-domain.js';

const validDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);

export function parseAndValidateBackup(rawText){
    if(typeof rawText!=='string'||!rawText.trim())return {ok:false,error:'Arquivo de backup vazio.'};
    if(rawText.length>8_000_000)return {ok:false,error:'Arquivo de backup muito grande para restauração local.'};
    let parsed;
    try{parsed=JSON.parse(rawText);}catch{return {ok:false,error:'O arquivo não contém um JSON válido.'};}
    if(!parsed||parsed.format!=='fitapp-backup'||parsed.version!==1){
        return {ok:false,error:'Formato de backup não reconhecido. Use um arquivo exportado pelo FitApp (versão 1).'};
    }
    const history=[];
    for(const item of Array.isArray(parsed.history)?parsed.history:[]){
        if(!item||!validDate(item.date)||typeof item.tipo!=='string'||!Array.isArray(item.data)||!item.data.length){
            return {ok:false,error:'Há registros de histórico inválidos neste backup.'};
        }
        history.push({...item,_id:item._id||newId()});
    }
    const templates=[];
    for(const tpl of Array.isArray(parsed.templates)?parsed.templates:[]){
        if(!tpl||typeof tpl.name!=='string'||!tpl.name.trim()||!Array.isArray(tpl.routine)){
            return {ok:false,error:'Há fichas pessoais inválidas neste backup.'};
        }
        try{
            const clean=routineForTemplate(tpl.routine,{validatePairs:true});
            templates.push({id:String(tpl.id||newId()),name:tpl.name.trim().slice(0,120),routine:clean,revision:(Number(tpl.revision)||0)+1,updatedAt:Date.now()});
        }catch(error){
            return {ok:false,error:`Ficha "${tpl.name}": ${error.message}`};
        }
    }
    let plan=null;
    if(parsed.plan){
        const p=parsed.plan;
        if(p.schemaVersion!=null&&!SUPPORTED_SCHEMA_VERSIONS.includes(p.schemaVersion)){
            return {ok:false,error:'O plano deste backup exige uma versão mais recente do FitApp.'};
        }
        if(p.modelVersion!=null&&!SUPPORTED_MODEL_VERSIONS.includes(p.modelVersion)){
            return {ok:false,error:'A receita deste backup exige uma versão mais recente do FitApp.'};
        }
        if(!p.workouts||typeof p.workouts!=='object'){
            return {ok:false,error:'O plano salvo no backup está incompleto.'};
        }
        const workouts={};
        for(const [day,blocks]of Object.entries(p.workouts)){
            if(!Array.isArray(blocks)||!blocks.length)continue;
            try{workouts[day]=routineForTemplate(normalizeRoutine(blocks),{validatePairs:true});}
            catch(error){return {ok:false,error:`Plano dia ${day}: ${error.message}`};}
        }
        if(!Object.keys(workouts).length)return {ok:false,error:'O plano do backup não contém dias válidos.'};
        plan={...p,id:p.id||newId(),workouts,revision:(Number(p.revision)||0)+1,updatedAt:Date.now()};
    }
    const blacklist=Array.isArray(parsed.preferences?.blacklist)?parsed.preferences.blacklist.filter(v=>typeof v==='string'):[];
    return {
        ok:true,
        summary:{
            exportedAt:parsed.exportedAt||null,
            historyCount:history.length,
            templatesCount:templates.length,
            hasPlan:Boolean(plan),
            planName:plan?.name||plan?.method||null,
            blacklistCount:blacklist.length
        },
        data:{
            history,templates,plan,
            blacklist,
            preferences:parsed.preferences||{},
            campaignCount:Math.max(0,Number(parsed.campaignCount)||0)
        }
    };
}

export function applyRestoredBackup(store,validated,{uid=store.uid}={}){
    if(!validated?.ok)throw new Error(validated?.error||'Backup inválido.');
    const {history,templates,plan,blacklist,preferences,campaignCount}=validated.data;
    const existingHistory=readJSON(store.get('fitapp_week_log'),[]);
    const deleted=new Set(readJSON(store.get('fitapp_deleted_sessions'),[]));
    const mergedHistory=mergeHistory(existingHistory,history.map(item=>({...item,userId:uid||item.userId,_sync:item._sync||'pending'}))).filter(item=>!deleted.has(item._id));

    const existingTemplates=readJSON(store.get('fitapp_custom_workouts'),[]);
    const byId=new Map(existingTemplates.map(item=>[String(item.id),item]));
    for(const item of templates)byId.set(String(item.id),item);
    const mergedTemplates=[...byId.values()];

    const entries=[
        ['fitapp_week_log',JSON.stringify(mergedHistory)],
        ['fitapp_custom_workouts',JSON.stringify(mergedTemplates)],
        ['fitapp_blacklist',JSON.stringify([...new Set([...readJSON(store.get('fitapp_blacklist'),[]),...blacklist])])]
    ];
    if(plan){
        entries.push(['fitapp_campaign_data',JSON.stringify(plan)]);
        if(plan.method)entries.push(['fitapp_main_method',plan.method]);
        if(plan.profile)entries.push(['fitapp_profile',plan.profile]);
        if(plan.level)entries.push(['fitapp_level',plan.level]);
        entries.push(['fitapp_campaign_count',String(campaignCount)]);
    }else if(preferences.method){
        entries.push(['fitapp_main_method',preferences.method]);
    }
    store.setMany(entries);
    return {historyCount:mergedHistory.length,templatesCount:mergedTemplates.length,planRestored:Boolean(plan)};
}
