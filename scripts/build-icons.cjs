// Rasterize the single vector source using the existing local browser runtime.
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
    const root=path.resolve(__dirname,'..');
    const svg=fs.readFileSync(path.join(root,'public/icon.svg'),'utf8');
    const browser=await chromium.launch({...(process.platform==='win32'?{channel:'msedge'}:{}),headless:true});
    try {
        const page=await browser.newPage({viewport:{width:512,height:512},deviceScaleFactor:1});
        await page.setContent('<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>'+svg);
        for(const size of [192,512]){
            await page.setViewportSize({width:size,height:size});
            await page.screenshot({path:path.join(root,`public/icon-${size}.png`),omitBackground:true});
        }
        const androidRes=path.join(root,'android/app/src/main/res');
        if(fs.existsSync(androidRes)){
            await page.setViewportSize({width:512,height:512});
            await page.screenshot({path:path.join(androidRes,'drawable/fitapp_icon.png'),omitBackground:true});
            const densities=[['mdpi',48,108],['hdpi',72,162],['xhdpi',96,216],['xxhdpi',144,324],['xxxhdpi',192,432]];
            for(const [density,legacySize,fgSize] of densities){
                const dir=path.join(androidRes,`mipmap-${density}`);
                if(!fs.existsSync(dir))continue;
                await page.setViewportSize({width:legacySize,height:legacySize});
                await page.screenshot({path:path.join(dir,'ic_launcher.png'),omitBackground:true});
                await page.screenshot({path:path.join(dir,'ic_launcher_round.png'),omitBackground:true});
                await page.setViewportSize({width:fgSize,height:fgSize});
                await page.setContent(`<style>html,body{margin:0;background:transparent;display:grid;place-items:center;width:100vw;height:100vh}svg{display:block;width:66vw;height:66vh}</style>${svg}`);
                await page.screenshot({path:path.join(dir,'ic_launcher_foreground.png'),omitBackground:true});
                await page.setContent('<style>html,body{margin:0;background:transparent}svg{display:block;width:100vw;height:100vh}</style>'+svg);
            }
        }
    } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
