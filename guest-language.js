// The server receives stable Portuguese catalog values. Only the guest labels change.
const guestPhrases=new Map(`
Foto do problema (opcional)|Photo of the problem (optional)|Foto del problema (opcional)
Fotografe apenas o defeito. Evite pessoas, documentos e objetos pessoais.|Show only the problem. Avoid people, documents and personal belongings.|Fotografía solo el problema. Evita personas, documentos y objetos personales.
Anexar foto|Attach a photo|Adjuntar foto
Remover foto|Remove photo|Eliminar foto
Trocar foto|Change photo|Cambiar foto
Uma imagem de até 15 MB.|One image up to 15 MB.|Una imagen de hasta 15 MB.
Preparando foto…|Preparing photo…|Preparando foto…
Foto inválida. Escolha outra imagem.|Unable to read the photo. Choose another image.|No se pudo leer la foto. Elige otra imagen.
A imagem excede 15 MB. Escolha outra foto.|The image exceeds 15 MB. Choose another photo.|La imagen supera los 15 MB. Elige otra foto.
Central do hóspede|Guest services|Servicios para huéspedes
Boas-vindas!|Welcome!|¡Te damos la bienvenida!
Aqui você encontra, em um só lugar, os serviços de que precisa durante a sua hospedagem.|Everything you need during your stay, all in one place.|Aquí encontrarás en un solo lugar los servicios que necesitas durante tu estancia.
Como podemos ajudar?|How can we help?|¿Cómo podemos ayudarte?
Governança|Housekeeping|Limpieza
Toalhas, itens de higiene e arrumação do quarto|Towels, toiletries and room cleaning|Toallas, artículos de higiene y limpieza de la habitación
Manutenção|Maintenance|Mantenimiento
Reparos no apartamento e nos equipamentos|Repairs to your room and its equipment|Reparaciones en la habitación y sus equipos
Room Service|Room Service|Servicio a la habitación
Refeições e bebidas no quarto|Meals and drinks in your room|Comidas y bebidas en tu habitación
Em breve|Coming soon|Próximamente
Em breve, você poderá consultar o cardápio e fazer pedidos por aqui. Para saber quais opções estão disponíveis hoje, fale com a recepção.|Soon you’ll be able to browse the menu and order here. For today’s options, please contact the front desk.|Pronto podrás consultar el menú y hacer pedidos aquí. Para conocer las opciones de hoy, contacta con recepción.
Precisa de ajuda agora? Fale com a recepção.|Need help now? Contact the front desk.|¿Necesitas ayuda ahora? Contacta con recepción.
Voltar ao início|Back to home|Volver al inicio
Voltar|Back|Volver
Voltar à equipe|Back to staff area|Volver al área del personal
Demonstração · Nenhum pedido real será enviado.|Demo · No real requests will be sent.|Demostración · No se enviarán solicitudes reales.
Acompanhar meu pedido · Governança|Track my housekeeping request|Seguir mi solicitud de limpieza
Acompanhar meu pedido|Track my request|Seguir mi solicitud
Acompanhar meu reparo|Track my repair|Seguir mi reparación
Acompanhar pedido|Track request|Seguir solicitud
Acompanhar reparo|Track repair|Seguir reparación
Como podemos deixar sua estadia mais confortável?|How can we make your stay more comfortable?|¿Cómo podemos hacer que tu estancia sea más cómoda?
Peça toalhas, itens de higiene ou a arrumação do quarto. Basta informar seu nome, o apartamento e o que precisa.|Request towels, toiletries or room cleaning. Tell us your name, room number and what you need.|Pide toallas, artículos de higiene o limpieza. Indica tu nombre, el número de habitación y lo que necesitas.
A recepção vai confirmar sua hospedagem. Depois, acompanhe aqui quem assumiu o pedido e a previsão de entrega.|The front desk will verify your stay. You can then see who is handling your request and the estimated delivery time here.|Recepción confirmará tu estancia. Aquí podrás ver quién se encarga del pedido y la hora prevista de entrega.
Fazer solicitação|Make a request|Hacer una solicitud
Se precisar de ajuda urgente, ligue para a recepção.|For urgent help, call the front desk.|Si necesitas ayuda urgente, llama a recepción.
Algo no apartamento não está funcionando? Informe o problema para que nossa equipe possa ajudar.|Something in your room isn’t working? Tell us what’s wrong so our team can help.|¿Algo no funciona en tu habitación? Cuéntanos el problema para que podamos ayudarte.
Você pode solicitar reparos no ar-condicionado, chuveiro, iluminação, fechadura, TV e outros itens do quarto.|Request repairs for the air conditioning, shower, lights, door lock, TV or other items in your room.|Puedes solicitar reparaciones del aire acondicionado, la ducha, las luces, la cerradura, la TV y otros elementos de la habitación.
Em caso de risco ou urgência, ligue imediatamente para a recepção.|If there’s a risk or an urgent problem, call the front desk immediately.|En caso de riesgo o urgencia, llama de inmediato a recepción.
Solicitar reparo|Request a repair|Solicitar reparación
A recepção confirma a hospedagem. Você acompanha o responsável e o horário previsto nesta página.|The front desk will verify your stay. This page shows who is handling your request and the estimated service time.|Recepción confirmará tu estancia. Aquí podrás ver quién se encarga de la reparación y la hora prevista.
Seu pedido|Your request|Tu solicitud
Seu nome|Your name|Tu nombre
Apartamento|Room number|Habitación
Ex. 304|e.g. 304|Ej. 304
O que você precisa?|What do you need?|¿Qué necesitas?
Escolha a quantidade de cada item.|Choose how many of each item you need.|Elige la cantidad de cada artículo.
Toalha|Towel|Toalla
Papel higiênico|Toilet paper|Papel higiénico
Shampoo|Shampoo|Champú
Condicionador|Conditioner|Acondicionador
Sabonete|Soap|Jabón
Lençol|Bed sheet|Sábana
Cobertor|Blanket|Manta
Travesseiro|Pillow|Almohada
Apartamento sujo|Room is dirty|Habitación sucia
Arrumação|Room cleaning|Limpieza de la habitación
Outros|Other|Otros
O que precisa de reparo?|What needs fixing?|¿Qué necesita reparación?
Escolha o problema|Choose a problem|Elige el problema
Selecione o problema principal. Para “Outros”, descreva o defeito nas observações.|Select the main issue. If you choose “Other”, describe the problem in the notes.|Elige el problema principal. Si seleccionas «Otros», describe el problema en las observaciones.
Climatização|Air conditioning|Climatización
Ar não esfria ou não liga|AC won’t cool or turn on|El aire no enfría o no enciende
Ar pingando ou com ruído|AC leaking or noisy|El aire gotea o hace ruido
Banheiro e água|Bathroom and water|Baño y agua
Vazamento de água|Water leak|Fuga de agua
Sem água|No running water|Sin agua
Chuveiro sem água quente|No hot water in shower|Ducha sin agua caliente
Ducha ou torneira|Shower or faucet|Ducha o grifo
Descarga ou vaso sanitário|Toilet or flush|Inodoro o descarga
Pia ou ralo entupido|Clogged sink or drain|Lavabo o desagüe obstruido
Energia e iluminação|Power and lighting|Electricidad e iluminación
Sem energia no quarto|No power in room|Sin luz en la habitación
Lâmpada ou interruptor|Light bulb or switch|Bombilla o interruptor
Tomada com defeito|Faulty power outlet|Enchufe defectuoso
Portas e mobiliário|Doors and furniture|Puertas y muebles
Porta ou fechadura|Door or lock|Puerta o cerradura
Janela ou cortina|Window or curtain|Ventana o cortina
Cama ou móvel danificado|Damaged bed or furniture|Cama o mueble dañado
Equipamentos|Equipment|Equipos
TV ou controle remoto|TV or remote control|TV o control remoto
Frigobar|Minibar|Minibar
Cofre|Safe|Caja fuerte
Telefone|Telephone|Teléfono
Secador de cabelo|Hair dryer|Secador de pelo
Outro problema|Other issue|Otro problema
Prioridade alta|High priority|Prioridad alta
Prazo estimado de atendimento de|Estimated service time of|Tiempo estimado de atención de
min. A equipe poderá atualizar a previsão.|min. The team may update this estimate.|min. El equipo podrá actualizar la previsión.
Observações|Notes|Observaciones
Ex. O ar liga, mas não esfria.|e.g. The AC turns on but doesn’t cool.|Ej. El aire enciende, pero no enfría.
Para Outros, descreva o pedido.|For “Other”, describe your request.|Para «Otros», describe tu solicitud.
A recepção confirmará os dados da hospedagem antes de encaminhar o pedido. Para urgências, ligue para a recepção.|The front desk will verify your stay before forwarding the request. For urgent help, call the front desk.|Recepción confirmará tu estancia antes de enviar la solicitud al equipo. Para urgencias, llama a recepción.
Enviar solicitação|Send request|Enviar solicitud
Consultando seu pedido…|Checking your request…|Consultando tu solicitud…
Esta aba acompanha o pedido por até 48 horas. Em aparelhos compartilhados, encerre a consulta ao sair.|Track your request in this tab for up to 48 hours. On a shared device, stop tracking before you leave.|Puedes seguir tu solicitud en esta pestaña hasta 48 horas. En dispositivos compartidos, cierra el seguimiento al salir.
Encerrar consulta e voltar|Stop tracking and go back|Cerrar seguimiento y volver
Pedido recebido|Request received|Solicitud recibida
Aguardando a equipe|Waiting for the team|En espera del equipo
Em atendimento|In progress|En curso
Reparo finalizado|Repair completed|Reparación finalizada
Entrega finalizada|Delivery completed|Entrega finalizada
Atendimento concluído|Service completed|Atención finalizada
Pedido cancelado|Request canceled|Solicitud cancelada
A recepção está conferindo os dados da hospedagem.|The front desk is verifying your stay.|Recepción está verificando tu estancia.
A recepção confirmou seu pedido. Aguardamos o aceite da manutenção.|The front desk has confirmed your request. Maintenance has been notified.|Recepción confirmó tu solicitud y avisó a mantenimiento.
A recepção confirmou seu pedido. Aguardamos o aceite da governança.|The front desk has confirmed your request. Housekeeping has been notified.|Recepción confirmó tu solicitud y avisó al equipo de limpieza.
A equipe já assumiu seu atendimento.|Our team is handling your request.|El equipo ya está atendiendo tu solicitud.
Se o problema persistir, fale com a recepção.|If the problem persists, contact the front desk.|Si el problema persiste, contacta con recepción.
Se faltou algo, fale com a recepção.|If anything is missing, contact the front desk.|Si falta algo, contacta con recepción.
Obrigado por se hospedar conosco!|Thank you for staying with us!|¡Gracias por alojarte con nosotros!
Para mais informações, entre em contato com a recepção.|For more information, contact the front desk.|Para más información, contacta con recepción.
A recepção reabriu seu chamado para dar continuidade ao atendimento.|The front desk reopened your request for follow-up.|Recepción reabrió tu solicitud para continuar la atención.
Protocolo|Request|Solicitud
Pedido enviado|Request sent|Solicitud enviada
Aceite inicial|First accepted by|Aceptada por
Responsável atual|Assigned to|Responsable actual
Reatribuído às|Reassigned at|Reasignada a las
Atribuído por|Assigned by|Asignada por
Concluído às|Completed at|Finalizada a las
Entregue às|Delivered at|Entregada a las
O horário previsto já passou.|The estimated time has passed.|Ya pasó la hora prevista.
Aguardamos um novo horário da equipe. Se precisar, ligue para a recepção.|We’re waiting for an updated estimate. Call the front desk if you need help.|Estamos esperando una nueva previsión. Si necesitas ayuda, llama a recepción.
Previsão de atendimento|Estimated service time|Hora prevista de atención
Previsão de entrega|Estimated delivery time|Hora prevista de entrega
Em cerca de|In about|En unos
horário de Brasília|Brasília time|hora de Brasilia
Atualizado às|Updated at|Actualizado a las
Atualização automática|Auto-refresh|Actualización automática
Atualizar|Refresh|Actualizar
Confira nome e apartamento.|Check your name and room number.|Comprueba tu nombre y número de habitación.
Selecione pelo menos um item.|Select at least one item.|Selecciona al menos un artículo.
Escolha pelo menos um item.|Choose at least one item.|Elige al menos un artículo.
Especifique o pedido em Outros.|Please describe your request in the notes.|Describe tu solicitud en las observaciones.
Especifique o pedido.|Describe your request.|Describe tu solicitud.
Observação muito longa.|Your note is too long.|La observación es demasiado larga.
Pedido não encontrado.|Request not found.|Solicitud no encontrada.
Acompanhamento expirado. Consulte a recepção.|Tracking has expired. Please contact the front desk.|El seguimiento ha caducado. Contacta con recepción.
Falha de conexão. Tente novamente.|Connection failed. Please try again.|Error de conexión. Inténtalo de nuevo.
Serviço indisponível. Tente novamente.|Service unavailable. Please try again.|Servicio no disponible. Inténtalo de nuevo.
Muitas tentativas. Aguarde alguns minutos.|Too many attempts. Please wait a few minutes.|Demasiados intentos. Espera unos minutos.
Não foi possível processar o pedido.|We couldn’t process your request.|No pudimos procesar tu solicitud.
`.trim().split('\n').map(row=>{const [pt,en,es]=row.split('|');return [pt,{pt,en,es}]}))
let lang='pt'
try{const saved=localStorage.getItem('dobra-language');if(['pt','en','es'].includes(saved))lang=saved}catch{}
const tr=value=>guestPhrases.get(value)?.[lang]??value
const locale=()=>({pt:'pt-BR',en:'en-US',es:'es-ES'})[lang]
const guestError=message=>lang==='pt'||guestPhrases.has(message)?tr(message):tr('Não foi possível processar o pedido.')
const originals=new WeakMap()
let guestTitle=''
function languageMenu(){
 const buttons=[['pt','Português'],['en','English'],['es','Español']].map(([id,name])=>
  `<button type="button" lang="${id}" title="${name}" aria-label="${name}" data-lang="${id}" aria-pressed="${lang===id}" onclick="switchLanguage(this.dataset.lang)">${id.toUpperCase()}</button>`).join('')
 return `<div class="guestHead">${brand}<div class="language" role="group" aria-label="Idioma / Language">${buttons}</div></div>`
}
function localizeGuest(){
 const root=app.querySelector?.('.center')
 if(!root)return
 root.lang=locale()
 for(const button of root.querySelectorAll('.language button'))button.setAttribute('aria-pressed',String(button.dataset.lang===lang))
 if(standalone){document.documentElement.lang=locale();document.title=tr(guestTitle)+' · Dobra'}
 // Translate only interface text, never user input, option values or staff names.
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  if(n.parentElement.closest('#tracking,textarea,.language,#estimate,.err'))continue
  if(!originals.has(n))originals.set(n,n.nodeValue)
  const source=originals.get(n),key=source.trim().replace(/^← /,'').replace(/ →$/,'')
  if(guestPhrases.has(key))n.nodeValue=source.replace(key,tr(key))
 }
 for(const el of root.querySelectorAll('[placeholder],optgroup')){
  const prop=el.tagName==='OPTGROUP'?'label':'placeholder'
  if(!originals.has(el))originals.set(el,el[prop])
  el[prop]=tr(originals.get(el))
 }
 const status=root.querySelector('.photoBox [role=status]')
 if(status?.dataset.message)status.textContent=tr(status.dataset.message)
 const problem=root.querySelector('[name=problem]')
 if(problem)describeIssue(problem)
 const error=root.querySelector('.err')
 if(error?.dataset.message)error.textContent=guestError(error.dataset.message)
}
function switchLanguage(value){
 if(!['pt','en','es'].includes(value))return
 lang=value
 try{localStorage.setItem('dobra-language',lang)}catch{}
 localizeGuest()
 if(followKey){clearTimeout(followTimer);pollGuest()}
}
