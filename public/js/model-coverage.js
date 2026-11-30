import {SUPPORTED_MODEL_VERSIONS,isWorkoutModel,roleCandidates,modelLabel,modelDayRoles} from './workout-models.js';
import {findMovement,availableInEnvironment} from './environment.js';

// A contract describes the existing recipe. It does not add exercises or infer activation.
const labels={incline:'Peitoral · empurrar inclinado',flat:'Peitoral · empurrar horizontal',lowerChest:'Peitoral · empurrar declinado/polia alta',chest:'Peitoral · adução horizontal',press:'Ombros · desenvolvimento',lateral:'Ombros · elevação lateral',overhead:'Tríceps · extensão acima da cabeça',triceps:'Tríceps · extensão no pulley',flexion:'Core · flexão do tronco',pelvic:'Core · retroversão da pelve',stability:'Core · estabilização anterior',pull:'Costas · puxada vertical',row:'Costas · remada',rowAlt:'Costas · variação de remada',posterior:'Ombros · posterior',curl:'Bíceps · rosca supinada',hammer:'Braquial/antebraço · rosca neutra/pronada',lumbar:'Lombar · extensão do tronco',side:'Core · prancha lateral por lado',squat:'Quadríceps · composto',squatAlt:'Quadríceps · variação composta',hinge:'Posteriores · dobrar o quadril',extension:'Quadríceps · extensão de joelho',knee:'Posteriores · flexão de joelho',adduction:'Quadril · adução',abduction:'Quadril · abdução',calf:'Panturrilhas · joelhos estendidos',soleus:'Panturrilhas · joelhos flexionados',hip:'Glúteos · elevação pélvica'};
const main={A:['incline','chest','press','lateral','overhead','flexion'],B:['pull','row','posterior','curl','hammer','side'],C:['squat','hinge','extension','knee','adduction','abduction','calf','soleus']};
export const contractVersion=4;
export function analyzeModelContract(routine,catalogue,options={}){
    const models=[...new Set(routine.map(block=>block.modelId).filter(Boolean))];
    if(models.length!==1||!isWorkoutModel(models[0])||routine.some(block=>block.modelVersion&&!SUPPORTED_MODEL_VERSIONS.includes(block.modelVersion)))return null;
    const method=models[0],explicitDay=block=>block.day||(/^[ABC]-/.test(block.roleId||'')?block.roleId[0]:null);
    const scope=[...new Set([...(options.days||[]),...routine.map(explicitDay)].filter(Boolean))];
    const dayOf=block=>explicitDay(block)||(scope.length===1?scope[0]:null);
    const days=['A','B','C'].filter(day=>options.days?.includes(day)||routine.some(block=>dayOf(block)===day));
    const routineVersion=Math.max(0,...routine.map(block=>block.modelVersion||0));
    const requirements=days.flatMap(day=>{
        const dayBlocks=routine.filter(block=>dayOf(block)===day);
        const version=Math.max(0,...dayBlocks.map(block=>block.modelVersion||0))||routineVersion;
        if(version>=5){
            const inferredTier=options.durationTier||(dayBlocks.some(b=>b.tier===3&&!b.optional)?'full':dayBlocks.some(b=>b.tier===2&&b.optional)?'40m':'60m');
            const {principal,optional}=modelDayRoles(method,day,inferredTier);
            const allEntries=dayBlocks.flatMap(block=>(block.exercises||[]).map(ex=>({block,ex})));
            return [...principal,...optional].map(role=>{
                const entries=allEntries.filter(({ex})=>ex.slotId===role);
                const candidates=roleCandidates({slotId:role},catalogue,{environment:'academia'})||[];
                const reviewed=allEntries.filter(({ex})=>candidates.some(m=>m.name===(findMovement(catalogue,ex.name)?.name||ex.name)));
                const ready=reviewed.filter(({block,ex})=>!ex.needsReview&&availableInEnvironment(findMovement(catalogue,ex.name),{...options,equipmentPolicy:block.equipmentPolicy||options.equipmentPolicy}));
                const isOptional=optional.includes(role);
                const primary=ready.some(({block})=>!block.optional);
                const status=primary?'principal':ready.length?'optional':entries.length||reviewed.length?'unknown':'missing';
                return {day,role,label:labels[role]||role,expected:isOptional?'optional':'principal',status,
                    enabled:ready.some(({block})=>!block.optional||block.enabled===true),
                    needsAttention:!isOptional&&!primary};
            });
        }
        const revised=day==='A'&&version>=3;
        const complete=version>=4;
        const principal=[...main[day],...(revised?['flat','triceps']:method==='abc_sinergista'&&day==='A'?['triceps']:[]),...(complete&&day==='A'?['lowerChest']:[]),...(complete&&day==='B'?['lumbar','pelvic','stability']:[]),...((method==='abc_sinergista'||complete)&&day==='C'?['hip']:[])];
        const optional=method==='abc_tradicional'?(day==='A'&&!revised?['triceps']:day==='C'&&!complete?['hip']:[]):[];
        return [...principal,...optional].map(role=>{
            const allEntries=dayBlocks.flatMap(block=>(block.exercises||[]).map(ex=>({block,ex})));
            const entries=allEntries.filter(({ex})=>ex.slotId===role);
            const candidates=roleCandidates({slotId:role},catalogue,{environment:'academia'})||[];
            const reviewed=allEntries.filter(({ex})=>candidates.some(m=>m.name===(findMovement(catalogue,ex.name)?.name||ex.name)));
            const ready=reviewed.filter(({block,ex})=>!ex.needsReview&&availableInEnvironment(findMovement(catalogue,ex.name),{...options,equipmentPolicy:block.equipmentPolicy||options.equipmentPolicy}));
            const isOptional=optional.includes(role);
            const primary=ready.some(({block})=>!block.optional);
            const status=primary?'principal':ready.length?'optional':entries.length||reviewed.length?'unknown':'missing';
            return {day,role,label:labels[role],expected:isOptional?'optional':'principal',status,
                enabled:ready.some(({block})=>!block.optional||block.enabled===true),
                needsAttention:!isOptional&&!primary};
        });
    });
    const maxVersion=Math.max(0,...routine.map(block=>block.modelVersion||0));
    return {version:maxVersion>=5?contractVersion:maxVersion>=4?3:maxVersion>=3?2:1,method,label:modelLabel(method),days,requirements,
        pending:requirements.filter(item=>item.needsAttention),
        limits:['Trapézio superior e inferior: sem ênfase principal revisada no catálogo; não há promessa de cobertura dessas regiões.',maxVersion>=4?'O ciclo organiza até 26 ênfases e funções revisadas por camadas de tempo. A contagem descreve movimentos previstos, não ativação isolada nem dose muscular.':'Outras funções de core e subdivisões do catálogo não são exigências automáticas deste modelo.','Participações secundárias não revisadas permanecem sem avaliação; não equivalem a séries de ênfase principal.']};
}
