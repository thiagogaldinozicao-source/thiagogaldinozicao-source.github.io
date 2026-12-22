(()=>{'use strict';
const M=window.StudioComercial,R=window.StudioRoteiro;if(!M||!R||typeof DAYS==='undefined')return;
const host=document.createElement('section');host.id='studio-operacao';const home=$('view-hoje');home.classList.add('so-enabled');home.prepend(host);
const back=document.createElement('button');back.type='button';back.className='btn';back.textContent='Voltar ao Agora';back.onclick=()=>{section='agora';view('hoje')};$('view-resultados')?.querySelector('.section-head')?.append(back);
const esc=safe, E=(v)=>esc(String(v??'')), opts=(xs,v)=>xs.map(x=>'<option'+(x===v?' selected':'')+'>'+E(x)+'</option>').join('');
const node=(id)=>document.getElementById(id);
function entry(date){return M.unpack(state.notes[date],R).data}
function update(date,fields){
 if(!window.StudioCloud?.ready)throw Error('Aguarde a conexão com o Studio antes de salvar.');
 let packed;try{packed=M.pack(state.notes[date],fields,R)}catch(e){if(/anotações deste dia estão cheias/i.test(e.message))throw Error('O registro deste dia atingiu o limite de 4.000 caracteres. Nenhuma alteração foi salva. Preserve o histórico e fale com o gestor.');throw e}
 if(packed.length>4000)throw Error('O registro deste dia atingiu o limite compartilhado de 4.000 caracteres. Nenhuma alteração foi salva; preserve os registros anteriores.');
 StudioShared.validate('notes',date,packed);
 state.notes[date]=packed;save();
 if(state.notes[date]!==packed)throw Error('O Studio recusou a mudança. Confira o estado da sincronização.');
}
const inv=(date)=>M.inventory(KEYS.map(entry),date);
const status=()=>{const c=window.StudioSalesCatalog?.get();return !c?.source||!!c.error||!window.StudioVendas?.fresh(c.source.atualizado,Date.now())};
let section='agora', brand='',tag='',kind='',editId='',drawnDate='';
const extensions=window.StudioNovidades;
const tabs=[['agora','Agora'],['estoque','Estoque parado'],['fechar','Fechamento'],['ideias','Ideias'],['semana','Semana'],...(extensions?.list()||[]).filter(x=>!['radar','oferta','relatorio'].includes(x.id)).map(x=>[x.id,x.label])];
const expanded=new Set();
const api={entry,update,redraw:()=>draw(),toast,copy,esc:E,ready:()=>!!window.StudioCloud?.ready,role:()=>window.StudioCloud?.role||null,local:M.local,dates:()=>KEYS.slice(),publications:()=>window.StudioCloud?.ready?(extensions?.publications()||[]):[],publicationSource:()=>window.StudioCloud?.ready?extensions?.publicationSource():null,openResults:()=>view('resultados')};
function moduleHtml(id,c,collapsible=false){
 const x=extensions?.get(id);if(!x)return '';
 let body;try{body=x.render(c,api)}catch(e){body='<div class="so-box"><p class="so-bad">Não foi possível abrir este recurso. O restante do Studio permanece disponível.</p></div>'}
 const inner='<div class="sn-mount" data-novidade="'+E(id)+'">'+body+'</div>';
 return collapsible?'<details class="sn-box" data-nov-toggle="'+E(id)+'" '+(expanded.has(id)?'open':'')+'><summary>'+E(x.label+(id==='radar'?' · '+(Array.isArray(c.d.radar?.items)?c.d.radar.items.length:0)+' referências observadas':''))+'</summary>'+inner+'</details>':inner;
}
function mountModules(c){
 host.querySelectorAll('[data-nov-toggle]').forEach(el=>el.addEventListener('toggle',()=>{if(!el.isConnected)return;if(el.open)expanded.add(el.dataset.novToggle);else expanded.delete(el.dataset.novToggle)}));
 host.querySelectorAll('[data-novidade]').forEach(el=>{try{extensions?.get(el.dataset.novidade)?.bind(el,c,api)}catch(e){el.textContent='Não foi possível abrir este recurso; o restante do Studio continua disponível.'}});
}
function creativeOk(c){return window.StudioNovidadesCreative?.canPublish(c)!==false}

for(const nav of [$('sideNav'),$('mobileNav')])nav?.classList.add('studio-operacao-oculto');
document.querySelector('.mast h1').textContent='Zicão Social Studio';
document.querySelector('.mast .lead').textContent='Celulares da loja. Um bloco por vez, conversa no WhatsApp e venda.';
const footer=document.querySelector('.side-foot small');if(footer)footer.textContent='iPhone • Xiaomi • Redmi • POCO • Realme. Itaú de Minas e região.';
$('nextStory').textContent='Meu próximo bloco';$('nextStory').onclick=()=>{section='agora';view('hoje');draw();host.scrollIntoView({block:'start'})};
function field(name,label,type='text',val='',opt=''){return '<label class="so-field">'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(val)+'" '+opt+'></label>'}
function select(name,label,values,v){return '<label class="so-field">'+E(label)+'<select name="'+name+'">'+opts(values,v)+'</select></label>'}
function check(name,label,v=false,disabled=false){return '<label class="so-check"><input type="checkbox" name="'+name+'" '+(v?'checked ':'')+(disabled?'disabled':'')+'> '+E(label)+'</label>'}
function button(name,label,extra=''){return '<button type="button" class="btn '+extra+'" data-so="'+name+'">'+E(label)+'</button>'}
function context(){
 const date=selectedDate,d=entry(date),day=M.schedule(date,d.strong!==false,d.slot),done=d.done||{},block=day.blocks.find(x=>!done[x.id]),stock=inv(date);
 if(d.campaign&&M.brands.includes(d.campaign))day.brand=d.campaign;
 const pool=day.unitCount===3?stock:stock.filter(u=>u.brand===day.brand);
 const unique=new Map();
 for(const u of pool)if(date===M.local().date&&M.physical(u,date)&&!unique.has(u.model.trim().toLowerCase()))unique.set(u.model.trim().toLowerCase(),u);
 const units=[...unique.values()].slice(0,day.unitCount),unit=units[0]||pool[0];
 const c={date,d,day,done,block,unit,units,p:block?M.build(date,day,block,units):null};
 if(c.p&&window.StudioNovidadesOffer)c.p=window.StudioNovidadesOffer.decorate(c,c.p,M);
 if(c.p&&window.StudioNovidadesCreative)c.p=window.StudioNovidadesCreative.content(c)||c.p;
 return c;
}
function catalogNotice(){
 if(window.StudioCloud?.role!=='owner'||!status())return '';
 const c=window.StudioSalesCatalog?.get(),dt=Date.parse(c?.source?.atualizado);
 const stamp=Number.isFinite(dt)?' Última atualização: '+new Date(dt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+'.':'';
 return '<aside class="so-catalog"><p class="so-bad" role="status"><b>Catálogo vencido ou indisponível.</b>'+E(stamp)+' No Gestão, confira o estoque e publique o catálogo. Depois volte aqui e clique em Verificar atualização. Isso não substitui a conferência física.</p><div class="so-actions">'+button('refresh','Verificar atualização')+'<a class="btn" href="https://thiagogaldinozicao-source.github.io/catalogo/" target="_blank" rel="noopener">Abrir catálogo público</a></div></aside>';
}
const flagsOf=f=>Object.fromEntries(['checked','price','phones','noData','copyReady'].map(k=>[k,f.has(k)]));
function refreshPublish(form){
 const c=context(),b=form.querySelector('button[type=submit]'); if(!b)return;
 b.disabled=c.date!==M.local().date||!window.StudioCloud?.ready||c.p?.caption!==host.querySelector('.so-caption')?.textContent||!creativeOk(c)||!M.canRecord(c.p,flagsOf(new FormData(form)));
}
function agora(c){
 const {date,d,day,done,block,unit,p}=c,count=Object.keys(done).filter(id=>day.blocks.some(x=>x.id===id)).length;
 let h='<div class="so-box"><div class="so-kicker">AGORA · '+E(count+'/'+day.blocks.length)+' bloco(s)</div>';
 if(date<'2026-12-21')return h+'<h2>Registro histórico</h2><p>As marcações e os resultados anteriores continuam preservados.</p>'+button('archive','Ver resultados antigos')+'</div>';
 h+=catalogNotice();
 if(!block)return h+'<h2>Roteiro concluído</h2><p>Registre os resultados do dia. Um zero informado conta; campo vazio não conta.</p>'+button('fechar','Fechar o dia','primary')+'</div>';
 h+='<p class="mini">'+E(date.split('-').reverse().join('/'))+' · Pauta: <b>'+E(day.theme)+'</b> · '+E(day.format)+(day.key?' · '+E(day.key):' · sem código comercial')+'</p>';
 if(date!==M.local().date)h+='<p class="mini">Prévia de outro dia. Não dá para registrar publicação nessa data.</p>';
 h+='<h2>'+E(block.title)+'</h2><p><b>'+E(block.time)+'</b> · '+E(block.person)+' · '+E(block.format)+(block.frame?' · Stories '+E(block.frame[0])+(block.storyTime&&block.storyTime!==block.time?' às '+E(block.storyTime):''):'')+'</p>';
 if(p.mode==='produto')h+='<p class="so-good"><b>'+ (p.units.length===1?'Aparelho confirmado':'Aparelhos confirmados') +':</b> '+p.units.map(u=>E(u.model)+' · '+E(u.memory)+' · '+E(u.color)).join(' / ')+'</p>';
 else if(day.special||day.noOffer)h+='<p class="mini">Pauta sem oferta nem preço.</p>';
 else h+='<p class="so-bad">Modo educativo: '+(day.unitCount===3?'a pauta de giro só usa produtos quando os três estiverem conferidos.':'este bloco não tem aparelho confirmado para oferta.')+' Sem anúncio de estoque ou preço.</p>';
 h+='<p><b>Como gravar:</b> '+E(p.guidance)+'</p><p><b>Fala pronta:</b> '+E(p.speech)+'</p><p><b>Na tela:</b> '+E(p.overlay)+'</p><pre class="so-caption" aria-label="Legenda pronta">'+E(p.caption)+'</pre><div class="so-actions">'+(creativeOk(c)?button('copy','Copiar legenda'):'<button type="button" class="btn" disabled>Copiar após aprovação</button>')+'</div>';
 if(!creativeOk(c))h+='<p class="so-bad">Reel ou carrossel personalizado: finalize a prévia e solicite a aprovação de Thiago na aba de criativos.</p>';
 h+='<form data-form="publish"><h3>Antes de marcar publicado · 5 itens</h3>'+
 check('checked',p.mode==='produto'?'Conferi fisicamente todos os aparelhos mostrados e sua condição.':'Confirmei: não anunciei aparelho não conferido.')+
 check('price',p.caption.includes('R$')?'Conferi preço e validade; são os mesmos da legenda.':'Não anunciei preço sem conferência.')+
 check('phones',day.format==='Natal'?'Mensagem de Natal, sem oferta.':'O conteúdo segue o foco em celulares, sem TV, tablet ou acessório.')+
 check('noData','Não mostrei IMEI, serial, documento nem dados de cliente.')+
 check('copyReady',(p.code?'A legenda está completa, sem nota interna, e só usei o código '+p.code+' no WhatsApp.':'A legenda está completa, sem nota interna nem CTA comercial.'))+
 '<button type="submit" class="btn primary" disabled>Marcar publicado</button></form>';
 if(count)h+=button('undo','Desfazer última marcação da revisão');
 return h+'</div>';
}
function stock(c){const {date,unit,day}=c;const items=inv(date),editing=items.find(x=>x.id===editId)||{};const confirmable=date===M.local().date&&M.inWindow(M.local().time);let h='<div class="so-box"><h2>Estoque parado</h2><p>Cadastre só celulares. A sugestão do dia usa prioridade de giro e tempo em estoque; conferir fisicamente antes de publicar.</p>';
 h+=catalogNotice();
 if(unit&&!day.special)h+='<p><b>Giro sugerido:</b> '+E(unit.model)+' · '+M.days(unit.since,date)+' dias</p>';
 h+='<form data-form="stock"><div class="so-grid">'+select('brand','Marca',M.brands,editing.brand||day.brand)+field('model','Modelo (ex.: Redmi Note 17)','text',editing.model,'required maxlength="50"')+field('color','Cor','text',editing.color,'required maxlength="18"')+field('memory','Memória (GB)','number',editing.mem,'required min="8" max="4096"')+field('qty','Quantidade (0 para baixar)','number',editing.qty??1,'required min="0" max="999"')+field('since','Em estoque desde','date',editing.since||date,'required max="'+E(date)+'"')+select('condition','Condição',['Novo lacrado','Novo aberto','Seminovo','Ativado'],editing.condition)+field('battery','Bateria % (se medida)','number',editing.battery,'min="1" max="100"')+select('warranty','Garantia confirmada',['','Garantia da loja','Garantia do fabricante'],editing.warranty)+field('price','Preço no Pix (R$)','number',editing.price,'min="0.01" max="99999" step="0.01"')+field('valid','Validade do preço','date',editing.valid)+select('priority','Prioridade de giro',['1','2','3'],String(editing.priority||2))+'</div>'+
 check('physical','Conferência física agora (08h00–08h45, Brasília).',false,!confirmable||!window.StudioCloud?.ready)+check('priceChecked','Confirmei preço e validade. Sem marcar, o preço fica fora da legenda.',false,true)+check('pickup','Retirada presencial em Itaú de Minas confirmada.')+check('trade','Avaliação de troca confirmada.')+
 (confirmable?'':'<p class="mini">Fora da janela de conferência: o cadastro pode ser salvo, mas não libera oferta para o dia.</p>')+'<button class="btn primary">Salvar aparelho</button></form><h3>Aparelhos cadastrados</h3>';
 h+=(items.length?'<ul class="so-days">'+items.map(u=>'<li>'+E(u.model)+' · '+E(u.color)+' · '+u.memory+' · '+u.qty+' un. · '+M.days(u.since,date)+' dias '+(M.physical(u,date)?'· conferido hoje':'')+' <button type="button" class="btn small" data-edit="'+E(u.id)+'">Editar</button></li>').join('')+'</ul>':'<p>Nenhuma unidade cadastrada. Não puxamos estoque ou preço presumido.</p>')+'</div>';return h}
const sums=['respostas','whatsapp','orcamentos','vendas'];
const labels=['Respostas','Conversas no WhatsApp','Orçamentos enviados','Vendas'];
function closing(c){
 const d=c.d.report||{}, eligible=KEYS.filter(x=>x>='2026-12-21'&&x<=M.local().date&&(!M.schedule(x).special||entry(x).report));
 const rows=eligible.map(date=>({date,code:M.schedule(date).key,report:entry(date).report})).reverse();
 const missing=rows.filter(x=>M.reportStatus(x.report)==='pendente'),zero=rows.filter(x=>M.reportStatus(x.report)==='zerado');
 const slots=['10:00','11:00','18:00'].map(slot=>{const a=rows.map(x=>x.report).filter(x=>M.reportStatus(x)!=='pendente'&&x.slot===slot);return slot+' · '+a.length+' dia(s) · '+a.reduce((n,x)=>n+x.whatsapp,0)+' conversas · '+a.reduce((n,x)=>n+x.vendas,0)+' venda(s)'});
 const cell=(r,k)=>Number.isSafeInteger(r?.[k])&&r[k]>=0?String(r[k]):'—';
 const tag={pendente:'Pendente',zerado:'Zerado (informado)',registrado:'Registrado'};
 return '<div class="so-box"><h2>Fechamento em 30 segundos</h2><p>'+E(c.day.key||'Sem CTA comercial')+' · '+(rows.length-missing.length)+'/'+rows.length+' dias preenchidos.</p>'+
 (missing.length?'<p class="so-bad">Preencher: '+missing.map(x=>E(x.date.slice(8)+'/'+x.date.slice(5,7))).join(', ')+'</p>':'')+
 (zero.length?'<p class="so-bad">Registrados com tudo zerado: '+zero.map(x=>E(x.date.slice(8)+'/'+x.date.slice(5,7))).join(', ')+'. Revise o motivo da perda quando houver.</p>':'')+
 '<form data-form="close"><div class="so-grid">'+sums.map((key,i)=>field(key,labels[i],'number',d[key],'required min="0" max="99999"')).join('')+select('loss','Principal motivo de perda',['','Não se aplica','Preço','Sem estoque','Troca','Prazo','Sem retorno','Pagamento','Outro'],d.loss)+'</div><button class="btn primary" '+(c.date>M.local().date?'disabled':'')+'>Salvar fechamento</button></form>'+
 '<h3>Resultados por código</h3><ul class="so-days so-funnel">'+rows.map(({date,code,report})=>{
 const st=M.reportStatus(report);
 return '<li><button type="button" class="btn small" data-report-date="'+date+'">'+E(date.slice(8)+'/'+date.slice(5,7))+'</button> <b>'+E(code||'Sem código')+'</b> · <span class="'+(st==='registrado'?'so-good':'so-bad')+'">'+tag[st]+'</span><dl>'+sums.map((k,i)=>'<div><dt>'+labels[i]+'</dt><dd>'+cell(report,k)+'</dd></div>').join('')+'<div><dt>Motivo de perda</dt><dd>'+E(report?.loss||'—')+'</dd></div></dl></li>';
 }).join('')+'</ul><h3>Teste de horário · conversas iniciadas</h3><ul class="so-days">'+slots.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul><p class="mini">Compare conversas e vendas, não apenas views. Horário especial é registrado à parte.</p><div class="so-actions">'+button('csv','Baixar CSV do comercial')+button('archive','Ver resultados antigos')+'</div></div>';
}
function ideaSteps(x){
 const guard='Sem conferência física do dia, use o exemplo educativo, sem oferta. Preço só se confirmado e com validade. Nunca enquadre IMEI, serial, documentos ou dados de cliente.';
 const cta='Use só o código do dia no WhatsApp da Zicão Store. Consulte o Agora antes de copiar a legenda.';
 if(x.format==='Stories')return ['Frame 1 · Enquete: '+x.poll,'Frame 2 · Apresente só o celular conferido, ou dê uma dica sem mostrar oferta. '+x.direction,'Frame 3 · Prova: '+x.proof,'Frame 4 · Objeção: '+x.objection,'Frame 5 · CTA: '+cta,'Frame 6 · Lembrete: repita o mesmo código, sem outra chamada.',guard];
 if(x.format==='Carrossel')return ['Slide 1 · Capa: '+x.title,'Slide 2 · Dor: pergunte qual tarefa do dia mais incomoda no celular atual.','Slide 3 · Comparação: '+x.direction,'Slide 4 · Decisão: diga para quem faz sentido cada opção e quando manter o aparelho atual. Mostre condição, garantia ou troca apenas quando confirmadas.','Slide 5 · CTA: '+cta,guard];
 return ['0–2 s · Abrir com a pergunta: '+x.title,'2–12 s · Mostrar a prova: '+x.direction,'12–23 s · Dizer pra quem vale e em que situação não vale. Não prometa desempenho ou facilidade que não mostrou.','Últimos segundos · '+cta,guard];
}
function ideas(){
 const tags=[...new Set(StudioBancoCelulares.map(x=>x.goal))];
 const list=StudioBancoCelulares.filter(x=>(!brand||x.brand===brand)&&(!kind||x.format===kind)&&(!tag||(tag==='Giro'&&x.giro)||x.goal===tag));
 return '<div class="so-box"><h2>Banco de ideias</h2><div class="so-grid">'+select('ideaBrand','Marca',['',...M.brands],brand)+select('ideaKind','Formato',['','Carrossel','Reel','Stories'],kind)+select('ideaTag','Objetivo',['',...tags,'Giro'],tag)+'</div><p>'+list.length+' ideias.</p><ul class="so-days">'+list.map(x=>'<li><details><summary>'+E(x.title)+'</summary><p>'+E(x.brand)+' · '+E(x.goal)+' · '+E(x.format)+(x.giro?' · Giro':'')+'</p><ol>'+ideaSteps(x).map(step=>'<li>'+E(step)+'</li>').join('')+'</ol></details></li>').join('')+'</ul></div>';
}
function week(c){
 const dates=KEYS.filter(x=>x>='2026-12-22'&&x<='2026-12-28');
 const wk=c.day.special?'12:00':(c.d.slot||'11:00');
 return '<div class="so-box"><h2>Calendário comercial · 22 a 28/12</h2><ul class="so-days">'+dates.map(x=>{
 const record=entry(x),d=M.schedule(x,record.strong!==false,record.slot);
 return '<li><button class="btn small" data-date="'+x+'">'+x.slice(8)+'/12 · Abrir no Agora</button> <b>'+E(d.theme)+'</b> · '+E(d.format)+(d.key?' · '+E(d.key):'')+'<ul>'+d.blocks.map(b=>'<li>'+E(b.time)+' · '+E(b.person)+' · '+E(b.format)+' · '+E(b.title)+(b.frame?' · Stories '+E(b.frame[0])+(b.storyTime&&b.storyTime!==b.time?' às '+E(b.storyTime):''):'')+(b.key?' · '+E(b.key):'')+'</li>').join('')+'</ul></li>'
 }).join('')+'</ul><p>Em dia normal: 6 frames de Stories, distribuídos em quatro blocos (1 + 2 + 2 + 1). A peça principal é separada dos Stories e pode ter outro horário. Domingo: Sabrina 12h–18h; Natal opcional.</p>'+
 (c.day.special?'':'<form data-form="time"><div class="so-grid">'+select('slot','Teste do horário principal',['10:00','11:00','18:00'],wk)+select('campaign','Marca da campanha',M.brands,c.d.campaign||c.day.brand)+'</div>'+check('strong','Semana forte: roteiro padrão com dois Reels.',c.d.strong!==false)+'<button class="btn primary">Salvar programação do dia</button></form>')+'</div>';
}
function draw(){
 const c=context();if(c.date!==drawnDate){drawnDate=c.date;section='agora';editId=''}
 const st=M.reportStatus(c.d.report),attention=st!=='registrado'&&!c.day.special&&c.date<=M.local().date&&c.date>='2026-12-21';
 host.innerHTML='<div class="so-layout"><nav class="so-tabs" aria-label="Áreas do Social Studio">'+tabs.map(([id,label])=>button(id,label+(id==='fechar'&&attention?' · '+st:''),section===id?'on':'')).join('')+'</nav>'+
 (section==='agora'?agora(c)+(c.date>='2026-12-21'?moduleHtml('radar',c,true)+moduleHtml('oferta',c,true):''):section==='estoque'?stock(c):section==='fechar'?closing(c)+moduleHtml('relatorio',c):section==='ideias'?ideas():section==='semana'?week(c):moduleHtml(section,c))+'</div>';refreshGates();mountModules(c);
}
host.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b||b.closest('[data-novidade]'))return;
 try{
 const c=context(),action=b.dataset.so;
 if(tabs.some(([id])=>id===action)){section=action;draw();return}
 if(b.dataset.reportDate){setDate(b.dataset.reportDate);section='fechar';draw();return}
 if(b.dataset.date){section='agora';setDate(b.dataset.date);return}
 if(b.dataset.edit){editId=b.dataset.edit;draw();return}
 if(action==='copy'){if(!creativeOk(c))throw Error('Thiago deve aprovar a prévia antes de copiar.');if(c.p)copy(c.p.caption);return}
 if(action==='undo'){if(c.date!==M.local().date)throw Error('Só é possível desfazer no dia da publicação.');const done={...c.done};const key=Object.keys(done).at(-1);if(key){delete done[key];update(c.date,{done});draw();toast('Marcação desfeita. Confira a sincronização.')}return}
 if(action==='refresh'){b.disabled=true;await window.StudioSalesCatalog?.refresh();draw();if(status())toast('Catálogo ainda vencido ou indisponível. Atualize no Gestão.');else toast('Catálogo atualizado.');return}
 if(action==='archive'){view('resultados');return}
 if(action==='csv'){
  const header='data,codigo,horario_planejado,horario_registrado,respostas,whatsapp,orcamentos,vendas,motivo,blocos_marcados';
  const rows=KEYS.map(date=>[date,entry(date)]).filter(([,d])=>d.report||Object.keys(d.done||{}).length).map(([date,d])=>{const q=d.report||{},schedule=M.schedule(date,d.strong!==false);return [date,schedule.key,q.slot??d.slot??'',d.done?.principal?.real??'',...sums.map(k=>q[k]??''),q.loss??'',Object.keys(d.done||{}).length].map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')});
  download('social-studio-comercial.csv','\ufeff'+[header,...rows].join('\n'),'text/csv;charset=utf-8');return;
 }
 }catch(e){toast(e.message)}
});
function refreshStock(form){
 const now=M.local(),physical=form.elements.physical;
 physical.disabled=selectedDate!==now.date||!M.inWindow(now.time)||!window.StudioCloud?.ready||!(Number(form.elements.qty.value)>0);
 if(physical.disabled)physical.checked=false;
 for(const k of ['priceChecked','pickup','trade']){const x=form.elements[k];x.disabled=!physical.checked;if(x.disabled)x.checked=false}
}
function refreshGates(){
 const publish=host.querySelector('[data-form=publish]'),stockForm=host.querySelector('[data-form=stock]');
 if(publish)refreshPublish(publish);if(stockForm)refreshStock(stockForm);
}
window.setInterval(refreshGates,5000);
host.addEventListener('input',event=>{if(event.target.form?.dataset.form==='stock')refreshStock(event.target.form)});
host.addEventListener('change',event=>{const t=event.target;
 if(t.form?.dataset.form==='publish')refreshPublish(t.form);
 if(t.form?.dataset.form==='stock')refreshStock(t.form);
 if(t.name==='ideaBrand'){brand=t.value;draw()}if(t.name==='ideaKind'){kind=t.value;draw()}if(t.name==='ideaTag'){tag=t.value;draw()}});
function val(f,k){return String(f.get(k)??'').trim()}
function checked(f,k){return f.has(k)}
host.addEventListener('submit',event=>{
 const form=event.target;const action=form.dataset.form;if(form.closest('[data-novidade]')||!action)return;event.preventDefault();
 try{
 const c=context(),f=new FormData(form), {date,d,day,p,block,done}=c, now=M.local();
 if(action==='publish'){
   if(date!==now.date)throw Error('Selecione hoje para registrar uma publicação.');
   if(!p||p.caption!==host.querySelector('.so-caption')?.textContent)throw Error('A legenda mudou. Atualize e confira antes de registrar.');
   const flags=flagsOf(f);
   if(!window.StudioCloud?.ready||!creativeOk(c)||!M.canRecord(p,flags))throw Error('Confira todos os itens obrigatórios antes de marcar.');
   update(date,{done:{...done,[block.id]:{at:Date.now(),mode:p.mode,unit:p.units[0]?.id||null,units:p.units.map(u=>u.id),slot:block.id==='principal'?(d.slot||block.time):block.time,real:now.time}}});toast('Publicação registrada. Confira a sincronização.');
 }else if(action==='stock'){
   const brand=val(f,'brand'),model=val(f,'model'),color=val(f,'color'),mem=Number(f.get('memory')),qty=Number(f.get('qty')),since=val(f,'since'),priority=Number(f.get('priority')), battery=val(f,'battery'), warranty=val(f,'warranty'),condition=val(f,'condition'),price=val(f,'price')?Number(f.get('price')):null,valid=val(f,'valid');
   if(!M.validModel(brand,model))throw Error('Digite um modelo de celular válido da marca escolhida. Ex.: Redmi Note 17.');
   if(!color||!/^[\p{L} -]{2,18}$/u.test(color)||!M.noInternal(color))throw Error('Informe só a cor, sem observações ou identificadores.');
   if(!Number.isInteger(mem)||mem<8||mem>4096||!Number.isInteger(qty)||qty<0||qty>999||!since||since>date||!Number.isFinite(Date.parse(since))||![1,2,3].includes(priority))throw Error('Confira memória, quantidade, data de entrada e prioridade.');
   if(battery&&(!Number.isInteger(Number(battery))||+battery<1||+battery>100))throw Error('A bateria deve estar entre 1% e 100%.');
   if(!['Novo lacrado','Novo aberto','Seminovo','Ativado'].includes(condition)||!['','Garantia da loja','Garantia do fabricante'].includes(warranty))throw Error('Selecione condição e garantia da lista.');
   const physical=checked(f,'physical'),priceChecked=checked(f,'priceChecked');
   if(physical&&(date!==now.date||!M.inWindow(now.time)||qty<1))throw Error('Oferta exige quantidade disponível e conferência do dia entre 08h00 e 08h45, no horário de Brasília.');
   if(priceChecked&&(!physical||!Number.isFinite(price)||price<=0||!valid||valid<date))throw Error('Para publicar preço, confira a unidade, informe preço e validade atual.');
   if(price!==null&&(!Number.isFinite(price)||price<=0||price>99999))throw Error('Confira o preço digitado.');
   if(date!==now.date)throw Error('Atualize o estoque selecionando hoje.');
   const id=editId||[brand,model,color,mem,condition].join('-').toLowerCase();
   const u={id,brand,model,color,mem,memory:mem+' GB',qty,since,priority,battery,condition,warranty,price,valid,priceChecked,pickup:physical&&checked(f,'pickup'),trade:physical&&checked(f,'trade'),added:date,checkedDate:physical?date:'',checkedTime:physical?now.time:''};
   update(date,{stock:[...(d.stock||[]).filter(x=>x.id!==id),u]});editId='';toast('Cadastro salvo. Confira a sincronização.');
 }else if(action==='close'){
   if(date>now.date)throw Error('Não é possível fechar uma data futura.');
   const n={};for(const k of sums){const x=val(f,k);if(!/^\d{1,5}$/.test(x))throw Error('Preencha todos os números, inclusive os zeros.');n[k]=Number(x)}
   const loss=val(f,'loss');if(!['Não se aplica','Preço','Sem estoque','Troca','Prazo','Sem retorno','Pagamento','Outro'].includes(loss))throw Error('Selecione um motivo de perda.');
   update(date,{report:{...n,loss,slot:done.principal?.slot||d.slot||day.blocks.find(x=>x.id==='principal').time,at:Date.now()}});toast('Fechamento salvo. Confira a sincronização.');
 }else if(action==='time'){
   const slot=val(f,'slot'),campaign=val(f,'campaign');if(!['10:00','11:00','18:00'].includes(slot)||!M.brands.includes(campaign)||day.special)throw Error('Escolha um horário e uma marca válidos.');
   if(done.principal)throw Error('A peça principal já foi publicada. Não mude o horário registrado.');
   update(date,{slot,campaign,strong:checked(f,'strong')});toast('Programação atualizada.');
 }
 draw();
 }catch(e){toast(e.message)}
});
const prior=renderDay;renderDay=function(){prior();if(drawnDate!==selectedDate||!host.contains(document.activeElement))draw()};
const renderView=view;view=function(name){renderView(name);if(name==='hoje')draw()};
window.addEventListener('studio-novidades-fonte',()=>{if(section==='descoberta'&&!host.contains(document.activeElement))draw()});
window.StudioCloud?.subscribe(analytics=>{if(!window.StudioCloud?.ready)extensions?.clear();else extensions?.setSource('csv',analytics?.records||[],analytics?.lastImport);if(!host.contains(document.activeElement))draw()});draw();
})();
