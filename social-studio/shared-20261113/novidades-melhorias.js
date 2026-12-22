/* Auditoria comercial cooperativa. Importação manual; sem API de IA ou publicação. */
(function(root){'use strict';
const metrics=['whatsapp','orcamentos','vendas','respostas','registro','estoque','stories'];
const labels={whatsapp:'Conversas WhatsApp',orcamentos:'Orçamentos',vendas:'Vendas',respostas:'Respostas',registro:'Dias com fechamento completo',estoque:'Dias com Top 3 confirmado no Studio',stories:'Stories com publicação registrada'};
const kinds=['Repetir','Testar','Corrigir','Descartar'];
const forbidden=/\b(?:iptv|tv(?:\s*box)?|televis[aã]o|tablet|ipad|imei|serial|cpf|cnpj|senha|documento)\b|\b\d{11,}\b|R\$|https?:\/\//i;
const clean=(s,max)=>{const t=String(s??'').trim();if(!t||t.length>max||/[\r\n<>]/.test(t)||forbidden.test(t))throw Error('Sugestão inválida. Use texto curto, sem dados pessoais, preço, link, TV ou tablet.');return t};
function shift(date,n){return new Date(Date.parse(date+'T12:00:00Z')+n*86400000).toISOString().slice(0,10)}
function snapshot(date,api,M=root.StudioComercial,offset=0){
 const end=shift(date,offset),start=shift(end,-6);
 const all=api.dates(),rows=all.filter(d=>d>=start&&d<=end).map(d=>{
  const x=api.entry(d)||{},day=M.schedule(d,x.strong!==false,x.slot,x.plan),p=x.report;
  return {date:d,code:day.key,format:x.done?.reel?.format||x.done?.principal?.format||null,pattern:x.done?.principal?.interaction||x.done?.enquete?.interaction||null,
   done:!!(p&&M.reportStatus(p)!=='pendente'),optional:day.special,stock:d<'2026-12-21'?null:(M.rank(M.inventory(all.filter(z=>z<=d).map(z=>api.entry(z)||{}),d),d,d).length>=3?1:0),stories:Object.values(x.done||{}).some(b=>Number.isSafeInteger(b?.storyCount))?Object.values(x.done||{}).reduce((n,b)=>n+(Number.isSafeInteger(b?.storyCount)?b.storyCount:0),0):null,values:Object.fromEntries(metrics.slice(0,4).map(k=>[k,Number.isSafeInteger(p?.[k])&&p[k]>=0?p[k]:null]))};
 }).filter(x=>!x.optional||x.done||Object.values(x.values).some(v=>v!==null));
 const totals={},coverage={};for(const k of metrics.slice(0,4)){const vals=rows.map(x=>x.values[k]).filter(x=>x!==null);totals[k]=vals.length?vals.reduce((a,b)=>a+b,0):null;coverage[k]=vals.length}
 totals.registro=rows.filter(x=>x.done).length;coverage.registro=rows.length;const stock=rows.map(x=>x.stock).filter(x=>x!==null);totals.estoque=stock.length?stock.reduce((a,b)=>a+b,0):null;coverage.estoque=stock.length;const stories=rows.map(x=>x.stories).filter(x=>x!==null);totals.stories=stories.length?stories.reduce((a,b)=>a+b,0):null;coverage.stories=stories.length;
 return {start,end,days:rows.length,totals,coverage,rows};
}
function prompt(s){
 const context=JSON.stringify({inicio:s.start,fim:s.end,dias:s.days,totais:s.totals,diasInformados:s.coverage,registros:s.rows.map(({date,code,format,pattern,done,stock,stories,values})=>({date,code,format,pattern,done,top3Confirmado:stock===null?null:!!stock,stories,values}))});
 return ['Muse, avalie os resultados reais da Zicão Store (Itaú de Minas/MG). Meta: conversas, orçamentos, vendas; não prometa viralização. Foco 18 Pro Max protagonista, alternativas seminovas 14 Pro Max/15 Pro/15 Pro Max/11–15, acessórios só complemento. TV nunca pública. Código é interno; não colocar em Story/Reel. Não invente preço, estoque, promoção, diagnóstico ou números.',
 'Rotina Isis: 6 Stories (8 bônus), 5 Reels/semana em 2 lotes, modo rápido 3 Stories. Karina estoque, Thiago/Karen gestão, Thuane fora. Observe dados já registrados; zero e ausente são diferentes. Não altere nem publique nada.',
 'Dados agregados do Studio: '+context,
 'Devolva apenas JSON de até 2 sugestões, curtas e verificáveis, com classe Repetir/Testar/Corrigir/Descartar, responsável (Isis/Karina/Thiago/Karen/Gestão) e prazo até sete dias. Use a evidência numérica EXATA do objeto totais; se a métrica não tem dados, use null e classe Corrigir para melhorar medição ou Testar como hipótese sem resultado comprovado. Dias com Top 3 confirmado são registros no Studio, não prova de estoque físico de unidades não conferidas. Não inclua nomes de clientes, dados pessoais, preço, link ou TV.',
 'Formato: {"inicio":"'+s.start+'","fim":"'+s.end+'","sugestoes":[{"tipo":"Testar","titulo":"até 65 caracteres","acao":"até 150 caracteres: ação executável em poucos minutos","metric":"whatsapp|orcamentos|vendas|respostas|registro|estoque|stories","valor":0,"responsavel":"Karina","prazo":"'+shift(s.end,1)+'"}]}',
 'Cada sugestão será revisada por Thiago/Karen, e o resultado comparado depois de sete dias. Não escreva respostas como se a avaliação já tivesse sido aprovada.'].join('\n');
}
function normalize(raw,s){
 let x;try{x=JSON.parse(String(raw).trim().replace(/^\x60\x60\x60(?:json)?\s*/i,'').replace(/\s*\x60\x60\x60$/,''))}catch{throw Error('Cole o JSON retornado pelo Muse, conforme o prompt.')}
 if(!x||x.inicio!==s.start||x.fim!==s.end||!Array.isArray(x.sugestoes)||x.sugestoes.length<1||x.sugestoes.length>2)throw Error('O período deve ser o revisado e conter uma ou duas sugestões.');
 const names=new Set(),items=x.sugestoes.map(z=>{
  if(!kinds.includes(z?.tipo)||!metrics.includes(z.metric)||!Object.hasOwn(z,'valor')||z.valor!==s.totals[z.metric])throw Error('A evidência não bate com os números do Studio. Peça ao Muse para corrigir.');
  if(z.valor===null&&!['Corrigir','Testar'].includes(z.tipo))throw Error('Sem dado real, só é possível corrigir a medição ou formular hipótese para teste.');
  const titulo=clean(z.titulo,65),acao=clean(z.acao,150);if(names.has(titulo.toLowerCase()))throw Error('Sugestão duplicada.');names.add(titulo.toLowerCase());
  const resp=z.responsavel||'Gestão',prazo=String(z.prazo||shift(s.end,1));
  if(!['Isis','Karina','Thiago','Karen','Gestão'].includes(resp)||!/^\d{4}-\d{2}-\d{2}$/.test(prazo)||!Number.isFinite(Date.parse(prazo))||prazo<s.end||prazo>shift(s.end,7))throw Error('Responsável ou prazo fora do plano de sete dias.');
  return {tipo:z.tipo,titulo,acao,m:z.metric,v:z.valor,n:s.coverage[z.metric],resp,prazo,status:'pendente'};
 });
 return {v:1,start:s.start,end:s.end,items,...(x.observacao?{obs:clean(x.observacao,140)}:{})};
}
function decide(review,i,status,who,now){
 if(!review||!Array.isArray(review.items)||!Number.isInteger(i)||!review.items[i]||!['Thiago','Karen','Gestão'].includes(who)||!['validada','descartada','testando','concluida'].includes(status))throw Error('Revisão inválida.');
 const old=review.items[i],allowed={pendente:['validada','descartada'],validada:['testando','descartada'],testando:['concluida','descartada'],descartada:[],concluida:[]};
 if(!allowed[old.status]?.includes(status))throw Error('Esta transição não está disponível.');
 if(status==='concluida'&&(!old.started||shift(old.started,7)>now))throw Error('Complete sete dias do teste antes de encerrar a avaliação.');
 return {...review,items:review.items.map((x,j)=>j===i?{...x,status,by:who,at:now,...(status==='testando'?{started:now}:{})}:x)};
}
function comparison(item,date,api,M=root.StudioComercial){
 if(!item?.started||shift(item.started,7)>date)return {text:'Aguarde 7 dias após iniciar o teste.'};
 const s=snapshot(shift(item.started,7),api,M),v=s.totals[item.m],n=s.coverage[item.m];
 if(item.v===null||v===null||!item.n||n!==item.n)return {text:'Dados ausentes ou cobertura diferente; não compare como se fossem equivalentes.'};
 const delta=v-item.v;return {text:labels[item.m]+': '+item.v+' → '+v+' (diferença '+(delta>=0?'+':'')+delta+'). Resultado registrado, sem atribuição causal.'};
}
function render(c,api){
 const E=api.esc,can=api.ready()&&api.role()==='owner'&&api.local().date>=c.date,review=c.d?.museReview,s=snapshot(c.date,api),fmt=v=>v===null?'Não informado':v;
 let h='<div class="so-box"><h2>🤖 Conselho de melhoria</h2><p>Avaliação Muse + conferência dos donos. Nenhuma alteração automática da pauta.</p><h3>Últimos sete dias registrados</h3><div class="so-grid">'+metrics.map(k=>'<div class="so-device"><strong>'+E(fmt(s.totals[k]))+'</strong><span>'+E(labels[k])+'</span><small>'+s.coverage[k]+'/'+s.days+' dias informados</small></div>').join('')+'</div><button type="button" class="btn primary" data-mu="prompt">Copiar prompt de auditoria para o Muse</button>';
 h+='<p class="mini">Cole no Muse, revise as referências e devolva o JSON. Nenhum dado de cliente é enviado automaticamente.</p>';
 if(!review&&can&&api.local().date===c.date)h+='<form data-mu-import><label class="so-field">Resposta do Muse (JSON, até 2 melhorias)<textarea name="json" required maxlength="4000" rows="4"></textarea></label><button class="btn primary">Importar para revisão</button></form>';
 if(review?.items?.length){
  h+='<h3>Revisão de '+E(c.date)+'</h3>'+(review.obs?'<p class="mini">Observação relatada pelo Muse (não verificada): '+E(review.obs)+'</p>':'')+review.items.map((x,i)=>'<div class="so-sub"><b>'+E(x.tipo)+' · '+E(x.titulo)+'</b><p>'+E(x.acao)+'</p><p class="mini">Responsável: '+E(x.resp||'Gestão')+' · Até '+E(x.prazo||'A combinar')+'</p><small> Evidência: '+E(labels[x.m]||x.m)+' = '+E(fmt(x.v))+' · '+E(x.n)+' dias informados'+(x.v===null?' · hipótese sem dado, não resultado':'')+'</small><p>'+E(x.status)+(x.by?' · '+E(x.by):'')+'</p>'+
  (can&&x.status==='pendente'?'<div class="so-actions"><button class="btn" data-mu="validada" data-i="'+i+'">Validar evidência e proposta</button><button class="btn" data-mu="descartada" data-i="'+i+'">Descartar</button></div>':can&&x.status==='validada'?'<button class="btn primary" data-mu="testando" data-i="'+i+'">Iniciar teste manual</button>':can&&x.status==='testando'&&x.started&&shift(x.started,7)<=api.local().date?'<button class="btn" data-mu="concluida" data-i="'+i+'">Concluir avaliação</button>':'')+
  (x.started?'<p class="mini">'+E(comparison(x,api.local().date,api).text)+'</p>':'')+'</div>').join('');
 }
 const past=api.dates().filter(x=>x<c.date&&api.entry(x)?.museReview?.items?.length).slice(-7).reverse();
 if(past.length)h+='<h3>Histórico de avaliações</h3><ul class="so-days">'+past.map(d=>'<li><button type="button" class="btn small" data-mu="open" data-date="'+E(d)+'">'+E(d)+'</button> · '+api.entry(d).museReview.items.map(x=>E(x.titulo)+' ('+E(x.status)+')'+(x.started?' · '+E(comparison(x,api.local().date,api).text):'')).join(' / ')+'</li>').join('')+'</ul>';
 return h+'</div>';
}
function bind(el,c,api){
 const f=el.querySelector('[data-mu-import]');if(f)f.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();try{if(!api.ready()||api.role()!=='owner'||api.local().date!==c.date||api.entry(c.date).museReview)throw Error('A revisão está bloqueada ou já foi registrada.');const s=snapshot(c.date,api),r=normalize(new FormData(f).get('json'),s);api.update(c.date,{museReview:r});api.redraw();api.toast('Sugestões importadas, aguardando validação.')}catch(err){api.toast(err.message)}});
 el.querySelectorAll('[data-mu]').forEach(b=>b.addEventListener('click',()=>{try{
  const action=b.dataset.mu;if(action==='prompt'){api.copy(prompt(snapshot(c.date,api)));return}
  if(action==='open'){api.openReview?.(b.dataset.date);return}
  if(!api.ready()||api.role()!=='owner'||api.local().date<c.date)throw Error('Só os donos podem alterar as avaliações existentes.');
  const who=api.person?.()||'Gestão',stored=api.entry(c.date).museReview,i=Number(b.dataset.i),old=stored?.items?.[i];
  if(action==='validada'){const evidence=snapshot(c.date,api);if(!old||old.v!==evidence.totals[old.m]||old.n!==evidence.coverage[old.m])throw Error('Os dados do período mudaram. Descarte esta avaliação desatualizada.')}
  const r=decide(stored,i,action,who,api.local().date);api.update(c.date,{museReview:r});api.redraw();api.toast('Decisão registrada. A pauta não foi alterada.');
 }catch(err){api.toast(err.message)}}));
}
const plugin={id:'melhorias',label:'Avaliação e melhorias · IA',render,bind};
root.StudioNovidades?.register(plugin);
if(typeof module==='object')module.exports={snapshot,prompt,normalize,decide,comparison,plugin,metrics};
})(globalThis);
