const {chromium}=require('playwright')
const L=[['Barbearia do Zé','Barbearia · ★ 4.8'],['Padaria Pão Quente','Padaria · ★ 4.6'],['Auto Elétrica Silva','Oficina · ★ 4.7'],['Studio Bella Unhas','Manicure · ★ 4.9'],['Pet Shop Amigão','Pet shop · ★ 4.5'],['Açaí da Praça','Açaí · ★ 4.7'],['Oficina Dois Irmãos','Mecânica · ★ 4.6'],['Sabor Caseiro','Marmitaria · ★ 4.8']]
;(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:360},deviceScaleFactor:1.5})
await p.goto('file://'+__dirname+'/lead.html');await p.evaluate(()=>document.fonts.ready)
for(let i=0;i<L.length;i++){await p.evaluate(([n,c])=>{document.getElementById('n').textContent=n;document.getElementById('c').textContent=c},L[i]);await p.screenshot({path:`lead${i}.png`})}
await b.close()})()
