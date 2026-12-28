const assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),vm=require('node:vm')
const dir=fs.mkdtempSync(os.tmpdir()+'/dobra-'),port=31000+Math.floor(Math.random()*10000)
const env={...process.env,NODE_ENV:"test",RENDER:"",DATABASE_URL:process.env.TEST_DATABASE_URL||"",ADMIN_INITIAL_PASSWORD:crypto.randomUUID(),DATA_DIR:dir,PORT:String(port),HOST:'127.0.0.1'}
const base='http://127.0.0.1:'+port,p=crypto.randomUUID(),cookies={}
async function call(user,path,b={},status=200){
 const res=await fetch(base+'/'+path,{method:'POST',headers:{'X-Dobra':'1',Cookie:cookies[user]||''},body:JSON.stringify(b)})
 const json=await res.json()
 if(path==='login'&&res.ok)cookies[user]=res.headers.get('set-cookie').split(';')[0]
 if(status)assert.equal(res.status,status,JSON.stringify(json))
 return json
}
const open=()=>spawn(process.execPath,['server.js'],{env,stdio:'inherit'})
async function ready(){for(let i=0;i<140;i++){try{if((await fetch(base)).ok)return}catch{}await new Promise(r=>setTimeout(r,80))}throw Error('Servidor indisponível')}
async function tests(){
 let server
 try{
 const people={ra:'rec',br:'sr',ca:'cam',da:'cam',su:'sg'}
 server=open();await ready()
 const adminPassword=env.ADMIN_INITIAL_PASSWORD
 await call('ad','login',{id:'admin',password:adminPassword})
 const employee=(id,role)=>({id,role,name:id+' Silva',password:p,action:'create'})
 for(const id in people)await call('ad','account',employee(id,people[id]))
 await call('ad','account',employee('ra','rec'),400)
 await call('ad','account',employee('xadmin','admin'))
 await call('ad','account',employee('invalido','root'),400)
 await call('xadmin','login',{id:'xadmin',password:p})
 assert.equal((await call('xadmin','list')).u.role,'admin')
 const edit=(id,role,revision,enabled=true)=>({action:'edit',id,role,revision,enabled,name:id+' Silva'})
 await call('xadmin','account',edit('admin','rec',1,false),400)
 await call('xadmin','account',edit('xadmin','rec',1,false),400)
 await call('xadmin','account',employee('nova','rec'))
 await call('nova','login',{id:'nova',password:p})
 await call('nova','account',employee('proibido','admin'),400)
 await call('xadmin','account',edit('nova','admin',1))
 await call('nova','list',{},401)
 await call('nova','login',{id:'nova',password:p})
 assert.equal((await call('nova','list')).u.role,'admin')
 await call('ad','account',edit('nova','rec',2))
 await call('nova','list',{},401)
 await call('xadmin','account',{action:'password',current:p,password:p+'!'})
 await call('xadmin','login',{id:'xadmin',password:p+'!'})
 await call('ad','account',edit('xadmin','admin',2,false))
 await call('xadmin','list',{},401)
 await call('xadmin','login',{id:'xadmin',password:p+'!'},400)
 await call('ad','account',edit('xadmin','admin',3,true))
 for(const id in people)await call(id,'login',{id,password:p})
 await call('ra','account',employee('chef','sg'),400)
 await call('ad','account',{action:'password',current:adminPassword,password:p})
 await call('ad','list',{},401)
 await call('ad','login',{id:'admin',password:p})
 const html=await (await fetch(base+'/hospede')).text()
 assert(!html.includes('function accounts'));assert(html.includes('Boas-vindas!'))
 assert((await fetch(base+'/healthz')).ok)
 await call('x','list',{},401)
 await call('x','login',{id:'ca',password:'invalid'},400)
 const b={key:crypto.randomUUID().replaceAll("-",""),room:'201',name:'Maria',items:[{item:'Toalha',qty:2}]}
 await call('x','guest',{...b,items:[{item:'Outros',qty:1}]},400)
 await call('x','guest',{...b,room:'0'},400)
 const {id}=await call('x','guest',b)
 assert.equal((await call('x','guest',b)).id,id)
 const status=async()=>call('x','status',{key:b.key})
 await call('x','status',{key:'f'.repeat(32)},400)
 assert.equal((await status()).state,0)
 const list=async u=>(await call(u,'list')).rows
 assert.equal((await list('su')).length,0)
 assert.equal((await list('ca')).length,0)
 assert.equal((await list('ra'))[0].guestName,'Maria')
 const act=(u,action,rev,status=200,opts={})=>call(u,'action',{id,action,rev,...opts},status)
 await act('ca','take',1,400);await act('su','validate',1,400)
 await act('ra','validate',1,400)
 const {version}=await call('ra','list')
 assert.equal((await call('ra','list',{version})).same,true)
 await act('ra','validate',1,200,{verified:true})
 assert(!(await call('ra','list',{version})).same)
 assert.equal((await list('ca'))[0].guestName,undefined)
 const rr=await Promise.all(['ca','da','su'].map(u=>act(u,'take',2,null)))
 assert.equal(rr.filter(x=>x.id).length,1)
 const winner=(await list('su'))[0].owner,other=winner==='ca'?'da':'ca'
 const notification=await status()
 assert.equal(notification.owner,winner);assert(notification.accepted);assert(notification.eta>notification.created)
 assert(!JSON.stringify(notification).includes("Silva")&&!notification.events&&!notification.guestName)
 await act(other,'finish',3,400);await act('ra','close',3,400)
 await act('ra','comment',3,200,{note:'Deixar na porta'})
 await act(winner,'finish',4);await act('br','close',5)
 await act('br','reopen',6,200,{note:'Faltou uma unidade'})
 await act('su','assign',7,200,{to:'ca'});await act('su','assign',8,200,{to:'da'})
 assert.equal((await status()).owner,'da')
 await call('ad','account',{...employee('da','cam'),action:'edit',enabled:false,revision:1},400)
 await act('ca','finish',9,400);await act('da','eta',9,200,{minutes:7})
 assert(Math.abs((await status()).eta-Date.now()-420000)<5000)
 await act('su','finish',10);await act('ra','close',11)
 assert.equal((await status()).state,4)
 await call('ad','account',{...employee('da','cam'),action:'edit',enabled:false,revision:1})
 await call('da','list',{},401)
 await call('ca','new',b,400)
 const direct=await call('br','new',b)
 await call('ra','action',{id:direct.id,action:'cancel',rev:1,note:'Duplicidade'})
 await call('ca','logout');await call('ca','list',{},401)
 delete env.ADMIN_INITIAL_PASSWORD
 server.kill();await new Promise(r=>server.once('exit',r));server=open();await ready()
 await call('xadmin','login',{id:'xadmin',password:p+'!'})
 await call('ad','login',{id:'admin',password:p})
 assert.equal((await list('ra'))[1].events.length,12)
 assert.equal((await list('ra'))[1].state,4)
 console.log('OK · sessões, perfis, validação, corrida com três aceites, reatribuição, fechamento, reabertura, admin, acompanhamento e reinício')
 }finally{server?.kill();fs.rmSync(dir,{recursive:true,force:true})}
}
async function demoTest(){
 for(const file of ['Dobra-Equipe.html','Dobra-Hospede.html','hospede.html']){
 const nodes={},get=id=>nodes[id]??={showModal(){},close(){},innerHTML:''}
 const ctx=vm.createContext({document:{getElementById:get,addEventListener(){},querySelector(){},activeElement:{}},console,crypto,TextEncoder,structuredClone,location:{},setInterval(){},setTimeout(){},clearTimeout(){}})
 const run=x=>vm.runInContext(x,ctx)
 run(fs.readFileSync(file,'utf8').split('<script>')[1].split('</script>')[0])
 if(file.includes('Equipe')){
 assert.match(nodes.app.innerHTML,/Acesso da equipe/)
 await run("simulate('login',{id:'admin',password:'exemplo-local'})")
 await run('refresh(true)')
 run('go(3)');assert.match(nodes.view.innerHTML,/Cadastrar funcionário/)
 run('employee()');assert.match(nodes.modal.innerHTML,/Tipo de usuário/);assert.match(nodes.modal.innerHTML,/value="admin"[^>]*>Administrador/)
 run('go(2)');assert.match(nodes.view.innerHTML,/Tempos e qualidade/)
 run('portal()')
 }
 assert.match(nodes.app.innerHTML,/Boas-vindas/)
 assert(!nodes.app.innerHTML.includes('Seu nome'))
 run('guestForm()');assert.match(nodes.app.innerHTML,/Seu nome/)
 if(file.includes('Hospede')){
 run("simulate('guest',{items:[{item:'Toalha'}]});simStart-=13000;followKey='x'")
 await run('pollGuest()');assert.match(nodes.tracking.innerHTML,/Ana/);assert.match(nodes.tracking.innerHTML,/Previsão de entrega/)
 }
 }
 console.log('OK · telas da equipe e do hóspede em DOM simulado')
}
demoTest().then(tests).catch(e=>{console.error(e);process.exitCode=1})
