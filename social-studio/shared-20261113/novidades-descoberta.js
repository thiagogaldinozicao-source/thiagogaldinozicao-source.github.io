/* Descoberta editorial: amostra verificável, nunca estimar audiência ou vendas. */
(function(root){'use strict';
const n=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const known=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const dateOK=d=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;const x=new Date(d+'T12:00:00Z');return Number.isFinite(+x)&&x.toISOString().slice(0,10)===d};
const short=d=>dateOK(d)?d.split('-').reverse().join('/'):'—';
const formOf=r=>{const t=n(r.type),p=n(r.productType);return /reel/.test(p)||/reel/.test(t)?'Reel':/carross|carousel|album/.test(t)?'Carrossel':['post','feed','image','video','foto'].includes(t)?'Post':null};
function identity(r){
 const raw=String(r.id??'').trim(), url=String(r.url??r.permalink??'').trim();
 for(const s of [url,raw]){if(!s)continue;try{const u=new URL(s);if(u.protocol==='https:'&&['www.instagram.com','instagram.com'].includes(u.hostname)){const m=u.pathname.match(/^\/(?:p|reel|tv)\/([A-Za-z0-9_-]+)\/?$/);if(m)return 'ig-url:'+m[1]}}catch{}}
 return /^[A-Za-z0-9_.:-]{1,120}$/.test(raw)?'id:'+raw:null;
}
function stamp(r){
 let d=String(r.date??''),h=r.hour,m=r.minute;
 if(!dateOK(d)&&r.timestamp){const dt=new Date(r.timestamp);if(Number.isFinite(+dt)){const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(dt);const p=Object.fromEntries(parts.map(x=>[x.type,x.value]));d=p.year+'-'+p.month+'-'+p.day;h=+p.hour;m=+p.minute}}
 if(!dateOK(d))return null;
 if(!Number.isInteger(h)||h<0||h>23||!Number.isInteger(m)||m<0||m>59)return {date:d,minute:null};
 return {date:d,minute:h*60+m};
}
function canonical(r,cutoff){
 if(!r||typeof r!=='object'||/stor|historia/.test(n(r.type)+' '+n(r.productType)))return null;
 const id=identity(r),type=formOf(r),s=stamp(r);if(!type||!s||s.date>cutoff)return null;
 const caption=String(r.text??r.caption??'').trim().slice(0,3000);
 return {id,type,...s,caption,reach:known(r.reach)?r.reach:null,replies:known(r.replies)?r.replies:null,clicks:known(r.clicks)?r.clicks:null,nonFollowers:known(r.nonFollowerReach)&&(!known(r.reach)||r.nonFollowerReach<=r.reach)?r.nonFollowerReach:null};
}
const score=r=>Number(!!r.caption)*10+Number(r.minute!==null)*2+[r.reach,r.replies,r.clicks,r.nonFollowers].filter(known).length;
const newer=(a,b)=>b.date.localeCompare(a.date)||(b.minute??-1)-(a.minute??-1)||a.id.localeCompare(b.id);
/* Qualquer alias inequívoco é uma única publicação. Não somar métricas.
   Identidade ausente nunca infla a amostra. Legendas idênticas, data, minuto e formato
   idênticos em IDs diferentes são duplicata provável; conta-se só uma, conservadoramente. */
function extract(records,cutoff){
 const byId=new Map();let missingID=0,duplicates=0,invalid=0;
 for(const raw of Array.isArray(records)?records:[]){
  const r=canonical(raw,cutoff);if(!r){invalid++;continue}
  if(!r.id){missingID++;continue}
  if(byId.has(r.id)){duplicates++;if(score(r)>score(byId.get(r.id)))byId.set(r.id,r)}else byId.set(r.id,r);
 }
 const byContent=new Map(),list=[];
 for(const r of byId.values()){
  const caption=n(r.caption),key=r.minute!==null&&caption.length>=12?JSON.stringify([r.date,r.minute,r.type,caption]):null;
  if(key&&byContent.has(key)){
   duplicates++;const i=byContent.get(key);if(score(r)>score(list[i]))list[i]=r;
  }else{if(key)byContent.set(key,list.length);list.push(r)}
 }
 list.sort(newer);
 const sample=list.slice(0,30);
 const boundary=sample.length===30&&list.length>30&&list[30].date===sample[29].date&&(
   list.filter(x=>x.date===sample[29].date).some(x=>x.minute===null) || list[30].minute===sample[29].minute);
 return {sample,count:list.length,missingID,duplicates,ignored:invalid,boundary:!!boundary,complete:sample.length===30&&!boundary};
}
const hasRegion=t=>/\b(?:itau de minas|passos|pratapolis|sao sebastiao do paraiso|capetinga|cassia|delfinopolis|fortaleza de minas|itauminas|regiao|aqui na cidade)\b/.test(t);
const hasCTA=t=>/\b(?:direct|dm|zap|whats\s*app|whatsapp)\b/.test(t)&&/\b(?:chama|chame|chamar|chamem|manda|mande|mandar|fale|fala|envia|envie|enviaremos|converse|contate|pergunte|toque|clique|clicar|escreva|escreve|responda)\b/.test(t);
const excluded=t=>/\b(?:iptv|tv box|smart tv|tv|televisao|fire stick|tablet|ipad|acessorio|acessorios|carregador|cabo|fone|pelicula|watch|capinha)\b/.test(t);
function signature(rows){
 let hash=2166136261;const s=JSON.stringify(rows.map(r=>[r.id,r.date,r.minute,r.type,r.caption,r.reach,r.replies,r.clicks,r.nonFollowers]));
 for(let i=0;i<s.length;i++){hash^=s.charCodeAt(i);hash=Math.imul(hash,16777619)}return (hash>>>0).toString(16).padStart(8,'0');
}
function metric(rows,key){const a=rows.map(r=>r[key]).filter(known);return {known:a.length,positive:a.filter(x=>x>0).length,total:a.length?a.reduce((s,x)=>s+x,0):null}}
function analyse(records,cutoff){
 const e=extract(records,cutoff),captions=e.sample.filter(x=>x.caption.trim()),texts=captions.map(x=>n(x.caption));
 const counts={Post:0,Carrossel:0,Reel:0};for(const x of e.sample)counts[x.type]++;
 const regional=texts.filter(hasRegion).length, cta=texts.filter(hasCTA).length, both=texts.filter(x=>hasCTA(x)&&hasRegion(x)).length;
 const outOfScope=texts.filter(excluded).length;
 const reach=metric(e.sample,'reach'), replies=metric(e.sample,'replies'),clicks=metric(e.sample,'clicks'),nonFollowers=metric(e.sample,'nonFollowers');
 return {...e,captions:captions.length,regional,cta,both,outOfScope,counts,reach,replies,clicks,nonFollowers,sig:signature(e.sample)};
}
function idea(a,ctx){
 if(!a.complete||ctx?.day?.special)return null;
 const fmt=a.counts.Carrossel<=a.counts.Reel?'Carrossel':'Reel';
 const regionalGap=a.captions>0&&a.regional/a.captions<0.5;
 const ctaGap=a.captions>0&&a.cta/a.captions<0.5;
 const why=regionalGap&&ctaGap?'Testar presença regional e um convite único para iniciar conversa.':regionalGap?'Testar localização explícita para quem compra na região.':ctaGap?'Testar um convite direto para iniciar conversa.':a.captions===0?'Legendas ausentes: testar outro formato, sem diagnóstico de CTA.':'Testar um formato alternativo e medir conversa por código.';
 const title='Itaú de Minas e região: 3 perguntas antes de escolher seu próximo celular';
 const steps=fmt==='Carrossel'?
  ['Capa: '+title,'Qual é sua tarefa mais importante no celular: fotos, mensagens ou jogos?','Compare duas opções pela mesma tarefa, usando apenas exemplos ilustrativos.','Mostre quando faz sentido manter o aparelho atual.','Feche com uma pergunta e convite para conversar.']:
  ['0–2 s: '+title,'2–12 s: três critérios de escolha, com ilustrações próprias ou autorizadas.','12–22 s: quando é melhor manter o aparelho atual.','Últimos segundos: feche com a pergunta e convite para conversar.'];
 const code=String(ctx?.day?.key||'').match(/^[A-Z][A-Z0-9_-]{1,23}$/)?.[0]||null;
 const call=code?'Quer avaliar seu usado? Chame a Zicão Store no WhatsApp.':'Qual é sua prioridade no próximo celular?';
 const caption=['Antes de trocar de celular, escolha pelo que você usa.','Pense nas fotos, mensagens e tarefas do seu dia.','Compare uma mesma tarefa; não escolha só pelo nome.','Para quem mora em Itaú de Minas e região.',call].join('\n');
 return {fmt,title,why,steps,caption,code,kind:(regionalGap?'regiao':ctaGap?'conversa':'formato')+'-'+fmt.toLowerCase()};
}
function report(a){
 if(!a.complete)return '';
 const denom=a.captions, fmt=Object.entries(a.counts).map(([key,value])=>esc(key)+': '+value+'/30').join(' · ');
 const line=(name,count)=>'<li><b>'+esc(name)+':</b> '+count+'/'+denom+' legendas disponíveis.</li>';
 const metricLine=(label,x)=>'<li><b>'+esc(label)+':</b> '+(x.known?x.positive+' com registro positivo entre '+x.known+'/30 com dado.':'0/30 com dado (não informado).')+'</li>';
 return '<h3>Diagnóstico do recorte (hipóteses para testar)</h3><p class="mini">'+fmt+'</p><ul class="so-days">'+line('Menção regional',a.regional)+line('Convite à conversa',a.cta)+line('Região + convite juntos',a.both)+line('Palavras sobre TV/tablet/acessório (revisar contexto)',a.outOfScope)+metricLine('Alcance por post',a.reach)+metricLine('Respostas informadas',a.replies)+metricLine('Cliques informados',a.clicks)+metricLine('Alcance de não seguidores informado',a.nonFollowers)+'</ul><p class="mini">Legenda ausente não é CTA ausente. Contagens são do conteúdo importado, nunca de pessoas únicas. Cliques e respostas não comprovam conversa no WhatsApp nem venda; registre conversas, orçamentos e vendas reais no Fechamento. O diagnóstico mostra lacunas testáveis, não prova causa de crescimento.</p>';
}
function cutoff(ctx,api){const t=api?.local?.()?.date||ctx?.date;return dateOK(t)&&dateOK(ctx?.date)&&ctx.date<t?ctx.date:t}
function read(ctx,api){return analyse(api?.publications?.()||[],cutoff(ctx,api)||'9999-12-31')}
const prompt='Muse: confira as 30 publicações mais recentes e únicas de feed/Reels do perfil @zicao.store (exclua Stories). Retorne CSV UTF-8 com Data, Hora, Tipo (Post/Carrossel/Reel), ID ou URL estável, Legenda, Alcance, Respostas, Cliques. Use somente dados observados; campos indisponíveis ficam vazios, zero só se informado. Não inclua dados de clientes, IMEI, serial ou documento. Separe as métricas orgânicas de pagas se houver fontes diferentes. Não invente posts nem publique nada.';
function render(ctx,api){
 const a=read(ctx,api),p=idea(a,ctx);
 const src=api?.publicationSource?.(),dt=src?.collectedAt?new Date(src.collectedAt):null;
 const sourceLine=src?.label?'<p class="mini">Fonte: '+esc(src.label)+(dt&&Number.isFinite(+dt)?' · coleta '+esc(dt.toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo'})):'')+'. Sem somar fontes.</p>':'<p class="mini">Fonte: publicações compartilhadas e disponíveis no Studio.</p>';
 const detail=sourceLine+'<p class="mini">'+a.count+' posts/Reels com identificação estável · '+a.duplicates+' duplicata(s) desconsiderada(s) · '+a.missingID+' sem ID/URL estável.</p>';
 const head='<h2>Descoberta para novos clientes</h2><p>Analisa os 30 posts/Reels mais recentes disponíveis no Studio, antes de sugerir uma pauta regional. Não conta Stories nem mede o feed inteiro se a exportação for parcial.</p>';
 const controls='<div class="so-actions"><button type="button" class="btn" data-disc="resultados">'+(api?.role?.()==='owner'?'Abrir Resultados / importar CSV':'Abrir Resultados')+'</button><button type="button" class="btn" data-disc="muse">Copiar pedido para o Muse</button></div>';
 let story='';
 if(!a.complete)story='<p class="so-bad" role="status">'+(a.boundary?'Há empate na data/horário da 30ª publicação. Importe horários completos para identificar as 30 certas.':'Amostra insuficiente: '+a.sample.length+'/30. Aguardando mais '+(30-a.sample.length)+' publicações identificadas.')+' Sem diagnóstico conclusivo nem roteiro baseado nas 30. '+(api?.role?.()==='owner'?'Importe dados reais em Resultados.':'Peça ao Thiago para importar os dados reais em Resultados.')+'</p>';
 else{
  story='<p class="so-good" role="status"><b>30/30 disponíveis</b> · '+short(a.sample.at(-1).date)+' a '+short(a.sample[0].date)+'. Confirme que a exportação cobre os últimos posts reais.</p>'+report(a);
  if(p){
   const saved=ctx?.d?.discovery,matching=saved?.sig===a.sig&&saved?.kind===p.kind;
   const canSave=!!api?.ready?.()&&ctx?.date>=api.local?.()?.date;
   story+='<div class="so-box"><h3>Teste de descoberta · '+esc(p.fmt)+'</h3><p><b>'+esc(p.title)+'</b></p><p>'+esc(p.why)+'</p><ol>'+p.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><pre class="so-caption">'+esc(p.caption)+'</pre><p class="mini">Educativo, sem preço, estoque, promoção, garantia ou desconto. Não altera o roteiro do Agora nem publica. Use o código do dia e mantenha a trava de qualidade.</p><div class="so-actions"><button type="button" class="btn primary" data-disc="copy">Copiar ideia e legenda</button><button type="button" class="btn" data-disc="save" '+(!canSave||matching?'disabled':'')+'>'+ (matching?'Ideia anotada neste dia':'Anotar ideia no dia')+'</button></div>'+(saved&&!matching?'<p class="mini">A base mudou. Revise a nova ideia antes de anotá-la.</p>':'')+'</div>';
  }else story+='<p class="mini">Dia especial: mantenha o plano existente, sem nova pauta comercial automática.</p>';
 }
 return '<section class="so-box" data-descoberta>'+head+detail+story+controls+'</section>';
}
function bind(el,ctx,api){
 el.querySelectorAll('[data-disc]').forEach(b=>b.addEventListener('click',()=>{
  const action=b.dataset.disc;
  try{
   if(action==='resultados'){api.openResults?.();return}
   if(action==='muse'){api.copy(prompt);return}
   const a=read(ctx,api),p=idea(a,ctx);
   if(!p)throw Error('Complete e revise os 30 posts antes de copiar ou anotar.');
   if(action==='copy'){api.copy([p.title,p.fmt,p.why,...p.steps,'Legenda:',p.caption].join('\n'));return}
   if(action==='save'){
    if(!api.ready()||ctx.date<api.local().date)throw Error('Conecte ao Studio e selecione hoje ou um dia futuro.');
    api.update(ctx.date,{discovery:{v:1,kind:p.kind,sig:a.sig,at:Date.now()}});
    api.redraw();api.toast('Ideia anotada. Roteiro e checklist preservados.');
   }
  }catch(e){api.toast(e.message)}
 }));
}
const plugin={id:'descoberta',label:'Descoberta',render,bind};
if(typeof module==='object')module.exports={identity,extract,analyse,idea,render,bind,prompt,plugin};
root.StudioNovidades?.register(plugin);
})(globalThis);
