const {chromium}=require('playwright'),fs=require('fs')
const [n,u,N,step]=process.argv.slice(2)
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}})
fs.mkdirSync('seq/'+n,{recursive:true})
await p.goto('file://'+u);await p.waitForTimeout(4000)
for(let i=0;i<+N;i++){await p.mouse.wheel(0,+step);await p.waitForTimeout(70);await p.screenshot({path:`seq/${n}/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})}
await b.close()})()
