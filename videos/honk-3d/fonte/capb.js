const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});fs.mkdirSync('seq/bd',{recursive:true})
await p.goto('file://'+__dirname+'/builder.html');await p.evaluate(()=>document.fonts.ready)
for(let i=0;i<120;i++){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`seq/bd/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})}
await b.close()})()
