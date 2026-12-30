const {chromium}=require('playwright');const S='http://localhost:3777',F='http://localhost:3998';const {Pool}=require('pg');const pg=new Pool({host:'/tmp',port:5499,user:'postgres'})
let ok=0,ruim=[];const T=(n,c,x)=>{c?ok++:ruim.push(n+' '+JSON.stringify(x??''))}
const aviso=async(id,o)=>{if(o)await fetch(F+'/pag',{method:'POST',body:JSON.stringify({id,...o})});const r=await fetch(S+'/api/webhook',{method:'POST',body:JSON.stringify({type:'payment',data:{id}})});return [r.status,await r.json()]}
const Q=async(s,a)=>(await pg.query(s,a)).rows
;(async()=>{const b=await chromium.launch();const D=__dirname+'/';
const nova=async(m)=>{const c=await b.newContext({viewport:m?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:2,acceptDownloads:true});await c.route('**/api/validate-email',r=>r.fulfill({json:{valid:true}}));await c.route(/googletagmanager/,r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(9000);p.erros=[];p.on('pageerror',e=>p.erros.push(e.message));return p}
const cadastra=async(p,email,op)=>{await p.goto(S+'/checkout/curso?opcao='+op);await p.waitForURL(/signup/);await p.fill('[type=email]',email);await p.fill('[type=password]','senha123');await p.check('[type=checkbox]');await p.click('[type=submit]');await p.waitForURL(/checkout\/curso/);await p.locator('button:has-text("Pagar"):not([disabled])').waitFor()}
const uid=async e=>(await Q('select id from auth.users where email=$1',[e]))[0].id
// visitante
let p=await nova();await p.goto(S+'/curso');let h=await p.content();T('vitrine sem aulas',!h.includes('id="aula-1"')&&!h.includes('Contrato simples'));await p.screenshot({path:D+'p-vitrine.png'})
let r=await p.request.get(S+'/curso/baixar/contrato.docx',{maxRedirects:0});T('baixar bloqueado',r.status()===307,r.status());for(const x of ['/curso/aulas.html','/conteudo/curso/aulas.html','/curso/baixar/..%2Faulas.html'])T('sem furo '+x,(await p.request.get(S+x,{maxRedirects:0})).status()===404)
T('api sem login',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'curso'}})).status()===401)
await p.goto(S+'/login?next=https://mal.com');T('next externo ignorado',!(await p.locator('a[href*="signup"]').getAttribute('href')).includes('next'))
// compra curso
await cadastra(p,'ana@exemplo.com','curso');await p.screenshot({path:D+'p-checkout.png'});await p.click('text=Pagar com Mercado Pago');await p.waitForURL(/pagar/);const A=await uid('ana@exemplo.com');let pf=(await(await fetch(F+'/prefs')).json()).pop()
T('preferencia',pf.items[0].unit_price===9.9&&pf.items[0].title.startsWith('Honk Ponk')&&pf.external_reference===A+'|curso|curso'&&pf.notification_url===S+'/api/webhook'&&pf.payer.email==='ana@exemplo.com',pf)
await p.goto(S+'/curso');T('sem pagar nao abre',!(await p.content()).includes('id="aula-1"'))
await p.goto(S+'/checkout/success?curso=curso');await p.waitForTimeout(3000);T('sucesso espera',await p.getByText('Confirmando a liberação').isVisible())
const ref=(u,o,v,s='approved')=>({status:s,external_reference:`${u}|curso|${o}`,transaction_amount:v})
await aviso('1',ref(A,'curso',9.9,'pending'));T('pendente nao libera',!(await Q('select 1 from course_access')).length)
await aviso('2',ref(A,'kit',9.9));T('valor menor nao libera',!(await Q('select 1 from course_access')).length)
await aviso('2b',{status:'approved',external_reference:A+'|curso|curso|freelancer|1',transaction_amount:19.9});T('referencia forjada',!(await Q('select 1 from course_access')).length)
let w=await Promise.all([1,2,3].map(()=>aviso('3',ref(A,'curso',9.9))));T('3 avisos juntos, 1 acesso',(await Q('select 1 from course_access')).length===1&&w.every(x=>x[0]===200),w)
await p.getByText('Curso liberado!').waitFor();T('sucesso libera sozinho',true);await p.screenshot({path:D+'p-sucesso.png'})
let pr=(await Q('select plan,plan_expires_at from users_profiles where id=$1',[A]))[0];T('curso nao mexe no plano',pr.plan==='free'&&!pr.plan_expires_at,pr)
await p.click('text=Começar o curso');await p.waitForURL(S+'/curso');T('aulas abertas',(await p.content()).includes('id="aula-10"'));await p.waitForTimeout(700);await p.screenshot({path:D+'p-aluno.png'})
await p.goto(S+'/curso#/aula/7');await p.waitForTimeout(500);const [dl]=await Promise.all([p.waitForEvent('download'),p.locator('#aula-7 .bx').first().click()]);T('download',/docx/.test(dl.suggestedFilename())&&require('fs').statSync(await dl.path()).size>3e4,dl.suggestedFilename())
const semImg=await p.evaluate(async()=>{const f=[];for(const i of document.images){const r=await fetch(i.src);if(!r.ok)f.push(i.src)}return f});T('imagens',!semImg.length,semImg)
await p.goto(S+'/checkout/curso');await p.getByText('Você já tem o curso').waitFor();T('nao paga duas vezes',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'curso'}})).status()===409)
// navegador nao consegue se liberar
const {createHash}=require('crypto');const tk=(await(await fetch(F+'/auth/v1/token',{method:'POST',body:JSON.stringify({email:'bia@exemplo.com'})})).json()).access_token;const B=await uid('bia@exemplo.com');const au={authorization:'Bearer '+tk}
T('rls ler',(await(await fetch(F+'/rest/v1/course_access',{headers:au})).json()).length===0);T('rls gravar',(await fetch(F+'/rest/v1/course_access',{method:'POST',headers:au,body:JSON.stringify({user_id:B,opcao:'curso',mp_payment_id:'x'})})).status===400);T('rpc fechada',(await fetch(F+'/rest/v1/rpc/libera_curso',{method:'POST',headers:au,body:JSON.stringify({p_user:B,p_opcao:'kit',p_pagamento:'x',p_valor:1})})).status===400);T('anon',(await fetch(F+'/rest/v1/course_access')).status===400)
// kit, no celular
p=await nova(1);await cadastra(p,'kit@exemplo.com','kit');T('kit marcado',await p.getByText('R$24,90').isVisible());await p.screenshot({path:D+'p-kit.png',fullPage:true});T('sem rolagem lateral',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const K=await uid('kit@exemplo.com')
await aviso('10',ref(K,'kit',24.9));await aviso('10');pr=(await Q('select plan,extract(day from plan_expires_at-now()) d from users_profiles where id=$1',[K]))[0];T('kit 1 mes uma vez',pr.plan==='freelancer'&&pr.d>=27&&pr.d<=31,pr);T('kit assinatura',(await Q('select plan from subscriptions where user_id=$1',[K]))[0].plan==='freelancer')
await p.goto(S+'/checkout/success?curso=kit');await p.getByText('Curso liberado!').waitFor()
await p.goto(S+'/checkout/pending?curso=kit');T('pendente curso',await p.getByText('o curso será liberado').isVisible());await p.goto(S+'/checkout/failure?curso=kit');T('falha volta ao curso',(await p.getByText('Tentar novamente').getAttribute('href'))==='/checkout/curso?opcao=kit')
// plano maior
p=await nova();await cadastra(p,'ag@exemplo.com','curso');const G=await uid('ag@exemplo.com');await Q(`update users_profiles set plan='agency',plan_expires_at=now()+interval '10 days' where id=$1`,[G]);await p.goto(S+'/checkout/curso?opcao=kit');await p.getByText('Você já tem o plano').waitFor();T('kit recusado p/ agencia',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'kit'}})).status()===409);await aviso('20',ref(G,'kit',24.9));pr=(await Q('select plan,extract(day from plan_expires_at-now()) d from users_profiles where id=$1',[G]))[0];T('nunca rebaixa',pr.plan==='agency'&&pr.d>=37,pr)
// estorno e falha do banco
await aviso('3',ref(A,'curso',9.9,'refunded'));T('estorno tira acesso',(await Q('select status from course_access where mp_payment_id=$1',['3']))[0].status==='estornado')
w=await aviso('30',ref('00000000-0000-0000-0000-000000000000','curso',9.9));T('falha devolve 500',w[0]===500,w)
// o que ja existia
await aviso('40',{status:'approved',external_reference:B+'|agency|3',transaction_amount:159.9});await aviso('40');pr=(await Q('select plan,extract(day from plan_expires_at-now()) d from users_profiles where id=$1',[B]))[0];T('plano honk igual',pr.plan==='agency'&&pr.d>=88&&pr.d<=93,pr)
await aviso('41',{status:'approved',external_reference:B+'|coins|10',transaction_amount:9.9});await aviso('41');T('coins honk igual',(await Q('select honk_coins from users_profiles where id=$1',[B]))[0].honk_coins===10)
p=await nova();await p.goto(S+'/login');await p.fill('[type=email]','bia@exemplo.com');await p.fill('[type=password]','senha123');await p.click('[type=submit]');await p.waitForURL(/dashboard/);T('login normal',true)
console.log('ok',ok,'falhou',ruim,'erros',p.erros);await b.close();await pg.end()})().catch(e=>{console.log('ok',ok,ruim,e);process.exit(1)})
