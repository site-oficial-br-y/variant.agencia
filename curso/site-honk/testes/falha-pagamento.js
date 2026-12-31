const {chromium}=require('playwright');const {Pool}=require('pg');const S='http://localhost:3777',F='http://localhost:3998';const pg=new Pool({host:'/tmp',port:5499,user:'postgres'})
let ok=0,ruim=[];const T=(n,c,x)=>{c?ok++:ruim.push(n+' '+JSON.stringify(x??''))}
const Q=async(s,a)=>(await pg.query(s,a)).rows,uid=async e=>(await Q('select id from auth.users where email=$1',[e]))[0]?.id
const pag=async(id,ref,v)=>{await fetch(F+'/pag',{method:'POST',body:JSON.stringify({id,status:'approved',external_reference:ref,transaction_amount:v})});return (await fetch(S+'/api/webhook',{method:'POST',body:JSON.stringify({type:'payment',data:{id}})})).status}
const perfil=async i=>(await Q('select plan,honk_coins,plan_expires_at from users_profiles where id=$1',[i]))[0]
const prefs=async()=>(await(await fetch(F+'/prefs')).json())
;(async()=>{const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message))
await fetch(F+'/auth/v1/signup',{method:'POST',body:JSON.stringify({email:'v@exemplo.com',password:'x'})});const V=await uid('v@exemplo.com')
for(const [u,d] of [['/api/create-payment',{plan:'freelancer',months:1,userId:V}],['/api/coins/purchase',{packageId:'coins_10',userId:V}]])T('sem login '+u,(await p.request.post(S+u,{data:d})).status()===401)
await p.goto(S+'/login');await p.fill('[type=email]','v@exemplo.com');await p.fill('[type=password]','senha123');await p.click('[type=submit]');await p.waitForURL(/dashboard/)
if(!(await perfil(V)))await pg.query('insert into users_profiles(id,email) values($1,$2)',[V,'v@exemplo.com'])
// ataque original
let r=await p.request.post(S+'/api/coins/purchase',{data:{packageId:'coins_10',userId:V+'|enterprise|12',email:'x@x.com'}});let u=(await prefs()).pop();T('ataque coins ignorado',r.ok()&&u.external_reference===V+'|coins|10'&&u.payer.email==='v@exemplo.com',u)
r=await p.request.post(S+'/api/create-payment',{data:{plan:'freelancer',months:1,userId:V+'|enterprise|12'}});u=(await prefs()).pop();T('ataque plano ignorado',r.ok()&&u.external_reference===V+'|freelancer|1'&&u.items[0].unit_price===19.9,u)
for(const d of [{plan:'free'},{plan:'constructor'},{plan:'__proto__'},{plan:['agency']},{}])T('plano ruim '+JSON.stringify(d),(await p.request.post(S+'/api/create-payment',{data:d})).status()===400)
for(const d of [{packageId:'constructor'},{packageId:'x'},{}])T('pacote ruim',(await p.request.post(S+'/api/coins/purchase',{data:d})).status()===400)
// webhook com referência adulterada (inclusive link criado antes da correção)
let n=100;for(const x of [V+'|enterprise|12|coins|10',V+'|enterprise|99',V+'|free|1',V+'|coins|9999',V+'|coins|-5',V+'|constructor|1',V+'|agency',V+'|agency|1.5','x|agency|1'])T('webhook recusa '+x.slice(36),(await pag(String(n++),x,9.9))===200)
let f=await perfil(V);T('nada liberado',f.plan==='free'&&!f.honk_coins&&!f.plan_expires_at,f)
await pag('190','abc12345xy',9.9)
// compras normais, pela tela
for(const [k,rota,txt,ref] of [[1,'/checkout/coins',null,'|coins|10'],[2,'/checkout/agency',null,'|agency|1']]){await p.goto(S+rota);await p.waitForLoadState('networkidle');const bt=p.locator('button').filter({hasText:/comprar|pagar|assinar/i}).first();await bt.click();await p.waitForURL(/pagar/);u=(await prefs()).pop();T('tela '+rota,u.external_reference===V+ref,u)}
await pag('200',V+'|coins|10',9.9);await pag('200',V+'|coins|10',9.9);f=await perfil(V);T('coins ok uma vez',f.honk_coins===10,f)
for(const [pl,m] of [['freelancer',1],['freelancer',3],['freelancer',6],['freelancer',12],['agency',1],['agency',12],['enterprise',1],['enterprise',12]]){await pg.query(`update users_profiles set plan='free',plan_expires_at=null where id=$1`,[V]);await pag(String(n+=300),V+'|'+pl+'|'+m,1);f=await perfil(V);const d=(new Date(f.plan_expires_at)-Date.now())/864e5;T('plano '+pl+m,f.plan===pl&&Math.abs(d-m*30.4)<4,f)}
console.log('ok',ok,'falhou',ruim,'erros',er);await b.close();await pg.end()})().catch(e=>{console.log('ok',ok,ruim,e);process.exit(1)})
