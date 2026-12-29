const fs=require('node:fs'),crypto=require('node:crypto')
const read=f=>fs.readFileSync(f,'utf8')
const source=read('index.html'),rules=read('rules.js')
function part(start,end){return source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)))}
const publicHtml=part('<!doctype','/*RULES*/')+
 'const standalone=true,demo=false;\n'+rules.split('const catalog=')[1].split('const states=')[0].replace(/^/,'const catalog=')+
 part('const $=','const colors=')+part('const opt=','function toast')+part('function key','/*SIM*/')+
 part('function requestForm','function accounts')+part('async function submitRequest','function detail')+
 (read('guest-language.js')+'\n'+read('guest.js'))+'\nopenGuest()\n</script></html>'
fs.writeFileSync('hospede.html',publicHtml.replace('Dobra · Atendimento','Dobra · Atendimento ao hóspede'))
if(process.argv.includes('--demo')){
 const salt=crypto.randomBytes(16).toString('hex')
 const hash=crypto.pbkdf2Sync(process.env.DEMO_PASSWORD||'exemplo-local',salt,120000,32,'sha256').toString('hex')
 const sim=read('demo.js').replace('__SALT__',salt).replace('__HASH__',hash)
 fs.writeFileSync('Dobra-Equipe.html',source.replace('/*RULES*/',()=>rules).replace('const demo=false','const demo=true').replace('/*SIM*/',()=>sim+'\n'+(read('guest-language.js')+'\n'+read('guest.js'))).replace('Acesso da equipe</h1>','Acesso da equipe</h1><small>Demonstração local · Use apenas dados fictícios.</small>'))
 const guestSimulator=`
 const demoTickets=new Map()
 function simulate(path,b){
  if(path==='guest'){
   if(!b.items.length)throw Error('Escolha pelo menos um item.')
   if(b.items.some(i=>i.item==='Outros')&&!b.note.trim())throw Error('Especifique o pedido.')
   const repair=b.sector==='manutencao',id=repair?206:205
   demoTickets.set(b.key,{id,items:b.items,sector:b.sector,created:Date.now(),goal:Math.max(...b.items.map(i=>(repair?repairTimes:catalog)[i.item]))});return {id}
  }
  const ticket=demoTickets.get(b.key)
  if(!ticket)throw Error('Pedido não encontrado.')
  const simStart=ticket.created,goal=ticket.goal,person=ticket.id===206?'Carlos':'Ana'
  const now=Date.now(),age=now-simStart,state=age>=35000?3:age>=10000?2:age>=5000?1:0
  return {...ticket,state,created:simStart,accepted:state>=2?simStart+10000:null,since:simStart+10000,initial:person,by:person,owner:person,eta:simStart+goal*60000,now,done:state===3?simStart+35000:null}
 }
 `
 fs.writeFileSync('Dobra-Hospede.html',publicHtml.replace('demo=false','demo=true').replace('\nopenGuest()\n',()=>guestSimulator+'\nopenGuest()\n'))
}
