import {findMovement,availableInEnvironment} from './environment.js';
import {roleCandidates} from './workout-models.js';
import {reviewRoutine} from './routine-review.js';

// Reviewed primary emphases in the current catalogue. The composite
// "cadeia-posterior" tag is a movement pattern, not an additional muscle portion.
export const fullCycleFocus=[
    ['peitoral-clavicular','Peitoral · clavicular'],['peitoral-esternocostal','Peitoral · esternocostal'],['peitoral-inferior','Peitoral · inferior'],
    ['deltoide-anterior','Ombros · anterior'],['deltoide-lateral','Ombros · lateral'],['deltoide-posterior','Ombros · posterior'],
    ['triceps-longa','Tríceps · cabeça longa'],['triceps-lateral-medial','Tríceps · cabeças lateral e medial'],
    ['costas-latissimo','Costas · latíssimo'],['costas-remada','Costas · remada'],['eretores','Lombar · eretores'],
    ['biceps','Bíceps · braquial'],['braquial-antebraco','Braquial e antebraço'],
    ['quadriceps-vastos','Quadríceps · vastos'],['quadriceps-reto','Quadríceps · reto femoral'],
    ['isquiotibiais:dobrar-quadril','Posteriores · dobrar o quadril'],['isquiotibiais:flexao-joelho','Posteriores · flexionar o joelho'],['gluteo-maximo','Glúteos · máximo'],['gluteos-abdutores','Glúteos · abdutores'],['adutores','Quadril · adutores'],
    ['gastrocnemios','Panturrilhas · gastrocnêmios'],['soleo','Panturrilhas · sóleo'],
    ['core-flexao','Core · flexão'],['core-retroversao','Core · retroversão'],['core-estabilidade','Core · estabilização'],['core-obliquos','Core · oblíquos']
];

export function analyzeFullCycleCoverage(workouts,catalogue,options={}){
    const days=['A','B','C'];
    const available=days.every(day=>Array.isArray(workouts?.[day])&&workouts[day].length>0);
    const includeOptional=options.includeOptional===true;
    const focus=new Set(),activeFocus=new Set();
    const issues=[];
    if(available)for(const day of days){
        const blocks=workouts[day],review=reviewRoutine(blocks,catalogue,options);
        for(const issue of review)issues.push({day,...issue});
        for(const [bi,block] of blocks.entries()){
            const isActive=!block.optional||block.enabled===true;
            if(!includeOptional&&block.optional)continue;
            for(const [ei,exercise] of (block.exercises||[]).entries()){
                if(isActive&&review.some(issue=>issue.blockIndex===bi&&(issue.exerciseIndex==null||issue.exerciseIndex===ei)))continue;
                const movement=findMovement(catalogue,exercise.name);
                if(!movement||movement.selectable===false||!availableInEnvironment(movement,{...options,equipmentPolicy:block.equipmentPolicy||options.equipmentPolicy}))continue;
                if(exercise.slotId&&!roleCandidates(exercise,catalogue,options)?.some(item=>item.id===movement.id))continue;
                const tags=movement.classification?[...(movement.classification.emphasis||[]),...(movement.classification.functionFocus||[])]:(movement.muscleFocus||[]);
                for(const id of tags){
                    focus.add(id);focus.add(id+':'+movement.movementPattern);
                    if(!block.optional){activeFocus.add(id);activeFocus.add(id+':'+movement.movementPattern);}
                }
            }
        }
    }
    const missing=fullCycleFocus.filter(([id])=>!focus.has(id)).map(([id,label])=>({id,label}));
    const activeCovered=fullCycleFocus.filter(([id])=>activeFocus.has(id)).length;
    return {version:1,days:available?days:days.filter(day=>workouts?.[day]?.length),covered:fullCycleFocus.length-missing.length,activeCovered,total:fullCycleFocus.length,missing,issues,complete:available&&missing.length===0&&issues.length===0};
}
