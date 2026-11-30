import {SUPPORTED_MODEL_VERSIONS,SUPPORTED_SCHEMA_VERSIONS,newId,normalizeRoutine} from './domain.js';
import {availableInEnvironment,findMovement} from './environment.js';
import {withExecution} from './execution-contract.js';

export {SUPPORTED_MODEL_VERSIONS,SUPPORTED_SCHEMA_VERSIONS};
// Recipes are versioned prescriptions. Saved workouts are snapshots, never regenerated on open.
export const modelVersion=5;
export const DURATION_TIERS=Object.freeze([
    {id:'40m',maxTier:1,label:'Enxuto · ~40 min',shortLabel:'~40 min',summary:'Base essencial com compostos e descansos preservados; complementos ficam opcionais.'},
    {id:'60m',maxTier:2,label:'Padrão · ~50–60 min',shortLabel:'~50–60 min',summary:'Equilíbrio entre cobertura muscular e duração de academia; extras ficam opcionais.'},
    {id:'full',maxTier:3,label:'Completo · ~65–75 min',shortLabel:'~65–75 min',summary:'Todas as 26 ênfases revisadas ativas como principais ao longo do ciclo.'}
]);
export const normalizeDurationTier=value=>DURATION_TIERS.some(item=>item.id===value)?value:'60m';
export const durationTierInfo=value=>DURATION_TIERS.find(item=>item.id===normalizeDurationTier(value));
export const durationTierMax=value=>durationTierInfo(value).maxTier;
export const isWorkoutModel=method=>['abc_tradicional','abc_sinergista','full_body'].includes(method);
export const modelLabel=method=>method==='abc_sinergista'?'ABC sinergista':method==='full_body'?'Full Body (A/B/C)':'ABC tradicional';
export const enabledBlock=block=>!block.optional||block.enabled===true;
const roles={
    incline:['Supino Inclinado com Halteres','Supino Inclinado com Barra','Supino Inclinado na Máquina'],
    flat:['Supino Reto com Halteres','Supino Reto com Barra','Supino Reto na Máquina'],
    lowerChest:['Crossover Polia Alta','Supino Declinado com Halteres','Supino Declinado com Barra'],
    chest:['Voador (Peck Deck)','Crucifixo Reto com Halteres','Crossover Polia Média'],
    press:['Desenvolvimento com Halteres','Desenvolvimento na Máquina','Desenvolvimento Militar com Barra'],
    lateral:['Elevação Lateral com Halteres','Elevação Lateral no Cabo'],
    overhead:['Tríceps Francês no Cabo','Tríceps Francês com Halter','Tríceps Testa com Barra W','Tríceps Testa com Halteres'],
    triceps:['Tríceps Pulley (Barra Reta/V)','Tríceps Corda no Cabo','Tríceps Máquina / Dip Machine'],
    flexion:['Abdominal na Máquina','Abdominal Supra no Solo','Abdominal Supra com Halter'],
    pelvic:['Abdominal Infra no Solo'],
    stability:['Prancha Isométrica Frontal'],
    pull:['Puxada Alta Neutra','Puxada Alta (Pegada Aberta)','Puxada Alta Supinada','Puxada Alta na Máquina','Barra Fixa Pronada (Pull-up)','Barra Fixa Supinada (Chin-up)'],
    row:['Remada Máquina Apoiada no Peito','Remada Curvada com Barra','Remada Cavalinho (T-Bar)'],
    rowAlt:['Remada Baixa no Cabo (Triângulo)','Remada Unilateral (Serrote)','Remada Bilateral Curvada com Halteres'],
    posterior:['Crucifixo Invertido na Máquina (Peck Deck)','Crucifixo Invertido com Halteres','Face Pull no Cabo'],
    curl:['Rosca Direta com Barra','Rosca Alternada com Halteres','Rosca no Cabo (Polia Baixa)','Rosca Scott na Máquina','Rosca Scott com Barra'],
    hammer:['Rosca Martelo com Halteres','Rosca Inversa no Cabo','Rosca Inversa com Barra','Rosca Inversa com Halteres'],
    side:['Prancha Isométrica Lateral'],
    lumbar:['Extensão Lombar no Solo'],
    squat:['Leg Press 45º','Leg Press Horizontal','Agachamento no Smith','Agachamento com Barra nas Costas'],
    squatAlt:['Hack Machine','Agachamento Goblet com Halter','Agachamento Búlgaro com Halteres'],
    hinge:['RDL com Barra','RDL com Halteres'],
    extension:['Cadeira Extensora'],
    knee:['Cadeira Flexora (Sentado)','Mesa Flexora (Deitado)'],
    adduction:['Cadeira Adutora','Adução de Quadril Deitado de Lado'],
    abduction:['Cadeira Abdutora','Abdução de Quadril Deitado de Lado'],
    calf:['Panturrilha em Pé na Máquina','Panturrilha em Pé no Smith','Panturrilha no Leg Press'],
    soleus:['Panturrilha Sentado (Máquina)','Elevação de Panturrilhas Sentado com Halteres'],
    hip:['Elevação Pélvica na Máquina','Elevação Pélvica com Barra']
};
const ex=(role,sets,target)=>({role,sets,target});
const single=(role,sets,target,restSeconds,tier=1)=>({type:'traditional',restSeconds,tier,items:[ex(role,sets,target)]});
const pair=(title,rounds,restSeconds,left,right,tier=1)=>({title,type:'superset',restSeconds,tier,items:[ex(left[0],rounds,left[1]),ex(right[0],rounds,right[1])]});
function recipeBlocks(method,day,durationTier='60m'){
    const compact=normalizeDurationTier(durationTier)==='40m';
    if(method==='abc_tradicional'){
        if(day==='A')return [
            single('incline',3,'8–12 rep',120,1),single('flat',2,'8–12 rep',120,1),single('chest',2,'10–15 rep',90,2),
            single('press',2,'8–12 rep',120,1),single('lateral',2,'12–20 rep',75,1),single('overhead',2,'10–15 rep',90,1),
            single('triceps',2,'10–15 rep',90,2),single('flexion',2,'12–15 rep',75,1),single('lowerChest',2,'10–15 rep',90,3)
        ];
        if(day==='B')return [
            single('pull',3,'8–12 rep',120,1),single('row',3,'8–12 rep',120,1),single('rowAlt',2,'10–12 rep',120,2),
            single('posterior',2,'12–15 rep',90,1),single('curl',2,'10–15 rep',90,1),single('hammer',2,'10–15 rep',90,2),
            single('side',4,'20–30 seg por lado',75,1),single('lumbar',2,'12–15 rep',90,3),single('pelvic',2,'12–15 rep',75,3),single('stability',2,'20–30 seg',75,3)
        ];
        if(day==='C')return [
            single('squat',3,'10–12 rep',150,1),single('hinge',3,'8–10 rep',150,1),single('hip',2,'10–15 rep',120,1),
            single('extension',2,'10–15 rep',90,1),single('knee',2,'10–15 rep',90,1),single('calf',2,'12–20 rep',90,1),
            single('soleus',2,'12–20 rep',90,2),single('adduction',2,'12–20 rep',75,3),single('abduction',2,'12–20 rep',75,3)
        ];
    }
    if(method==='abc_sinergista'){
        if(day==='A')return [
            single('flat',2,'8–12 rep',120,1),
            pair('Peito → tríceps',3,120,['incline','8–12 rep'],['overhead','10–15 rep'],1),
            ...(compact?[single('press',2,'8–12 rep',120,1),single('triceps',2,'10–15 rep',90,2)]:[pair('Ombros → tríceps',2,120,['press','8–12 rep'],['triceps','10–15 rep'],1)]),
            single('chest',2,'10–15 rep',90,2),single('lateral',2,'12–20 rep',75,1),single('flexion',2,'12–15 rep',75,1),single('lowerChest',2,'10–15 rep',90,3)
        ];
        if(day==='B')return [
            pair('Puxada → bíceps',3,120,['pull','8–12 rep'],['curl','10–15 rep'],1),
            pair('Remada → deltoide posterior',3,120,['row','8–12 rep'],['posterior','12–15 rep'],1),
            single('rowAlt',2,'10–12 rep',120,2),single('hammer',2,'10–15 rep',90,2),
            single('side',4,'20–30 seg por lado',75,1),single('lumbar',2,'12–15 rep',90,3),single('pelvic',2,'12–15 rep',75,3),single('stability',2,'20–30 seg',75,3)
        ];
        if(day==='C')return [
            pair('Pernas → glúteos',3,150,['squat','10–12 rep'],['hip','10–15 rep'],1),
            single('hinge',3,'8–10 rep',150,1),single('extension',2,'10–15 rep',90,1),single('knee',2,'10–15 rep',90,1),
            ...(compact?[single('calf',2,'12–20 rep',90,1),single('soleus',2,'12–20 rep',90,2)]:[pair('Panturrilhas: joelhos estendidos → flexionados',2,90,['calf','12–20 rep'],['soleus','12–20 rep'],1)]),
            single('adduction',2,'12–20 rep',75,3),single('abduction',2,'12–20 rep',75,3)
        ];
    }
    if(method==='full_body'){
        if(day==='A')return [
            single('squat',3,'8–12 rep',150,1),single('flat',3,'8–12 rep',120,1),single('pull',3,'8–12 rep',120,1),
            single('knee',2,'10–15 rep',90,1),single('flexion',2,'12–15 rep',75,1),
            single('lateral',2,'12–20 rep',75,2),single('curl',2,'10–15 rep',90,2),
            single('calf',2,'12–20 rep',90,3)
        ];
        if(day==='B')return [
            single('hinge',3,'8–10 rep',150,1),single('incline',3,'8–12 rep',120,1),single('row',3,'8–12 rep',120,1),
            single('extension',2,'10–15 rep',90,1),single('side',4,'20–30 seg por lado',75,1),
            single('press',2,'8–12 rep',120,2),single('triceps',2,'10–15 rep',90,2),
            single('abduction',2,'12–20 rep',75,3),single('stability',2,'20–30 seg',75,3)
        ];
        if(day==='C')return [
            single('hip',3,'10–15 rep',120,1),single('squatAlt',2,'10–12 rep',150,1),single('chest',3,'10–15 rep',90,1),
            single('rowAlt',3,'8–12 rep',120,1),single('calf',2,'12–20 rep',90,1),
            single('posterior',2,'12–15 rep',90,2),single('overhead',2,'10–15 rep',90,2),single('hammer',2,'10–15 rep',90,2),
            single('soleus',2,'12–20 rep',90,3),single('adduction',2,'12–20 rep',75,3),single('pelvic',2,'12–15 rep',75,3),
            single('lowerChest',2,'10–15 rep',90,3),single('lumbar',2,'12–15 rep',90,3)
        ];
    }
    return null;
}
function averageExecSeconds(ex){
    if(ex.measurementType==='duration'){
        const nums=(String(ex.target||'').match(/\d+/g)||[]).map(Number).filter(Number.isFinite);
        const raw=nums.length>=2?(nums[0]+nums[1])/2:nums[0]||30;
        return /\bmin/i.test(String(ex.target||''))?raw*60:raw;
    }
    return 45;
}
export function estimateRoutineMinutes(routine){
    const active=(routine||[]).filter(enabledBlock);
    let totalSeconds=0,activeExercises=0,activeSets=0;
    for(const block of active){
        const exercises=block.exercises||[],rest=Number(block.restSeconds)||90;
        if(!exercises.length)continue;
        activeExercises+=exercises.length;
        if(block.type==='superset'&&exercises.length===2){
            const rounds=Math.max(1,Number(exercises[0].sets)||1);
            activeSets+=exercises.reduce((sum,item)=>sum+(Number(item.sets)||0),0);
            const workPerRound=averageExecSeconds(exercises[0])+averageExecSeconds(exercises[1])+15;
            totalSeconds+=rounds*workPerRound+Math.max(0,rounds-1)*rest+120;
        }else{
            for(const item of exercises){
                const sets=Math.max(1,Number(item.sets)||1),exec=averageExecSeconds(item);
                activeSets+=sets;
                const restCount=item.sideMode==='alternating'?Math.max(0,Math.ceil(sets/2)-1):Math.max(0,sets-1);
                totalSeconds+=sets*exec+restCount*rest+90;
            }
        }
    }
    const center=activeExercises?Math.round(totalSeconds/60):0;
    return {min:center?Math.max(10,center-4):0,max:center?center+5:0,center,activeBlocks:active.length,activeExercises,activeSets};
}
export function formatEstimatedMinutes(routine){
    const est=estimateRoutineMinutes(routine);
    return est.center?`~${est.min}–${est.max} min`:'';
}
export function applySessionDurationTier(routine,durationTier='40m'){
    const maxTier=durationTierMax(durationTier);
    return (routine||[]).map(block=>{
        if(block.tier==null)return block;
        const registered=block.exercises?.some(item=>item.setsData?.some(set=>set.checked));
        if(Number(block.tier)<=maxTier)return {...block,optional:false,enabled:undefined};
        if(registered)return block;
        return {...block,optional:true,enabled:false};
    });
}
export function modelDescription(method,durationTier='60m'){
    const tier=durationTierInfo(durationTier);
    if(method==='full_body')return `${modelLabel(method)} (${tier.shortLabel}) · corpo inteiro em 3 sessões alternadas (A → B → C), ideal para 2–3× por semana. ${tier.summary} A duração exibida é uma estimativa operacional baseada nas séries e pausas configuradas, não um tempo garantido.`;
    return `${modelLabel(method)} (${tier.shortLabel}) · exercícios definidos, séries e descanso por bloco. ${tier.summary} Core distribuído em A e B; adutora e abdutora no dia C. A duração exibida é uma estimativa operacional baseada nas séries e pausas configuradas, não um tempo garantido.`;
}
export function roleCandidates(exercise,catalogue,options={}){
    const names=roles[exercise.slotId];
    if(!names)return null;
    return names.map(name=>findMovement(catalogue,name)).filter(item=>item&&item.selectable!==false&&availableInEnvironment(item,options));
}
export function modelDayRoles(method,day,durationTier='60m'){
    const maxTier=durationTierMax(durationTier),recipe=recipeBlocks(method,day,durationTier);
    if(!recipe)return {principal:[],optional:[]};
    const principal=[],optional=[];
    for(const block of recipe)for(const item of block.items)(block.tier>maxTier?optional:principal).push(item.role);
    return {principal,optional};
}
export function createModelDay(method,day,catalogue,options={}){
    const durationTier=normalizeDurationTier(options.durationTier);
    const maxTier=durationTierMax(durationTier);
    const recipe=recipeBlocks(method,day,durationTier);
    if(!recipe)throw new Error('Selecione um dia válido do modelo escolhido.');
    const missing=[];
    const blocks=recipe.map((block,index)=>{
        const optional=block.tier>maxTier;
        const exercises=block.items.map(item=>{
            const requested=roles[item.role].map(name=>findMovement(catalogue,name)).filter(Boolean);
            const compatible=options.proposal?requested.filter(movement=>movement.selectable!==false&&availableInEnvironment(movement,options)):requested;
            const previous=options.previous?.[day]?.[item.role];
            const movement=options.proposal?(compatible.find(candidate=>candidate.name!==previous)||compatible[0]):requested[0];
            if(!movement||(!optional&&!availableInEnvironment(movement,options)))missing.push(roles[item.role][0]);
            const exercise={id:newId(),slotId:item.role,name:movement?.name||roles[item.role][0],sets:item.sets,target:item.target,
                ...(item.role==='side'?{measurementType:'duration',sideMode:'alternating'}:{})};
            return movement?.executionProfile?withExecution(exercise,movement):exercise;
        });
        return {id:newId(),modelId:method,modelVersion,tier:block.tier,roleId:`${day}-${index+1}`,title:block.title||exercises[0].name,type:block.type,restSeconds:block.restSeconds,
            ...(optional?{optional:true,enabled:false}:{}),exercises};
    });
    if(missing.length)throw new Error('A ficha definida requer: '+missing.join('; ')+'. Revise os recursos ou as exclusões; nenhum exercício foi substituído automaticamente.');
    return normalizeRoutine(blocks);
}
export function proposeModelCycle(plan,catalogue,options={}){
    if(!isWorkoutModel(plan?.method)||!SUPPORTED_MODEL_VERSIONS.includes(plan.modelVersion)||(plan.schemaVersion!=null&&!SUPPORTED_SCHEMA_VERSIONS.includes(plan.schemaVersion)))throw new Error('Este plano não pode ser trocado nesta versão do aplicativo. Seus dados foram preservados.');
    if(!['A','B','C'].every(day=>Array.isArray(plan.workouts?.[day])&&plan.workouts[day].length))throw new Error('Revise os três dias do plano antes de propor uma troca.');
    const durationTier=normalizeDurationTier(options.durationTier||plan.durationTier||(plan.modelVersion===4?'full':'60m'));
    const previous=Object.fromEntries(['A','B','C'].map(day=>[day,Object.fromEntries(plan.workouts[day].flatMap(block=>(block.exercises||[]).filter(ex=>ex.slotId).map(ex=>[ex.slotId,ex.name])))]));
    const workouts=Object.fromEntries(['A','B','C'].map(day=>[day,createModelDay(plan.method,day,catalogue,{...options,durationTier,proposal:true,previous})]));
    const changes=Object.entries(workouts).flatMap(([day,blocks])=>blocks.flatMap(block=>block.exercises.map(ex=>({day,role:ex.slotId,from:previous[day][ex.slotId]||null,to:ex.name}))));
    if(!changes.some(item=>item.from!==item.to))throw new Error('Não há exercícios alternativos compatíveis com os recursos e exclusões atuais. Seu plano foi preservado.');
    return {workouts,durationTier,changes,changed:changes.filter(item=>item.from!==item.to),fixed:changes.filter(item=>item.from===item.to)};
}
export function nextModelDay(plan,history,pending=[]){
    const last=[...history,...pending.filter(item=>item._action!=='delete')].filter(item=>item.campaignId===plan?.id&&['A','B','C'].includes(item.tipo)).sort((a,b)=>(a.createdAt||0)-(b.createdAt||0)).at(-1);
    return last?({A:'B',B:'C',C:'A'})[last.tipo]:'A';
}
export function reviewDue(plan,now=Date.now()){
    if(!isWorkoutModel(plan?.method))return false;
    const from=Date.parse(plan.reviewedAt||plan.startDate);
    const interval=Number.isInteger(plan.reviewIntervalDays)&&plan.reviewIntervalDays>=1&&plan.reviewIntervalDays<=3650?plan.reviewIntervalDays:90;
    return Number.isFinite(from)&&now>=from+interval*86400000;
}
export function principalComplete(routine){
    const exercises=routine.filter(block=>!block.optional).flatMap(block=>block.exercises);
    return exercises.length>0&&exercises.every(ex=>Array.from({length:ex.sets},(_,i)=>ex.setsData?.[i]?.checked).every(Boolean));
}
