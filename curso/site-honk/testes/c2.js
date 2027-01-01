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
// fechou o site, aviso perdido, banco fora, progresso em dois aparelhos
roda(async()=>{const x=Date.now(),E=n=>n+x+'@exemplo.com'
let p=await nova(1);await entra(p,E('f'),'/checkout/curso?opcao=curso');const A=await uid(E('f'));await p.locator('button:has-text("Pagar"):not([disabled])').click();await p.waitForURL(/pagar/);await p.context().close()
await poe('f'+x,ref(A,'curso',9.9)) // pagou, fechou tudo e o aviso NUNCA chegou
p=await nova();await entra(p,E('f'),'/curso','login');T('outro aparelho: abre sozinho',(await p.content()).includes('id="aula-10"')&&await ativos(A)===1)
await aviso('f'+x);T('aviso atrasado nao duplica',(await Q('select 1 from course_access where user_id=$1',[A])).length===1)
// progresso
await fim(p,1,'code');const C8='#aula-8 .ver[data-via=code] .chk input',irC=async z=>{await z.goto(S+'/curso#/aula/8/9');await z.waitForTimeout(600)};await irC(p);const ck=p.locator(C8);await ck.first().check();await ck.nth(1).check();await p.waitForTimeout(1200)
let m=await nova(1);await entra(m,E('f'),'/curso','login');await m.getByText('1 de 10 aulas concluídas').waitFor();T('progresso no outro aparelho',true);await irC(m);T('marcados e caminho',await m.locator(C8).first().isChecked()&&await m.locator('#aula').getAttribute('data-v')==='code')
await m.locator(C8).first().uncheck();await fim(m,2,'code');await m.close();await p.waitForTimeout(500) // fecha na hora, sem esperar
await p.goto(S+'/');await p.goto(S+'/curso');await p.getByText('2 de 10 aulas concluídas').waitFor();T('fechar na hora nao perde',true);await irC(p);T('desmarcar tambem vale',!(await p.locator(C8).first().isChecked())&&await p.locator(C8).nth(1).isChecked())
// sem internet na hora de marcar
await p.context().setOffline(true);await p.evaluate(()=>location.hash='#/aula/3/99');await p.locator('#aula-3 [data-fim]').click();await p.waitForTimeout(900);await p.context().setOffline(false);await p.waitForTimeout(1500);T('salvou quando voltou',JSON.stringify((await Q('select dados from course_progress where user_id=$1',[A]))[0]).includes('"3"'))
// banco fora: quem pagou nunca ve a tela de compra
await modo({CAI:'course_access'});let r=await p.request.get(S+'/curso');h=await r.text();T('banco fora: aviso, sem vender',r.status()===503&&h.includes('não é preciso pagar de novo')&&!h.includes('Comprar'),r.status());T('banco fora: nao cobra',(await p.request.post(S+'/api/curso/pagamento',{data:{opcao:'curso'}})).status()===503);await modo({CAI:''});T('voltou',(await(await p.request.get(S+'/curso')).text()).includes('id="aula-10"'))
// liberacao falha e tenta de novo
let q=await nova();await entra(q,E('e'));const B=await uid(E('e'));await modo({CAI:'rpc/libera_curso'});T('falha devolve 500',await aviso('e'+x,ref(B,'kit',19.9))===500&&!await ativos(B));await modo({CAI:''});T('segunda tentativa libera',await aviso('e'+x)===200&&await ativos(B)===1&&(await perfil(B)).plan==='freelancer')
// busca do MP fora: pagina abre normal
let s=await nova();await entra(s,E('s'),'/checkout/curso?opcao=curso');await s.locator('button:has-text("Pagar"):not([disabled])').click();await s.waitForURL(/pagar/);const C=await uid(E('s'));await modo({SEMBUSCA:true});await s.goto(S+'/curso');T('MP fora: abre gratis',(await s.content()).includes('Suas 3 aulas'));await modo({SEMBUSCA:false})
// tela de sucesso acha a compra sem o aviso
await poe('s'+x,ref(C,'curso',9.9));await s.goto(S+'/checkout/success?curso=curso');await s.getByText('Curso liberado!').waitFor();T('sucesso acha sozinho',await ativos(C)===1)
// duas contas no mesmo navegador
await fim(s,1);await s.waitForTimeout(900);await s.context().clearCookies();await entra(s,E('o'));await s.waitForTimeout(900);T('conta nova nao herda progresso',await s.getByText('Ao terminar, você terá').isVisible())
// sessao caiu na volta do pagamento
await s.context().clearCookies();await s.goto(S+'/checkout/success?curso=curso');await s.getByText('Entrar na conta').waitFor();T('sem sessao leva ao login certo',(await s.getByText('Entrar na conta').getAttribute('href'))==='/login?next=/curso')
T('sem erro de pagina',!p.erros.length&&!s.erros.length,[p.erros,s.erros])});let h
