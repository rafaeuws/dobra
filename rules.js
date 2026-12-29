'use strict'
const roles={admin:'Administrador',ger:'Gerente',rec:'Recepção',sr:'Supervisão da recepção',tec:'Técnico de manutenção',sm:'Supervisão de manutenção',cam:'Camareira',sg:'Supervisão da governança',guest:'Hóspede'}
const catalog={'Toalha':15,'Papel higiênico':10,'Shampoo':15,'Condicionador':15,'Sabonete':15,'Lençol':20,'Cobertor':20,'Travesseiro':15,'Apartamento sujo':30,'Arrumação':40,'Outros':20}
const repairs={
 'Climatização':{'Ar não esfria ou não liga':30,'Ar pingando ou com ruído':25},
 'Banheiro e água':{'Vazamento de água':10,'Sem água':15,'Chuveiro sem água quente':25,'Ducha ou torneira':25,'Descarga ou vaso sanitário':20,'Pia ou ralo entupido':25},
 'Energia e iluminação':{'Sem energia no quarto':10,'Lâmpada ou interruptor':20,'Tomada com defeito':15},
 'Portas e mobiliário':{'Porta ou fechadura':10,'Janela ou cortina':25,'Cama ou móvel danificado':30},
 'Equipamentos':{'TV ou controle remoto':20,'Wi-Fi':20,'Frigobar':30,'Cofre':20,'Telefone':20,'Secador de cabelo':20},
 'Outro problema':{'Outros':30}
}
const repairTimes=Object.assign({},...Object.values(repairs))
const priorityRepairs=['Vazamento de água','Sem água','Sem energia no quarto','Porta ou fechadura','Tomada com defeito']
const states=['Validar','Disponível','Em atendimento','Finalizado','Fechado','Cancelado']
const management=u=>['admin','ger'].includes(u?.role)
const reception=u=>management(u)||['rec','sr'].includes(u.role)
const canEdit=(u,a)=>management(u)&&a&&u.id!==a.id&&a.id!=='admin'&&(u.role==='admin'||a.role!=='admin')
const mobileRole=u=>['cam','tec'].includes(u?.role)
const lead=u=>management(u)||['sg','sm'].includes(u?.role)
const unit=u=>['tec','sm'].includes(u.role)?'manutencao':'governanca'
const sector=t=>t.sector||'governanca'
const sectorName=t=>sector(t)==='manutencao'?'Manutenção':'Governança'
const supervisor=u=>lead(u)||u.role==='sr'
const clean=(v,n=300)=>typeof v==='string'&&v.trim().length<=n?v.trim():''
function check(ok,msg='Operação não permitida ou chamado atualizado. Confira a fila.'){if(!ok)throw Error(msg)}
function create(u,b,id,now=Date.now()){
 const guest=u.role==='guest',room=clean(b.room,5),guestName=clean(b.name,80)
 check(guest||reception(u))
 check(/^\d{1,5}$/.test(room)&&Number(room)&&(!guest||guestName.length>=2),'Confira nome e apartamento.')
 const department=b.sector??'governanca',repair=department==='manutencao'
 check(repair||department==='governanca','Setor inválido.')
 const times=repair?repairTimes:catalog
 check(Array.isArray(b.items)&&b.items.length&&b.items.length<=(repair?1:11),'Selecione pelo menos um item.')
 const items=b.items.map(({item,qty})=>{
 check(typeof item==='string'&&Object.hasOwn(times,item)&&(!repair||qty===1)&&Number.isInteger(qty)&&qty>0&&qty<=10,'Quantidade ou item inválido.')
 return {item,qty}})
 check(new Set(items.map(i=>i.item)).size===items.length)
 const note=clean(b.note)
 check(!b.note||typeof b.note==='string'&&b.note.length<=300,'Observação muito longa.')
 check(!items.some(i=>i.item==='Outros')||note,'Especifique o pedido em Outros.')
 const urgent=items.some(i=>repair?priorityRepairs.includes(i.item):i.item==='Apartamento sujo')||(!guest&&b.urgent===true)
 return {id,sector:department,room,guestName,guest,items,note,urgent,goal:Math.max(...items.map(i=>times[i.item])),state:guest?0:1,owner:'',created:now,released:guest?null:now,accepted:null,done:null,closed:null,rev:1,events:[{at:now,uid:u.id,by:u.name,text:guest?'Pedido enviado pelo hóspede':'Chamado aberto'}]}
}
function change(u,t,b,staff,now=Date.now()){
 check(t&&t.rev===b.rev&&u.role!=='guest')
 const r=reception(u),s=lead(u),active=t.state===2,mine=active&&t.owner===u.id,n=clean(b.note)
 check(r||((s||mobileRole(u))&&unit(u)===sector(t)&&t.released!=null))
 check(!mobileRole(u)||b.action==='take'||(mine&&b.action==='finish'),'Apenas o responsável pode finalizar este atendimento.')
 check(!b.note||typeof b.note==='string'&&b.note.length<=300,'Nota muito longa.')
 let action
 switch(b.action){
 case 'validate':check(r&&!t.state&&b.verified===true,'Confirme a hospedagem antes de liberar.');t.state=1;t.released=now;action='Hospedagem validada';break
 case 'take':check((s||mobileRole(u))&&t.state===1);t.owner=u.id;t.state=2;t.accepted=now;action='Chamado aceito';break
 case 'assign':{
 const dest=staff.find(v=>v.id===b.to&&v.role===(sector(t)==='manutencao'?'tec':'cam')&&v.enabled!==0)
 check(s&&[1,2].includes(t.state)&&dest&&dest.id!==t.owner)
 action=(active?'Reatribuído a ':'Atribuído a ')+dest.name;t.owner=dest.id;t.state=2;t.accepted??=now;break}
 case 'eta':
  check((s||r||mine)&&t.state<3&&Number.isInteger(b.minutes)&&b.minutes>=1&&b.minutes<=180,'Escolha um tempo de 1 a 180 minutos.')
  t.eta=now+b.minutes*60000;action='Previsão atualizada para mais '+b.minutes+' min';break
 case 'finish':check(active&&(s||mine));t.done=now;t.state=3;t.finisher=u.id;action='Atendimento finalizado';break
 case 'close':check(r&&t.state===3);t.closed=now;t.state=4;action='Fechado pela recepção';break
 case 'cancel':check(r&&t.state<3&&n,'Informe o motivo do cancelamento.');t.state=5;t.closed=now;action='Cancelado';break
 case 'reopen':check(r&&[3,4].includes(t.state)&&n,'Informe o motivo da reabertura.');t.state=1;t.eta=now+t.goal*60000;t.requeued=now;t.owner='';t.done=t.closed=t.accepted=null;t.finisher='';t.returns=(t.returns||0)+1;action='Reaberto';break
 case 'comment':check((r||s||mine)&&t.state<5&&t.state!==4&&n,'Escreva o comentário.');action='Comentário';break
 case 'priority':check((r||s)&&t.state<3);t.urgent=!t.urgent;action=t.urgent?'Prioridade alta':'Prioridade normal';break
 default:check(false)
 }
 t.events.push({at:now,uid:u.id,by:u.name,text:action+(n?' · '+n:'')});t.rev++;return t
}
if(typeof module!=='undefined')module.exports={management,canEdit,mobileRole,unit,sector,roles,create,change,reception,supervisor,check}

function publicStatus(t,team){
 const assigned=[...t.events].reverse().find(e=>/^(Chamado aceito|Atribuído a |Reatribuído a )/.test(e.text))
 const first=name=>name?.trim().split(/\s+/)[0]||'Equipe'
 const owner=team.find(a=>a.id===t.owner)
 return {sector:sector(t),id:t.id,state:t.state,created:t.created,accepted:t.accepted,done:t.done,
   reopened:!!t.returns,items:t.items.map(i=>({item:i.item,qty:i.qty})),
   initial:t.accepted?first(t.events.find(e=>e.at===t.accepted&&/^(Chamado aceito|Atribuído a )/.test(e.text))?.by):'',owner:t.owner?first(owner?.name):'',by:t.accepted?first(assigned?.by):'',
   since:t.accepted?assigned?.at:null,eta:t.eta||t.created+t.goal*60000,now:Date.now()}
}
if(typeof module!=='undefined')module.exports.publicStatus=publicStatus
