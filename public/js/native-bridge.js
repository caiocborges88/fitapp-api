import {state} from './state.js';
import {showConfirm} from './dialogs.js';

const cap=()=>typeof window!=='undefined'?window.Capacitor:null;
const plugin=name=>cap()?.Plugins?.[name]||null;
const reducedMotion=()=>typeof document!=='undefined'&&(
    document.documentElement.dataset.effects==='reduced'
    ||Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
);

export const isNative=()=>Boolean(cap()?.isNativePlatform?.());

export async function hapticLight(){
    if(!isNative()||reducedMotion())return;
    try{await plugin('Haptics')?.impact?.({style:'LIGHT'});}catch{}
}

export async function hapticSuccess(){
    if(!isNative()||reducedMotion())return;
    try{await plugin('Haptics')?.notification?.({type:'SUCCESS'});}catch{}
}

export async function shareJsonFile(filename,content){
    if(!isNative())return false;
    const Filesystem=plugin('Filesystem'),Share=plugin('Share');
    if(!Filesystem||!Share)return false;
    try{
        await Filesystem.writeFile({path:filename,data:content,directory:'CACHE',encoding:'utf8'});
        const {uri}=await Filesystem.getUri({path:filename,directory:'CACHE'});
        await Share.share({title:filename,url:uri,dialogTitle:'Exportar dados do FitApp'});
        return true;
    }catch(error){
        console.error('Native share failed:',error);
        return false;
    }
}

let backRegistered=false;
export function setupNativeBridge(){
    if(typeof window!=='undefined')window.FitNative={isNative,hapticLight,hapticSuccess,shareJsonFile};
    if(!isNative()||backRegistered)return;
    const App=plugin('App');
    if(!App?.addListener)return;
    backRegistered=true;
    App.addListener('backButton',async()=>{
        const openDialog=[...document.querySelectorAll('dialog[open]')].at(-1);
        if(openDialog){
            const cancelBtn=openDialog.querySelector('[data-dialog-action="cancel"]');
            if(cancelBtn)cancelBtn.click();else openDialog.close();
            return;
        }
        const openOverlay=[...document.querySelectorAll('.swap-modal-overlay,.pack-modal')].filter(el=>getComputedStyle(el).display!=='none').at(-1);
        if(openOverlay){openOverlay.style.display='none';return;}
        if(document.body.classList.contains('preview-active')){
            window.FitApp?.cancelWorkoutPreview?.();
            return;
        }
        if(state.isWorkoutActive){
            const minimize=await showConfirm({
                title:'Treino em andamento',
                message:'Seu progresso está salvo neste dispositivo. Deseja minimizar o FitApp?',
                confirmLabel:'Minimizar',
                cancelLabel:'Continuar treino'
            });
            if(minimize)App.minimizeApp?.();
            return;
        }
        const activeTab=document.querySelector('.tab-content.active')?.id;
        if(activeTab&&activeTab!=='tab-treino'){
            window.FitApp?.switchTab?.('tab-treino','nav-treino');
            return;
        }
        App.minimizeApp?.();
    });
}
