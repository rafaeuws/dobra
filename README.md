# Dobra | Governança e manutenção

Aplicação web para um hotel. O GitHub guarda o código, o Render executa a aplicação Node.js 24 e o Neon mantém os dados em PostgreSQL. O funcionário entra pela raiz do domínio. A página pública é /hospede. O horário é o de Brasília.

## Atualizar uma instalação existente

Substitua os arquivos da atualização na raiz do mesmo repositório e publique em um único commit. Mantenha a conexão DATABASE_URL e o banco atual. Este pacote preserva as senhas e não executa redefinições. Se a instalação for nova, configure a senha inicial conforme a seção 3. Faça um teste em outra aba antes de liberar a equipe.

## Idiomas e navegação

Na central, escolha Português, English ou Español ao lado da marca. O idioma inicial é português e a preferência fica salva no navegador quando o armazenamento local está disponível. É possível trocar o idioma durante o preenchimento e o acompanhamento. Os nomes e comentários permanecem como foram escritos. A equipe recebe as categorias padronizadas em português. Os horários seguem Brasília.

As animações seguem a preferência de redução de movimento do aparelho. As atualizações automáticas da fila não animam a página inteira.

## Ativar a manutenção

1. No painel do administrador, abra **Funcionários → Cadastrar funcionário**. Cadastre cada pessoa com seu próprio login e senha provisória de no mínimo 6 caracteres. O primeiro acesso exige a troca da senha. A atualização não cria contas compartilhadas.
2. Escolha **Técnico de manutenção** para a tela móvel ou **Supervisão de manutenção** para administrar o setor. Faça um teste com uma conta de cada tipo. Mantenha a tela aberta para receber avisos.
3. Em **/hospede → Manutenção → Solicitar reparo**, informe nome, apartamento e problema. A recepção confere o cadastro e libera o chamado. Na abertura interna, escolha **Nova solicitação → Setor → Manutenção**. O chamado interno já nasce liberado.
4. Na tela do técnico, toque em **Aceitar**. Após conferir o resultado no quarto, use **Finalizar reparo → Sim, finalizar**. Se o reparo continuar pendente, a supervisão pode anotar a situação, informar nova previsão ou reatribuir. A recepção fecha ou reabre.
5. Os responsáveis pela recepção podem filtrar as filas por setor. Administradores, gerentes e supervisão da recepção podem selecionar o setor nos relatórios e na exportação CSV. Cada supervisão operacional consulta apenas seu setor.

Cada reparo registra um problema principal. O hóspede pode acompanhar uma solicitação de cada setor na mesma aba. Para abrir outro chamado do mesmo setor, encerre a consulta anterior. Isso remove o acompanhamento local sem cancelar o serviço. Em dispositivo compartilhado, encerre as duas consultas antes de sair.

### Foto opcional do problema

O hóspede ou a recepção pode selecionar uma imagem de até 15 MB no pedido de manutenção. Em celulares, as opções de câmera e galeria dependem do navegador. É possível trocar ou remover a foto antes de enviar. Se o formato não for aceito, tente uma foto JPEG ou PNG ou prossiga sem anexo. Evite rostos, documentos e pertences.

Na fila disponível aparece apenas a indicação do anexo. Após aceitar ou receber a atribuição, o técnico toca em **Ver foto do problema**. A reatribuição e a finalização encerram o acesso do técnico anterior. A recepção, a gestão e a supervisão de manutenção (após liberação) podem abrir a foto nos detalhes. A imagem não aparece no portal de acompanhamento nem no CSV.

O navegador reduz a imagem para até 1440 px no lado maior. O servidor valida e recodifica o JPEG sem metadados usando Sharp. O anexo é gravado separadamente no Neon, na tabela repair_photos, criada na inicialização. Os dados permanecem vinculados ao chamado enquanto existir o registro, inclusive após o fechamento. Não há expiração automática da imagem. Considere o espaço disponível e a política de retenção do hotel.

Ao atualizar, inclua package.json, package-lock.json e schema.sql. Mantenha o build com npm install --omit=dev && npm run build. A prévia HTML local serve para testar a seleção, troca e remoção de uma foto fictícia. Ela não envia imagens ao hotel.

### Metas iniciais de manutenção

| Minutos | Problemas |
| --- | --- |
| 10 | Vazamento, falta de energia, porta ou fechadura |
| 15 | Falta de água, tomada |
| 20 | Descarga ou vaso, iluminação, TV, Wi-Fi, cofre, telefone, secador |
| 25 | Ar pingando ou com ruído, banho sem água quente, ducha ou torneira, pia ou ralo, janela ou cortina |
| 30 | Ar que não liga ou não esfria, cama ou móvel, frigobar, outros |

Os chamados de 10 e 15 minutos entram com prioridade alta. Os prazos são estimativas operacionais iniciais, medidas desde a abertura até a conclusão, incluindo validação. Ajuste o objeto repairs e a lista priorityRepairs em rules.js conforme a operação do hotel, depois publique de novo. A nova previsão não altera o cálculo da meta original. Registros antigos sem setor permanecem na governança. O endereço e o QR Code continuam iguais. Room Service permanece em breve.

## Camareira no celular

Após o login, a camareira vê Novos pedidos e Com você. O botão Aceitar reserva o pedido. A atribuição direta pela supervisora aparece automaticamente em Com você. A fila disponível apresenta o primeiro nome. Depois do aceite ou da atribuição, a responsável vê o nome informado na íntegra. Ao concluir o serviço, toque em **Finalizar entrega** e em **Sim, finalizar**. A supervisora também pode finalizar. A recepção faz o fechamento administrativo. Para pedidos feitos pela recepção, o nome do hóspede é opcional. O menu Conta permite trocar a senha e sair. Mantenha a página aberta para receber avisos.

## Filas de operação

- **Em atraso** abre /#em-atraso com o maior atraso primeiro. São considerados todos os turnos, inclusive pedidos ainda em validação para a recepção. Cada perfil vê o que sua função permite. O limite é ultrapassado quando a hora atual excede a meta. A fila exclui entregas finalizadas, fechadas e canceladas. O contador lateral considera a fila completa. Os indicadores respeitam a seleção de setor. Os demais filtros restringem a lista abaixo.
- **Meus chamados** abre /#meus-chamados para as supervisões de governança e manutenção e exibe somente a execução da pessoa conectada. O responsável anterior deixa de ver o pedido nessa tela após uma reatribuição.
- **Visão geral** mostra atalhos para atrasos, pedidos a até cinco minutos do vencimento e tarefas do setor. Pendências incluem o fechamento administrativo. Em aberto conta apenas pedidos sem entrega.
- **Relatórios** separa o atraso da fila do atraso das entregas realizadas e mantém o prazo original mesmo após revisão da previsão. Os gráficos agrupam registros pela abertura no período. A fila operacional inclui pedidos mais antigos, mesmo se não aparecerem no período do relatório.
- **Hóspede** acompanha os itens solicitados. Se um pedido fechado for reaberto e a aba continuar aberta, o acompanhamento volta a exibir o atendimento. O prazo interno original é preservado. Na reabertura, a previsão ao hóspede é recalculada a partir da nova solicitação de atendimento.

## 1. GitHub

Crie um repositório vazio. Extraia o ZIP e envie o conteúdo da pasta, inclusive .github e .gitignore. Na raiz devem aparecer render.yaml e package.json. Nunca envie senhas, arquivos .env, a URL do banco ou as prévias pessoais. Se preferir usar Git, execute na pasta extraída, substituindo o endereço do repositório.

~~~sh
git init -b main
git add .
git status
git commit -m "Dobra com Render e Neon"
git remote add origin https://github.com/SEU-USUARIO/dobra.git
git push -u origin main
~~~

Verifique a aba Actions. O fluxo inclui PostgreSQL 16 descartável, sessões independentes, disputa de aceite e um teste visual no Chromium com contas fictícias. A publicação via Blueprint não exige que o teste termine. Confira o resultado antes de liberar aos hóspedes.

## 2. Neon

1. Crie um projeto em [Neon](https://console.neon.tech). Use um banco novo, exclusivo do Dobra. Escolha uma região próxima do serviço Render.
2. Em **Connect**, selecione banco e usuário com permissão para criar tabelas. Copie a conexão PostgreSQL completa, incluindo a senha. Pode usar a opção pooled.
3. Guarde o valor apenas no painel do Render. O servidor configura TLS para conexão externa e executa schema.sql automaticamente. Não é necessário colar SQL no painel. O deploy inicia uma instalação vazia. Se já usou o Dobra anterior, preserve o SQLite original antes de qualquer migração. Este pacote não importa dados da primeira versão.

## 3. Render

No [Render](https://dashboard.render.com), selecione **New → Blueprint**, conecte o repositório e confira o serviço. O render.yaml usa o plano gratuito para avaliação. Confira a disponibilidade do plano e os custos no painel. Para operação contínua, escolha um plano adequado ao uso 24 horas e verifique os limites do banco.

| Variável | Valor |
| --- | --- |
| DATABASE_URL | Conexão completa fornecida pelo Neon |
| ADMIN_INITIAL_PASSWORD | Senha inicial de admin informada pelo responsável, mínimo de 6 caracteres |

Aplique o Blueprint. Se já existir um serviço, configure esses dois valores manualmente em Environment. Para configuração manual, escolha Web Service, Node, NODE_ENV=production, Node 24, build com `npm install --omit=dev && npm run build`, início com `npm start` e verificação em /healthz. O processo escuta 0.0.0.0 na porta enviada pelo Render.

Aguarde o serviço ficar ativo. Abra o endereço HTTPS do painel. O caminho /healthz indica que o processo iniciou. Confira também se consegue entrar e abrir a fila para validar a conexão ao banco.

- **Equipe** — https://SEU-SERVICO.onrender.com/
- **Hóspedes** — https://SEU-SERVICO.onrender.com/hospede

Substitua o domínio pelo atribuído no painel. Use exclusivamente o segundo endereço em QR Codes nos apartamentos. Não ative GitHub Pages para servir este projeto. Não publique a demonstração local para hóspedes.

## 4. Primeiro acesso

Entre com **admin** e a senha definida no Render. No primeiro acesso de uma instalação nova, informe a senha provisória e defina uma nova senha exclusiva de 6 a 128 caracteres e entre novamente. Remova ADMIN_INITIAL_PASSWORD do ambiente após verificar o novo acesso. A conta é criada apenas quando ausente. Alterar a variável não sobrescreve uma senha existente. Guarde a senha do administrador em local protegido.

Abra **Funcionários → Cadastrar funcionário**. Preencha nome, login único, tipo e senha inicial de pelo menos 6 caracteres. Entregue a senha provisória individualmente. Números são aceitos, inclusive zeros à esquerda. No primeiro acesso e depois de uma redefinição por administrador, o funcionário precisa confirmar a senha provisória, escolher e repetir uma nova senha e entrar novamente. O painel fica bloqueado até a troca. Contas anteriores à atualização mantêm a senha e podem ser incluídas no fluxo por redefinição individual. Em **Editar** é possível mudar o nome, trocar o perfil, redefinir a senha e desativar ou reativar o acesso. A edição encerra as sessões da pessoa. Para desativar ou transferir alguém de setor, reatribua antes seus serviços em curso. O sistema preserva o histórico.

| Tipo | Permissões |
| --- | --- |
| Administrador | Todas as operações dos dois setores, relatórios, criação e edição de contas, inclusive administrativas. |
| Gerente | Todas as operações e relatórios de ambos os setores. Pode editar funcionários existentes, trocar seus perfis, redefinir senhas e alterar o acesso. Não cria usuários nem altera ou concede contas administrativas. |
| Recepção | Criar, validar no PMS, comentar, priorizar, atualizar previsão, fechar, cancelar e reabrir |
| Supervisão da recepção | Recepção e relatórios |
| Camareira | Receber avisos e aceitar pedidos disponíveis com um toque. Finalizar entregas próprias, inclusive as atribuídas pela supervisora. |
| Técnico de manutenção | Ver avisos, aceitar reparos e finalizar os próprios atendimentos. |
| Supervisão de manutenção | Aceitar, atribuir, redistribuir, comentar, priorizar, ajustar previsão, finalizar e consultar relatórios de manutenção. |
| Supervisão da governança | Aceitar, atribuir, redistribuir, comentar, priorizar, ajustar previsão, finalizar e consultar relatórios |

A conta principal admin é protegida. Outros administradores podem ser cadastrados ou promovidos em Funcionários. Use logins individuais. Gerentes e administradores também podem assumir, atribuir, reatribuir e concluir chamados de qualquer setor. A senha da própria conta é alterada em Trocar senha. O log de alterações cadastrais fica em personnel_log. As sessões expiram em 12 horas.

## 5. Atendimento ao hóspede

A tela pública inicia com a central de serviços. Em Governança, **Fazer solicitação** abre nome, apartamento, itens, quantidades e observações. Em Outros é obrigatório detalhar. O hóspede recebe um protocolo e acompanha as etapas na mesma aba. A recepção deve conferir nome e apartamento no sistema do hotel antes de liberar. A validação é manual.

O acompanhamento consulta o servidor a cada cinco segundos e guarda uma chave aleatória na sessão da aba. Não há consulta pública por apartamento ou protocolo. A chave expira em 48 horas e não é incluída no endereço. Em dispositivo compartilhado, encerre a consulta ao terminar. Ao fechar a aba ou perder a chave, consulte a recepção com o protocolo. O visitante não recebe dados cadastrais, comentários internos ou sobrenomes.

O aceite exibe hora e primeiro nome. Uma atribuição pela supervisora reserva o serviço e identifica a responsável atual. A tela também indica reatribuições. A estimativa inicial soma ao horário do pedido o maior prazo dos itens. A equipe pode selecionar o chamado e atualizar os minutos restantes. O painel mantém a meta original para medir atrasos inclusive após alterações de previsão.

| Pedido | Meta inicial |
| --- | --- |
| Papel higiênico | 10 min |
| Shampoo, condicionador, sabonete, toalha, travesseiro | 15 min |
| Lençol, cobertor, outros | 20 min |
| Apartamento sujo | 30 min e prioridade alta |
| Arrumação | 40 min |

Edite catalog em rules.js e publique novamente para ajustar metas dos próximos pedidos. Os avisos funcionam com a aplicação aberta e dependem do navegador. Não há envio de push com a aplicação encerrada.

## 6. Relatórios e operação

O painel agrega por data de abertura, com pendências anteriores na fila. Governança e manutenção recebem apenas chamados liberados do próprio setor. Os relatórios incluem tempo médio do pedido à entrega, espera até aceite ou atribuição, execução, fechamento, percentil 90, metas, volumes por faixa de horário, responsável, itens, apartamentos e reaberturas. O filtro por pessoa usa a responsável atual ou a última. Reaberturas preservam o horário inicial. Há CSV e impressão. Compare resultados considerando andares, ocupação e tipo de trabalho.

Antes do uso, teste com dois celulares e a recepção. Envie uma solicitação, valide, tente aceitar simultaneamente, confira o nome e a previsão, atualize o prazo, finalize e feche. Revise retenção de dados, cópias e restauração do banco com o responsável pelo Neon. A versão é para uma unidade, com histórico carregado integralmente em mudanças. Em operações grandes, valide volume e latência. Limites internos de tentativas usam login e endereço do par TCP, que pode ser compartilhado no proxy. Monitore o uso do plano, principalmente ao manter telas abertas.

## 7. Desenvolvimento e testes

Use Node 24. Na raiz, execute `npm install` e `npm test`. O padrão local usa SQLite temporário, sem ler a variável DATABASE_URL de produção nos testes. TEST_DATABASE_URL deve apontar somente para banco descartável vazio. O CI já configura esse banco. Para o roteiro visual:

~~~sh
python -m pip install playwright
python -m playwright install chromium
python browser_test.py
~~~

Para rodar o servidor em desenvolvimento, configure DATABASE_URL para um banco Neon separado e ADMIN_INITIAL_PASSWORD no ambiente, rode `npm run build` e `npm start`. Sem DATABASE_URL o servidor de produção recusa inicializar. Em desenvolvimento local também é possível definir DATA_DIR para uma pasta nova de SQLite, sem DATABASE_URL e com HOST=127.0.0.1.

O arquivo hospede.html é gerado por build.js a partir do formulário comum, do catálogo, de guest-language.js e de guest.js. Execute novamente o build ao alterar a interface. O comando `npm run demo` gera duas prévias offline com dados fictícios e senha de exemplo independente. Nunca use informações reais nesses arquivos.

Referências técnicas: [Render Blueprint](https://render.com/docs/blueprint-spec), [Render Web Services](https://render.com/docs/web-services), [Neon com Node.js](https://neon.com/docs/guides/node).
