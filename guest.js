let followKey='',followTimer,simStart=0,storedTicket='',pollGeneration=0
const inquiries={governanca:'',manutencao:''}
let department='governanca'
const storageKey=d=>d==='manutencao'?'dobra-repair':'dobra-follow'
const trackingRoute=d=>d==='manutencao'?'acompanhar-reparo':'acompanhamento'
const services={
 governanca:{title:'Governança',subtitle:'Toalhas, itens de higiene e arrumação do quarto',symbol:'<rect x="4" y="18" width="32" height="8" rx="4"/><rect x="4" y="26" width="32" height="8" rx="4"/><path d="M9 22h17M9 30h17M24 18H12a4 4 0 0 1 0-8h9M30 3l1.8 5.2L37 10l-5.2 1.8L30 17l-1.8-5.2L23 10l5.2-1.8Z"/>'},
 manutencao:{title:'Manutenção',subtitle:'Reparos no apartamento e nos equipamentos',symbol:'<path d="M34 8a10 10 0 0 1-12 13L10 34a4 4 0 1 1-5-6l13-12A10 10 0 0 1 31 4l-7 7 5 4z"/><circle cx="8" cy="31" r="1"/>'},
 'room-service':{title:'Room Service',subtitle:'Refeições e bebidas no quarto',info:'Em breve, você poderá consultar o cardápio e fazer pedidos por aqui. Para saber quais opções estão disponíveis hoje, fale com a recepção.',symbol:'<path d="M5 26a15 15 0 0 1 30 0M2 26h36l-4 5H6zM17 7h6M20 7v4M10 21q1-4 6-6"/>'}
}
const guestStyles=`<style>
.guestHead{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:16px}
.center .guestHead .brand{margin:0}
.guestHead .language{display:flex;align-items:center}
.guestHead .language button{position:relative;display:grid;place-items:center;min-width:44px;min-height:44px;padding:0;border:0;border-radius:8px;background:transparent;font-size:14px;font-weight:600;color:#50686b}
.guestHead .language button[aria-pressed=true]{color:#06695e;font-weight:750}
.guestHead .language button[aria-pressed=true]::after{content:"";position:absolute;bottom:6px;width:20px;height:2px;background:currentColor;border-radius:2px}
.guestHead .language button:focus-visible{outline:2px solid #087769;outline-offset:-2px}
@media(hover:hover){.guestHead .language button:hover{background:#e6efee}}
#tracking .flex{gap:8px;flex-wrap:wrap}
#tracking b{overflow-wrap:anywhere}

.hub{width:min(92%,600px);margin:clamp(16px,4vh,42px) auto 36px;color:#123c3b}
.hub .brand{font-size:23px;margin:0 0 16px}
.hub .brand svg{height:30px;width:30px}
.hub .intro{background:#103f3d;color:#fff;border-radius:24px;padding:28px;isolation:isolate;position:relative;overflow:hidden}
.hub .intro h1{font-size:clamp(26px,6vw,34px);line-height:1.15;margin:8px 0 12px}
.hub .intro p{color:#ecfbf5;font-size:16px;max-width:76%;margin:0}
.hub .eyebrow{font-size:11px;letter-spacing:1.7px;font-weight:700;color:#9ce6c9;text-transform:uppercase}
.hub .intro .tagArt{position:absolute;width:28%;height:94%;right:0%;top:3%;z-index:-1}
.hub h2{font-size:18px;margin:24px 0 12px;letter-spacing:-.3px}
.hub .choices{display:grid;gap:12px}
.hub .service{display:grid;grid-template-columns:60px 1fr 18px;justify-items:start;gap:15px;width:100%;text-align:left;padding:19px 18px;border-radius:18px;background:white;border:1px solid #dbe5e5;box-shadow:0 3px 12px #153b3706;color:#173c3a}
@media(hover:hover){.hub .service:hover{border-color:#157a69;background:#fbfffd}}
.hub .service:focus-visible{border-color:#157a69;background:#fbfffd}
.symbol{height:60px;width:60px;border-radius:18px;display:grid;place-items:center;background:#daf4ea;color:#086e5c}
.symbol svg{height:38px;width:38px}
.manutencao .symbol{color:#416794;background:#e6effb}
.hub .room-service .symbol{color:#9c561d;background:#ffeed9}
.hub .service b{font-size:18px;letter-spacing:-.3px}
.hub .service small{font-size:14px;line-height:1.35;margin-top:4px;color:#526965}
.hub .stamp{display:inline-block;color:#79501e;background:#fff1d8;font-size:11px;border-radius:12px;padding:3px 9px;font-weight:650;vertical-align:middle}
.hub .service .flex{column-gap:10px;row-gap:3px}
.hub .coming{text-align:center;padding:34px 24px;justify-items:center;gap:18px}
.hub .coming h1{font-size:28px}
.hub .coming p{margin:auto;max-width:390px;color:#445f5d;font-size:16px}
.hub .coming button,.hub .resume{width:100%}
.hub .resume{margin:14px auto 0}
.hub .hint{text-align:center;font-size:14px;color:#526965;margin:20px 0}
.hubback{margin:0 0 12px;padding-left:0;min-height:44px}
@media(max-width:520px){.hub .intro{padding:22px 18px}.hub .intro p{font-size:15px;max-width:75%}.hub .service{padding:15px 12px;grid-template-columns:46px 1fr 16px;gap:10px}.symbol{width:46px;height:46px;border-radius:14px}.symbol svg{width:31px;height:31px}.hub .service b{font-size:17px}.hub .service small{font-size:13px}.hub .service .flex{column-gap:7px}.hub .intro .tagArt{right:-1%}.hub .stamp{padding:2px 7px}}
@media(max-width:360px){.hub .intro .tagArt{display:none}.hub .intro p{max-width:100%}}
</style>`
const tagArt=`<svg class="tagArt" viewBox="0 0 145 180" fill="none" aria-hidden="true">
 <circle cx="89" cy="88" r="72" fill="#1c5752"/><circle cx="89" cy="88" r="83" stroke="#39746a"/>
 <g transform="rotate(17 80 90)"><path d="M63 18a28 28 0 0 1 50 20v94q0 9-9 9H65q-9 0-9-9V38q0-9 7-20Z" fill="#98e2c4"/>
 <circle cx="84.5" cy="38" r="13" fill="#174b47"/><path d="M84 34V-20" stroke="#f9cc80" stroke-width="5" stroke-linecap="round"/>
 <path d="M68 92h33m-30-1a13 13 0 0 1 27 0M82 74h5m-2 0v4m-13 21h25" stroke="#104641" stroke-width="3" stroke-linecap="round"/>
 <path d="M56 118h57v14q0 9-9 9H65q-9 0-9-9Z" fill="#65b799"/></g>
 <path d="M28 30l3 10 10 3-10 3-3 10-3-10-10-3 10-3zM117 132l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#ffd28b"/></svg>`
const serviceIcon=s=>'<span class="symbol"><svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" aria-hidden="true">'+s.symbol+'</svg></span>'
const hubBack='<button class="plain hubback" onclick="welcome()">← Voltar ao início</button>'
function guestHub(){
 const buttons=Object.entries(services).map(([key,s])=>`<button type="button" class="service ${key}" onclick="guestGo('${key}')">${serviceIcon(s)}<span><span class="flex wrap"><b>${s.title}</b>${s.info?'<span class="stamp">Em breve</span>':''}</span><small>${s.subtitle}</small></span>${icon('arrow')}</button>`).join('')
 guestView(`<div class="intro">${tagArt}<div class="eyebrow">Central do hóspede</div><h1>Boas-vindas!</h1><p>Aqui você encontra, em um só lugar, os serviços de que precisa durante a sua hospedagem.</p></div>
 ${Object.keys(inquiries).filter(d=>inquiries[d]).map(d=>`<button class="resume primary" onclick="guestGo('${trackingRoute(d)}')">${d==='manutencao'?'Acompanhar meu reparo':'Acompanhar meu pedido · Governança'}</button>`).join('')}
 <h2>Como podemos ajudar?</h2><div class="choices">${buttons}</div>
 <p class="hint">Precisa de ajuda agora? Fale com a recepção.</p>`,true)
}
function coming(key){
 const s=services[key]
 guestView(`<div class="card stack coming ${key}">${serviceIcon(s)}<span class="stamp">Em breve</span><h1>${s.title}</h1><p>${s.info}</p><button class="primary" onclick="welcome()">Voltar ao início</button></div>`,true)
}
function welcome(){guestGo('inicio')}
function guestGo(to,mode='push'){
 clearTimeout(followTimer);followKey='';pollGeneration++
 const pages=['inicio','governanca','manutencao','room-service','reparo','acompanhar-reparo','solicitacao','acompanhamento']
 department=['manutencao','reparo','acompanhar-reparo'].includes(to)?'manutencao':'governanca'
 storedTicket=inquiries[department]
 if(!pages.includes(to)||to===trackingRoute(department)&&!storedTicket)to='inicio'
 if(['solicitacao','reparo'].includes(to)&&storedTicket)to=trackingRoute(department)
 if(standalone&&typeof history!=='undefined'){
  const hash=to==='inicio'?'':'#'+to
  if(location.hash!==hash)try{history[mode==='push'?'pushState':'replaceState']({},'',location.pathname+location.search+hash)}catch{}
 }
 if(to==='governanca')housekeeping()
 else if(to==='manutencao')maintenance()
 else if(to==='solicitacao'||to==='reparo')guestForm()
 else if(to===trackingRoute(department))showTicket()
 else if(to==='inicio')guestHub()
 else coming(to)
 guestTitle=(services[to]?.title||({reparo:'Solicitar reparo','acompanhar-reparo':'Acompanhar reparo',inicio:'Central do hóspede',solicitacao:'Seu pedido',acompanhamento:'Acompanhar pedido'})[to])
 localizeGuest()
 globalThis.scrollTo?.(0,0)
}
if(standalone)globalThis.addEventListener?.('popstate',()=>guestGo(location.hash.slice(1)||'inicio','replace'))
function maintenance(){
 guestView(`<div class="manutencao">${serviceIcon(services.manutencao)}</div>
 <h1>Manutenção</h1><p>Algo no apartamento não está funcionando? Informe o problema para que nossa equipe possa ajudar.</p>
 <p>Você pode solicitar reparos no ar-condicionado, chuveiro, iluminação, fechadura, TV e outros itens do quarto.</p>
 <div class="notice">Em caso de risco ou urgência, ligue imediatamente para a recepção.</div>
 <button class="primary" onclick="guestGo('${storedTicket?'acompanhar-reparo':'reparo'}')">${storedTicket?'Acompanhar meu reparo':'Solicitar reparo'} →</button>
 <small>A recepção confirma a hospedagem. Você acompanha o responsável e o horário previsto nesta página.</small>`)
}
function housekeeping(){
 guestView(`<div class="welcome">
 <svg viewBox="0 0 300 140" style="width:100%;height:135px" aria-hidden="true">
 <circle cx="150" cy="73" r="66" fill="#d3f0e7"/>
 <g fill="#fff" stroke="#14675e" stroke-width="3.5" stroke-linejoin="round">
 <rect x="64" y="88" width="172" height="32" rx="12"/>
 <rect x="74" y="57" width="152" height="31" rx="12"/>
 <rect x="89" y="26" width="122" height="31" rx="12"/>
 <path d="M76 104h119M88 73h104M101 42h72" stroke-linecap="round"/>
 <path fill="#f7c86d" d="M232 13l5 14 14 5-14 5-5 14-5-14-14-5 14-5zM61 35l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
 </g></svg>
 <h1>Boas-vindas!</h1>
 <p>Como podemos deixar sua estadia mais confortável?</p></div>
 <p>Peça toalhas, itens de higiene ou a arrumação do quarto. Basta informar seu nome, o apartamento e o que precisa.</p>
 <p>A recepção vai confirmar sua hospedagem. Depois, acompanhe aqui quem assumiu o pedido e a previsão de entrega.</p>
 <button class="primary" onclick="guestGo('${storedTicket?'acompanhamento':'solicitacao'}')">${storedTicket?'Acompanhar meu pedido':'Fazer solicitação'} <span aria-hidden="true">→</span></button>
 <small>Se precisar de ajuda urgente, ligue para a recepção.</small>`)
}
function guestView(body,hub=false){
 app.innerHTML=guestStyles+'<section class="center'+(hub?' hub':'')+'">'+languageMenu()+(hub?body:hubBack+'<div class="card stack">'+body+'</div>')+
 (demo?'<p style="margin:15px 0;text-align:center">Demonstração · Nenhum pedido real será enviado.</p>'+(standalone?'':'<button onclick="backTeam()">Voltar à equipe</button>'):'')+'</section>'
}
function guestForm(){
 guestView(`<div class="flex sp"><h2>${department==='manutencao'?'Solicitar reparo':'Seu pedido'}</h2><button class="plain" onclick="guestGo('${department}')">Voltar</button></div>`+requestForm(true,department))
}
function remember(k){
 storedTicket=inquiries[department]=k
 if(demo)return
 try{if(k)sessionStorage.setItem(storageKey(department),k);else sessionStorage.removeItem(storageKey(department))}catch{}
}
function restartGuest(){remember('');guestGo('inicio','replace')}
function track(key,d='governanca'){
 department=d;remember(key);guestGo(trackingRoute(d),'replace')
}
function showTicket(){
 followKey=storedTicket
 guestView('<section id="tracking" class="stack" aria-live="polite">Consultando seu pedido…</section><small>Esta aba acompanha o pedido por até 48 horas. Em aparelhos compartilhados, encerre a consulta ao sair.</small><button onclick="restartGuest()">Encerrar consulta e voltar</button>')
 pollGuest()
}
async function pollGuest(){
 const k=followKey,generation=++pollGeneration
 if(!k)return
 try{
  const t=await api('status',{key:k})
  if(generation!==pollGeneration||k!==followKey||!$('tracking'))return
  const repair=t.sector==='manutencao',active=t.state<3,late=active&&t.now>t.eta
  const titles=['Pedido recebido','Aguardando a equipe','Em atendimento',repair?'Reparo finalizado':'Entrega finalizada','Atendimento concluído','Pedido cancelado']
  const descriptions=['A recepção está conferindo os dados da hospedagem.','A recepção confirmou seu pedido. Aguardamos o aceite da '+(repair?'manutenção.':'governança.'),'A equipe já assumiu seu atendimento.',repair?'Se o problema persistir, fale com a recepção.':'Se faltou algo, fale com a recepção.','Obrigado por se hospedar conosco!','Para mais informações, entre em contato com a recepção.']
  const hour=ms=>new Date(ms).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})
  const date=ms=>new Date(ms).toLocaleDateString(locale(),{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'})
  const when=ms=>(date(ms)!==date(t.now)?date(ms)+' · ':'')+hour(ms)
  const line=(label,value)=>'<div class="flex sp"><span>'+tr(label)+'</span><b>'+value+'</b></div>'
  $('tracking').innerHTML=`<small>${tr(repair?'Manutenção':'Governança')} · ${tr('Protocolo')} #${t.id} · ${date(t.created)}</small><h1>${tr(titles[t.state])}</h1>
  <div class="steps">${[0,1,2,3].map(i=>'<i class="'+(t.state!==5&&t.state>=i?'filled':'')+'"></i>').join('')}</div>
  ${t.reopened&&active?'<div class="notice">' +tr('A recepção reabriu seu chamado para dar continuidade ao atendimento.')+'</div>':''}
  <p>${tr(descriptions[t.state])}</p>
  ${t.items?.length?'<div><small>' +tr('Seu pedido')+'</small><b>'+t.items.map(i=>(repair?'':esc(i.qty)+' × ')+esc(tr(i.item))).join(' · ')+'</b></div>':''}
  ${line('Pedido enviado',when(t.created))}
  ${t.accepted?line('Aceite inicial',esc(t.initial)+' · '+when(t.accepted))+line('Responsável atual',esc(t.owner))+(t.since!==t.accepted?line('Reatribuído às',when(t.since)):'')+(t.by!==t.owner&&t.since!==t.accepted?line('Atribuído por',esc(t.by)):''):''}
  ${t.done?line(repair?'Concluído às':'Entregue às',when(t.done)):''}
  ${active?'<div class="notice">'+(late?'<b>' +tr('O horário previsto já passou.')+'</b><p>' +tr('Aguardamos um novo horário da equipe. Se precisar, ligue para a recepção.')+'</p>':'<small>'+tr(repair?'Previsão de atendimento':'Previsão de entrega')+'</small><h1>'+when(t.eta)+'</h1><p>' +tr('Em cerca de')+' '+Math.max(1,Math.ceil((t.eta-t.now)/60000))+' min · '+tr('horário de Brasília')+'</p>')+'</div>':''}
  <small>${tr('Atualizado às')} ${hour(t.now)}${active?' · '+tr('Atualização automática'):''}</small>`
  if(t.state===5)return
  if(t.state===4){followTimer=setTimeout(pollGuest,30000);return}
 }catch(e){
  if(generation!==pollGeneration||k!==followKey||!$('tracking'))return
  $('tracking').innerHTML='<p>'+esc(guestError(e.message))+'</p><button onclick="clearTimeout(followTimer);pollGuest()">' +tr('Atualizar')+'</button>'
  if(e.message.includes('expirado')||e.message.includes('não encontrado'))return
 }
 followTimer=setTimeout(pollGuest,5000)
}
function openGuest(){
 if(!demo)for(const d of Object.keys(inquiries)){
  try{const k=sessionStorage.getItem(storageKey(d));if(/^[0-9a-f]{32}$/i.test(k||''))inquiries[d]=k}catch{}
 }
 guestGo((location.hash||'').slice(1)||'inicio','replace')
}
