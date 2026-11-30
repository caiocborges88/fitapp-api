let queue=Promise.resolve();

function openModal({title,message,confirmLabel='Confirmar',cancelLabel=null,danger=false}){
    const run=()=>new Promise(resolve=>{
        if(typeof document==='undefined'||typeof HTMLDialogElement==='undefined'){
            resolve(cancelLabel?true:undefined);return;
        }
        const dialog=document.createElement('dialog');
        dialog.className='app-dialog';
        dialog.setAttribute('aria-modal','true');
        if(danger)dialog.setAttribute('role','alertdialog');
        const heading=document.createElement('h2');
        heading.id='fitappDialogTitle-'+Date.now();
        heading.textContent=title||(cancelLabel?'Confirme a ação':'Aviso');
        const body=document.createElement('p');
        body.id='fitappDialogBody-'+Date.now();
        body.className='app-dialog-body';
        body.textContent=String(message||'');
        dialog.setAttribute('aria-labelledby',heading.id);
        dialog.setAttribute('aria-describedby',body.id);

        const actions=document.createElement('div');
        actions.className='app-dialog-actions';
        let settled=false;
        const finish=result=>{
            if(settled)return;
            settled=true;
            if(dialog.open)dialog.close();
            dialog.remove();
            resolve(result);
        };
        if(cancelLabel){
            const cancel=document.createElement('button');
            cancel.type='button';
            cancel.className='button secondary';
            cancel.dataset.dialogAction='cancel';
            cancel.textContent=cancelLabel;
            cancel.addEventListener('click',()=>finish(false));
            actions.append(cancel);
        }
        const ok=document.createElement('button');
        ok.type='button';
        ok.className=danger?'button danger':'button primary';
        ok.dataset.dialogAction='confirm';
        ok.textContent=confirmLabel;
        ok.addEventListener('click',()=>finish(true));
        actions.append(ok);

        dialog.append(heading,body,actions);
        dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false);});
        document.body.append(dialog);
        dialog.showModal();
        (cancelLabel&&danger?actions.firstChild:ok).focus();
    });
    const next=queue.then(run,run);
    queue=next.then(()=>{},()=>{});
    return next;
}

export function showConfirm(options){
    const config=typeof options==='string'?{message:options}:(options||{});
    return openModal({
        title:config.title||'Confirme a ação',
        message:config.message||'',
        confirmLabel:config.confirmLabel||'Confirmar',
        cancelLabel:config.cancelLabel||'Cancelar',
        danger:Boolean(config.danger)
    });
}

export async function showAlert(options){
    const config=typeof options==='string'?{message:options}:(options||{});
    await openModal({
        title:config.title||'Aviso',
        message:config.message||'',
        confirmLabel:config.buttonLabel||'Entendi',
        cancelLabel:null,
        danger:false
    });
}

if(typeof window!=='undefined'){
    window.FitDialogs={showConfirm,showAlert};
}
