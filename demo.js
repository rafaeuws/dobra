const demoStaff=[['s','Marina Costa','sg'],['r','Bruno Dias','rec'],['c','Ana Lima','cam'],['d','Rita Alves','cam'],['l','Luísa Reis','sr']].map(([id,name,role])=>({id,name,role}))
let viewer='',data=[]
const samplePhotos=new Map()
function demoPhoto(t,b){
 if(t.sector==='manutencao'&&b.photo){samplePhotos.set(t.id,b.photo);t.hasPhoto=true}
}
function persist(){try{localStorage.setItem('dobra-sample-22',JSON.stringify(data))}catch{}}
function seed(){
 const start=Date.parse(day(Date.now())+'T00:00:00-03:00'),elapsed=Date.now()-start
 data=[]
 for(let i=0;i<80;i++){
 const state=i<69?4:[3,3,2,2,1,2,1,0,1,0,1][i-69],age=[64,51,47,40,36,26,21,18,12,6,3][i-69]
 const at=i<40?start-(i+1)*11100000:i<69?start+Math.floor(elapsed*(.12+.79*Math.pow((i-40)/29,.61)))-1500000:Date.now()-age*60000
 const g=state===0||i%3===0,item=['Toalha','Travesseiro','Papel higiênico','Sabonete','Toalha','Arrumação','Cobertor','Lençol','Shampoo','Apartamento sujo','Toalha'][i%11]
 const t=create(g?{name:'Hóspede',role:'guest'}:demoStaff[1],{name:'João Silva',room:String(100*(1+i%7)+1+i*7%29),items:[{item,qty:item==='Toalha'?2:1}]},1001+i,at)
 const worker=demoStaff[2+i%2]
 if(g&&state)change(demoStaff[1],t,{rev:t.rev,action:'validate',verified:true},demoStaff,at+60000)
 if(state>=2)change(worker,t,{rev:t.rev,action:'take'},demoStaff,at+120000)
 if(state>=3)change(demoStaff[0],t,{rev:t.rev,action:'finish'},demoStaff,at+(5+i*7%16)*60000)
 if(state===4)change(demoStaff[1],t,{rev:t.rev,action:'close'},demoStaff,t.done+90000)
 data.unshift(t)
 }
 persist()
}
try{data=JSON.parse(localStorage.getItem('dobra-sample-22'))||[]}catch{}
if(!data.length)seed()
demoStaff.forEach(a=>Object.assign(a,{enabled:1,revision:1}))
demoStaff.push({id:'admin',name:'Administrador',role:'admin',enabled:1,revision:1,salt:'__SALT__',hash:'__HASH__'})
try{const saved=JSON.parse(localStorage.getItem('dobra-accounts-22'));if(saved)demoStaff.splice(0,demoStaff.length,...saved)}catch{}
async function demoHash(p,s){
 const enc=new TextEncoder()
 const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveBits'])
 return Array.from(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:120000},k,256)),x=>x.toString(16).padStart(2,'0')).join('')
}
function backTeam(){clearTimeout(followTimer);followKey='';guestMode=false;if(viewer)refresh(true);else login()}
async function simulate(path,b){
 if(path==='login'){
  const a=demoStaff.find(a=>a.id===b.id.trim().toLowerCase())
  check(a?.enabled&&a.hash&&a.hash===await demoHash(b.password,a.salt),'Login ou senha inválidos.')
  viewer=a.id;return {}
 }
 if(path==='logout'){viewer='';return {}}
 if(path==='guest'){
  const t=create({id:'guest',role:'guest',name:'Hóspede'},b,data[0].id+1)
  demoPhoto(t,b);t.key=b.key;data.unshift(t);persist();return {id:t.id}
 }
 if(path==='status'){
  const t=data.find(t=>t.key===b.key)
  check(t,'Pedido não encontrado.')
  return publicStatus(t,demoStaff)
 }
 const user=demoStaff.find(a=>a.id===viewer)
 check(user?.enabled)
 if(user.pending&&path==='list')return {mustChange:true,id:user.id}
 check(!user.pending||path==='account'&&b.action==='password')
 if(path==='account'){
  const self=b.action==='password'
  check(self||user.role==='admin'||user.role==='ger'&&b.action==='edit')
  let a=self?user:demoStaff.find(a=>a.id===b.id)
  if(!self&&user.role==='ger')check(canEdit(user,a)&&b.role!=='admin')
  if(self)check(await demoHash(b.current,a.salt)===a.hash,'Senha atual incorreta.')
  else{
   check(/^[a-z0-9._-]{2,32}$/.test(b.id)&&!['guest','admin'].includes(b.id),'Login inválido.')
   if(b.action==='create'){check(!a,'Login já utilizado.');a={id:b.id,revision:0};demoStaff.push(a)}
   if(!b.enabled||a.role!==b.role)check(!data.some(t=>t.owner===a.id&&t.state===2),'Reatribua os chamados antes de continuar.')
   Object.assign(a,{name:b.name,role:b.role,enabled:+b.enabled,revision:a.revision+1})
  }
  if(b.password){a.pending=!self;a.salt=key();a.hash=await demoHash(b.password,a.salt)}
  try{localStorage.setItem('dobra-accounts-22',JSON.stringify(demoStaff))}catch{}
  if(self)viewer=''
  return {}
 }
 if(path==='list')return {u:user,staff:demoStaff.filter(a=>a.enabled||management(user)),now:Date.now(),rows:structuredClone(data.filter(t=>reception(user)||t.released&&sector(t)===unit(user)&&(supervisor(user)||t.state===1||t.state===2&&t.owner===user.id))).map(t=>{if(mobileRole(user)&&t.state===1)t.guestName=(t.guestName||'').trim().split(/\s+/)[0];else if(!reception(user)&&lead(user))delete t.guestName;return t})}
 if(path==='photo'){
  const t=data.find(t=>t.id===b.id)
  check(t&&samplePhotos.has(t.id)&&(reception(user)||t.released&&(user.role==='sm'||user.role==='tec'&&t.state===2&&t.owner===user.id)))
  return {jpeg:samplePhotos.get(t.id)}
 }
 if(path==='action'){change(user,data.find(t=>t.id===b.id),b,demoStaff);persist();return {}}
 const t=create(user,b,data[0].id+1);demoPhoto(t,b)
 data.unshift(t);persist();return {id:t.id}
}
