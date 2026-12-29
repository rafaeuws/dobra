'use strict'
const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto')
const sharp=require('sharp')
async function cleanPhoto(input){
 const msg='Foto inválida. Escolha outra imagem.'
 check(typeof input==='string'&&input.length<=900000&&/^[A-Za-z0-9+/]+={0,2}$/.test(input),msg)
 const bytes=Buffer.from(input,'base64')
 check(bytes[0]===255&&bytes[1]===216&&bytes[2]===255,msg)
 try{
  const image=sharp(bytes,{limitInputPixels:1440*1440,failOn:'warning'})
  const meta=await image.metadata()
  check(meta.format==='jpeg'&&meta.width<=1440&&meta.height<=1440)
  const result=await image.rotate().jpeg({quality:80}).toBuffer()
  check(result.length<=750000)
  return result.toString('base64')
 }catch{throw Error(msg)}
}
const {promisify}=require('node:util')
const {management,canEdit,mobileRole,unit,sector,create,change,reception,supervisor,check,publicStatus}=require('./rules')
process.umask(0o077)
const {init,read,transaction}=require('./db')
const decode=x=>typeof x==="string"?JSON.parse(x):x
const random=()=>crypto.randomBytes(32).toString('hex')
const digest=x=>crypto.createHash('sha256').update(x).digest('hex')
const derive=(p,s)=>promisify(crypto.scrypt)(p,s,64,{N:32768,maxmem:67108864})
const secure=process.env.NODE_ENV==='production'||process.env.SECURE==='1'
const staff=(q,all=false)=>q.all('SELECT id,name,role,enabled,revision'+(all?',EXISTS(SELECT 1 FROM password_pending WHERE uid=users.id) AS pending':'')+' FROM users'+(all?'':' WHERE enabled=1')+' ORDER BY name,id')
const session=(q,token)=>q.one('SELECT id,name,role,EXISTS(SELECT 1 FROM password_pending WHERE password_pending.uid=users.id) AS pending FROM users JOIN sessions ON uid=id WHERE token=? AND expires>? AND enabled=1',token,Date.now())
const bump=q=>q.all('UPDATE changes SET v=v+1 WHERE id=1')
async function secret(password){
 check(typeof password==='string'&&Array.from(password.trim()).length>=6&&password.length<=128,'Use pelo menos 6 caracteres e no máximo 128.')
 const salt=random()
 return [salt,(await derive(password,salt)).toString('hex')]
}
async function start(){
 await init()
 await read.all('CREATE TABLE IF NOT EXISTS password_pending(uid TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE)')
 // Existing installations keep every account and credential unchanged.
 await transaction(async q=>{
   if(await q.one("SELECT id FROM users WHERE id='admin'"))return
   const [salt,hash]=await secret(process.env.ADMIN_INITIAL_PASSWORD)
   await q.all("INSERT INTO users(id,name,role,salt,hash) VALUES('admin','Administrador','admin',?,?)",salt,hash)
   await q.all("INSERT INTO password_pending(uid) VALUES('admin')")
   await bump(q)
 })
 delete process.env.ADMIN_INITIAL_PASSWORD
 delete process.env.ADMIN_RESET_PASSWORD
 delete process.env.DOBRA_ADMIN_RECOVERY
 http.createServer(serve).listen(Number(process.env.PORT||3000),process.env.HOST||'0.0.0.0',()=>console.log('Dobra 2.2 · filas de atendimento'))
}
async function limit(key,max,ms){
 const now=Date.now()
 const {n}=await read.one('INSERT INTO limits(k,n,expires) VALUES(?,1,?) ON CONFLICT(k) DO UPDATE SET n=CASE WHEN limits.expires<? THEN 1 ELSE limits.n+1 END, expires=CASE WHEN limits.expires<? THEN ? ELSE limits.expires END RETURNING n',digest(key),now+ms,now,now,now+ms)
 check(n<=max,'Muitas tentativas. Aguarde alguns minutos.')
}
async function manage(u,b,token){
 const self=b.action==='password'
 check(self||u.role==='admin'||u.role==='ger'&&b.action==='edit')
 const id=self?u.id:b.id
 check(typeof id==='string'&&/^[a-z0-9._-]{2,32}$/.test(id)&&id!=='guest'&&(self||id!=='admin'),'Login inválido ou reservado.')
 if(!self)check(id!==u.id,'Para sua conta, use Trocar senha.')
 let previous
 if(self){
  check(typeof b.password==='string'&&b.password===b.repeat,'As senhas não coincidem.')
  check(b.password!==b.current,'Escolha uma senha diferente da atual.')
  previous=await read.one('SELECT salt,hash FROM users WHERE id=?',id)
  check(typeof b.current==='string'&&crypto.timingSafeEqual(await derive(b.current,previous.salt),Buffer.from(previous.hash,'hex')),'Senha atual incorreta.')
 }
 const pair=self||b.action==='create'||b.password?await secret(b.password):null
 return transaction(async q=>{
  check((await session(q,token))?.role===u.role)
  const old=await q.one('SELECT id,role,revision,hash FROM users WHERE id=?',id)
  if(self){
   check(previous.hash===old.hash)
   await q.all('UPDATE users SET salt=?,hash=?,revision=revision+1 WHERE id=?',...pair,id)
  }else{
   check(typeof b.name==='string'&&b.name.trim()&&b.name.length<=60&&['rec','sr','sg','cam','tec','sm','ger','admin'].includes(b.role),'Confira o nome e o perfil.')
   if(b.action==='create'){
    check(!old,'Este login já está em uso.')
    await q.all('INSERT INTO users(id,name,role,salt,hash) VALUES(?,?,?,?,?)',id,b.name.trim(),b.role,...pair)
   }else{
    check(canEdit(u,old)&&(u.role==='admin'||b.role!=='admin'))
    check(b.action==='edit'&&old&&old.revision===b.revision&&typeof b.enabled==='boolean')
    if(old.role==='admin'&&(!b.enabled||b.role!=='admin')){
     check(await q.one("SELECT id FROM users WHERE role='admin' AND enabled=1 AND id<>?",id),'Mantenha ao menos um administrador ativo.')
    }
    if(!b.enabled||old.role!==b.role){
     const ongoing=await q.one("SELECT id FROM tickets WHERE CAST(doc->>'state' AS INTEGER)=2 AND doc->>'owner'=?",id)
     check(!ongoing,'Reatribua os chamados em curso antes desta alteração.')
    }
    await q.all('UPDATE users SET name=?,role=?,enabled=?,revision=revision+1 WHERE id=?',b.name.trim(),b.role,Number(b.enabled),id)
    if(pair)await q.all('UPDATE users SET salt=?,hash=? WHERE id=?',...pair,id)
   }
  }
  if(self)await q.all('DELETE FROM password_pending WHERE uid=?',id)
  else if(pair)await q.all('INSERT INTO password_pending(uid) VALUES(?) ON CONFLICT(uid) DO NOTHING',id)
  await q.all('DELETE FROM limits WHERE k=? OR k=?',digest('user'+id),digest('password'+id))
  await q.all('DELETE FROM sessions WHERE uid=?',id)
  await q.all('INSERT INTO personnel_log VALUES(?,?,?,?)',u.id,id,b.action+(self?'':' '+b.role+' '+(b.enabled===false?'inativo':'ativo')),Date.now())
  await bump(q)
  return {ok:true}
 })
}
const html=fs.readFileSync('index.html','utf8').replace('/*RULES*/',()=>fs.readFileSync('rules.js','utf8'))
const contacts=[
 {name:'Rafael Almeida',email:'rafael.almeida@accor.com'},
 {name:'Marcelo Souto',email:'marcelo.souto@accor.com'}
]
const guestPage=fs.readFileSync('hospede.html','utf8')
async function serve(req,res){
 const url=req.url.split('?')[0],ip=req.socket.remoteAddress
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 if(req.method==='GET'&&['/','/hospede','/hospede/'].includes(url)){
  res.setHeader('Content-Type','text/html;charset=utf-8')
  return res.end(url==='/'?html:guestPage)
 }
 res.setHeader('Content-Type','application/json')
 const send=x=>res.end(JSON.stringify(x))
 try{
 if(req.method==='GET'&&url==='/healthz')return send({ok:true,version:'2.2'})
 check(req.method==='POST'&&req.headers['x-dobra']==='1'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'))
 const bodyLimit=url==='/guest'||url==='/new'?920000:8192
 let raw='';req.setEncoding('utf8');for await(const c of req){raw+=c;check(raw.length<bodyLimit)}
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
 if(u.pending){
  if(url==='/list')return send({mustChange:true,id:u.id})
  if(url!=='/account'||b.action!=='password'){
   res.statusCode=403
   return send({error:'Troque a senha provisória para continuar.'})
  }
 }
 if(url==='/account'){
  if(b.action==='password')await limit('password'+u.id,10,300000)
  return send(await manage(u,b,token))
 }
 if(url==='/photo'){
  check(Number.isInteger(b.id))
  const found=await read.one('SELECT doc FROM tickets WHERE id=?',b.id)
  const t=decode(found?.doc||'null')
  check(t?.hasPhoto&&sector(t)==='manutencao'&&(reception(u)||t.released!=null&&(u.role==='sm'||u.role==='tec'&&t.state===2&&t.owner===u.id)))
  const photo=await read.one('SELECT jpeg FROM repair_photos WHERE ticket_id=?',t.id)
  check(photo,'Foto indisponível.')
  return send(photo)
 }
 if(url==='/list'){
  const version=digest(JSON.stringify([u,await read.one('SELECT v FROM changes WHERE id=1')]))
  if(b.version===version)return send({same:true,now:Date.now()})
  if(mobileRole(u)){
   const mine=await read.all("SELECT doc FROM tickets WHERE COALESCE(doc->>'sector','governanca')=? AND (doc->>'released') IS NOT NULL AND (CAST(doc->>'state' AS INTEGER)=1 OR (CAST(doc->>'state' AS INTEGER)=2 AND doc->>'owner'=?)) ORDER BY id DESC",unit(u),u.id)
   const rows=mine.map(({doc})=>decode(doc)).filter(t=>sector(t)===unit(u)).map(t=>{
    const {id,room,items,note,urgent,goal,state,owner,created,eta,rev,guestName=''}=t
    return {hasPhoto:!!t.hasPhoto,sector:sector(t),id,room,items,note,urgent,goal,state,owner,created,eta,rev,guestName:state===1?guestName.trim().split(/\s+/)[0]:guestName}
   })
   return send({u,staff:[],contacts,rows,now:Date.now(),version})
  }
  const team=(await staff(read,management(u))).filter(a=>reception(u)||unit(a)===unit(u)&&!reception(a))
  const where=reception(u)?'':" WHERE CAST(doc->>'state' AS INTEGER) BETWEEN 1 AND "+(supervisor(u)?5:2)+" AND (doc->>'released') IS NOT NULL AND COALESCE(doc->>'sector','governanca')=?"
  const rows=(await read.all('SELECT doc FROM tickets'+where+' ORDER BY id DESC',...(reception(u)?[]:[unit(u)]))).map(({doc})=>{
   const t=decode(doc);if(!reception(u))delete t.guestName;return t}).filter(t=>reception(u)||sector(t)===unit(u))
  if(!management(u)){
   const historical=new Set(rows.flatMap(t=>[t.owner,t.finisher]).filter(Boolean))
   for(const person of team)historical.delete(person.id)
   if(historical.size){
    const disabled=await read.all('SELECT id,name,enabled FROM users WHERE enabled=0')
    team.push(...disabled.filter(a=>historical.has(a.id)))
   }
  }
  return send({u,staff:team,contacts,rows,now:Date.now(),version})
 }
 if(url==='/guest')await limit('guest'+ip,100,60000)
 let jpeg
 if((url==='/guest'||url==='/new')&&b.photo!=null){
  check(b.sector==='manutencao'&&(url==='/guest'||reception(u)))
  await limit('photo'+ip,60,60000)
  jpeg=await cleanPhoto(b.photo)
 }
 const result=await transaction(async q=>{
  if(url!=='/guest')check((await session(q,token))?.role===u.role)
  if(url==='/guest'||url==='/new'){
   check(url==='/guest'||reception(u))
   check(typeof b.key==='string'&&/^[a-f0-9]{32}$/.test(b.key))
   const key=digest(u.id+'/'+b.key),prior=await q.one('SELECT id FROM tickets WHERE request=?',key)
   if(prior)return prior
   const {id}=await q.one('SELECT coalesce(max(id),0)+1 AS id FROM tickets')
   const t=create(u,b,id)
   if(jpeg)t.hasPhoto=true
   await q.all('INSERT INTO tickets VALUES(?,?,?)',id,JSON.stringify(t),key)
   if(jpeg)await q.all('INSERT INTO repair_photos(ticket_id,jpeg) VALUES(?,?)',id,jpeg)
   await bump(q);return {id}
  }
  check(url==='/action'&&Number.isInteger(b.id))
  const found=await q.one('SELECT doc FROM tickets WHERE id=?',b.id)
  const input=mobileRole(u)?{action:b.action,rev:b.rev}:b
  const t=change(u,decode(found?.doc||'null'),input,b.action==='assign'?await staff(q):[])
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
start().catch(e=>{console.error('Falha ao iniciar. Confira DATABASE_URL e a conta admin.',e.code||'');process.exit(1)})
