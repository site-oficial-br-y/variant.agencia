// Supabase e Mercado Pago de mentira: o banco é um Postgres de verdade, com as mesmas regras
const http=require('http'),{Pool}=require('pg'),pool=new Pool({host:'/tmp',port:5499,user:'postgres'})
const PAG={};let prefs=[];const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url')
const tok=(id,email)=>b64({alg:'HS256',typ:'JWT'})+'.'+b64({sub:id,email,exp:4e9,role:'authenticated'})+'.x'
async function como(role,uid,sql,a){const c=await pool.connect();try{await c.query('begin');await c.query(`set local role ${role}`);await c.query(`select set_config('request.uid',$1,true)`,[uid||'']);const r=await c.query(sql,a);await c.query('commit');return r.rows}catch(e){await c.query('rollback');throw e}finally{c.release()}}
http.createServer(async(q,r)=>{let b='';for await(const x of q)b+=x;b=b?JSON.parse(b):{};const u=new URL(q.url,'http://x'),p=u.pathname
const j=(o,s=200)=>{r.writeHead(s,{'content-type':'application/json','access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':'*, authorization, apikey, content-type, x-client-info, accept-profile, content-profile, prefer, x-supabase-api-version','access-control-allow-methods':'*'});r.end(JSON.stringify(o))}
if(q.method==='OPTIONS')return j({});
const t=(q.headers.authorization||'').replace('Bearer ',''),svc=t==='SERVICO';let uid='',em='';try{const c=JSON.parse(Buffer.from(t.split('.')[1],'base64url'));uid=c.sub;em=c.email}catch{}
const role=svc?'service_role':uid?'authenticated':'anon';const U=(id,email)=>({id,aud:'authenticated',role:'authenticated',email,app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'})
try{
if(p==='/auth/v1/recover'){global.REC={email:b.email,desafio:b.code_challenge};return j({})}
if(p==='/auth/v1/token'&&b.auth_code){const h=require('crypto').createHash('sha256').update(b.code_verifier||'').digest('base64url');if(b.auth_code!=='codigo'||h!==global.REC?.desafio)return j({code:'bad',message:'code invalido'},400);b.email=global.REC.email}
if(p==='/auth/v1/user'&&q.method==='PUT'){global.SENHA=b.password;return j(U(uid,em))}
if(p==='/senha')return j({s:global.SENHA||null})
if(p.startsWith('/rest/v1/rpc/processa_pagamento'))return j((await como(role,uid,'select processa_pagamento($1,$2,$3,$4,$5,$6) x',[b.p_pagamento,b.p_user,b.p_tipo,b.p_quantidade,b.p_valor,b.p_precos]))[0].x)
if(p.startsWith('/v1/payments/500'))return j({message:'fora'},500)
if(p==='/auth/v1/user')return uid?j(U(uid,em)):j({msg:'x'},401)
if(p==='/auth/v1/signup'||p==='/auth/v1/token'){let x=(await pool.query('select id from auth.users where email=$1',[b.email])).rows[0];if(!x){x=(await pool.query('insert into auth.users values(gen_random_uuid(),$1) returning id',[b.email])).rows[0];await pool.query('insert into users_profiles(id,email) values($1,$2)',[x.id,b.email])}return j({access_token:tok(x.id,b.email),refresh_token:'r',token_type:'bearer',expires_in:36e5,expires_at:4e9,user:U(x.id,b.email)})}
if(p==='/checkout/preferences'){prefs.push(b);return j({id:'p',init_point:'http://localhost:3998/pagar'})}
if(p==='/pagar'){r.writeHead(200,{'content-type':'text/html'});return r.end('<h1>MERCADO PAGO</h1>')}
if(p==='/prefs')return j(prefs)
if(p==='/pag'){PAG[b.id]=b;return j({})}
if(p==='/v1/payments/search'){if(global.SEMBUSCA)return j({message:'fora'},500);return j({results:Object.values(PAG).filter(x=>x.external_reference===u.searchParams.get('external_reference'))})}
if(p==='/modo'){Object.assign(global,b);return j({})}
if(global.CAI&&p.startsWith('/rest/v1/'+global.CAI))return j({message:'banco fora'},500)
if(p.startsWith('/v1/payments/'))return j(PAG[p.split('/').pop()]||{status:'nada'})
if(p.startsWith('/rest/v1/rpc/libera_curso'))return j((await como(role,uid,'select libera_curso($1,$2,$3,$4,$5) x',[b.p_user,b.p_opcao,b.p_pagamento,b.p_valor,b.p_precos]))[0].x)
if(p.startsWith('/rest/v1/rpc/estorna_curso'))return j((await como(role,uid,'select estorna_curso($1,$2) x',[b.p_pagamento,b.p_precos]))[0].x)
const tb=p.split('/').pop();const w=[],a=[];for(const[k,v]of u.searchParams)if(v.startsWith('eq.')){a.push(v.slice(3));w.push(`${k}=$${a.length}`)}const W=w.length?' where '+w.join(' and '):''
if(q.method==='GET'){const x=await como(role,uid,`select * from ${tb}${W}`,a);return j((q.headers.accept||'').includes('pgrst.object')?x[0]??null:x)}
if(q.method==='PATCH'){const n=a.length,k=Object.keys(b);return j(await como(role,uid,`update ${tb} set ${k.map((c,i)=>c+'=$'+(n+i+1)).join()}${W} returning *`,[...a,...Object.values(b)]))}
if(q.method==='POST'){const k=Object.keys(b),up=u.searchParams.get('on_conflict');return j(await como(role,uid,`insert into ${tb}(${k}) values(${k.map((_,i)=>'$'+(i+1))})${up?` on conflict(${up}) do update set ${k.map(c=>c+'=excluded.'+c)}`:''} returning *`,Object.values(b)),201)}
}catch(e){return j({message:e.message,code:e.code},400)}j({},404)}).listen(3998)
