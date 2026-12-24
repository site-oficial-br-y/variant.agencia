const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1600,height:900},deviceScaleFactor:2});
await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl2'?null:g.call(this,t,...a)}});await p.goto('file:///tmp/claude-0/s/284666684470/scratchpad/site/everywest.html');await p.waitForTimeout(3500);
for(const c of['summit','glacier']){await p.click(`.sw [data-v=${c}]`).catch(()=>{});await p.waitForTimeout(1200);
await p.addStyleTag({content:'html,body,.stage,.pin{background:transparent!important}#gl{visibility:hidden!important}'});await p.screenshot({path:`a/ui_${c}.png`,omitBackground:true})}
await b.close()})()
