const {chromium}=require('playwright');const {Pool}=require('pg');const S='http://localhost:3777',F='http://localhost:3998';const pg=new Pool({host:'/tmp',port:5499,user:'postgres'})
let ok=0,ruim=[];const T=(n,c,x)=>{c?ok++:ruim.push(n+' '+JSON.stringify(x??''))}
const Q=async(s,a)=>(await pg.query(s,a)).rows,conta=async e=>{await fetch(F+'/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:'x'})});const i=(await Q('select id from auth.users where email=$1',[e]))[0].id;await Q('insert into users_profiles(id,email) values($1,$2) on conflict do nothing',[i,e]);return i}
const define=(id,ref,v)=>fetch(F+'/pag',{method:'POST',body:JSON.stringify({id,status:'approved',external_reference:ref,transaction_amount:v})}),av=async id=>(await fetch(S+'/api/webhook',{method:'POST',body:JSON.stringify({type:'payment',data:{id}})})).status
const P=async i=>(await Q('select plan,honk_coins,extract(epoch from plan_expires_at-now())/86400 d from users_profiles where id=$1',[i]))[0]
;(async()=>{const V=await conta('d@exemplo.com')
await define('1',V+'|freelancer|1',19.9);let w=await Promise.all([1,2,3,4,5,6].map(()=>av('1')));let f=await P(V);T('6 avisos juntos, 1 mes',f.plan==='freelancer'&&f.d<32&&f.d>27&&w.every(x=>x===200),[f,w])
await define('2',V+'|freelancer|1',19.9);await av('2');f=await P(V);T('renovar soma',f.d>57&&f.d<63,f);await av('1');T('aviso antigo nao soma',Math.abs((await P(V)).d-f.d)<.1)
await define('3',V+'|freelancer|12',159.9);await av('3');await define('4',V+'|enterprise|1',99.9);const a=(await P(V)).d;await av('4');f=await P(V);T('troca converte tempo',f.plan==='enterprise'&&Math.abs(f.d-(a*1990/9990+30.5))<2,[a,f])
await define('5',V+'|coins|10',9.9);await Promise.all([1,2,3,4].map(()=>av('5')));T('coins 4 avisos',(await P(V)).honk_coins===10)
T('mp fora do ar pede de novo',(await av('5001'))===500)
await define('6','00000000-0000-4000-8000-000000000000|agency|1',59.9);T('conta apagada',(await av('6'))===200)
await Q('alter table subscriptions rename to subs2');await define('7',V+'|enterprise|1',99.9);const b0=(await P(V)).d;T('banco falha = 500',(await av('7'))===500);T('nada pela metade',Math.abs((await P(V)).d-b0)<.1&&!(await Q("select 1 from pagamentos_processados where mp_payment_id='7'")).length);await Q('alter table subs2 rename to subscriptions');await av('7');T('segunda tentativa aplica',(await P(V)).d-b0>27)
for(const r of ['anon','authenticated']){const c=await pg.connect();await c.query('set role '+r);let n=0;for(const s of ["select processa_pagamento('z',gen_random_uuid(),'enterprise',12,1,'{}')","select * from pagamentos_processados"])await c.query(s).catch(()=>n++);T(r+' bloqueado',n===2,n);await c.query('reset role');c.release()}
const br=await chromium.launch();const c=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message))
await p.goto(S+'/login');await p.click('text=Esqueci minha senha');await p.fill('[type=email]','d@exemplo.com');await p.click('text=Enviar e-mail');await p.getByText('E-mail enviado').waitFor()
await p.goto(S+'/auth/callback?code=codigo');T('link vai para nova senha',p.url()===S+'/nova-senha',p.url());await p.screenshot({path:'ns.png'})
await p.fill('[aria-label="Nova senha"]','abc12345');await p.fill('[aria-label^=Repita]','outra123');await p.click('[type=submit]');T('senhas diferentes',await p.getByText('precisam ser iguais').isVisible())
await p.fill('[aria-label^=Repita]','abc12345');await p.click('[type=submit]');await p.getByText('Senha alterada').waitFor();T('senha gravada',(await(await fetch(F+'/senha')).json()).s==='abc12345');await p.click('text=Ir para o painel');await p.waitForURL(/dashboard/)
const c2=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const q=await c2.newPage();await q.goto(S+'/auth/callback?code=codigo');await q.getByText('Esse link venceu').waitFor();T('link em outro navegador explica',true);await q.screenshot({path:'lk.png'})
await q.goto(S+'/nova-senha');await q.waitForURL(/login/);T('nova senha sem login',true)
const h=(await P(V)).honk_coins;await p.goto(S+'/checkout/success?coins=10&antes='+(h-10));await p.getByText('Coins creditados').waitFor({timeout:6000});T('tela de coins confirma',true)
console.log('ok',ok,'falhou',ruim,'erros',er);await br.close();await pg.end()})().catch(e=>{console.log('ok',ok,ruim,e);process.exit(1)})
