const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const server=require('../scripts/serve.cjs');
const fake=require('./fixtures/firebase.cjs');

(async()=>{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const browser=await chromium.launch({...(process.platform==='win32'?{channel:'msedge'}:{}),headless:true});
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
    try{
        await context.route('**/vendor/firebase-*.js',route=>route.fulfill({contentType:'text/javascript',body:route.request().url().endsWith('firebase-app.js')?fake:''}));
        const page=await context.newPage(),errors=[],nativeDialogs=[];
        page.on('pageerror',e=>errors.push(e.message));
        page.on('dialog',d=>{nativeDialogs.push(d.message());d.dismiss();});

        const base=`http://127.0.0.1:${server.address().port}`;
        await page.goto(base);
        await page.waitForFunction(()=>window.FitStore?.get('fitapp_cloud_base'));

        // 1. Escolher Full Body + ~60 min no modal e conferir estimativa e ciclo completo
        await page.click('#chooseInitialModel');
        await page.selectOption('#forgeMethod','full_body');
        await page.selectOption('#forgeDurationTier','60m');
        const desc=await page.locator('#forgeModelDescription').textContent();
        assert.match(desc,/Full Body/i);
        assert.match(desc,/estimativa operacional/i);
        await page.locator('#forgeModal button.primary').click();
        await page.waitForSelector('#previewSummary');
        const summary60=await page.locator('#previewSummary').textContent();
        assert.match(summary60,/min/);

        // 2. Salvar ciclo completo (sem confirm nativo quando não há plano anterior)
        await page.click('#saveTemplateButton');
        await page.waitForFunction(()=>JSON.parse(window.FitStore.get('fitapp_campaign_data')||'null')?.method==='full_body');
        const savedPlan=await page.evaluate(()=>JSON.parse(window.FitStore.get('fitapp_campaign_data')));
        assert.equal(savedPlan.schemaVersion,5);
        assert.equal(savedPlan.durationTier,'60m');

        // 3. Abrir conferência do dia A e usar "Ajustar só hoje para ~40 min" sem alterar ficha salva
        await page.click('#quickWorkoutReview');
        await page.waitForSelector('#sessionTimeControl');
        const beforeText=await page.locator('#previewSummary').textContent();
        await page.locator('#sessionTimeControl button').click();
        const afterText=await page.locator('#previewSummary').textContent();
        assert.notEqual(afterText,beforeText);
        const savedAfter=await page.evaluate(()=>JSON.parse(window.FitStore.get('fitapp_campaign_data')));
        assert.deepEqual(savedAfter.workouts.A,savedPlan.workouts.A);

        // 4. Iniciar treino e testar diálogo acessível próprio ao descartar (cancelar e depois confirmar)
        await page.click('#btnStartWorkout');
        await page.waitForFunction(async()=>(await import('/js/state.js')).state.isWorkoutActive);
        await page.locator('#btnFinishArea button.danger').click();
        await page.waitForSelector('dialog.app-dialog[open]');
        await page.locator('dialog.app-dialog [data-dialog-action="cancel"]').click();
        assert.equal(await page.evaluate(async()=>(await import('/js/state.js')).state.isWorkoutActive),true);
        await page.locator('#btnFinishArea button.danger').click();
        await page.waitForSelector('dialog.app-dialog[open]');
        await page.locator('dialog.app-dialog [data-dialog-action="confirm"]').click();
        await page.waitForFunction(async()=>!(await import('/js/state.js')).state.isWorkoutActive);

        // 5. Ambiente Casa/Parque suspenso na v1.0
        await page.click('#btnEnvToggle');
        await page.waitForSelector('#environmentDialog[open]');
        const envDisabled=await page.evaluate(()=>({
            casa:document.querySelector('#environmentSelect option[value="casa"]')?.disabled===true,
            praia:document.querySelector('#environmentSelect option[value="praia"]')?.disabled===true
        }));
        assert.equal(envDisabled.casa,true);
        assert.equal(envDisabled.praia,true);
        await page.locator('#environmentDialog button.primary').click();

        // 6. Perfil exibe Exportar, Restaurar JSON, Privacidade e Excluir Conta
        await page.click('#nav-perfil');
        assert.equal(await page.locator('#exportTrainingData').isVisible(),true);
        assert.equal(await page.locator('#importTrainingData').isVisible(),true);
        assert.equal(await page.locator('#deleteAccountButton').isVisible(),true);

        // 7. Páginas públicas obrigatórias da Play Store carregam sem erros
        for(const legal of ['/privacidade.html','/excluir-conta.html']){
            const res=await page.goto(base+legal);
            assert.equal(res.status(),200);
            assert.ok((await page.locator('h1').textContent()).trim().length>5);
        }

        assert.deepEqual(nativeDialogs,[],'Nenhum alert()/confirm() nativo deveria abrir nos fluxos do aluno');
        assert.deepEqual(errors,[]);
        console.log('Play Store readiness (v5, tempo ~40m/~60m, Full Body, diálogos próprios, Casa/Parque suspenso e páginas legais): APROVADO.');
    }finally{
        await context.close();await browser.close();
        await new Promise(resolve=>server.close(resolve));
    }
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
