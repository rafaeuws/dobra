'use strict'
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const {promisify}=require('node:util')
const {create,change,reception,supervisor,check,publicStatus}=require('./rules')
process.umask(0o077)
const {init,read,transaction}=require('./db')
const decode=x=>typeof x==="string"?JSON.parse(x):x
const random=()=>crypto.randomBytes(32).toString('hex')
const digest=x=>crypto.createHash('sha256').update(x).digest('hex')
const derive=(p,s)=>promisify(crypto.scrypt)(p,s,64,{N:32768,maxmem:67108864})
const secure=process.env.NODE_ENV==='production'||process.env.SECURE==='1'
const staff=(q,all=false)=>q.all('SELECT id,name,role,enabled,revision FROM users'+(all?'':' WHERE enabled=1')+' ORDER BY name,id')
const session=(q,token)=>q.one('SELECT id,name,role FROM users JOIN sessions ON uid=id WHERE token=? AND expires>? AND enabled=1',token,Date.now())
const bump=q=>q.all('UPDATE changes SET v=v+1 WHERE id=1')
async function secret(password,min=12){
 check(typeof password==='string'&&password.trim().length>=min&&password.length<=128,'Confira o comprimento da senha.')
 const salt=random()
 return [salt,(await derive(password,salt)).toString('hex')]
}
async function start(){
 await init()
 console.log('[Dobra 2.1] Iniciando autenticação.')
 // Require a fresh explicit recovery request. Ignore any old reset variable.
 const value=process.env.DOBRA_ADMIN_RECOVERY
 delete process.env.DOBRA_ADMIN_RECOVERY
 if(value){
   const reset=value.trim()
   if(reset.length<12||reset.length>128){
     throw Object.assign(Error('Invalid length'),{code:'DOBRA_ADMIN_RECOVERY requer de 12 a 128 caracteres'})
   }
   const result=await transaction(async q=>{
     // Store a slow, salted verifier only. Prevent a repeated deployment from undoing a later password change.
     await q.all('CREATE TABLE IF NOT EXISTS dobra_recovery(id INTEGER PRIMARY KEY, salt TEXT NOT NULL, tag TEXT NOT NULL)')
     const prev=await q.one('SELECT salt,tag FROM dobra_recovery WHERE id=1')
     const existing=await q.one("SELECT role,enabled,salt,hash FROM users WHERE id='admin'")
     if(existing&&(existing.role!=='admin'||existing.enabled!==1))throw Object.assign(Error(),{code:'ADMIN_INATIVO_OU_PERFIL_INCORRETO'})
     if(prev){
       const {salt,tag:saved}=prev
       if((await derive(reset,salt)).toString('hex')===saved){
         return existing&&(await derive(reset,existing.salt)).toString('hex')===existing.hash?'Senha já aplicada e conferida.':'Senha de recuperação já utilizada. Configure uma nova senha.'
       }
     }
     const [salt,hash]=await secret(reset)
     if(existing){
       await q.all("UPDATE users SET salt=?,hash=?,revision=revision+1 WHERE id='admin'",salt,hash)
     }else{
       await q.all("INSERT INTO users(id,name,role,salt,hash) VALUES('admin','Administrador','admin',?,?)",salt,hash)
     }
     await q.all("DELETE FROM sessions WHERE uid='admin'")
     await q.all('DELETE FROM limits WHERE k=?',digest('useradmin'))
     const [tagSalt,tag]=await secret(reset)
     await q.all('INSERT INTO dobra_recovery(id,salt,tag) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET salt=excluded.salt,tag=excluded.tag',tagSalt,tag)
     await q.all("INSERT INTO personnel_log VALUES('deploy','admin',?,?)",'admin-reset-v2',Date.now())
     await bump(q)
     const stored=await q.one("SELECT salt,hash FROM users WHERE id='admin' AND enabled=1")
     if(!stored||(await derive(reset,stored.salt)).toString('hex')!==stored.hash)throw Object.assign(Error(),{code:'ADMIN_VERIFICACAO_FALHOU'})
     return 'Senha de admin atualizada e conferida.'
   })
   console.log('[Dobra 2.1]',result)
 }else if(!await read.one("SELECT id FROM users WHERE id='admin'")){
   const [salt,hash]=await secret(process.env.ADMIN_INITIAL_PASSWORD,8)
   await read.all("INSERT INTO users(id,name,role,salt,hash) VALUES('admin','Administrador','admin',?,?) ON CONFLICT(id) DO NOTHING",salt,hash)
 }
 delete process.env.ADMIN_INITIAL_PASSWORD
 http.createServer(serve).listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('Dobra disponível'))
}
async function limit(key,max,ms){
 const now=Date.now()
 const {n}=await read.one('INSERT INTO limits(k,n,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN limits.expires<? THEN 1 ELSE limits.n+1 END, expires=CASE WHEN limits.expires<? THEN ? ELSE limits.expires END RETURNING n',digest(key),now+ms,now,now,now+ms)
 check(n<=max,'Muitas tentativas. Aguarde alguns minutos.')
}
async function manage(u,b,token){
 const self=b.action==='password'
 check(self||u.role==='admin')
 const id=self?u.id:b.id
 check(typeof id==='string'&&/^[a-z0-9._-]{2,32}$/.test(id)&&id!=='guest'&&(self||id!=='admin'),'Login inválido ou reservado.')
 let previous
 if(self){
  previous=await read.one('SELECT salt,hash FROM users WHERE id=?',id)
  check(typeof b.current==='string'&&crypto.timingSafeEqual(await derive(b.current,previous.salt),Buffer.from(previous.hash,'hex')),'Senha atual incorreta.')
 }
 const pair=self||b.action==='create'||b.password?await secret(b.password):null
 return transaction(async q=>{
  check((await session(q,token))?.role===u.role)
  const old=await q.one('SELECT role,revision,hash FROM users WHERE id=?',id)
  if(self){
   check(previous.hash===old.hash)
   await q.all('UPDATE users SET salt=?,hash=?,revision=revision+1 WHERE id=?',...pair,id)
  }else{
   check(typeof b.name==='string'&&b.name.trim()&&b.name.length<=60&&['rec','sr','sg','cam'].includes(b.role),'Confira o nome e o perfil.')
   if(b.action==='create'){
    check(!old,'Este login já está em uso.')
    await q.all('INSERT INTO users(id,name,role,salt,hash) VALUES(?,?,?,?,?)',id,b.name.trim(),b.role,...pair)
   }else{
    check(b.action==='edit'&&old&&old.revision===b.revision&&typeof b.enabled==='boolean')
    if(!b.enabled||old.role!==b.role){
     const ongoing=await q.one("SELECT id FROM tickets WHERE CAST(doc->>'state' AS INTEGER)=2 AND doc->>'owner'=?",id)
     check(!ongoing,'Reatribua os chamados em curso antes desta alteração.')
    }
    await q.all('UPDATE users SET name=?,role=?,enabled=?,revision=revision+1 WHERE id=?',b.name.trim(),b.role,Number(b.enabled),id)
    if(pair)await q.all('UPDATE users SET salt=?,hash=? WHERE id=?',...pair,id)
   }
  }
  await q.all('DELETE FROM sessions WHERE uid=?',id)
  await q.all('INSERT INTO personnel_log VALUES(?,?,?,?)',u.id,id,b.action+(self?'':' '+b.role+' '+(b.enabled===false?'inativo':'ativo')),Date.now())
  await bump(q)
  return {ok:true}
 })
}
const html=fs.readFileSync('index.html','utf8').replace('/*RULES*/',()=>fs.readFileSync('rules.js','utf8'))
 .replace('<h1>Acesso da equipe</h1>', '<h1>Acesso da equipe</h1><small>Dobra 2.1</small>')
 .replace('name="id" required autocomplete="username"','name="id" required autocapitalize="none" spellcheck="false" autocomplete="username"')
 .replace('autocomplete="current-password"></label><button class="primary">Entrar', `autocomplete="current-password"></label><label><input type="checkbox" onchange="this.form.elements.password.type=this.checked?&quot;text&quot;:&quot;password&quot;"> Mostrar senha</label><button class="primary">Entrar`)
const guestPage=fs.readFileSync('hospede.html','utf8')
async function serve(req,res){
 const url=req.url.split('?')[0],ip=req.socket.remoteAddress
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 if(req.method==='GET'&&['/','/hospede','/hospede/'].includes(url)){
  res.setHeader('Content-Type','text/html;charset=utf-8')
  return res.end(url==='/'?html:guestPage)
 }
 res.setHeader('Content-Type','application/json')
 const send=x=>res.end(JSON.stringify(x))
 try{
 if(req.method==='GET'&&url==='/healthz')return send({ok:true,version:'2.1'})
 check(req.method==='POST'&&req.headers['x-dobra']==='1'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'))
 let raw='';req.setEncoding('utf8');for await(const c of req){raw+=c;check(raw.length<8192)}
 const b=JSON.parse(raw),now=Date.now(),token=digest(req.headers.cookie?.match(/(?:^|; )dobra=([a-f0-9]+)/)?.[1]||'')
 const cookie=(v,age)=>res.setHeader('Set-Cookie','dobra='+v+'; Max-Age='+age+'; Path=/; HttpOnly; SameSite=Strict'+(secure?'; Secure':''))
 if(url==='/login'){
  check(typeof b.id==='string'&&b.id.length<=32&&typeof b.password==='string'&&b.password.length<=128)
  const id=b.id.trim().toLowerCase()
  await limit('login'+ip,200,300000);await limit('user'+id,12,300000)
  const a=await read.one('SELECT * FROM users WHERE id=? AND enabled=1',id)
  const hash=await derive(b.password,a?.salt||'invalid')
  check(a&&crypto.timingSafeEqual(hash,Buffer.from(a.hash,'hex')),'Login ou senha inválidos.')
  const key=random()
  await transaction(async q=>{
   check(await q.one('SELECT id FROM users WHERE id=? AND hash=? AND enabled=1',id,a.hash))
   await q.all('DELETE FROM sessions WHERE expires<? OR token=?',now,token)
   await q.all('DELETE FROM limits WHERE expires<? OR k=?',now,digest('user'+id))
   await q.all('INSERT INTO sessions VALUES(?,?,?)',digest(key),id,now+43200000)
  })
  cookie(key,43200);return send({})
 }
 if(url==='/logout'){await read.all('DELETE FROM sessions WHERE token=?',token);cookie('',0);return send({})}
 if(url==='/status'){
  check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key))
  const found=await read.one('SELECT doc FROM tickets WHERE request=?',digest('guest/'+b.key))
  check(found,'Pedido não encontrado.')
  const t=decode(found.doc)
  check(t.guest&&now-t.created<172800000,'Acompanhamento expirado. Consulte a recepção.')
  return send(publicStatus(t,t.owner?await read.all('SELECT id,name FROM users WHERE id=?',t.owner):[]))
 }
 const u=url==='/guest'?{id:'guest',role:'guest',name:'Hóspede'}:await session(read,token)
 if(!u){res.statusCode=401;return send({error:'Entre novamente.'})}
 if(url==='/account'){
  if(b.action==='password')await limit('password'+u.id,10,300000)
  return send(await manage(u,b,token))
 }
 if(url==='/list'){
  const version=digest(JSON.stringify([u,await read.one('SELECT v FROM changes WHERE id=1')]))
  if(b.version===version)return send({same:true,now})
  const team=await staff(read,u.role==='admin')
  const where=reception(u)?'':" WHERE CAST(doc->>'state' AS INTEGER) BETWEEN 1 AND "+(supervisor(u)?5:2)+" AND (doc->>'released') IS NOT NULL"
  const rows=(await read.all('SELECT doc FROM tickets'+where+' ORDER BY id DESC')).map(({doc})=>{
   const t=decode(doc);if(!reception(u))delete t.guestName;return t})
  return send({u,staff:team,rows,now,version})
 }
 if(url==='/guest')await limit('guest'+ip,100,60000)
 const result=await transaction(async q=>{
  if(url!=='/guest')check((await session(q,token))?.role===u.role)
  if(url==='/guest'||url==='/new'){
   check(url==='/guest'||reception(u))
   check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key))
   const key=digest(u.id+'/'+b.key),prior=await q.one('SELECT id FROM tickets WHERE request=?',key)
   if(prior)return prior
   const {id}=await q.one('SELECT coalesce(max(id),0)+1 AS id FROM tickets')
   const t=create(u,b,id)
   await q.all('INSERT INTO tickets VALUES(?,?,?)',id,JSON.stringify(t),key)
   await bump(q);return {id}
  }
  check(url==='/action'&&Number.isInteger(b.id))
  const found=await q.one('SELECT doc FROM tickets WHERE id=?',b.id)
  const t=change(u,decode(found?.doc||'null'),b,await staff(q))
  await q.all('UPDATE tickets SET doc=? WHERE id=?',JSON.stringify(t),t.id)
  await bump(q);return {id:t.id}
 })
 send(result)
 }catch(e){
  if(e.code)console.error('Falha na operação',e.code)
  res.statusCode=e.code?503:400
  send({error:e.constructor===Error&&!e.code?e.message:'Não foi possível processar o pedido.'})
 }
}
start().catch(e=>{console.error('Falha ao iniciar. Confira DATABASE_URL, ADMIN_INITIAL_PASSWORD e DOBRA_ADMIN_RECOVERY.',e.code||'');process.exit(1)})
