let followKey='',followTimer,simStart=0
function welcome(){
 clearTimeout(followTimer);followKey=''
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
 <button class="primary" onclick="guestForm()">Fazer solicitação <span aria-hidden="true">→</span></button>
 <small>Se precisar de ajuda urgente, ligue para a recepção.</small>`)
}
function guestView(body){
 app.innerHTML='<section class="center">'+brand+'<div class="card stack">'+body+'</div>'+
 (demo?'<p style="margin:15px 0;text-align:center">Demonstração · Nenhum pedido real será enviado.</p>'+(standalone?'':'<button onclick="backTeam()">Voltar à equipe</button>'):'')+'</section>'
}
function guestForm(){
 guestView('<div class="flex sp"><h2>Seu pedido</h2><button class="plain" onclick="welcome()">Voltar</button></div>'+requestForm(true))
}
function remember(k){
 followKey=k
 try{if(k)sessionStorage.setItem('dobra-follow',k);else sessionStorage.removeItem('dobra-follow')}catch{}
}
function restartGuest(){remember('');welcome()}
function track(key){
 clearTimeout(followTimer);remember(key)
 guestView('<section id="tracking" class="stack" aria-live="polite">Consultando seu pedido…</section><small>Esta aba acompanha o pedido por até 48 horas. Em aparelhos compartilhados, encerre a consulta ao sair.</small><button onclick="restartGuest()">Encerrar consulta e voltar</button>')
 pollGuest()
}
async function pollGuest(){
 const k=followKey
 if(!k)return
 try{
  const t=await api('status',{key:k})
  if(k!==followKey||!$('tracking'))return
  const active=t.state<3,late=active&&t.now>t.eta
  const titles=['Pedido recebido','Aguardando a equipe','Em atendimento','Entrega finalizada','Atendimento concluído','Pedido cancelado']
  const descriptions=['A recepção está conferindo os dados da hospedagem.','A recepção confirmou seu pedido. Aguardamos o aceite da governança.','A equipe já assumiu seu atendimento.','Se faltou algo, fale com a recepção.','Obrigado por se hospedar conosco!','Para mais informações, entre em contato com a recepção.']
  const hour=ms=>new Date(ms).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})
  const date=ms=>new Date(ms).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'America/Sao_Paulo'})
  const when=ms=>(date(ms)!==date(t.now)?date(ms)+' · ':'')+hour(ms)
  const line=(label,value)=>'<div class="flex sp"><span>'+label+'</span><b>'+value+'</b></div>'
  $('tracking').innerHTML=`<small>Protocolo #${t.id} · ${date(t.created)}</small><h1>${titles[t.state]}</h1>
  <div class="steps">${[0,1,2,3].map(i=>'<i class="'+(t.state!==5&&t.state>=i?'filled':'')+'"></i>').join('')}</div>
  ${t.reopened&&active?'<div class="notice">A recepção reabriu seu chamado para dar continuidade ao atendimento.</div>':''}
  <p>${descriptions[t.state]}</p>
  ${t.items?.length?'<div><small>Seu pedido</small><b>'+t.items.map(i=>esc(i.qty)+' × '+esc(i.item)).join(' · ')+'</b></div>':''}
  ${line('Pedido enviado',when(t.created))}
  ${t.accepted?line('Aceite inicial',esc(t.initial)+' · '+when(t.accepted))+line('Responsável atual',esc(t.owner))+(t.since!==t.accepted?line('Reatribuído às',when(t.since)):'')+(t.by!==t.owner&&t.since!==t.accepted?line('Atribuído por',esc(t.by)):''):''}
  ${t.done?line('Entregue às',when(t.done)):''}
  ${active?'<div class="notice">'+(late?'<b>O horário previsto já passou.</b><p>Aguardamos um novo horário da equipe. Se precisar, ligue para a recepção.</p>':'<small>Previsão de entrega</small><h1>'+when(t.eta)+'</h1><p>Em cerca de '+Math.max(1,Math.ceil((t.eta-t.now)/60000))+' min · horário de Brasília</p>')+'</div>':''}
  <small>Atualizado às ${hour(t.now)}${active?' · Atualização automática':''}</small>`
  if(t.state===5)return
  if(t.state===4){followTimer=setTimeout(pollGuest,30000);return}
 }catch(e){
  if(k!==followKey||!$('tracking'))return
  $('tracking').innerHTML='<p>'+esc(e.message)+'</p><button onclick="clearTimeout(followTimer);pollGuest()">Atualizar</button>'
  if(e.message.includes('expirado')||e.message.includes('não encontrado'))return
 }
 followTimer=setTimeout(pollGuest,5000)
}
function openGuest(){
 let k=''
 try{k=sessionStorage.getItem('dobra-follow')}catch{}
 if(k&&!demo)track(k);else welcome()
}
