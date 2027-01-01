const {chromium}=require('playwright');const {Pool}=require('pg');const S='http://localhost:3777',F='http://localhost:3998';const pg=new Pool({host:'/tmp',port:5499,user:'postgres'})
let ok=0,ruim=[];const T=(n,c,x)=>{c?ok++:ruim.push(n+' '+JSON.stringify(x??'').slice(0,300))}
const Q=async(s,a)=>(await pg.query(s,a)).rows,uid=async e=>(await Q('select id from auth.users where email=$1',[e]))[0]?.id
const poe=(id,o)=>fetch(F+'/pag',{method:'POST',body:JSON.stringify({id,...o})})
const aviso=async(id,o)=>{if(o)await poe(id,o);return (await fetch(S+'/api/webhook',{method:'POST',body:JSON.stringify({type:'payment',data:{id}})})).status}
const ref=(u,o,v,s='approved')=>({status:s,external_reference:`${u}|curso|${o}`,transaction_amount:v,currency_id:'BRL'})
const modo=o=>fetch(F+'/modo',{method:'POST',body:JSON.stringify(o)})
const perfil=async i=>(await Q('select plan,honk_coins,plan_expires_at,extract(epoch from plan_expires_at-now())/86400 d from users_profiles where id=$1',[i]))[0]
const ativos=async i=>(await Q("select 1 from course_access where user_id=$1 and status='ativo'",[i])).length
let b;const nova=async(m,estado)=>{const c=await b.newContext({viewport:m?{width:390,height:844}:{width:1440,height:900},acceptDownloads:true,storageState:estado});await c.route('**/api/validate-email',r=>r.fulfill({json:{valid:true}}));await c.route(/googletagmanager/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(9000);p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));return p}
const entra=async(p,email,q='/curso',tipo='signup')=>{await p.goto(`${S}/${tipo}?next=${encodeURIComponent(q)}`);await p.fill('[type=email]',email);await p.fill('[type=password]','senha123');if(tipo==='signup')await p.check('[type=checkbox]');await p.click('[type=submit]');await p.waitForURL(u=>u.pathname+u.search===q)}
const fim=async(p,n,v='cel')=>{await p.goto(S+'/curso#/aula/'+n);await p.waitForTimeout(300);if(await p.locator('#esc').isVisible())await p.click(`#esc [data-v=${v}]`);await p.evaluate(h=>location.hash=h,'#/aula/'+n+'/99');await p.locator(`#aula-${n} [data-fim]`).click({timeout:5000})}
const roda=f=>(async()=>{b=await chromium.launch();try{await f()}catch(e){ruim.push('PAROU '+e.stack.slice(0,500))}console.log('ok',ok,'| falhou',ruim.length,ruim);await b.close();await pg.end()})()
// compra, aulas grátis, tentativas de burlar
roda(async()=>{const x=Date.now(),E=n=>n+x+'@exemplo.com'
let p=await nova();await p.goto(S+'/curso');let h=await p.content();T('visitante sem aula',!h.includes('id="aula-1"')&&!h.includes('id="aula-4"'))
await p.screenshot({path:'v.png'})
for(const a of ['contrato.docx','fotos-brasa27.zip'])T('visitante nao baixa '+a,(await p.request.get(S+'/curso/baixar/'+a,{maxRedirects:0})).status()===307)
for(const a of ['/curso/aulas.html','/conteudo/curso/aulas.html','/curso/baixar/..%2Faulas.html','/curso/baixar/..%2f..%2f.env'])T('sem furo '+a,(await p.request.get(S+a,{maxRedirects:0})).status()===404)
T('pagar sem login',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'curso'}})).status()===401)
await p.click('[data-gratis]');await p.waitForURL(/signup\?next/);await entra(p,E('a'));const A=await uid(E('a'))
h=await p.content();T('conta gratis: 1-3 abertas',h.includes('Suas 3 aulas')&&[1,2,3].every(k=>h.includes(`id="aula-${k}"`)))
T('metodo nao vaza',!h.includes('Não faça entrevista além disso')&&!h.includes('Seus materiais'));T('4-10 sem conteudo',!h.includes('Contrato simples')&&!h.includes('contrato.docx')&&!h.includes('logo-3d.py')&&!h.includes('frontend-design.zip')&&!h.includes('blender.org/lab'))
await p.screenshot({path:'am.png'})
T('baixa o da aula 2',(await p.request.get(S+'/curso/baixar/fotos-brasa27.zip',{maxRedirects:0})).status()===200)
for(const a of ['contrato.docx','logo-3d.py','gsap-core.zip'])T('nao baixa '+a,(await p.request.get(S+'/curso/baixar/'+a,{maxRedirects:0})).status()===307)
await fim(p,3);await p.waitForTimeout(500);T('aula 4 mostra opcoes',await p.locator('#aula-4 .op.so').isVisible()&&await p.locator('#aula-4 .op.hk').isVisible())
await p.screenshot({path:'a4.png',fullPage:true})
await p.locator('#aula-4 [data-pagar=curso]').click();await p.waitForURL(/checkout\/curso\?opcao=curso/);await p.locator('button:has-text("Pagar"):not([disabled])').click();await p.waitForURL(/pagar/)
let pf=(await(await fetch(F+'/prefs')).json()).filter(z=>z.external_reference.startsWith(A)).pop();T('preco curso',pf.items[0].unit_price===9.9&&pf.external_reference===A+'|curso|curso',pf)
await aviso('p'+x,ref(A,'curso',9.9,'pending'));await aviso('q'+x,ref(A,'kit',9.9));await aviso('r'+x,{status:'approved',external_reference:A+'|curso|curso|freelancer',transaction_amount:99});await aviso('s'+x,{...ref(A,'curso',9.9),currency_id:'ARS'});await aviso('t'+x,ref(A,'kit',19.89));T('5 pagamentos errados nao liberam',!await ativos(A)&&(await perfil(A)).plan==='free')
// outro plano nao libera o curso
let p2=await nova();await entra(p2,E('pl'));const PL=await uid(E('pl'));for(const[k,v]of[['agency',59.9],['enterprise',99.9],['freelancer',19.9]]){T('aviso plano',await aviso(k+x,{status:'approved',external_reference:`${PL}|${k}|1`,transaction_amount:v})===200);T(k+' nao abre o curso',!await ativos(PL))}
await p2.goto(S+'/curso');T('plano ve so gratis',(await p2.content()).includes('Suas 3 aulas'))
// navegador nao se libera
const tk=(await(await fetch(F+'/auth/v1/token',{method:'POST',body:JSON.stringify({email:E('a')})})).json()).access_token,au={authorization:'Bearer '+tk};const R=(m,t,d)=>fetch(F+'/rest/v1/'+t,{method:m,headers:au,body:d&&JSON.stringify(d)})
T('grava acesso',(await R('POST','course_access',{user_id:A,opcao:'curso',mp_payment_id:'z'})).status===400);T('rpc libera',(await R('POST','rpc/libera_curso',{p_user:A,p_opcao:'kit',p_pagamento:'z',p_valor:1,p_precos:{}})).status===400);T('rpc estorna',(await R('POST','rpc/estorna_curso',{p_pagamento:'z',p_precos:{}})).status===400);T('pedidos fechado',(await R('GET','course_pedidos')).status===400)
T('progresso de outro',(await R('POST','course_progress',{user_id:PL,dados:{}})).status===400)
// compra certa, 5 avisos juntos
const w=await Promise.all([1,2,3,4,5].map(()=>aviso('ok'+x,ref(A,'curso',9.9))));T('5 avisos = 1 acesso',w.every(s=>s===200)&&(await Q('select 1 from course_access where user_id=$1',[A])).length===1,w);T('curso nao da plano',(await perfil(A)).plan==='free')
await p.goto(S+'/checkout/success?curso=curso');await p.getByText('Curso liberado!').waitFor();await p.click('text=Começar o curso');await p.waitForURL(S+'/curso');T('10 aulas',(await p.content()).includes('id="aula-10"'));T('seus materiais',await p.getByText('Seus materiais').isVisible());for(const l of await p.locator('.mat a').evaluateAll(a=>a.map(x=>x.href)))T('material '+l,(await p.request.get(l,{maxRedirects:0})).status()===200)
for(const a of ['briefing.docx','proposta.docx','contrato.docx','planilha-contatos.xlsx','fotos-brasa27.zip','prototipo-volta-ja.html','logo-3d.py','frontend-design.zip','web-design-guidelines.zip','gsap-core.zip','gsap-scrolltrigger.zip','motion-design.zip'])T('baixa '+a,(await p.request.get(S+'/curso/baixar/'+a,{maxRedirects:0})).status()===200)
T('nao cobra de novo',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'kit'}})).status()===409)
// combo
p=await nova(1);await entra(p,E('k'),'/checkout/curso?opcao=kit');const K=await uid(E('k'));await p.locator('button:has-text("Pagar"):not([disabled])').waitFor();T('combo 19,90',await p.getByText('R$19,90').first().isVisible());await p.screenshot({path:'ck.png',fullPage:true});await p.click('button:has-text("Pagar")');await p.waitForURL(/pagar/)
await Promise.all([1,2,3].map(()=>aviso('k'+x,ref(K,'kit',19.9))));let z=await perfil(K);T('combo: 1 mes, 1 vez',z.plan==='freelancer'&&z.d>27&&z.d<31.1&&await ativos(K)===1,z)
await aviso('k'+x,ref(K,'kit',19.9,'refunded'));await aviso('k'+x);z=await perfil(K);T('estorno tira curso e mes',!await ativos(K)&&z.d<1.1&&z.d>-3.1,z)
await aviso('k'+x,ref(K,'kit',19.9));T('estornado nao volta',!await ativos(K))
// furo dos varios links + plano maior
p=await nova();await entra(p,E('g'));const G=await uid(E('g'));await Q("update users_profiles set plan='agency',plan_expires_at=now()+interval '10 days' where id=$1",[G]);await aviso('g'+x,ref(G,'kit',19.9));z=await perfil(G);T('agencia ganha so o valor pago',z.plan==='agency'&&z.d>19&&z.d<20.5,z)
p=await nova();await entra(p,E('g2'));const G2=await uid(E('g2'));await Q("update users_profiles set plan='agency',plan_expires_at=now()+interval '10 days' where id=$1",[G2]);T('combo recusado p/ agencia',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'kit'}})).status()===409);await p.goto(S+'/checkout/curso?opcao=kit');await p.getByText('Você já tem o plano').waitFor();T('mas compra o curso',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'curso'}})).status()===200)
await Q("update users_profiles set plan='freelancer',plan_expires_at=null where id=$1",[G2]);T('sem vencimento: combo recusado',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'kit'}})).status()===409)
T('coins iguais',await aviso('c'+x,{status:'approved',external_reference:G2+'|coins|10',transaction_amount:9.9})===200&&(await perfil(G2)).honk_coins===10)
await p.goto(S+'/login?next=https://mal.com');T('next externo',!(await p.locator('a[href*="signup"]').getAttribute('href')).includes('next'))
T('sem erro de pagina',!p.erros.length,p.erros)})
