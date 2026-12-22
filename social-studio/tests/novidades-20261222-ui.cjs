// Testa o ponto de entrada real do Studio, com cloud em memória e rede externa bloqueada.
// Com PLAYWRIGHT_MODULE e CHROME apontados para dependências instaladas localmente.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright-core');
const root=path.resolve(__dirname,'..');
const analytics={schema:2,timezone:'America/Sao_Paulo',lastImport:'2026-12-22T11:00:00Z',records:Array.from({length:30},(_,i)=>({id:'https://www.instagram.com/p/FIXTURE_'+i+'/',date:'2026-12-'+String(21-Math.floor(i/3)).padStart(2,'0'),hour:10+i%3,minute:0,type:i%3?'Reel':'Carrossel',text:'Escolher um celular pelo uso '+(i%2?'em Itaú de Minas, mande uma mensagem no WhatsApp.':'compare uma tarefa.'),views:100+i,reach:80,impressions:null,likes:0,comments:0,shares:0,saves:1,replies:null,clicks:null,interactions:1,source:'fixture.csv'}))};
const mock=`
 window.__qaRole='owner';window.__qaPerson='Thiago';window.STUDIO_HORIZON_RELEASE=true; window.__qaReady=true;window.__qaWrites=0;
 state=StudioShared.emptyState();state.notes['2026-12-22']='Nota legada fictícia';
 const callbacks=[];const sample=${JSON.stringify(analytics)};
 save=function(){StudioShared.flatten(state);window.__qaWrites++};
 window.StudioCloud={get ready(){return window.__qaReady},get role(){return window.__qaRole},get person(){return window.__qaPerson},authReady:true,pendingCount:0,records:new Map(),subscribe(fn){callbacks.push(fn);fn(sample);return()=>{}},plan(){return {add:[],same:[],conflicts:[]}},snapshot(){return {state,analytics:sample}},migrateLegacy(){return Promise.resolve({})}};
 document.body.dataset.cloudLocked='false';window.__qaNotify=()=>callbacks.forEach(f=>f(sample));`;
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;console.log('OK '+m)};
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',args:['--disable-background-networking']});
 try{
  for(const width of [390,1280]){
   const page=await browser.newPage({viewport:{width,height:900}}),errors=[];page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));
   await page.clock.setFixedTime(new Date('2026-12-22T11:15:00Z'));
   await page.route('**/*',route=>{
    const url=new URL(route.request().url());if(url.hostname!=='studio.test'||!url.pathname.startsWith('/social-studio/'))return route.abort();
    const relative=url.pathname.slice('/social-studio/'.length)||'index.html';
    if(relative==='shared-20261113/cloud-runtime.js')return route.fulfill({contentType:'application/javascript',body:mock});
    // Firebase auth and direct snapshots stay off in this no-network laboratory.
    if(['shared-20261113/store-login.js','shared-20261113/auto-migration.js','shared-20261113/metricool-insights.js','shared-20261113/instagram-insights.js'].includes(relative))return route.fulfill({contentType:'application/javascript',body:'/* isolated fixture */'});
    const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
    const ext=path.extname(file);return route.fulfill({body:fs.readFileSync(file),contentType:{'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'}[ext]||'text/plain'});
   });
   await page.goto('http://studio.test/social-studio/');await page.locator('#studio-operacao .so-tabs').waitFor();
   await page.evaluate(()=>{setDate('2026-12-22')});
   const h=page.locator('#studio-operacao');const tab=async name=>{const nav=h.locator('.so-tabs [data-so="'+name+'"]');if(await nav.count())await nav.click();else{await h.locator('.so-tabs [data-so="gestao"]').click();await h.locator('.so-manage [data-so="'+name+'"]').click()}};
   const choose=async()=>{const i=h.locator('[data-interact]').first();if(await i.count())await i.click()};const record=async()=>{await choose();await h.locator('[data-so=record]').click();await h.locator('[data-form=publish]').waitFor()};
   ok(await h.locator('[data-novidade=radar]').count()===0,width+' Radar fora do Agora');
   ok(await h.locator('[data-novidade=oferta]').count()===0,width+' oferta fora do Agora');
   ok(await h.locator('[data-form=publish]').count()===0,width+' uma ação por vez');
   const beforeOverview=await page.evaluate(()=>window.__qaWrites);
   await h.locator('[data-so=day-plan]').click();
   ok(await h.locator('.so-day-card[data-plan-kind=story]').count()===6,width+' roteiro do dia lista os seis Stories');
   ok(await h.locator('.so-day-card[data-plan-kind=principal]').count()===2,width+' carrossel e Reel aparecem separados');
   ok((await h.locator('.so-day-plan').innerText()).includes('iPhone 18 Pro Max')&&(await h.locator('.so-day-plan').innerText()).includes('Story 6'),width+' nomes e falas nas etapas completas');
   ok(await page.evaluate(()=>window.__qaWrites)===beforeOverview,width+' roteiro completo apenas consulta, sem alterar progresso');
   await h.locator('.so-day-plan [data-so=agora]').first().click();
   ok(await h.locator('.so-action-title').innerText()==='Gravar agora',width+' voltar mantém a etapa');

   ok(await page.locator('#mobileNav').isHidden()&&await page.locator('#sideNav').isHidden(),width+' navegação antiga não compete com a nova');
   ok(await h.locator('[data-interact]').count()>=2,width+' Studio pergunta e oferece escolhas');await choose();ok(await h.locator('.so-interaction-tip').count()===1,width+' escolha produz cena e interação');ok((await h.locator('.so-script blockquote').innerText()).includes('Quanto vale seu usado no iPhone 18 Pro Max?')&&!(await h.locator('.so-script blockquote').innerText()).includes('PREMIUM22'),width+' fala exata da troca sem código público');
   await h.locator('[data-so=show-top3]').click();
   ok(await h.locator('#so-device-pick [data-device]').count()===3,width+' três sugestões sem estoque confirmado');
   await h.locator('#so-device-pick [data-device]').nth(1).click();
   ok((await h.locator('.so-device strong').textContent()).match(/iPhone (14 Pro Max|15 Pro)/),width+' escolha troca modelo do card');
   ok((await h.locator('.so-script').textContent()).match(/iPhone (14 Pro Max|15 Pro)/),width+' fala e cena seguem modelo escolhido');
   await h.locator('[data-so=show-top3]').click();
   const pick=h.locator('[data-form=device-idea]');
   await pick.locator('input[name=model]').fill('TV');
   await pick.locator('button').click();
   ok((await h.locator('.so-device strong').textContent()).match(/iPhone (14 Pro Max|15 Pro)/),width+' TV não entra como sugestão');
   await pick.locator('input[name=model]').fill('Redmi Note 17');
   await pick.locator('button').click();
   ok((await h.locator('.so-script').textContent()).includes('Redmi Note 17'),width+' sugestão livre da Isis aceita celular');
   await h.locator('[data-so=show-top3]').click();
   await h.locator('#so-device-pick [data-device]').first().click();
   ok((await h.locator('.so-script').textContent()).includes('iPhone 18 Pro Max'),width+' retorno ao protagonista');
   const rect=await h.locator('[data-so=record]').boundingBox();ok(rect.y+rect.height<=1000,width+' CTA principal próximo à primeira dobra');if(width===390){await page.setViewportSize({width:360,height:780});const q=await h.locator('[data-so=record]').boundingBox();if(process.env.ISIS_QA_SCREENSHOT){await page.screenshot({path:process.env.ISIS_QA_SCREENSHOT+'.small.png'});console.log('SMALL RECT',q)}ok(q.y+q.height<=1050,'360x780 CTA alcançável com rolagem curta');await page.setViewportSize({width:390,height:900})}

   await record();
   ok(await h.locator('[data-form=publish] button[type=submit]').isDisabled(),width+' trava inicia desativada');
   ok(await h.locator('[data-so=reply]').count()===1,width+' resposta de Direct pronta para aprovação manual');
   for(const box of await h.locator('[data-form=publish] input[type=checkbox]').all())await box.check();
   ok(await h.locator('[data-form=publish] button[type=submit]').isEnabled(),width+' cinco itens liberam a etapa normal');
   await h.locator('[data-form=publish] button[type=submit]').click();
   await tab('estoque');
   const f=h.locator('[data-form=stock]');await f.locator('[name=model]').fill('iPhone 18 Pro Max');await f.locator('[name=brand]').selectOption('iPhone');await f.locator('[name=color]').fill('Azul');await f.locator('[name=memory]').fill('256');await f.locator('[name=qty]').fill('1');await f.locator('[name=price]').fill('1000');await f.locator('[name=valid]').fill('2026-12-22');await f.locator('[name=condition]').selectOption('Novo lacrado');await f.locator('[name=warranty]').selectOption('Garantia da loja');await f.locator('[name=physical]').check();await f.locator('[name=priceChecked]').check();await f.locator('button[type=submit],button.btn.primary').click();
   await tab('oferta');
   const offer=h.locator('[data-novidade=oferta]');
   ok((await offer.innerText()).includes('Nenhum brinde autorizado'),width+' brinde não automático');
   await offer.locator('[name=gift]').selectOption({label:'Capa protetora + película 3D'});await offer.locator('[name=approved]').check();await offer.locator('button').click();
   await tab('agora');await record();ok((await h.locator('.so-caption').textContent()).includes('Brinde confirmado'),width+' autorização do Thiago aparece na legenda');
   await page.evaluate(()=>{window.__qaRole='editor';window.__qaPerson='Isis'});await tab('agora');
   ok(await h.locator('.so-tabs [data-so=gestao]').count()===0,width+' Isis não recebe edição da gestão');
   ok(await h.locator('.so-tabs [data-so=estoque]').count()===0,width+' Isis não tem cadastro de estoque');
   if(process.env.ISIS_QA_SCREENSHOT&&width===390){await h.locator('[data-so=unrecord]').click();await page.locator('.toast').evaluate(x=>x.classList.add('hide'));await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:process.env.ISIS_QA_SCREENSHOT,fullPage:false});}
   await tab('fechar');await h.locator('[data-form=quickclose] [name=whatsapp]').fill('3');await h.locator('[data-form=quickclose] button').click();
   ok(await page.evaluate(()=>StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data.report.whatsapp===3),width+' fechamento rápido salva conversa real');
   await tab('lote');for(let i=0;i<3;i++)await h.locator('[data-so=batch-done]').click();
   ok((await h.innerText()).includes('três vídeos estão gravados'),width+' lote de três gravações');
   ok(await page.evaluate(()=>Object.keys(StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data.done).length===1),width+' lote não marca publicado');
   await page.evaluate(()=>{window.__qaRole='editor';window.__qaPerson='Thuane'});await tab('agora');
   ok(await h.locator('.so-tabs [data-so=gestao]').count()===0&&(await h.innerText()).includes('Sem tarefas atribuídas'),width+' Thuane fora da rotina sem excluir histórico');
   await page.evaluate(()=>{window.__qaRole='owner';window.__qaPerson='Karen'});await tab('agora');
   ok(await h.locator('.so-tabs [data-so=gestao]').count()===1,width+' Karen autenticada como owner tem gestão');
   await tab('oferta');ok(await h.locator('[data-novidade=oferta]').count()===1,width+' Karen acessa gestão');
   await tab('gestao-dados');
   await h.getByText('Importar backup existente (alternativa)',{exact:true}).click();
   const gf=h.locator('[data-form=gestao-import]');
   const backup={geradoEm:'2026-12-21T20:00:00Z',produtos:[{id:'p-real',tipo:'iPhone',modelo:'iPhone 14 Pro Max',qtd:12,status:'estoque',entrada:'2026-10-01',condicao:'Seminovo',imei:'111111111111111'},{id:'p-sold',tipo:'iPhone',modelo:'iPhone 17 Pro Max',qtd:1,status:'vendido',entrada:'2026-10-03'}],vendas:[{dia:'2026-12-20',cliente:{nome:'CLIENTE_FICTICIO'},itens:[{pid:'p-sold',tipo:'iPhone',qtd:1,custo:9999}]}]};
   await gf.locator('input').setInputFiles({name:'gestao-teste.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
   await gf.locator('button').click();
   await h.getByText('Retrato de 2026-12-21',{exact:true}).waitFor();
   ok(await page.evaluate(()=>{const x=StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data.gestaoInsights;return x.total===1&&x.rows.some(r=>r[0]==='iPhone 14 Pro Max'&&r[1]===12)&&!JSON.stringify(x).includes('CLIENTE_FICTICIO')&&!JSON.stringify(x).includes('111111111111111')&&!JSON.stringify(x).includes('9999')}),width+' backup local -> somente resumo por modelo sincronizável');
   const agg={tipo:'studio-gestao-agregado-v1',asof:'2026-12-22',stock:[['iPhone 14 Pro Max',5,80,0],['iPhone 13',7,60,0]],monthly:[{month:'2026-12',orders:22,rows:[['iPhone 18 Pro Max',4],['iPhone 14 Pro Max',2]]}]};
   await h.locator('[data-form=gestao-aggregate] textarea').fill(JSON.stringify(agg));await h.locator('[data-form=gestao-aggregate] button').click();
   await h.getByText('Retrato de 2026-12-22',{exact:true}).waitFor();
   ok((await h.innerText()).includes('22 vendas da loja')&&(await h.innerText()).includes('mínimo observado')&&(await h.innerText()).includes('paradas >45 dias'),width+' agregado parcial informa cobertura e não simula total');
   ok(await page.evaluate(()=>{const x=StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data.gestaoInsights;return x.partial&&x.total===6&&x.orders===22&&x.rows.some(r=>r[0]==='iPhone 13'&&r[4]===null)}),width+' agregado salvo sem inventar venda ausente');


   await page.evaluate(()=>{window.__qaRole='owner';window.__qaPerson='Thiago'});
   await tab('fechar');const close=h.locator('[data-form=close]');for(const [k,v] of Object.entries({respostas:'4',whatsapp:'3',orcamentos:'2',vendas:'1'}))await close.locator('[name='+k+']').fill(v);
   await close.locator('[name=loss]').selectOption('Preço');await close.locator('button').click();
   const report=h.locator('[data-novidade=relatorio]');ok(await report.getByText('Semana comercial',{exact:false}).count()>0,width+' resumo semanal disponível');
   ok((await report.innerText()).includes('Pendente'),width+' dia não preenchido continua pendente');
   await tab('descoberta');ok(await h.locator('[data-novidade=descoberta]').count()===1,width+' descoberta usa fonte importada existente');
   await tab('criativos');ok(await h.locator('[data-novidade=criativos]').count()===1,width+' criativos integrados');
   await h.locator('[data-cr-form] button[type=submit]').click();await h.locator('[data-cr=activate]').click();
   await tab('agora');ok((await h.innerText()).includes('aguarda aprovação'),width+' aprovação visível no Agora');
   ok(await h.locator('[data-form=publish]').count()===0,width+' criativo novo não reutiliza gravação antiga');
   await choose();await h.locator('[data-so=record]').click();ok(await h.locator('[data-form=publish]').count()===0,width+' aprovação obrigatória antes de avançar');
   await tab('criativos');await h.locator('[data-cr=preview]').click();await h.locator('[data-cr-previews] canvas').first().waitFor();
   ok(await h.locator('[data-cr-previews] canvas').count()===5,width+' prévia de cinco imagens reais com logo existente');
   ok(await h.locator('[data-cr=download]').first().isDisabled(),width+' download bloqueado enquanto não aprovado');
   for(const box of await h.locator('[data-cr-review] input').all())await box.check();
   await h.locator('[data-cr-review] button[type=submit]').click();
   await tab('agora');await record();for(const box of await h.locator('[data-form=publish] input[type=checkbox]').all())await box.check();
   ok(await h.locator('[data-form=publish] button[type=submit]').isEnabled(),width+' aprovação + checklist libera somente registro');
   ok(!(await h.locator('.so-caption').first().textContent()).includes('PREMIUM22')&&!(await h.locator('.so-caption').first().textContent()).includes('R$'),width+' criativo educativo mantém código, não anuncia preço');
   await tab('radar');const radar=h.locator('[data-novidade=radar]');
   await radar.getByText('Adicionar referência manual',{exact:true}).click();const rf=radar.locator('[data-radar-form=manual]');await rf.locator('[name=url]').fill('https://www.instagram.com/reel/FICTICIO1/');await rf.locator('[name=brand]').selectOption('iPhone');await rf.locator('[name=format]').selectOption('Demonstração');await rf.locator('[name=hook]').fill('Comparação de câmera');await rf.locator('[name=views]').fill('100');await rf.locator('[name=checked]').check();await rf.locator('button').click();
   await radar.locator('[data-radar-action=choose]').click();await tab('agora');ok((await h.locator('.so-sub').last().innerText()).includes('Pronta'),width+' só referência selecionada aparece no Agora');
   await tab('concorrentes');ok(await h.locator('[data-novidade=concorrentes] [data-comp-form]').count()===1,width+' concorrentes integrados');
   for(const price of ['1000','1100']){
    const cf=h.locator('[data-comp-form]');await cf.locator('[name=vendor]').fill('Loja Fictícia');await cf.locator('[name=brand]').selectOption('iPhone');await cf.locator('[name=model]').fill('iPhone 17');await cf.locator('[name=gb]').fill('256');await cf.locator('[name=color]').fill('Azul');await cf.locator('[name=condition]').selectOption('Novo lacrado');await cf.locator('[name=payment]').selectOption('Pix');await cf.locator('[name=price]').fill(price);await cf.locator('[name=observed]').check();await cf.locator('button').click();
   }
   ok((await h.locator('[data-novidade=concorrentes]').innerText()).includes('mudança(s) de preço comparável'),width+' nova observação equivalente mostra alerta interno');
   await tab('melhorias');ok((await h.innerText()).includes('Conselho de melhoria'),width+' conselho IA na gestão');
   const begin='2026-12-16',end='2026-12-22',audit={inicio:begin,fim:end,observacao:'Muse relata testar avaliação da troca',sugestoes:[{tipo:'Testar',titulo:'Avaliação do usado',acao:'Testar enquete da troca',metric:'whatsapp',valor:3}]};
   await h.locator('[data-mu-import] textarea').fill(JSON.stringify(audit));await h.locator('[data-mu-import] button').click();
   ok((await h.innerText()).includes('Avaliação do usado')&&(await h.innerText()).includes('pendente'),width+' importação manual com dados exatos');
   await h.locator('[data-mu=validada]').click();await h.locator('[data-mu=testando]').click();
   ok((await h.innerText()).includes('testando')&&(await h.innerText()).includes('Aguarde 7 dias'),width+' validação e teste não publicam automaticamente');
   await tab('semana');ok((await h.innerText()).includes('PREMIUM22')&&(await h.innerText()).includes('PARADO26'),width+' calendário anterior intacto');
   ok(await page.evaluate(()=>StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).text.includes('Nota legada fictícia')),width+' nota legada preservada');
   ok(await page.evaluate(()=>{const d=StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data;return d.stock?.length===1&&!!d.done?.enquete&&d.report?.vendas===1}),width+' estoque, bloco e fechamento compartilham a nota sem sobrescrita');
   ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' sem rolagem horizontal');
   await page.evaluate(()=>{const date='2026-12-22',R=StudioRoteiro,M=StudioComercial;const old=M.unpack(state.notes[date],R).data;const sample=old.stock[0],mk=(id,model,qty,since,condition)=>({...sample,id,model,qty,since,condition});state.notes[date]=M.pack(state.notes[date],{stock:[...old.stock,mk('max','iPhone 18 Pro Max',2,'2026-11-10','Novo lacrado'),mk('used','iPhone 14 Pro Max',7,'2026-10-01','Seminovo')],done:{},rec:{},interact:{},creative:null,campaign:'Xiaomi'},R);window.__qaRole='editor';window.__qaPerson='Isis';window.__qaNotify()});
   await tab('agora');ok((await h.locator('.so-device').innerText()).includes('18 Pro Max'),width+' foco corrigido vence pauta de marca antiga com estoque confirmado');
   const top=h.getByText('Top 3 · escolha seu celular',{exact:false});await top.click();
   ok((await h.locator('.so-rank li').first().innerText()).includes('18 Pro Max'),width+' ranking visual prioriza o aparelho pedido');
   ok((await h.locator('.so-rank li').nth(1).innerText()).includes('14 Pro Max'),width+' segundo foco é seminovo prioritário');
   if(process.env.ISIS_QA_SCREENSHOT&&width===390){await page.evaluate(()=>{scrollTo(0,0);document.querySelector('.toast')?.classList.add('hide');document.getElementById('cloud-status').textContent='Prévia · dados fictícios de teste';});await page.screenshot({path:process.env.ISIS_QA_SCREENSHOT+'.open.png',fullPage:false})}
   await choose();ok((await h.locator('.so-interaction-tip').innerText()).length>15,width+' interação adaptada é executável');
   if(process.env.ISIS_QA_SCREENSHOT&&width===390){await page.evaluate(()=>{scrollTo(0,0);document.querySelector('.toast')?.classList.add('hide');document.getElementById('cloud-status').textContent='Prévia · dados fictícios de teste';});await page.screenshot({path:process.env.ISIS_QA_SCREENSHOT+'.focus.png',fullPage:false})}
   await page.clock.setFixedTime(new Date('2026-12-23T11:15:00Z'));
   await page.evaluate(()=>{const R=StudioRoteiro,M=StudioComercial,old=M.unpack(state.notes['2026-12-22'],R).data;const u=old.stock.find(x=>x.id===old.batch.unit)||old.stock[0];state.notes['2026-12-23']=M.pack(state.notes['2026-12-23'],{stock:[{...u,added:'2026-12-23',checkedDate:'2026-12-23',valid:'2026-12-23'}]},R);setDate('2026-12-23')});
   await tab('lote');ok((await h.innerText()).includes('lote desta semana está pronto')&&!(await h.innerText()).includes('PRESENTE23'),width+' lote é reaproveitado sem código público e com conferência física');
      await page.evaluate(()=>{window.__qaRole='owner';window.__qaPerson='Karen';setDate('2027-01-05')});await tab('semana');
   ok((await h.innerText()).includes('05/01')&&await h.locator('[data-form=time]').count()===1,width+' calendário vivo de janeiro editável');
   await h.locator('[name=topic]').selectOption('Troca e orçamento');await h.locator('[name=slot]').selectOption('12:00');await h.locator('[data-form=time] button').click();
   ok(await page.evaluate(()=>StudioComercial.unpack(state.notes['2027-01-05'],StudioRoteiro).data.plan.topic==='Troca e orçamento'),width+' pauta futura salva sem tocar dezembro');
   await page.clock.setFixedTime(new Date('2027-01-05T11:15:00Z'));
   await tab('melhorias');await h.locator('[data-mu=open][data-date="2026-12-22"]').click();
   ok((await h.innerText()).includes('Avaliação do usado')&&await h.locator('[data-mu=concluida]').count()===1,width+' avaliação antiga recuperada após sete dias');
   await h.locator('[data-mu=concluida]').click();
   ok(await page.evaluate(()=>StudioComercial.unpack(state.notes['2026-12-22'],StudioRoteiro).data.museReview.items[0].status==='concluida'),width+' conclusão auditada guarda histórico e não altera pauta');
   await page.evaluate(()=>setDate('2027-01-05'));

   await page.clock.setFixedTime(new Date('2027-01-05T11:15:00Z'));await page.evaluate(()=>{window.__qaRole='editor';window.__qaPerson='Isis';setDate('2027-01-05')});await tab('agora');
   ok(await h.locator('.so-photo-link').count()===1,width+' catálogo de fotos ligado à tela da Isis');await h.locator('[data-so=quick-mode]').click();
   ok((await h.innerText()).includes('MODO RÁPIDO')&&await h.locator('.so-kicker').innerText()==='AGORA · 0/3 Stories · MODO RÁPIDO',width+' modo rápido de três stories sem cobrança');
   await h.locator('[data-so=day-plan]').click();
   ok(await h.locator('.so-day-card[data-plan-kind=story]').count()===3&&await h.locator('.so-day-card[data-plan-kind=principal]').count()===0,width+' visão completa respeita modo rápido');
   await h.locator('.so-day-plan [data-so=agora]').first().click();

   for(let i=0;i<3;i++){await record();const checks=await h.locator('[data-form=publish] input[type=checkbox]').all();for(const b of checks)await b.check();await h.locator('[data-form=publish] button[type=submit]').click()}
   ok((await h.innerText()).includes('concluiu o roteiro'),width+' três stories publicados encerram o dia');
   ok(await page.evaluate(()=>{const d=StudioComercial.unpack(state.notes['2027-01-05'],StudioRoteiro).data;return d.quickMode&&Object.keys(d.done).length===3&&Object.values(d.done).every(x=>x.storyCount===1&&x.format==='Stories')}),width+' nenhum Reel fantasma/sem publicação de bônus');
   await page.evaluate(()=>{window.__qaRole='editor';window.__qaPerson='Karina';setDate('2027-01-05');window.StudioSalesCatalog={get:()=>({source:{atualizado:'2027-01-05T11:15:00Z',itens:[{tipo:'iPhone',modelo:'iPhone 18 Pro Max',cap:'256GB',cor:'Azul',cond:'novo',q:7,preco:9999,f:'p/teste.jpg',obs:'não copiar',i:'id-interno'}]}})}});
   await tab('estoque');await h.getByText('Escolher pelo catálogo e pelas fotos',{exact:true}).click();await h.locator('[data-catalog-pick]').first().click();
   const stockForm=h.locator('[data-form=stock]');ok(await stockForm.locator('[name=model]').inputValue()==='iPhone 18 Pro Max'&&await stockForm.locator('[name=memory]').inputValue()==='256',width+' pré-cadastro do catálogo real formato');
   ok(await stockForm.locator('[name=qty]').inputValue()===''&&await stockForm.locator('[name=price]').inputValue()===''&&!(await stockForm.locator('[name=physical]').isChecked())&&await stockForm.locator('[name=physical]').isDisabled(),width+' não presume quantidade, preço ou conferência');
   await page.evaluate(()=>setDate('2027-02-28'));await tab('semana');ok((await h.innerText()).includes('28/02'),width+' horizonte até último dia de fevereiro');
      await page.clock.setFixedTime(new Date('2027-02-22T11:15:00Z'));await page.reload();await h.locator('.so-tabs').waitFor();
   ok(await page.locator('#studio-live-date').inputValue()==='2027-02-22'&&(await h.innerText()).includes('MAX270222'),width+' abertura real em fevereiro usa a data atual no plano vivo');
      await page.evaluate(()=>{window.STUDIO_HORIZON_RELEASE=false;window.__qaRole='owner';window.__qaPerson='Thiago'});await tab('semana');
   ok((await h.innerText()).includes('jan–fev em prévia')&&await h.locator('[data-form=time]').count()===0,width+' data futura em modo seguro quando regras não publicadas');
   ok(!errors.length,width+' sem erro de JS: '+errors.join(','));
   await page.close();
  }
  console.log(checks+' verificações integradas OK');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
