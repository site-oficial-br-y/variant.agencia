const {chromium}=require('playwright'),fs=require('fs')
const [a,b]=process.argv.slice(2).map(Number)
;(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1080,height:1920}});fs.mkdirSync('cap',{recursive:true})
await p.goto('file://'+__dirname+'/cap.html');await p.evaluate(()=>document.fonts.ready)
for(let i=a;i<b;i++){await p.evaluate(t=>render(t),i/30);await p.screenshot({path:`cap/${String(i).padStart(4,'0')}.png`,omitBackground:true})}
await br.close()})()
