const cp=require('node:child_process'),fs=require('node:fs');
const auditPrefix=process.env.FITAPP_AUDIT_PREFIX||'catalogo';
const suites=process.argv.includes('--visual')?['appearance-browser','design','offline']:['execution-contract-browser','workout-models-browser','model-rotation-browser','training-tracking-browser','editor-browser','environment-browser','workout-priorities-browser','coverage-browser','simple-flow-browser','mobile-flow-browser'];
const results=[];
for(const name of suites){
    const result=cp.spawnSync(process.execPath,['tests/'+name+'.cjs'],{encoding:'utf8',env:{...process.env,FITAPP_AUDIT_PREFIX:auditPrefix}});
    const output=(result.stdout||'')+(result.stderr||'');
    const log='audit/'+auditPrefix+'-'+name+'.log';
    fs.writeFileSync(log,output);results.push({suite:name,status:result.status,log});
    console.log(name+': '+(result.status===0?'aprovado':'falhou')+'\n'+output.slice(-1800));
}
fs.writeFileSync('audit/'+auditPrefix+'-'+(process.argv.includes('--visual')?'visual':'functional')+'-checks.json',JSON.stringify({simulation:true,physicalDevices:false,results},null,2));
if(results.some(r=>r.status!==0))process.exitCode=1;
