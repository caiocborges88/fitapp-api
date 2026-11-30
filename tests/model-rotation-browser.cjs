const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const server=require('../scripts/serve.cjs');
const fake=require('./fixtures/firebase.cjs');
const audit=name=>'audit/'+(process.env.FITAPP_AUDIT_PREFIX?process.env.FITAPP_AUDIT_PREFIX+'-':'')+name;

(async()=>{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    let browser;
    try{
        browser=await chromium.launch({channel:'msedge',headless:true});
        const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
        await context.route('**/vendor/firebase-*.js',route=>route.fulfill({contentType:'text/javascript',body:route.request().url().endsWith('firebase-app.js')?fake:''}));
        const page=await context.newPage();page.on('dialog',dialog=>dialog.accept());
        await page.goto('http://127.0.0.1:'+server.address().port);
        await page.waitForFunction(()=>window.FitStore?.get('fitapp_cloud_base'));
        await page.evaluate(()=>{FitApp.openForgeModal();FitApp.generateForgedWorkout();});
        await page.click('#saveTemplateButton');
        await page.waitForFunction(()=>JSON.parse(FitStore.get('fitapp_campaign_data')||'null')?.modelVersion===4);
        await page.click('#nav-treino');
        const settings=page.locator('#planReviewReminder .model-review-settings');
        await settings.locator('summary').click();
        await settings.locator('input').fill('60');
        await settings.getByRole('button',{name:'Salvar intervalo'}).click();
        await page.waitForFunction(()=>JSON.parse(FitStore.get('fitapp_campaign_data')).reviewIntervalDays===60);
        const before=await page.evaluate(()=>FitStore.get('fitapp_campaign_data'));
        await page.locator('#planReviewReminder .model-review-settings').locator('summary').click();
        await page.locator('#planReviewReminder .model-review-settings').getByRole('button',{name:'Propor outro ciclo agora'}).click();
        await page.waitForFunction(async()=>(await import('/js/state.js')).state.editorContext?.kind==='cycle');
        assert.equal(await page.evaluate(()=>FitStore.get('fitapp_campaign_data')),before);
        const proposal=await page.evaluate(async()=>{
            const {state}=await import('/js/state.js');
            const {analyzeFullCycleCoverage}=await import('/js/full-cycle-coverage.js');
            const {environmentOptions}=await import('/js/environment.js');
            const workouts=Object.fromEntries(['A','B','C'].map(day=>[day,state.currentRoutine.filter(block=>block.day===day)]));
            return {coverage:analyzeFullCycleCoverage(workouts,dictionaryData,environmentOptions()),changed:state.currentRoutine.some(block=>block.exercises.some(ex=>{
                const old=JSON.parse(FitStore.get('fitapp_campaign_data')).workouts[block.day].flatMap(b=>b.exercises).find(item=>item.slotId===ex.slotId);
                return old&&old.name!==ex.name;
            }))};
        });
        assert.equal(proposal.coverage.complete,true);assert.equal(proposal.changed,true);
        await page.screenshot({path:audit('model-rotation-proposal.png')});
        await page.click('#saveTemplateButton');
        await page.waitForFunction(previous=>JSON.parse(FitStore.get('fitapp_campaign_data')).id!==previous,JSON.parse(before).id);
        const after=JSON.parse(await page.evaluate(()=>FitStore.get('fitapp_campaign_data')));
        assert.equal(after.reviewIntervalDays,60);assert.equal(after.modelVersion,4);assert.equal(after.schemaVersion,4);
        assert.equal(after.workouts.A.length>0&&after.workouts.B.length>0&&after.workouts.C.length>0,true);
        fs.writeFileSync(audit('model-rotation-browser-validation.json'),JSON.stringify({simulation:true,passed:true,coverage:proposal.coverage.total,changed:true,oldPlanPreservedUntilSave:true,newPlanId:after.id!==JSON.parse(before).id},null,2));
        console.log('Troca periódica: intervalo, proposta, cobertura e gravação conferidos.');
        await context.close();
    }finally{await browser?.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
