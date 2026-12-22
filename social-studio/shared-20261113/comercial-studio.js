(()=>{'use strict';
const M=window.StudioComercial,R=window.StudioRoteiro;if(!M||!R||typeof DAYS==='undefined')return;
const host=document.createElement('section');host.id='studio-operacao';const home=$('view-hoje');home.classList.add('so-enabled');home.prepend(host);
const back=document.createElement('button');back.type='button';back.className='btn';back.textContent='Voltar ao Agora';back.onclick=()=>{section='agora';view('hoje')};$('view-resultados')?.querySelector('.section-head')?.append(back);
const esc=safe, E=(v)=>esc(String(v??'')), opts=(xs,v)=>xs.map(x=>'<option'+(x===v?' selected':'')+'>'+E(x)+'</option>').join('');
const node=(id)=>document.getElementById(id);
function entry(date){return M.unpack(state.notes[date],R).data}
const horizonWritable=date=>date<'2027-01-01'||window.STUDIO_HORIZON_RELEASE===true;
const readyDate=date=>!!window.StudioCloud?.ready&&horizonWritable(date);
function update(date,fields){
 if(!horizonWritable(date))throw Error('Jan–fev está em prévia até liberar as regras de sincronização. Nenhuma alteração foi salva.');
 if(!window.StudioCloud?.ready)throw Error('Aguarde a conexão com o Studio antes de salvar.');
 let packed;try{packed=M.pack(state.notes[date],fields,R)}catch(e){if(/anotações deste dia estão cheias/i.test(e.message))throw Error('O registro deste dia atingiu o limite de 4.000 caracteres. Nenhuma alteração foi salva. Preserve o histórico e fale com o gestor.');throw e}
 if(packed.length>4000)throw Error('O registro deste dia atingiu o limite compartilhado de 4.000 caracteres. Nenhuma alteração foi salva; preserve os registros anteriores.');
 StudioShared.validate('notes',date,packed);
 state.notes[date]=packed;save();
 if(state.notes[date]!==packed)throw Error('O Studio recusou a mudança. Confira o estado da sincronização.');
}
const liveDates=[...KEYS,...M.daysISO('2027-01-01','2027-02-28')];let activeDate=liveDates.includes(M.local().date)?M.local().date:selectedDate;
const inv=(date)=>M.inventory(liveDates.map(entry),date);
const status=()=>{const c=window.StudioSalesCatalog?.get();return !c?.source||!!c.error||!window.StudioVendas?.fresh(c.source.atualizado,Date.now())};
const catalogRows=()=>status()?[]:M.catalogCandidates(window.StudioSalesCatalog?.get()?.source?.itens);
const ideaCatalog=()=>window.StudioSalesCatalog?.get()?.source?.itens||[];
const ideaStamp=()=>String(window.StudioSalesCatalog?.get()?.source?.atualizado||'').slice(0,10);
const latestInsights=date=>{for(const dt of liveDates.filter(x=>x<=date).reverse()){const v=entry(dt).gestaoInsights;if(v?.asof<=date&&Array.isArray(v.rows))return v}return null};
const catalogKey=r=>M.signature({caption:JSON.stringify(r)},{id:'catalogo'});
let section='agora', brand='',tag='',kind='',editId='',drawnDate='',catalogPrefill=null,catalogQuery='';
const extensions=window.StudioNovidades;
const person=()=>window.StudioCloud?.person||(window.StudioCloud?.role==='owner'?'Gestão':'Equipe');
const manager=()=>window.StudioCloud?.role==='owner'&&['Thiago','Karen','Gestão'].includes(person());
const stockAccess=()=>manager()||person()==='Karina';
const managers=['gestao-dados','radar','oferta','descoberta','concorrentes','criativos','ideias','relatorio','melhorias'];
function visibleTabs(){return [['agora','Agora'],['lote','Lote 3 vídeos'],['semana','Semana'],['fechar','Fechar dia'],...(stockAccess()?[['estoque','Estoque']]:[]),...(manager()?[['gestao','Gestão']]:[])]}
const moduleLabels={'gestao-dados':'Inteligência do Gestão',radar:'Radar de referências',oferta:'Ofertas e brindes',descoberta:'Descoberta · 30 posts',concorrentes:'Concorrentes',criativos:'Criativos e aprovação',ideias:'Banco de ideias',relatorio:'Relatórios',melhorias:'🤖 Avaliação e melhorias IA'};
const expanded=new Set();
const api={entry,update,person,redraw:()=>draw(),toast,copy,esc:E,ready:()=>readyDate(activeDate),role:()=>window.StudioCloud?.role||null,local:M.local,dates:()=>liveDates.slice(),publications:()=>window.StudioCloud?.ready?(extensions?.publications()||[]):[],publicationSource:()=>window.StudioCloud?.ready?extensions?.publicationSource():null,openResults:()=>view('resultados'),openReview:date=>{if(!manager())return;setDate(date);section='melhorias';draw()}};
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
document.querySelector('.mast .lead').textContent='Um passo por vez, do vídeo à venda.';
document.body.classList.add('studio-isis-view');
const datebar=document.querySelector('.datebar');let dateControl=null;
if(datebar){const d=document.createElement('details');d.className='so-date-picker';const t=document.createElement('summary');t.textContent='Calendário e outras datas';d.append(t);datebar.before(d);datebar.hidden=true;
 const control=document.createElement('div');control.className='so-date-controls';control.innerHTML='<label for="studio-live-date">Data do plano</label><input id="studio-live-date" type="date" min="'+liveDates[0]+'" max="'+liveDates.at(-1)+'"><button type="button" class="btn" id="studio-live-today">Hoje</button>';d.append(control);dateControl=control.querySelector('input');dateControl.value=activeDate;dateControl.onchange=()=>setDate(dateControl.value);control.querySelector('button').onclick=()=>setDate(M.local().date)}


const footer=document.querySelector('.side-foot small');if(footer)footer.textContent='iPhone • Xiaomi • Redmi • POCO • Realme. Itaú de Minas e região.';
$('nextStory').textContent='Meu próximo bloco';$('nextStory').onclick=()=>{section='agora';view('hoje');draw();host.scrollIntoView({block:'start'})};
function field(name,label,type='text',val='',opt=''){return '<label class="so-field">'+E(label)+'<input name="'+name+'" type="'+type+'" value="'+E(val)+'" '+opt+'></label>'}
function select(name,label,values,v){return '<label class="so-field">'+E(label)+'<select name="'+name+'">'+opts(values,v)+'</select></label>'}
function check(name,label,v=false,disabled=false){return '<label class="so-check"><input type="checkbox" name="'+name+'" '+(v?'checked ':'')+(disabled?'disabled':'')+'> '+E(label)+'</label>'}
function button(name,label,extra=''){return '<button type="button" class="btn '+extra+'" data-so="'+name+'">'+E(label)+'</button>'}
function context(previewBlock=null){
 const date=activeDate,d=entry(date),day=M.applyMode(M.schedule(date,d.strong!==false,d.slot,d.plan),d),done=d.done||{},block=previewBlock||day.blocks.find(x=>!done[x.id]),stock=inv(date);
 if(d.campaign&&M.brands.includes(d.campaign))day.brand=d.campaign;
 const ranked=M.editorialRank(M.rank(stock,date,M.local().date)), pinned=!!d.campaign;
 // Preserva pauta, horário e código. A marca escolhida vale após as prioridades editoriais mais recentes.
 const pool=pinned&&day.unitCount!==3?ranked.filter(x=>M.tier(x.unit)<3||x.unit.brand===day.brand):ranked;
 const suggestions=M.ideasFor({date,stock,catalog:ideaCatalog(),catalogDate:ideaStamp(),confirmed:ranked,insights:latestInsights(date)});
 const named=date>='2026-12-22'&&!day.special&&!day.noOffer;
 const idea=named?M.ideaFor(block,suggestions.top,d.deviceIdea?.[block?.id]|| (previewBlock?done[block?.id]?.model:null)):null;
 const pick=(b)=>M.ideaFor(b,suggestions.top,d.deviceIdea?.[b?.id]);
 const principal=day.blocks.find(b=>b.id==='principal');
 const principalIdea=named?pick(principal):null;
 const selectUnits=i=>i?ranked.filter(x=>x.key===i.model.toLowerCase().replace(/\s+/g,' ').replace(/^xiaomi (redmi|poco) /,'$1 ')).slice(0,1).map(x=>x.unit):[];
 const units=named?(day.unitCount===3&&!d.deviceIdea?.[block?.id]?pool.slice(0,3).map(x=>x.unit):selectUnits(idea)):pool.slice(0,day.unitCount).map(x=>x.unit),unit=units[0];
 if(day.unitCount===1&&!day.noOffer&&!day.special&&(!pinned||unit&&M.tier(unit)<3))day.brand=unit?.brand||'iPhone';
 const c={date,d,day,done,block,unit,units,ranked,idea,suggestions,principalUnits:named&&day.unitCount===1?selectUnits(principalIdea):units,insights:latestInsights(date),p:block?M.build(date,day,block,units):null};
 if(c.p&&idea)c.p=M.namedEducation(c.p,idea,day,block);
 if(c.p&&window.StudioNovidadesOffer)c.p=window.StudioNovidadesOffer.decorate(c,c.p,M);
 if(c.p&&window.StudioNovidadesCreative){const creative=window.StudioNovidadesCreative.content(c);if(creative){c.p=creative;c.idea=null;}}
 c.choices=c.block?M.interactionChoices(date,day,c.block):[];
 if(c.idea)c.choices=M.namedInteractions(c.choices,c.idea,c.block,date);
 c.interaction=c.choices.find(x=>x.id===c.d.interact?.[c.block?.id])||null;
 if(c.idea&&c.interaction&&c.p?.mode==='educativo'){
  const prompt=(c.interaction.prompt.toLowerCase().includes(c.idea.model.toLowerCase())?'':'Sobre o '+c.idea.model+': ')+c.interaction.prompt;
  const lines=c.p.caption.split('\n');if(lines.length===5){lines[0]=prompt;c.p={...c.p,caption:lines.join('\n'),speech:prompt+' Me chama no WhatsApp.'}}
 }
 c.signature=c.p?M.signature({...c.p,speech:c.p.speech+'|'+(c.interaction?.id||'')},c.block):'';
 c.recorded=!!c.block&&c.d.rec?.[c.block.id]===c.signature;
 c.batch=M.batchPlan(date,day,named?ranked.filter(x=>selectUnits(principalIdea).some(u=>u.id===x.unit.id)):ranked);
 if(c.batch&&named){
  c.batch.idea=principalIdea?.model||'iPhone 18 Pro Max';
  c.batch.key=M.signature({mode:c.batch.unit?'produto':'educativo',caption:c.batch.code,speech:c.batch.idea,units:c.batch.unit?[c.batch.unit]:[]},{id:'lote'});
  for(const clip of c.batch.clips){clip.speech=clip.speech.replace(/18 Pro Max/g,c.batch.idea);if(!clip.speech.includes(c.batch.idea))clip.speech=c.batch.idea+': '+clip.speech;clip.scene+=' Tema: '+c.batch.idea+(c.batch.unit?'.':'; se não tiver unidade, grave o rosto.')}
 }
 c.weekBatches=M.weekDates(date).filter(x=>x<=date&&entry(x).batch?.mask===7).length;
 const past=M.batchDays(date).filter(x=>x<date).reverse();
 if(c.batch&&date===M.local().date)for(const prev of past){
  const pday=entry(prev);if(pday.batch?.mask!==7||!Object.hasOwn(pday.batch,'unit'))continue;
  const prior=pday.batch.unit,confirmed=ranked.some(x=>x.units.some(x=>x.id===prior));
  if(prior===null||confirmed){c.reuse={date:prev,unit:prior};break}else c.reuseEducation=true
 }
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
 b.disabled=!horizonWritable(c.date)||!c.recorded||c.date!==M.local().date||!window.StudioCloud?.ready||c.p?.caption!==host.querySelector('.so-caption')?.textContent||!creativeOk(c)||!M.canRecord(c.p,flagsOf(new FormData(form)));
}
function top3(c){
 if(c.day.special||c.day.noOffer)return '';
 const canPick=!!c.idea&&!!c.block&&!c.recorded&&c.date===M.local().date&&readyDate(c.date);
 const rows=c.suggestions.top.map(x=>'<li><b>'+E(x.model)+'</b><span>'+E(x.reason)+'</span>'+ (canPick?'<button class="btn" type="button" data-device="'+E(x.model)+'">Escolher '+E(x.model)+'</button>':'')+'</li>').join('');
 return '<details class="so-sub" id="so-device-pick"><summary>Top 3 · escolha seu celular</summary><ol class="so-rank">'+rows+'</ol>'+
 (canPick?'<form data-form="device-idea"><label class="so-field">Quer postar outro? Escolha ou digite o modelo<input list="so-idea-models" name="model" required maxlength="50" value="'+E(c.idea?.model||'')+'"></label><datalist id="so-idea-models">'+c.suggestions.all.map(r=>'<option value="'+E(r.model)+'"></option>').join('')+'</datalist><button class="btn primary" type="submit">Usar minha sugestão</button></form>':'')+
 '<p class="so-hint">Sugestões para gravar, não promessa de estoque. Quantidade e dias são históricos. Catálogo: '+E(ideaStamp()||'sem data')+'. Thiago confirma antes de oferta. Você pode gravar só falando do modelo.</p></details>';
}
function reference(c){
 if(c.day.special)return '';
 const r=window.StudioRadarDaily?.selected(c.d.radar,c.date);
 return '<details class="so-sub"><summary>Referência do dia <span>'+(r?'Pronta':'Ainda não escolhida')+'</span></summary>'+
 (r?'<p><b>'+E(r.hook)+'</b> · '+E(r.format)+'</p><a class="btn" href="'+E(r.url)+'" target="_blank" rel="noopener noreferrer">Ver referência selecionada</a><p>Adapte a ideia em 7–15 segundos, usando o roteiro do Agora. Não copie áudio nem fala.</p>':'<p>Siga a fala pronta. Não precisa pesquisar trend agora.</p>')+'</details>';
}
function quickScene(c){
 const {day,block,p}=c;
 if(day.quick)return 'Reaproveite uma foto ou vídeo sobre '+(c.idea?.model||'o celular escolhido')+'. Use sticker sem preço antigo ou código na tela.';
 if(day.format==='Natal')return 'Grave a equipe agradecendo, sem oferta.';
 if(day.noOffer)return 'Bastidor da equipe com Thiago se combinado. Agradeça sem anunciar estoque ou preço.';
 if(['principal','reel'].includes(block.id)&&p.units.length===3)return 'Mostre os três modelos na mesma bancada, com a mesma tarefa.';
 if(block.id==='principal'&&block.format==='Carrossel')return 'Separe uma foto da comparação sobre '+(c.idea?.model||'o celular escolhido')+' e peça revisão de Thiago ou Karen na arte.';
 if(p.units.length)return 'Vertical. Mostre a unidade '+p.units[0].model+' e uma tarefa real, sem dados pessoais.';
 if(c.idea)return 'Grave sobre '+c.idea.model+'. Se estiver com o aparelho, mostre uma tarefa real sem dados pessoais; se não, fale para a câmera e use a interação.';
 return block.id==='enquete'?'Fala curta de frente para a câmera + enquete.':block.id==='fecho'?'Reaproveite um trecho do Reel e convide para conversar.':'Bastidor de 7 segundos ou votação com trecho do Reel, sem precisar falar.';
}
function shortSpeech(c){
 const {day,block,p}=c;
 if(c.d.creative?.active&&block.id==='principal')return p.speech;
 if(day.special)return p.speech;
 if(day.quick)return c.interaction?.prompt||(c.idea?'Quer conversar sobre o '+c.idea.model+'?':'Quer ajuda para escolher seu próximo celular?');
 const end=' Me chama no WhatsApp.';
 if(c.interaction)return (c.idea&&!c.interaction.prompt.toLowerCase().includes(c.idea.model.toLowerCase())?'Sobre o '+c.idea.model+': ':'')+c.interaction.prompt+(day.noOffer?'':end);
 if(day.noOffer)return p.speech;
 if(p.units.length===1)return 'Olha esse '+p.units[0].model+'. Quer saber se combina com seu uso?'+end;
 if(p.units.length===3)return 'Três celulares, uma tarefa: compare comigo o que faz sentido pra você.'+end;
 if(c.idea)return p.speech;
 if(block.id==='enquete'){const q={'2026-12-22':'Quanto vale seu usado no 18 Pro Max?','2026-12-23':'Pra quem é o celular que você quer presentear?','2026-12-26':'Qual tarefa você quer comparar em três celulares?','2026-12-28':'O que faria você trocar seu celular hoje?'};return (q[c.date]||'Quer descobrir quanto falta para trocar pelo 18 Pro Max?')+end;}
 if(block.id==='prova')return 'Antes de escolher, teste o que você usa todo dia. Quer ajuda?'+end;
 if(block.id==='fecho')return 'Ficou com dúvida sobre seu próximo celular? A gente ajuda.'+end;
 return 'Vamos escolher pelo seu uso, sem adivinhar. Quer comparar?'+end;
}
// Veja o dia todo sem marcar gravação, mudar aparelho ou publicar.
function storyFrames(c){
 const n=c.block.storyCount||0;if(!n)return [];
 const model=c.p.units.length?c.p.units.map(u=>u.model).join(' / '):c.idea?.model||'o tema do dia';
 const parts=c.interaction||c.choices[0]||null;
 const first={title:c.block.id==='enquete'?'Gancho falado':c.block.id==='principal'?'Demonstração ou foto':'Reaproveitar e conversar',speech:shortSpeech(c),scene:quickScene(c)};
 if(c.block.format!=='Stories')first.speech='Reaproveite um trecho ou foto de '+model+'. '+shortSpeech(c);
 const second={title:'Interação',speech:parts?.prompt||'O que você quer saber antes de escolher?',scene:(parts?.scene||'Use uma enquete ou caixinha sem preço não confirmado.')};
 return n===1?[first]:[first,second,...Array.from({length:Math.max(0,n-2)},()=>({title:'Bônus',speech:'Quer conversar sobre '+model+'?',scene:'Reaproveite material do dia, sem anunciar condição ou preço antigo.'}))];
}
function dayOverview(c){
 if(c.date<'2026-12-21')return '<div class="so-box"><h2>Roteiro histórico</h2><p>O histórico permanece em Resultados.</p>'+button('agora','Voltar ao Agora','primary')+'</div>';
 if(person()==='Thuane'||c.day.off)return '<div class="so-box"><h2>Sem gravação obrigatória</h2>'+button('agora','Voltar ao Agora','primary')+'</div>';
 let story=0,items=[];
 for(const b of c.day.blocks){
  let x=context(b);
  // Em blocos ainda não escolhidos, mostre a primeira interação como sugestão, sem persistir nada.
  if(!x.interaction&&x.choices.length)x={...x,interaction:x.choices[0]};
  const status=c.done[b.id]?'Publicado':x.recorded?'Material pronto':b.id===c.block?.id?'Próxima etapa':'A fazer';
  const name=x.p.units.length?x.p.units.map(u=>u.model).join(' / '):x.idea?.model||b.title;
  const base=(label,speech,scene,kind,desc='')=>'<article class="so-day-card" data-plan-kind="'+E(kind)+'"><div class="so-day-head"><div><small>'+E(b.time)+' · '+E(b.person)+'</small><h3>'+E(label)+'</h3></div><span class="so-status">'+E(status)+'</span></div><strong>'+E(name)+'</strong><p>'+E(speech)+'</p><small class="so-day-scene">'+E(scene)+'</small>'+ (desc?'<small class="so-day-scene">'+E(desc)+'</small>':'')+'</article>';
  if(b.format!=='Stories')items.push(base(b.format,shortSpeech(x),quickScene(x),'principal',b.format==='Carrossel'?'Separe as imagens, peça revisão se necessário.':'Roteiro previsto, publique manualmente.'));
  for(const f of storyFrames(x)){story++;items.push(base('Story '+story+' · '+f.title,f.speech,f.scene,'story','Roteiro sugerido: ajuste se necessário.'))}
 }
 return '<section class="so-box so-day-plan"><div class="so-kicker">ROTEIRO DO DIA · '+E(c.date.split('-').reverse().join('/'))+'</div><h2>Seu dia, de ponta a ponta</h2><p>'+E(story)+' Stories'+(c.day.blocks.some(b=>b.format==='Reel')?' · 1 Reel':'')+(c.day.blocks.some(b=>b.format==='Carrossel')?' · 1 carrossel':'')+'. Grave em lote se preferir. A pauta pode mudar com sua escolha no Agora.</p>'+button('agora','Voltar à próxima etapa','primary')+'<div class="so-day-list">'+items.join('')+'</div><p class="so-hint">Somente consulta. Os cartões publicados mostram a pauta prevista, não reconstituem o texto efetivamente postado. Nenhum preço ou estoque não confirmado.</p>'+button('agora','Voltar ao Agora','ghost')+'</section>';
}
function agora(c){
 const {date,d,day,done,block,p}=c, count=day.blocks.filter(x=>done[x.id]).length;
 const stories=day.blocks.filter(x=>done[x.id]).reduce((n,b)=>n+(done[b.id]?.storyCount??b.storyCount??0),0);
 let h='<div class="so-box so-focus"><div class="so-kicker">AGORA · '+E(stories+'/'+(day.storyTarget??0))+' Stories'+(day.quick?' · MODO RÁPIDO':'')+'</div>';
 if(person()==='Thuane')return h+'<h2>Sem tarefas atribuídas no momento</h2><p>A rotina ativa é de Isis, Karina, Thiago e Karen. Seu histórico segue preservado.</p></div>';
 if(day.off)return h+'<h2>Dia livre</h2><p>Sem gravação, postagem ou fechamento obrigatório.</p></div>';
 if(date<'2026-12-21')return h+'<h2>Registro histórico</h2><p>Seu histórico continua intacto.</p>'+button('archive','Ver resultados antigos')+'</div>';
 if(!block)return h+'<h2>Você concluiu o roteiro!</h2><p>Agora registre as conversas do dia. Sem cobrança por extras.</p>'+button('fechar','Fechar o dia','primary')+button('day-plan','Ver roteiro de hoje','ghost')+(!day.special&&!day.quick&&!d.bonus&&date===M.local().date?button('bonus','Se tiver tempo · mais 2 Stories','ghost'):'')+'</div>'+repeatSuggestion(c);
 const current=date===M.local().date,ready=readyDate(date);
 const photo=M.catalogPhoto(p.units[0]||c.unit,catalogRows());
 const product=p.units.length?p.units.map(u=>u.model).join(' · '):c.idea?c.idea.model+' · ideia para gravar':(!day.special&&!day.noOffer&&day.unitCount===1&&c.unit?c.unit.model+' · foco do dia (sem oferta neste bloco)':'Conteúdo educativo, sem oferta');
 const title=c.recorded?'Publicar agora':day.quick||block.id==='fecho'||block.id==='bonus'?'Reaproveitar agora':block.format==='Carrossel'?'Preparar agora':'Gravar agora';
 h+='<div class="so-focus-meta">'+E(block.time)+' · '+E(block.person)+' · '+E(block.format==='Stories'&&block.storyCount?block.storyCount+(block.storyCount===1?' Story':' Stories'):block.format+(block.storyCount?' + '+block.storyCount+' Stories':''))+'</div><h2 class="so-action-title" tabindex="-1">'+title+'</h2>'+(block.id==='principal'||day.noOffer||day.special?'<h3>'+E(block.title)+'</h3>':'')+'<div class="so-device">'+(photo&&!day.special&&!day.noOffer?'<img class="so-device-photo" alt="Foto publicada no catálogo" src="'+E(photo)+'" loading="lazy" referrerpolicy="no-referrer">':'')+'<strong>'+E(product)+'</strong><span>'+E(day.key?'Controle interno: '+day.key:'Sem código comercial')+'</span><a class="so-photo-link" href="https://thiagogaldinozicao-source.github.io/catalogo/" target="_blank" rel="noopener noreferrer">Ver fotos no catálogo ↗</a>'+(day.special||day.noOffer||!c.idea?'':'<button type="button" class="so-top-link" data-so="show-top3">Trocar celular · Top 3</button>')+'</div>';
 h+='<button type="button" data-so="day-plan" class="so-quick-link so-day-link">▤ Ver roteiro '+(current?'de hoje':'desta data')+'</button>';
 if(!current)h+='<p class="mini">Prévia de outra data. Marcação desativada.</p>';
 if(day.special)h+='<p class="mini">Opcional; sem venda forçada nem cobrança à equipe.</p>';
 if(!day.special&&!day.quick&&current&&!c.recorded)h+='<button class="so-quick-link" type="button" data-so="quick-mode">Hoje estou sem tempo · 3 Stories</button>';
 if(!creativeOk(c))h+='<p class="so-bad">A peça personalizada aguarda aprovação do Thiago.</p>';
 if(!c.recorded){
  if(c.choices.length&&!c.interaction){
   h+='<div class="so-script so-interact"><span>VAMOS JUNTAS?</span><h3>Como vamos puxar conversa hoje?</h3><p>Escolha uma interação. Eu preparo a fala e a cena para você.</p><div class="so-choice">'+c.choices.map((x,i)=>'<button class="btn '+(i===0?'primary':'')+'" type="button" data-interact="'+E(x.id)+'" '+(!current||!ready?'disabled':'')+'>'+E(x.label)+(i===0?' · sugerida':'')+'</button>').join('')+'</div></div>';
  }else{
   const i=c.interaction;
   h+='<div class="so-script"><span>'+((day.quick||['fecho','bonus','prova'].includes(block.id))?'TEXTO PRONTO':'FALA CURTA')+'</span><blockquote>'+E(shortSpeech(c))+'</blockquote><span>CENA</span><p>'+E(quickScene(c))+'</p>'+
   (i?'<div class="so-interaction-tip"><b>'+E(i.label)+'</b><small>'+E(i.scene)+'</small>'+(block.storyCount>1?'<small>Story 2: use essa interação na foto ou no trecho reaproveitado.</small>':'')+'</div>':'')+'</div>'+
   '<button data-so="record" class="btn primary so-main-action" type="button" '+(!current||!ready?'disabled':'')+'>Feito · material pronto</button><p class="so-hint">Isso só registra a gravação. Depois você confere e publica.</p>'+
   (i?button('change-interaction','Trocar interação','ghost'):'');
   h+='<details class="so-sub"><summary>Roteiro completo e legenda</summary><p>'+E(p.guidance)+'</p><p>'+E(p.speech)+'</p><pre aria-label="Prévia da legenda">'+E(p.caption)+'</pre></details>';
  }
 }else{
  h+='<p class="so-good">Material pronto · confira antes de marcar publicado.</p><pre class="so-caption" aria-label="Legenda pronta">'+E(p.caption)+'</pre><div class="so-actions">'+(creativeOk(c)?button('copy','Copiar legenda'):'<button type="button" class="btn" disabled>Copiar após aprovação</button>')+'</div>'+
 '<form data-form="publish"><h3>5 conferências rápidas</h3>'+
 check('checked',p.mode==='produto'?'Thiago confirmou a oferta e os aparelhos mostrados.':'Sem promessa de estoque ou condição não confirmada.')+
 check('price',p.caption.includes('R$')?'Preço e validade conferidos.':'Sem preço não conferido.')+
 check('phones',day.format==='Natal'?'Natal sem oferta.':'Só celulares, sem TV, tablet ou acessório como oferta.')+
 check('noData','Sem IMEI, serial, documentos ou dados pessoais.')+
 check('copyReady',(block.storyCount?'Publiquei '+block.storyCount+' Story(s) deste bloco'+(block.format!=='Stories'?' e a peça principal':'')+'. ':'')+(p.code?'Legenda completa, sem código interno visível.':'Legenda completa, sem CTA comercial.'))+
 '<button type="submit" class="btn primary so-main-action" disabled>Marcar publicado</button></form>'+
 (p.code?'<details class="so-sub"><summary>Resposta pronta para comentário ou Direct</summary><p>'+E(replyText(c))+'</p>'+button('reply','Aprovar e copiar resposta')+'<p class="so-hint">Envie você mesma; o Studio não responde pelo Instagram.</p></details>':'')+
 (block.format==='Reel'?'<p class="so-hint">Reaproveite o mesmo Reel no Story com '+E(c.interaction?.label||'uma pergunta')+'. Não escreva o código interno.</p>':'')+button('unrecord','Voltar à gravação','ghost');
 }
 if(count)h+=button('undo','Desfazer última publicação','ghost');
 h+='</div>'+top3(c)+reference(c);
 return h;
}
function replyText(c){return c.day.key?'Oi! Que bom que você chamou. Me conta qual aparelho você usa hoje. Se quiser, conversamos sobre o '+(c.idea?.model||'iPhone 18 Pro Max')+' e avaliamos sua troca.':''}
function repeatSuggestion(c){
 const since=new Date(Date.parse(c.date+'T12:00:00Z')-7*86400000).toISOString().slice(0,10);if(since<'2026-12-22')return '<p class="so-hint">Primeira análise depois de 7 dias de execução. Registre conversas reais até lá.</p>';
 const rows=liveDates.filter(x=>x<c.date&&x>=since).map(date=>{const v=entry(date);return {date,report:v.report,format:v.done?.reel?.format||v.done?.principal?.format,code:M.schedule(date).key}});
 const best=M.winningFormat(rows);
 return best?'<div class="so-sub"><b>Vale repetir: '+E(best.format)+'</b><p>'+E(best.code)+' · '+E(best.report.whatsapp)+' conversas · '+E(best.report.orcamentos)+' orçamentos · '+E(best.report.vendas)+' vendas registradas. Reaproveite a estrutura da pauta, sem repetir preço antigo.</p><small>Resultado diário informado; não prova que um vídeo causou a venda.</small></div>':'<p class="so-hint">Ainda sem resultados completos com conversas para escolher o formato vencedor.</p>';
}
function batch(c){
 const b=c.batch;if(!b)return '<div class="so-box"><h2>Dia especial</h2><p>Sem lote obrigatório. Siga a pauta do dia.</p>'+button('agora','Voltar ao Agora')+'</div>';
 if(c.reuse&&!c.d.batch?.mask)return '<div class="so-box so-focus"><div class="so-kicker">REAPROVEITAR</div><h2>Seu lote desta semana está pronto</h2><p>Use um dos três clipes já gravados. Reaproveite um dos clipes, com a enquete de hoje. Não mostre preço antigo, estoque não conferido ou código interno.</p><p>Dois lotes por semana (seg/qui ou próximo dia disponível), cinco Reels e um clipe reserva. Publique só após a conferência do Agora.</p>'+button('agora','Ir para o Agora','primary')+'</div>';
 if(c.reuseEducation||c.weekBatches>=2&&!c.d.batch?.mask)return '<div class="so-box"><h2>Reaproveite, sem novo lote</h2><p>Use só um trecho educativo neutro dos vídeos prontos. Se a condição do aparelho não foi confirmada hoje, não anuncie unidade nem preço. Não precisa gravar um terceiro lote.</p>'+button('agora','Ir para o Agora','primary')+'</div>';
 if(c.day.quick)return '<div class="so-box"><h2>Modo rápido</h2><p>Hoje não precisa gravar outro lote. Use fotos e vídeos já prontos que não anunciem preço antigo.</p>'+button('agora','Voltar ao Agora','primary')+'</div>';
 const mask=c.d.batch?.key===b.key?Number(c.d.batch.mask)||0:0, i=b.clips.findIndex((_,j)=>!(mask&(1<<j))),ready=c.date===M.local().date&&readyDate(c.date);
 let h='<div class="so-box so-focus"><div class="so-kicker">LOTE · '+b.clips.filter((_,j)=>mask&(1<<j)).length+'/3</div><h2>3 vídeos em 20 minutos</h2><p>Dois lotes por semana · 5 Reels e um reserva.</p><p>'+E(b.base)+'</p><div class="so-device"><strong>'+E(b.unit?.model||b.idea||'Dicas educativas')+'</strong><span>'+E(b.code)+'</span></div>';
 if(i<0)return h+'<h3>Os três vídeos estão gravados!</h3><p>Use os clipes nos blocos do Agora; nenhum foi marcado publicado automaticamente.</p>'+button('agora','Voltar ao Agora','primary')+button('batch-reset','Recomeçar lote','ghost')+'</div>';
 const clip=b.clips[i];return h+'<div class="so-focus-meta">Vídeo '+(i+1)+' de 3 · 7–15 segundos · '+[5,7,8][i]+' min de preparo</div><h3>'+E(clip.title)+'</h3><div class="so-script"><span>FALA</span><blockquote>'+E(clip.speech)+'</blockquote><span>CENA</span><p>'+E(clip.scene)+'</p><p>Story interativo: '+E(clip.interaction)+'. Código '+E(b.code)+' só no Studio; não coloque na tela nem na legenda.</p></div><button class="btn primary so-main-action" data-so="batch-done" type="button" '+(!ready?'disabled':'')+'>Feito · próximo vídeo</button><p class="so-hint">Grave vertical, use a mesma luz e cenário. Sem publicação automática.</p></div>';
}
function quickClose(c){
 if(!c.day.key)return '<div class="so-box"><h2>Dia especial</h2><p>Sem fechamento comercial obrigatório hoje. Aproveite o descanso.</p>'+button('agora','Voltar ao Agora')+'</div>';
 const total=c.day.blocks.length, pub=c.day.blocks.filter(x=>c.done[x.id]).length, rec=c.day.blocks.filter(x=>c.done[x.id]||c.d.rec?.[x.id]).length,stories=c.day.blocks.filter(x=>c.done[x.id]).reduce((n,b)=>n+(c.done[b.id]?.storyCount??b.storyCount??0),0);
 return '<div class="so-box so-focus"><h2>Fechar em 30 segundos</h2><div class="so-device"><strong>'+rec+'/'+total+' materiais prontos · '+pub+'/'+total+' blocos publicados · '+stories+' Stories</strong><span>'+E(c.day.key||'Sem código')+'</span></div><form data-form="quickclose">'+field('whatsapp','Quantas conversas reais esta interação gerou hoje?','number',c.d.report?.whatsapp,'required min="0" max="99999" inputmode="numeric"')+'<button class="btn primary so-main-action" '+(c.date!==M.local().date||!horizonWritable(c.date)?'disabled':'')+'>Salvar fechamento</button></form><p class="so-hint">Não invente números. Zero é válido; vazio fica pendente. Gestão completa orçamentos e vendas.</p>'+ (c.d.quick?'<p class="so-good">Fechamento rápido registrado.</p>':'')+button('agora','Voltar ao Agora','ghost')+'</div>'+repeatSuggestion(c);
}
function gestaoData(c){
 if(!manager())return '';
 const x=c.insights, row=(r)=>'<li><b>'+E(r[0])+'</b><span>'+(r[1]===null?'Estoque não informado':E(r[1])+' un. '+(x?.partial?'paradas >45 dias':'no retrato'))+(r[2]===null?'':' · até '+E(r[2])+' dias de entrada')+' · '+(r[4]===null?'Vendas não informadas':(x?.partial?'≥ ':'')+E(r[4])+' vendidos')+'</span></li>';
 const sales=x?.rows?.slice().sort((a,b)=>b[4]-a[4]).filter(r=>r[4]>0).slice(0,5)||[];
 const giro=x?.rows?.slice().filter(r=>r[1]>0).sort((a,b)=>(b[1]*5+(b[2]??0)*2+b[3]*3)-(a[1]*5+(a[2]??0)*2+a[3]*3)).slice(0,5)||[];
 return '<div class="so-box"><h2>Inteligência do Gestão</h2><p>Prefira o resumo agrupado do Gestão: estoque parado e líderes mensais. Sem clientes, identificadores ou valores. A referência não confirma oferta.</p>'+
 (x?'<p><b>Retrato de '+E(x.asof)+'</b> · '+(x.partial?'Leitura parcial dos relatórios: '+E(x.orders)+' vendas da loja nos meses '+E(x.months.map(m=>m[0]).join(', '))+'. '+E(x.total)+' unidades entre os líderes exibidos (mínimo observado, não total de celulares). Estoque limitado a itens parados há mais de 45 dias.':E(x.total)+' celulares vendidos no período registrado'+(x.from?' desde '+E(x.from):'')+'. '+E(x.unmatched)+' item(ns) sem modelo reconhecido.')+' '+E(x.omitted)+' modelo(s) fora do resumo compacto.</p><h3>O que vendeu bem · modelos no resumo</h3><ol class="so-rank">'+sales.map(row).join('')+'</ol><h3>Giro · estoque acumulado</h3><ol class="so-rank">'+giro.map(row).join('')+'</ol><p class="so-hint">No Agora, o 18 Pro Max continua protagonista; depois a alternativa premium seminova e uma opção de entrada. Use perguntas de troca, demonstração e objeções. Os volumes não provam a causa da venda.</p>':'<p>Sem resumo importado. Os nomes do catálogo continuam disponíveis para a Isis.</p>')+
 '<form data-form="gestao-aggregate"><label class="so-field">Resumo agregado (JSON do relatório)<textarea name="summary" required rows="4" placeholder="Cole o resumo agrupado, sem dados de clientes"></textarea></label><button class="btn primary" type="submit">Salvar referência agregada</button></form><details class="so-sub"><summary>Importar backup existente (alternativa)</summary><form data-form="gestao-import"><label class="so-field">Backup JSON do Gestão<input type="file" name="backup" accept=".json,application/json" required></label><button class="btn primary" type="submit">Analisar e salvar resumo</button></form></details><small>Somente gestores. Não é sincronização automática nem acesso a dados de clientes.</small></div>';
}
function management(c){
 if(!manager())return agora(c);
 return '<div class="so-box"><h2>Gestão · '+E(person())+'</h2>'+catalogNotice()+'<div class="so-grid so-manage">'+managers.map(id=>button(id,moduleLabels[id])).join('')+'</div></div>';
}
function catalogList(query){
 const rows=catalogRows(),q=String(query||'').trim().toLocaleLowerCase('pt-BR');
 const visible=rows.map((r,i)=>({r,i})).filter(({r})=>!q||[r.model,r.color,r.mem,r.conditionHint].join(' ').toLowerCase().includes(q)).slice(0,8);
 if(!rows.length)return '<p>Catálogo indisponível ou vencido. Use o cadastro manual e confira a unidade.</p>';
 if(!visible.length)return '<p>Nenhum celular para este termo. Confira o estoque físico.</p>';
 return '<div class="so-catalog-grid">'+visible.map(({r,i})=>'<button type="button" class="so-catalog-choice" data-catalog-pick="'+i+'" data-catalog-key="'+E(catalogKey(r))+'">'+(r.photo?'<img alt="" src="'+E(r.photo)+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="so-no-photo">Sem foto</span>')+'<span><strong>'+E(r.model)+'</strong><small>'+E(r.mem?r.mem+' GB':'Memória a conferir')+' · '+E(r.color||'Cor a conferir')+'</small><small>'+E(r.conditionHint)+'</small></span></button>').join('')+'</div>';
}
function catalogPicker(){
 return '<details class="so-sub" '+(catalogPrefill?'open':'')+'><summary>Escolher pelo catálogo e pelas fotos</summary><p>Somente pré-preenchimento. Não confirma estoque, quantidade, dia de entrada, condição, preço ou garantia.</p><label class="so-field">Buscar celular<input name="catalogQuery" type="search" value="'+E(catalogQuery)+'" placeholder="18 Pro Max, Redmi…"></label><div data-catalog-results>'+catalogList(catalogQuery)+'</div><a class="btn" href="https://thiagogaldinozicao-source.github.io/catalogo/" target="_blank" rel="noopener noreferrer">Abrir catálogo completo</a></details>';
}
function stock(c){const {date,unit,day}=c;const items=inv(date),editing=items.find(x=>x.id===editId)||catalogPrefill||{};const confirmable=manager()&&date===M.local().date&&M.inWindow(M.local().time);let h='<div class="so-box"><h2>Estoque parado</h2><p>Cadastre só celulares. Primeiro 18 Pro Max e seminovos prioritários; depois quantidade repetida, lacrado e dias em estoque. Confira fisicamente antes de publicar.</p>';
 h+=catalogNotice()+catalogPicker();
 if(unit&&!day.special)h+='<p><b>Giro sugerido:</b> '+E(unit.model)+' · '+M.days(unit.since,date)+' dias</p>';
 h+='<form data-form="stock"><div class="so-grid">'+select('brand','Marca',M.brands,editing.brand||day.brand)+field('model','Modelo (ex.: Redmi Note 17)','text',editing.model,'required maxlength="50"')+field('color','Cor','text',editing.color,'required maxlength="18"')+field('memory','Memória (GB)','number',editing.mem,'required min="8" max="4096"')+field('qty','Quantidade (0 para baixar)','number',catalogPrefill&&!editId?'':editing.qty??1,'required min="0" max="999"')+field('since','Em estoque desde','date',catalogPrefill&&!editId?'':editing.since||date,'required max="'+E(date)+'"')+select('condition','Condição',['','Novo lacrado','Novo aberto','Seminovo','Ativado'],editing.condition)+field('battery','Bateria % (se medida)','number',editing.battery,'min="1" max="100"')+select('warranty','Garantia confirmada',['','Garantia da loja','Garantia do fabricante'],editing.warranty)+field('price','Preço no Pix (R$)','number',editing.price,'min="0.01" max="99999" step="0.01"')+field('valid','Validade do preço','date',editing.valid)+select('priority','Prioridade de giro',['1','2','3'],String(editing.priority||2))+'</div>'+
 check('physical','Conferência física agora (08h00–08h45, Brasília).',false,!confirmable||!window.StudioCloud?.ready)+check('priceChecked','Confirmei preço e validade. Sem marcar, o preço fica fora da legenda.',false,true)+check('pickup','Retirada presencial em Itaú de Minas confirmada.')+check('trade','Avaliação de troca confirmada.')+
 (confirmable?'':'<p class="mini">Thiago ou outro dono confirma na janela de conferência; cadastro pode ser salvo sem liberar oferta.</p>')+'<button class="btn primary">Salvar aparelho</button></form><h3>Aparelhos cadastrados</h3>';
 h+=(items.length?'<ul class="so-days">'+items.map(u=>'<li>'+E(u.model)+' · '+E(u.color)+' · '+u.memory+' · '+u.qty+' un. · '+M.days(u.since,date)+' dias '+(M.physical(u,date)?'· conferido hoje':'')+' <button type="button" class="btn small" data-edit="'+E(u.id)+'">Editar</button></li>').join('')+'</ul>':'<p>Nenhuma unidade cadastrada. Não puxamos estoque ou preço presumido.</p>')+'</div>';return h}
const sums=['respostas','whatsapp','orcamentos','vendas'];
const labels=['Respostas','Conversas no WhatsApp','Orçamentos enviados','Vendas'];
function closing(c){
 const d=c.d.report||{}, eligible=liveDates.filter(x=>x>='2026-12-21'&&x<=M.local().date&&(!M.schedule(x).special||entry(x).report));
 const rows=eligible.map(date=>({date,code:M.schedule(date,true,entry(date).slot,entry(date).plan).key,report:entry(date).report})).reverse();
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
 const cta='Convide a pessoa a conversar no WhatsApp da Zicão Store; código só no controle interno.';
 if(x.format==='Stories')return ['Frame 1 · Enquete: '+x.poll,'Frame 2 · Apresente só o celular conferido, ou dê uma dica sem mostrar oferta. '+x.direction,'Frame 3 · Prova: '+x.proof,'Frame 4 · Objeção: '+x.objection,'Frame 5 · CTA: '+cta,'Frame 6 · Lembrete: repita o convite, sem código visível.',guard];
 if(x.format==='Carrossel')return ['Slide 1 · Capa: '+x.title,'Slide 2 · Dor: pergunte qual tarefa do dia mais incomoda no celular atual.','Slide 3 · Comparação: '+x.direction,'Slide 4 · Decisão: diga para quem faz sentido cada opção e quando manter o aparelho atual. Mostre condição, garantia ou troca apenas quando confirmadas.','Slide 5 · CTA: '+cta,guard];
 return ['0–2 s · Abrir com a pergunta: '+x.title,'2–12 s · Mostrar a prova: '+x.direction,'12–23 s · Dizer pra quem vale e em que situação não vale. Não prometa desempenho ou facilidade que não mostrou.','Últimos segundos · '+cta,guard];
}
function ideas(){
 const tags=[...new Set(StudioBancoCelulares.map(x=>x.goal))];
 const list=StudioBancoCelulares.filter(x=>(!brand||x.brand===brand)&&(!kind||x.format===kind)&&(!tag||(tag==='Giro'&&x.giro)||x.goal===tag));
 return '<div class="so-box"><h2>Banco de ideias</h2><div class="so-grid">'+select('ideaBrand','Marca',['',...M.brands],brand)+select('ideaKind','Formato',['','Carrossel','Reel','Stories'],kind)+select('ideaTag','Objetivo',['',...tags,'Giro'],tag)+'</div><p>'+list.length+' ideias.</p><ul class="so-days">'+list.map(x=>'<li><details><summary>'+E(x.title)+'</summary><p>'+E(x.brand)+' · '+E(x.goal)+' · '+E(x.format)+(x.giro?' · Giro':'')+'</p><ol>'+ideaSteps(x).map(step=>'<li>'+E(step)+'</li>').join('')+'</ol></details></li>').join('')+'</ul></div>';
}
function week(c){
 const dates=M.weekDates(c.date).filter(x=>liveDates.includes(x)), wk=c.d.slot&&['10:00','11:00','12:00'].includes(c.d.slot)?c.d.slot:'11:00';
 const canPlan=manager()&&horizonWritable(c.date)&&c.date>=M.local().date&&c.date>='2026-12-22'&&!Object.keys(c.done).length;
 return '<div class="so-box"><h2>Semana · '+E(dates[0]?.split('-').reverse().join('/')||'')+' a '+E(dates.at(-1)?.split('-').reverse().join('/')||'')+'</h2><p>Meta de 6 Stories; 8 só como bônus. Dois lotes de 20 minutos (seg/qui ou outro dia útil), cinco Reels e um reserva; nada à noite.</p><ul class="so-days">'+dates.map(x=>{
  const record=entry(x),d=M.applyMode(M.schedule(x,record.strong!==false,record.slot,record.plan),record);
  return '<li><button class="btn small" data-date="'+x+'">'+x.slice(8)+'/'+x.slice(5,7)+' · Abrir</button> <b>'+E(d.theme)+'</b> · '+E(d.format)+(d.key?' · '+E(d.key):'')+(d.quick?' · Modo rápido':'')+'<ul>'+d.blocks.map(b=>'<li>'+E(b.time)+' · '+E(b.person)+' · '+E(b.format)+' · '+E(b.title)+(b.storyCount?' · '+b.storyCount+' Story(s)':'')+'</li>').join('')+'</ul></li>'
 }).join('')+'</ul><p>Isis grava, Karina confere, Thiago e Karen gerenciam. Thiago participa uma vez por semana, combine antes. Sábado fecha até 15h; domingo/feriado sem obrigação nova.</p>'+
 (canPlan?'<form data-form="time"><h3>Editar plano desta data</h3><div class="so-grid">'+select('topic','Pauta',['',...M.topics],c.d.plan?.topic||'')+select('slot','Horário principal',['10:00','11:00','12:00'],wk)+select('pace','Ritmo',['normal','pausa'],c.d.plan?.pace||'normal')+'</div><button class="btn primary">Salvar pauta e ritmo</button></form>':'<p class="so-hint">Edição da pauta por Thiago/Karen antes de publicar; histórico preservado.</p>')+'</div>';
}
function draw(){
 const c=context();if(c.date!==drawnDate){drawnDate=c.date;section='agora';editId='';catalogPrefill=null;if(dateControl)dateControl.value=c.date}
 if((managers.includes(section)||section==='gestao')&&!manager()||section==='estoque'&&!stockAccess())section='agora';
 const tabs=visibleTabs(), manage=managers.includes(section)||section==='gestao';
 document.body.dataset.studioArea=section;
 host.innerHTML='<div class="so-layout">'+(!horizonWritable(c.date)?'<div class="so-box so-catalog" role="status">Calendário jan–fev em prévia. Ative a sincronização após a revisão das regras do Firebase. Nenhuma alteração será salva nesta data.</div>':'')+'<nav class="so-tabs" aria-label="Áreas do Social Studio">'+tabs.map(([id,label])=>button(id,label,(section===id||id==='agora'&&section==='day-plan'||id==='gestao'&&manage)?'on':'')).join('')+'</nav>'+
 (section==='agora'?agora(c):section==='day-plan'?dayOverview(c):section==='lote'?batch(c):section==='estoque'?stock(c):section==='fechar'?(manager()?closing(c)+repeatSuggestion(c)+moduleHtml('relatorio',c):quickClose(c)):section==='semana'?week(c):section==='gestao'?management(c):section==='gestao-dados'?management(c)+gestaoData(c):section==='ideias'?management(c)+ideas():section==='relatorio'?management(c)+moduleHtml(section,c):management(c)+moduleHtml(section,c))+'</div>';refreshGates();mountModules(c);
}
host.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b||b.closest('[data-novidade]'))return;
 try{
 const c=context(),action=b.dataset.so;
 if(action==='day-plan'){section='day-plan';draw();host.scrollIntoView({block:'start'});return}
 if(visibleTabs().some(([id])=>id===action)||manager()&&managers.includes(action)){section=action;draw();return}
 if(b.dataset.device){
  if(!c.idea||c.recorded||!c.block||c.date!==M.local().date||!readyDate(c.date)||!M.ideaModel(b.dataset.device))throw Error('Escolha o aparelho no bloco de hoje antes de gravar.');
  update(c.date,{deviceIdea:{...c.d.deviceIdea,[c.block.id]:b.dataset.device}});draw();return;
 }
 if(action==='show-top3'){const t=host.querySelector('.so-sub:has(.so-rank),.so-sub');if(t){const all=[...host.querySelectorAll('.so-sub')];const target=all.find(x=>x.querySelector('summary')?.textContent.includes('Top 3'));if(target){target.open=true;target.scrollIntoView({block:'center',behavior:'smooth'})}}return}
 if(action==='quick-mode'||action==='bonus'){
  if(c.day.special||c.date!==M.local().date||!window.StudioCloud?.ready)throw Error('Modo indisponível.');
  if(action==='quick-mode')update(c.date,{quickMode:true});
  else if(!c.block&&!c.day.quick)update(c.date,{bonus:true});
  draw();return;
 }
 if(b.dataset.interact||action==='change-interaction'){
  if(c.date!==M.local().date||!window.StudioCloud?.ready||!c.block)throw Error('Selecione hoje e aguarde a conexão.');
  const interact={...c.d.interact};if(action==='change-interaction')delete interact[c.block.id];
  else if(c.choices.some(x=>x.id===b.dataset.interact))interact[c.block.id]=b.dataset.interact;else throw Error('Escolha uma interação válida.');
  update(c.date,{interact});draw();return;
 }
 if(action==='reply'){if(c.recorded&&c.p?.code)copy(replyText(c));return}
 if(action==='record'||action==='unrecord'){
  if(c.date!==M.local().date||!window.StudioCloud?.ready||!c.block)throw Error('Selecione hoje e aguarde a conexão.');
  if(action==='record'&&c.choices.length&&!c.interaction)throw Error('Escolha uma interação primeiro.');
  if(action==='record'&&!creativeOk(c))throw Error('Aguarde a aprovação de Thiago para esta peça personalizada.');
  const rec={...c.d.rec};if(action==='record')rec[c.block.id]=c.signature;else delete rec[c.block.id];
  update(c.date,{rec});draw();return;
 }
 if(action==='batch-done'||action==='batch-reset'){
  if(c.date!==M.local().date||!window.StudioCloud?.ready||!c.batch)throw Error('Lote indisponível.');
  const b=c.batch,mask=c.d.batch?.key===b.key?Number(c.d.batch.mask)||0:0,i=b.clips.findIndex((_,j)=>!(mask&(1<<j)));
  if(action==='batch-reset')update(c.date,{batch:{key:b.key,mask:0,unit:b.unit?.id||null}});else if(i>=0)update(c.date,{batch:{key:b.key,mask:mask|(1<<i),unit:b.unit?.id||null}});draw();return;
 }
 if(b.dataset.reportDate){setDate(b.dataset.reportDate);section='fechar';draw();return}
 if(b.dataset.date){section='agora';setDate(b.dataset.date);return}
 if(b.dataset.edit){editId=b.dataset.edit;catalogPrefill=null;draw();return}
 if(b.dataset.catalogPick!==undefined){if(!stockAccess())throw Error('Área do estoque.');const r=catalogRows()[Number(b.dataset.catalogPick)];if(!r||catalogKey(r)!==b.dataset.catalogKey)throw Error('Catálogo mudou. Atualize e selecione novamente.');editId='';catalogPrefill={brand:r.brand,model:r.model,mem:r.mem,color:r.color,condition:r.conditionHint==='Seminovo'?'Seminovo':'',qty:'',since:'',price:'',valid:''};draw();return}
 if(action==='copy'){if(!creativeOk(c))throw Error('Thiago deve aprovar a prévia antes de copiar.');if(c.p)copy(c.p.caption);return}
 if(action==='undo'){if(c.date!==M.local().date)throw Error('Só é possível desfazer no dia da publicação.');const done={...c.done};const key=Object.keys(done).at(-1);if(key){delete done[key];update(c.date,{done});draw();toast('Marcação desfeita. Confira a sincronização.')}return}
 if(action==='refresh'){b.disabled=true;await window.StudioSalesCatalog?.refresh();draw();if(status())toast('Catálogo ainda vencido ou indisponível. Atualize no Gestão.');else toast('Catálogo atualizado.');return}
 if(action==='archive'){view('resultados');return}
 if(action==='csv'){
  const header='data,codigo,horario_planejado,horario_registrado,respostas,whatsapp,orcamentos,vendas,motivo,blocos_marcados';
  const rows=liveDates.map(date=>[date,entry(date)]).filter(([,d])=>d.report||Object.keys(d.done||{}).length).map(([date,d])=>{const q=d.report||{},schedule=M.schedule(date,d.strong!==false);return [date,schedule.key,q.slot??d.slot??'',d.done?.principal?.real??'',...sums.map(k=>q[k]??''),q.loss??'',Object.keys(d.done||{}).length].map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')});
  download('social-studio-comercial.csv','\ufeff'+[header,...rows].join('\n'),'text/csv;charset=utf-8');return;
 }
 }catch(e){toast(e.message)}
});
function refreshStock(form){
 const now=M.local(),physical=form.elements.physical;
 physical.disabled=!manager()||!horizonWritable(activeDate)||activeDate!==now.date||!M.inWindow(now.time)||!window.StudioCloud?.ready||!(Number(form.elements.qty.value)>0);
 if(physical.disabled)physical.checked=false;
 for(const k of ['priceChecked','pickup','trade']){const x=form.elements[k];x.disabled=!physical.checked;if(x.disabled)x.checked=false}
}
function refreshGates(){
 const publish=host.querySelector('[data-form=publish]'),stockForm=host.querySelector('[data-form=stock]');
 if(publish)refreshPublish(publish);if(stockForm)refreshStock(stockForm);
}
window.setInterval(refreshGates,5000);
host.addEventListener('input',event=>{if(event.target.name==='catalogQuery'){catalogQuery=event.target.value;const results=host.querySelector('[data-catalog-results]');if(results)results.innerHTML=catalogList(catalogQuery)}if(event.target.form?.dataset.form==='stock')refreshStock(event.target.form)});
host.addEventListener('change',event=>{const t=event.target;
 if(t.form?.dataset.form==='publish')refreshPublish(t.form);
 if(t.form?.dataset.form==='stock')refreshStock(t.form);
 if(t.name==='ideaBrand'){brand=t.value;draw()}if(t.name==='ideaKind'){kind=t.value;draw()}if(t.name==='ideaTag'){tag=t.value;draw()}});
function val(f,k){return String(f.get(k)??'').trim()}
function checked(f,k){return f.has(k)}
host.addEventListener('submit',async event=>{
 const form=event.target;const action=form.dataset.form;if(form.closest('[data-novidade]')||!action)return;event.preventDefault();
 try{
 const c=context(),f=new FormData(form), {date,d,day,p,block,done}=c, now=M.local();
 if(action==='gestao-aggregate'){
   if(!manager()||date!==now.date||!readyDate(date))throw Error('Importe como gestor na data de hoje.');
   const raw=val(f,'summary');if(raw.length>20000)throw Error('O resumo deve conter só os totais por modelo.');
   const snapshot=M.summarizeGestaoAggregate(JSON.parse(raw));
   if(snapshot.asof>date||latestInsights(date)?.asof>snapshot.asof||latestInsights(date)?.asof===snapshot.asof&&latestInsights(date)?.partial!==true)throw Error('Já existe um resumo completo ou mais recente, ou a data é futura.');
   update(date,{gestaoInsights:snapshot});toast('Referência agregada salva. Nenhuma oferta foi confirmada.');
 }else if(action==='gestao-import'){
   if(!manager()||date!==now.date||!readyDate(date))throw Error('Importe como gestor na data de hoje.');
   const file=f.get('backup');if(!file||file.size>30*1024*1024)throw Error('Selecione um JSON de até 30 MB.');
   const snapshot=M.summarizeGestao(JSON.parse(await file.text()));
   if(snapshot.asof>date||!manager()||activeDate!==date||!readyDate(date))throw Error('Confira a data e o acesso antes de salvar.');
   if(latestInsights(date)?.asof>snapshot.asof)throw Error('Já existe um resumo mais recente.');
   update(date,{gestaoInsights:snapshot});toast('Resumo agregado salvo. Nenhuma oferta ou postagem criada.');
 }else if(action==='device-idea'){
   const idea=M.ideaModel(val(f,'model'));
   if(!idea||!c.idea||c.recorded||!block||date!==now.date||!readyDate(date)||day.special||day.noOffer)throw Error('Digite um modelo válido de celular e escolha antes da gravação.');
   update(date,{deviceIdea:{...d.deviceIdea,[block.id]:idea.model}});toast('Roteiro atualizado. Você escolhe o celular.');
 }else if(action==='publish'){
   if(date!==now.date)throw Error('Selecione hoje para registrar uma publicação.');
   if(!c.recorded||!p||p.caption!==host.querySelector('.so-caption')?.textContent)throw Error('A legenda mudou. Atualize e confira antes de registrar.');
   const flags=flagsOf(f);
   if(!window.StudioCloud?.ready||!creativeOk(c)||!M.canRecord(p,flags))throw Error('Confira todos os itens obrigatórios antes de marcar.');
   update(date,{done:{...done,[block.id]:{at:Date.now(),format:block.format,storyCount:block.storyCount||0,interaction:c.interaction?.id||null,model:c.idea?.model||null,mode:p.mode,unit:p.units[0]?.id||null,units:p.units.map(u=>u.id),slot:block.id==='principal'?(d.slot||block.time):block.time,real:now.time}}});toast('Publicação registrada. Confira a sincronização.');
 }else if(action==='quickclose'){
   if(date!==now.date)throw Error('Selecione hoje para fechar.');
   const w=val(f,'whatsapp');if(!/^\d{1,5}$/.test(w))throw Error('Preencha a quantidade real de conversas, inclusive zero.');
   update(date,{report:{...d.report,whatsapp:Number(w)},quick:{at:Date.now(),code:day.key}});toast('Fechamento rápido salvo. Confira a sincronização.');
 }else if(action==='stock'){
   if(!stockAccess())throw Error('Estoque é responsabilidade da conferência da equipe.');

   const brand=val(f,'brand'),model=val(f,'model'),color=val(f,'color'),mem=Number(f.get('memory')),qty=Number(f.get('qty')),since=val(f,'since'),priority=Number(f.get('priority')), battery=val(f,'battery'), warranty=val(f,'warranty'),condition=val(f,'condition'),price=val(f,'price')?Number(f.get('price')):null,valid=val(f,'valid');
   if(!M.validModel(brand,model))throw Error('Digite um modelo de celular válido da marca escolhida. Ex.: Redmi Note 17.');
   if(!color||!/^[\p{L} -]{2,18}$/u.test(color)||!M.noInternal(color))throw Error('Informe só a cor, sem observações ou identificadores.');
   if(!Number.isInteger(mem)||mem<8||mem>4096||!Number.isInteger(qty)||qty<0||qty>999||!since||since>date||!Number.isFinite(Date.parse(since))||![1,2,3].includes(priority))throw Error('Confira memória, quantidade, data de entrada e prioridade.');
   if(battery&&(!Number.isInteger(Number(battery))||+battery<1||+battery>100))throw Error('A bateria deve estar entre 1% e 100%.');
   if(!['Novo lacrado','Novo aberto','Seminovo','Ativado'].includes(condition)||!['','Garantia da loja','Garantia do fabricante'].includes(warranty))throw Error('Selecione condição e garantia da lista.');
   const physical=checked(f,'physical'),priceChecked=checked(f,'priceChecked');
   if(physical&&(!manager()||date!==now.date||!M.inWindow(now.time)||qty<1))throw Error('Oferta exige quantidade disponível e conferência do dia entre 08h00 e 08h45, no horário de Brasília.');
   if(priceChecked&&(!physical||!Number.isFinite(price)||price<=0||!valid||valid<date))throw Error('Para publicar preço, confira a unidade, informe preço e validade atual.');
   if(price!==null&&(!Number.isFinite(price)||price<=0||price>99999))throw Error('Confira o preço digitado.');
   if(date!==now.date)throw Error('Atualize o estoque selecionando hoje.');
   const id=editId||[brand,model,color,mem,condition].join('-').toLowerCase();
   const u={id,brand,model,color,mem,memory:mem+' GB',qty,since,priority,battery,condition,warranty,price,valid,priceChecked,pickup:physical&&checked(f,'pickup'),trade:physical&&checked(f,'trade'),added:date,checkedDate:physical?date:'',checkedTime:physical?now.time:''};
   update(date,{stock:[...(d.stock||[]).filter(x=>x.id!==id),u]});editId='';catalogPrefill=null;toast('Cadastro salvo. Confira a sincronização.');
 }else if(action==='close'){
   if(date>now.date)throw Error('Não é possível fechar uma data futura.');
   const n={};for(const k of sums){const x=val(f,k);if(!/^\d{1,5}$/.test(x))throw Error('Preencha todos os números, inclusive os zeros.');n[k]=Number(x)}
   const loss=val(f,'loss');if(!['Não se aplica','Preço','Sem estoque','Troca','Prazo','Sem retorno','Pagamento','Outro'].includes(loss))throw Error('Selecione um motivo de perda.');
   update(date,{report:{...n,loss,slot:done.principal?.slot||d.slot||day.blocks.find(x=>x.id==='principal').time,at:Date.now()}});toast('Fechamento salvo. Confira a sincronização.');
 }else if(action==='time'){
   if(!manager())throw Error('A programação é responsabilidade dos donos.');
   const slot=val(f,'slot'),topic=val(f,'topic'),pace=val(f,'pace');
   if(date<now.date||date<'2026-12-22'||Object.keys(done).length||!['10:00','11:00','12:00'].includes(slot)||topic&&!M.topics.includes(topic)||!['normal','pausa'].includes(pace))throw Error('Edite apenas pauta ainda não publicada e selecione valores válidos.');
   update(date,{slot,plan:{topic,pace}});toast('Plano vivo atualizado. Confira a sincronização.');
 }
 draw();
 }catch(e){toast(e.message)}
});
const oldSetDate=setDate;
setDate=function(date){if(!liveDates.includes(date)){toast('Escolha uma data até 28/02/2027.');if(dateControl)dateControl.value=activeDate;return}
 activeDate=date;if(dateControl)dateControl.value=date;
 if(BYDAY[date])oldSetDate(date);else{draw();window.scrollTo({top:0,behavior:'smooth'})}
};
const prior=renderDay;renderDay=function(){prior();if(drawnDate!==activeDate||!host.contains(document.activeElement))draw()};
const renderView=view;view=function(name){renderView(name);if(name==='hoje')draw()};
window.addEventListener('studio-novidades-fonte',()=>{if(section==='descoberta'&&!host.contains(document.activeElement))draw()});
window.StudioCloud?.subscribe(analytics=>{if(!window.StudioCloud?.ready)extensions?.clear();else extensions?.setSource('csv',analytics?.records||[],analytics?.lastImport);if(!host.contains(document.activeElement))draw()});draw();
})();
