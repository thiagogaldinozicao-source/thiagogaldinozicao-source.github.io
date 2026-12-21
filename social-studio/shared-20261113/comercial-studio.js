(()=>{'use strict';
const M=window.StudioComercial,R=window.StudioRoteiro;if(!M||!R||typeof DAYS==='undefined')return;
const host=document.createElement('section');host.id='studio-operacao';const home=$('view-hoje');home.classList.add('so-enabled');home.prepend(host);
const esc=safe, E=(v)=>esc(String(v??'')), opts=(xs,v)=>xs.map(x=>'<option'+(x===v?' selected':'')+'>'+E(x)+'</option>').join('');
const node=(id)=>document.getElementById(id);
function entry(date){return M.unpack(state.notes[date],R).data}
function update(date,fields){
 if(!window.StudioCloud?.ready)throw Error('Aguarde a conexão com o Studio antes de salvar.');
 const packed=M.pack(state.notes[date],fields,R);
 StudioShared.validate('notes',date,packed);
 state.notes[date]=packed;save();
 if(state.notes[date]!==packed)throw Error('O Studio recusou a mudança. Confira o estado da sincronização.');
}
const inv=(date)=>M.inventory(KEYS.map(entry),date);
const status=()=>{const c=window.StudioSalesCatalog?.get();return !c?.source||!!c.error||!window.StudioVendas?.fresh(c.source.atualizado,Date.now())};
let section='agora', brand='',tag='',kind='',editId='',drawnDate='';
const tabs=[['agora','Agora'],['estoque','Estoque parado'],['fechar','Fechamento'],['ideias','Ideias'],['semana','Semana']];
for(const nav of [$('sideNav'),$('mobileNav')])nav?.classList.add('studio-operacao-oculto');
document.querySelector('.mast h1').textContent='Zicão Social Studio';
document.querySelector('.mast .lead').textContent='Celulares da loja. Um bloco por vez, conversa no WhatsApp e venda.';
const footer=document.querySelector('.side-foot small');if(footer)footer.textContent='iPhone • Xiaomi • Redmi • POCO • Realme. Itaú de Minas e região.';
$('nextStory').textContent='Meu próximo bloco';$('nextStory').onclick=()=>{section='agora';view('hoje');draw();host.scrollIntoView({block:'start'})};
function field(name,label,type='text',val='',opt=''){return '<label class="so-field">'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(val)+'" '+opt+'></label>'}
function select(name,label,values,v){return '<label class="so-field">'+E(label)+'<select name="'+name+'">'+opts(values,v)+'</select></label>'}
function check(name,label,v=false){return '<label class="so-check"><input type="checkbox" name="'+name+'" '+(v?'checked':'')+'> '+E(label)+'</label>'}
function button(name,label,extra=''){return '<button type="button" class="btn '+extra+'" data-so="'+name+'">'+E(label)+'</button>'}
function context(){const date=selectedDate,d=entry(date),day=M.schedule(date,d.strong!==false),done=d.done||{},block=day.blocks.find(x=>!done[x.id]),stock=inv(date),unit=(day.special?null:(d.campaign?stock.find(u=>u.brand===d.campaign):stock[0]));if(d.campaign&&M.brands.includes(d.campaign))day.brand=d.campaign;return {date,d,day,done,block,unit,p:block?M.build(date,day,block,unit):null}}
function agora(c){
 const {date,d,day,done,block,unit,p}=c,count=Object.keys(done).filter(id=>day.blocks.some(x=>x.id===id)).length;
 let h='<div class="so-box"><div class="so-kicker">AGORA · '+E(count+'/'+day.blocks.length)+' bloco(s)</div>';
 if(date<'2026-12-21')return h+'<h2>Registro histórico</h2><p>As marcações e os resultados anteriores continuam preservados.</p>'+button('archive','Ver resultados antigos')+'</div>';
 if(!block)return h+'<h2>Roteiro concluído</h2><p>Registre os resultados do dia. Um zero informado conta; campo vazio não conta.</p>'+button('fechar','Fechar o dia','primary')+'</div>';
 if(date!==M.local().date)h+='<p class="mini">Visualizando '+E(date.split('-').reverse().join('/'))+'. Registro de publicação só no dia selecionado quando for hoje.</p>';
 h+='<h2>'+E(block.title)+'</h2><p><b>'+E(block.id==='principal'?(d.slot||block.time):block.time)+'</b> · '+E(block.person)+' · '+E(block.format)+'</p>';
 if(p.mode==='produto')h+='<p class="so-good"><b>Aparelho confirmado:</b> '+E(unit.model)+' · '+E(unit.memory)+' · '+E(unit.color)+'</p>';
 else if(day.special)h+='<p class="mini">Publicação opcional, sem estoque ou preço.</p>';
 else h+='<p class="so-bad">Modo educativo: sem aparelho confirmado até 8h45 para este bloco, sem oferta nem preço.</p>';
 if(unit&&block.id==='principal'&&!day.special)h+='<p class="mini">Sugestão de giro: '+E(unit.model)+' · '+M.days(unit.since,date)+' dias em estoque. Só aparece na legenda após conferência física do dia.</p>';
 h+='<p><b>Como gravar:</b> '+E(p.guidance)+(block.id==='principal'&&!day.special?' '+E(M.campaigns[day.brand]?.[1]||''):'')+'</p><p><b>Fala pronta:</b> '+E(p.speech)+'</p><p><b>Na tela:</b> '+E(p.overlay)+'</p><pre class="so-caption" aria-label="Legenda pronta">'+E(p.caption)+'</pre><div class="so-actions">'+button('copy','Copiar legenda')+'</div>';
 const canToday=date===M.local().date;
 h+='<form data-form="publish"><h3>Antes de marcar publicado</h3>'+ (p.mode==='produto'?check('checked','Conferi pessoalmente o aparelho e a condição.'): '')+
 check('price',p.caption.includes('R$')?'Conferi preço e validade; são os mesmos da legenda.':'Não anunciei preço sem conferência.')+
 check('phones',day.format==='Natal'?'Mensagem de Natal, sem oferta.':'O conteúdo comercial tem só celulares das marcas aprovadas.')+
 check('noData','Não mostrei IMEI, serial, documento nem dados de cliente.')+
 check('cta',p.code?'Usei somente o código '+p.code+' no WhatsApp, sem outra chamada.':'Não usei CTA comercial.')+
 check('clean','Legenda completa e sem observação interna.')+
 '<button class="btn primary" '+(!canToday?'disabled':'')+'>Marcar publicado</button></form>';
 if(count)h+=button('undo','Desfazer última marcação da revisão');
 return h+'</div>';
}
function stock(c){const {date,unit,day}=c;const items=inv(date),editing=items.find(x=>x.id===editId)||{};const confirmable=date===M.local().date&&M.local().time<='08:45';let h='<div class="so-box"><h2>Estoque parado</h2><p>Cadastre só celulares. A sugestão do dia usa prioridade de giro e tempo em estoque; conferir fisicamente antes de publicar.</p>';
 if(window.StudioCloud?.role==='owner'&&status())h+='<p class="so-bad" role="status">Catálogo vencido ou indisponível. Atualize a origem no Gestão; sem conferência física até 8h45, o Studio só sugere conteúdo educativo.</p>'+button('refresh','Rever catálogo');
 if(unit&&!day.special)h+='<p><b>Giro sugerido:</b> '+E(unit.model)+' · '+M.days(unit.since,date)+' dias</p>';
 h+='<form data-form="stock"><div class="so-grid">'+select('brand','Marca',M.brands,editing.brand||day.brand)+field('model','Modelo (ex.: Redmi Note 17)','text',editing.model,'required maxlength="50"')+field('color','Cor','text',editing.color,'required maxlength="18"')+field('memory','Memória (GB)','number',editing.mem,'required min="8" max="4096"')+field('qty','Quantidade (0 para baixar)','number',editing.qty??1,'required min="0" max="999"')+field('since','Em estoque desde','date',editing.since||date,'required max="'+E(date)+'"')+select('condition','Condição',['Novo lacrado','Novo aberto','Seminovo','Ativado'],editing.condition)+field('battery','Bateria % (se medida)','number',editing.battery,'min="1" max="100"')+select('warranty','Garantia confirmada',['','Garantia da loja','Garantia do fabricante'],editing.warranty)+field('price','Preço no Pix (R$)','number',editing.price,'min="0.01" max="99999" step="0.01"')+field('valid','Validade do preço','date',editing.valid)+select('priority','Prioridade de giro',['1','2','3'],String(editing.priority||2))+'</div>'+
 check('physical','Conferência física agora (disponível até 8h45).')+check('priceChecked','Confirmei preço e validade. Sem marcar, o preço fica fora da legenda.')+check('pickup','Retirada presencial em Itaú de Minas confirmada.')+check('trade','Avaliação de troca confirmada.')+
 (confirmable?'':'<p class="mini">Fora da janela de conferência: o cadastro pode ser salvo, mas não libera oferta para o dia.</p>')+'<button class="btn primary">Salvar aparelho</button></form><h3>Aparelhos cadastrados</h3>';
 h+=(items.length?'<ul class="so-days">'+items.map(u=>'<li>'+E(u.model)+' · '+E(u.color)+' · '+u.memory+' · '+u.qty+' un. · '+M.days(u.since,date)+' dias '+(M.physical(u,date)?'· conferido hoje':'')+' <button type="button" class="btn small" data-edit="'+E(u.id)+'">Editar</button></li>').join('')+'</ul>':'<p>Nenhuma unidade cadastrada. Não puxamos estoque ou preço presumido.</p>')+'</div>';return h}
const sums=['respostas','whatsapp','orcamentos','vendas'];
const labels=['Respostas','Conversas no WhatsApp','Orçamentos enviados','Vendas'];
function closing(c){
 const d=c.d.report||{}, eligible=KEYS.filter(x=>x>='2026-12-21'&&x<=M.local().date&&!M.schedule(x).special);
 const filled=eligible.filter(x=>!!entry(x).report).length;
 const missing=eligible.filter(x=>!entry(x).report);
 const slots=['10:00','11:00','18:00'].map(slot=>{const a=eligible.map(entry).map(x=>x.report).filter(x=>x?.slot===slot);return slot+' · '+a.length+' dia(s) · '+a.reduce((n,x)=>n+x.whatsapp,0)+' conversas · '+a.reduce((n,x)=>n+x.vendas,0)+' venda(s)'});
 return '<div class="so-box"><h2>Fechamento em 30 segundos</h2><p>'+E(c.day.key||'Sem CTA comercial')+' · '+filled+'/'+eligible.length+' dias de equipe preenchidos.</p>'+(missing.length?'<p class="so-bad">Faltam registros: '+missing.slice(-7).map(x=>E(x.slice(8)+'/'+x.slice(5,7))).join(', ')+'</p>':'')+
 '<form data-form="close"><div class="so-grid">'+sums.map((key,i)=>field(key,labels[i],'number',d[key],'required min="0" max="99999"')).join('')+select('loss','Principal motivo de perda',['Não se aplica','Preço','Sem estoque','Troca','Prazo','Sem retorno','Pagamento','Outro'],d.loss)+'</div><button class="btn primary">Salvar fechamento</button></form><h3>Teste de horário · conversas iniciadas</h3><ul class="so-days">'+slots.map(x=>'<li>'+E(x)+'</li>').join('')+'</ul><p class="mini">Compare conversas e vendas, não apenas views. Horário especial é registrado à parte.</p><div class="so-actions">'+button('csv','Baixar CSV do comercial')+button('archive','Resultados antigos')+'</div></div>';
}
function ideas(){const tags=[...new Set(StudioBancoCelulares.map(x=>x.goal))];const list=StudioBancoCelulares.filter(x=>(!brand||x.brand===brand)&&(!kind||x.format===kind)&&(!tag||(tag==='Giro'&&x.giro)||x.goal===tag));return '<div class="so-box"><h2>Banco de ideias</h2><div class="so-grid">'+select('ideaBrand','Marca',['',...M.brands],brand)+select('ideaKind','Formato',['','Carrossel','Reel'],kind)+select('ideaTag','Objetivo',['',...tags,'Giro'],tag)+'</div><p>'+list.length+' ideias.</p><ul class="so-days">'+list.map(x=>'<li><b>'+E(x.title)+'</b><p>'+E(x.brand)+' · '+E(x.goal)+' · '+E(x.format)+(x.giro?' · Giro':'')+'</p><small>'+E(x.direction)+' '+E(M.formats[x.format])+'</small></li>').join('')+'</ul></div>'}
function week(c){
 const dates=KEYS.filter(x=>x>='2026-12-22'&&x<='2026-12-28');
 const wk=c.day.special?'12:00':(c.d.slot||'11:00');
 return '<div class="so-box"><h2>Calendário comercial · 22 a 28/12</h2><ul class="so-days">'+dates.map(x=>{const d=M.schedule(x);return '<li><button class="btn small" data-date="'+x+'">'+x.slice(8)+'/12</button> <b>'+E(d.format)+'</b> · '+E(d.theme)+(d.key?' · '+E(d.key):'')+'</li>'}).join('')+'</ul><p>Só o horário da peça principal muda. Stories: blocos de 9h, 11h, 14h e 16h. Domingo: Sabrina 12h–18h; Natal opcional.</p>'+
 (c.day.special?'':'<form data-form="time"><div class="so-grid">'+select('slot','Teste do horário principal',['10:00','11:00','18:00'],wk)+select('campaign','Marca da campanha',M.brands,c.d.campaign||c.day.brand)+'</div>'+check('strong','Semana forte: roteiro padrão com dois Reels.',c.d.strong!==false)+'<button class="btn primary">Salvar programação do dia</button></form>')+'</div>';
}
function draw(){
 const c=context();if(c.date!==drawnDate){drawnDate=c.date;section='agora';editId=''}
 const attention=!c.d.report&&!c.day.special&&c.date<=M.local().date;
 host.innerHTML='<div class="so-layout"><nav class="so-tabs" aria-label="Áreas do Social Studio">'+tabs.map(([id,label])=>button(id,label+(id==='fechar'&&attention?' · pendente':''),section===id?'on':'')).join('')+'</nav>'+
 (section==='agora'?agora(c):section==='estoque'?stock(c):section==='fechar'?closing(c):section==='ideias'?ideas():week(c))+'</div>';
}
host.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b)return;
 try{
 const c=context(),action=b.dataset.so;
 if(tabs.some(([id])=>id===action)){section=action;draw();return}
 if(b.dataset.date){section='agora';setDate(b.dataset.date);return}
 if(b.dataset.edit){editId=b.dataset.edit;draw();return}
 if(action==='copy'){if(c.p)copy(c.p.caption);return}
 if(action==='undo'){if(c.date!==M.local().date)throw Error('Só é possível desfazer no dia da publicação.');const done={...c.done};const key=Object.keys(done).at(-1);if(key){delete done[key];update(c.date,{done});draw();toast('Marcação desfeita. Confira a sincronização.')}return}
 if(action==='refresh'){b.disabled=true;await window.StudioSalesCatalog?.refresh();if(section==='estoque')draw();return}
 if(action==='archive'){view('resultados');return}
 if(action==='csv'){
  const header='data,codigo,horario_planejado,horario_registrado,respostas,whatsapp,orcamentos,vendas,motivo,blocos_marcados';
  const rows=KEYS.map(date=>[date,entry(date)]).filter(([,d])=>d.report||Object.keys(d.done||{}).length).map(([date,d])=>{const q=d.report||{},schedule=M.schedule(date,d.strong!==false);return [date,schedule.key,q.slot??d.slot??'',d.done?.principal?.real??'',...sums.map(k=>q[k]??''),q.loss??'',Object.keys(d.done||{}).length].map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')});
  download('social-studio-comercial.csv','\ufeff'+[header,...rows].join('\n'),'text/csv;charset=utf-8');return;
 }
 }catch(e){toast(e.message)}
});
host.addEventListener('change',event=>{const t=event.target;if(t.name==='ideaBrand'){brand=t.value;draw()}if(t.name==='ideaKind'){kind=t.value;draw()}if(t.name==='ideaTag'){tag=t.value;draw()}});
function val(f,k){return String(f.get(k)??'').trim()}
function checked(f,k){return f.has(k)}
host.addEventListener('submit',event=>{
 const form=event.target;const action=form.dataset.form;if(!action)return;event.preventDefault();
 try{
 const c=context(),f=new FormData(form), {date,d,day,p,block,done}=c, now=M.local();
 if(action==='publish'){
   if(date!==now.date)throw Error('Selecione hoje para registrar uma publicação.');
   if(!p||p.caption!==host.querySelector('.so-caption')?.textContent)throw Error('A legenda mudou. Atualize e confira antes de registrar.');
   const flags=Object.fromEntries(['clean','phones','noData','cta','checked','price'].map(x=>[x,checked(f,x)]));
   if(!flags.price||!M.canRecord(p,flags))throw Error('Confira todos os itens obrigatórios antes de marcar.');
   update(date,{done:{...done,[block.id]:{at:Date.now(),mode:p.mode,unit:p.mode==='produto'?c.unit.id:null,slot:block.id==='principal'?(d.slot||block.time):block.time,real:now.time}}});toast('Publicação registrada. Confira a sincronização.');
 }else if(action==='stock'){
   const brand=val(f,'brand'),model=val(f,'model'),color=val(f,'color'),mem=Number(f.get('memory')),qty=Number(f.get('qty')),since=val(f,'since'),priority=Number(f.get('priority')), battery=val(f,'battery'), warranty=val(f,'warranty'),condition=val(f,'condition'),price=val(f,'price')?Number(f.get('price')):null,valid=val(f,'valid');
   if(!M.validModel(brand,model))throw Error('Digite um modelo de celular válido da marca escolhida. Ex.: Redmi Note 17.');
   if(!color||!/^[\p{L} -]{2,18}$/u.test(color)||!M.noInternal(color))throw Error('Informe só a cor, sem observações ou identificadores.');
   if(!Number.isInteger(mem)||mem<8||mem>4096||!Number.isInteger(qty)||qty<0||qty>999||!since||since>date||!Number.isFinite(Date.parse(since))||![1,2,3].includes(priority))throw Error('Confira memória, quantidade, data de entrada e prioridade.');
   if(battery&&(!Number.isInteger(Number(battery))||+battery<1||+battery>100))throw Error('A bateria deve estar entre 1% e 100%.');
   if(!['Novo lacrado','Novo aberto','Seminovo','Ativado'].includes(condition)||!['','Garantia da loja','Garantia do fabricante'].includes(warranty))throw Error('Selecione condição e garantia da lista.');
   const physical=checked(f,'physical'),priceChecked=checked(f,'priceChecked');
   if(physical&&(date!==now.date||now.time>'08:45'||qty<1))throw Error('Oferta exige quantidade disponível e conferência do dia até 8h45.');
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
window.StudioCloud?.subscribe(()=>{if(!host.contains(document.activeElement))draw()});draw();
})();
