(function(root){'use strict';
const gifts=['Capa protetora + película 3D','Capa protetora + gel Devia','Outro brinde combinado pelo Thiago'];
const num=(v)=>Number.isSafeInteger(v)&&v>=0?v:null;
const escDefault=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const priceFormat=p=>p.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
function principal(c,M){
 const b=c.day.blocks.find(x=>x.id==='principal');
 return b?M.build(c.date,c.day,b,c.principalUnits||c.units||[]):null;
}
function signature(p,date,M){
 if(p?.mode!=='produto'||p.units?.length!==1)return '';
 const u=p.units[0];
 if(!M.physical(u,date))return '';
 return JSON.stringify([date,u.id,u.brand,u.model,u.memory,u.color,u.condition,u.warranty,M.publicPrice(u,date),u.valid,u.checkedDate,u.checkedTime,u.qty]);
}
function authorized(c,p,M){
 const a=c.d.offer,s=signature(p,c.date,M);
 return !!s&&a?.signature===s&&gifts.includes(a.gift)&&a.approved===true&&Number.isFinite(a.at);
}
function decorate(c,p,M){
 if(c.block?.id!=='principal'||!authorized(c,p,M)||!p.code)return p;
 const lines=p.caption.split('\n');
 if(lines.length!==5)return p;
 lines[3]+=' Brinde confirmado na compra.';
 const next={...p,caption:lines.join('\n'),offerGift:true};
 return next;
}
function offerRender(c,api){
 const M=root.StudioComercial,E=api.esc||escDefault,p=principal(c,M),s=signature(p,c.date,M),ok=authorized(c,p,M),u=p?.units?.length===1?p.units[0]:null;
 const current=c.date===api.local().date&&!c.done.principal,owner=api.role()==='owner'&&(!api.person||api.person()==='Thiago');
 const price=u?M.publicPrice(u,c.date):null;
 const approved=(ok&&current)||(!current&&ok&&!!c.done.principal);
 let h='<div class="so-box"><h3>Estrutura de oferta · ' + E(c.day.key||'sem código')+'</h3><p class="mini">Guia interno da peça principal. Nunca crie promoção automática.</p>';
 if(c.d.creative?.active)h+='<p class="mini">Se a peça educativa personalizada estiver ativa no bloco principal, esta estrutura é só referência interna: não publica a oferta junto com ela.</p>';
 if(!p||p.mode!=='produto')return h+'<p class="so-bad">Modo educativo: sem aparelho da pauta conferido hoje. Preço, brinde, condição e garantia não podem ser anunciados como oferta.</p><dl class="sn-offer"><dt>Problema</dt><dd>Qual uso do celular precisa resolver?</dd><dt>Valor</dt><dd>Compare uma tarefa real, sem prometer desempenho.</dd><dt>Preço / garantia / brinde</dt><dd>Não anunciar</dd></dl></div>';
 h+='<dl class="sn-offer"><dt>Problema</dt><dd>O cliente precisa decidir qual celular atende melhor ao seu uso.</dd><dt>Valor</dt><dd>'+E(M.campaigns[c.day.brand]?.[1]||'Mostre a mesma tarefa em cada opção.')+'</dd><dt>Produto</dt><dd>'+p.units.map(x=>E(x.model)+' · '+E(x.memory)+' · '+E(x.color)).join(' / ')+'</dd><dt>Condição</dt><dd>'+E(u?.condition||'Conferir cada aparelho na demonstração')+'</dd><dt>Preço</dt><dd>'+(price!==null?E(priceFormat(price)+' · até '+u.valid.split('-').reverse().join('/')):'Não anunciar preço nesta peça')+'</dd><dt>Garantia</dt><dd>'+E(u?.warranty||'Não anunciar sem confirmação')+'</dd><dt>Brinde</dt><dd>'+(approved?E(c.d.offer.gift)+' · autorizado para este aparelho':'Nenhum brinde autorizado nesta oferta')+'</dd><dt>Desconto</dt><dd>Só se Thiago pedir e o preço for conferido com validade. Nunca automático.</dd></dl>';
 if(s&&owner&&current&&api.ready()){
  h+='<form data-nov-offer="1"><label class="so-field">Brinde que você autorizou (interno)<select name="gift"><option value="">Sem brinde</option>'+gifts.map(g=>'<option'+(ok&&g===c.d.offer.gift?' selected':'')+'>'+E(g)+'</option>').join('')+'</select></label><label class="so-check"><input type="checkbox" name="approved"> Confirmei o brinde disponível nesta oferta.</label><button class="btn">Salvar decisão de brinde</button></form>';
 }else if(s&&!approved)h+='<p class="mini">Somente Thiago autoriza brinde no fluxo do Studio, enquanto a peça principal ainda não foi publicada.</p>';
 return h+'<p class="mini">O texto ao cliente só cita brinde após autorização válida; o item exato fica interno.</p></div>';
}
function offerBind(el,c,api){
 const f=el.querySelector('[data-nov-offer]');if(!f)return;
 f.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();try{
  if(api.role()!=='owner'||api.person&&api.person()!=='Thiago'||!api.ready()||api.local().date!==c.date||api.entry(c.date).done?.principal)throw Error('A decisão só pode ser alterada por Thiago hoje, antes da peça principal.');
  const data=new FormData(f),gift=String(data.get('gift')||''),sig=signature(principal(c,root.StudioComercial),c.date,root.StudioComercial);
  if(gift&&(!sig||!gifts.includes(gift)||!data.has('approved')))throw Error('Confirme o brinde e o aparelho primeiro.');
  api.update(c.date,{offer:gift?{signature:sig,gift,approved:true,at:Date.now()}:null});api.toast('Decisão registrada. Confira a sincronização.');api.redraw();
 }catch(x){api.toast(x.message)}});
}
function weekStart(date){
 const d=new Date(date+'T12:00:00Z');if(!Number.isFinite(+d))return '';d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)
}
const fields=['whatsapp','orcamentos','vendas'];
function weekly(date,dates,entry,M,today){
 const start=weekStart(date),end=new Date(start+'T12:00:00Z');end.setUTCDate(end.getUTCDate()+6);
 const rows=dates.filter(d=>d>=start&&d<=end.toISOString().slice(0,10)&&d>= '2026-12-21').map(d=>{
 const run=entry(d),schedule=M.schedule(d,run.strong!==false,run.slot),future=d>today;
 return {date:d,code:schedule.key,optional:schedule.special,report:future?null:run.report,future,status:future?'futuro':M.reportStatus(run.report)};
 });
 const filled=rows.filter(x=>['registrado','zerado'].includes(x.status));
 return {start,end:end.toISOString().slice(0,10),rows,total:Object.fromEntries(fields.map(k=>[k,filled.length?filled.reduce((n,x)=>n+x.report[k],0):null])),filled:filled.length,required:rows.filter(x=>!x.optional&&!x.future).length,missing:rows.filter(x=>!x.optional&&!x.future&&x.status==='pendente').length};
}
function reportRender(c,api){
 const M=root.StudioComercial,E=api.esc||escDefault,r=weekly(c.date,api.dates(),api.entry,M,api.local().date),short=d=>d.split('-').reverse().join('/');
 const value=x=>x===null?'—':String(x);
 return '<div class="so-box"><h3>Semana comercial · '+E(short(r.start))+' a '+E(short(r.end))+'</h3><p class="mini">Soma somente dos fechamentos completos. Sem alcance, seguidores ou estimativa de venda. '+r.filled+' encerramento(s) informado(s); '+r.missing+' obrigatório(s) pendente(s).</p><dl class="sn-offer"><dt>Conversas WhatsApp</dt><dd>'+value(r.total.whatsapp)+'</dd><dt>Orçamentos</dt><dd>'+value(r.total.orcamentos)+'</dd><dt>Vendas</dt><dd>'+value(r.total.vendas)+'</dd></dl><ul class="so-days">'+r.rows.map(x=>'<li><b>'+E(short(x.date))+' · '+E(x.code||'Sem código')+'</b> · '+E(x.status==='zerado'?'Zero informado':x.status==='futuro'?'Futuro':x.status==='pendente'?(x.optional?'Opcional, não informado':'Pendente'):'Registrado')+'<p>'+fields.map(k=>value(['registrado','zerado'].includes(x.status)?num(x.report?.[k]):null)).join(' → ')+' <small>conversas → orçamentos → vendas</small></p></li>').join('')+'</ul><button type="button" class="btn" data-nov-week-report>Copiar resumo semanal</button><p class="mini">Escolha qualquer data da semana no calendário para consultar outro período.</p></div>';
}
function reportBind(el,c,api){
 const b=el.querySelector('[data-nov-week-report]');if(!b)return;
 b.onclick=()=>{const r=weekly(c.date,api.dates(),api.entry,root.StudioComercial,api.local().date),v=n=>n==null?'não informado':String(n);
 api.copy('Zicão Store · semana '+r.start+' a '+r.end+'\nCódigo | conversas | orçamentos | vendas\n'+r.rows.map(x=>[x.code||'Sem código',...fields.map(k=>v(['registrado','zerado'].includes(x.status)?num(x.report?.[k]):null))].join(' | ')).join('\n')+'\nTotal informado: '+fields.map(k=>v(r.total[k])).join(' / ')+'\nPendentes obrigatórios: '+r.missing)};
}
root.StudioNovidadesOffer={principal,signature,authorized,decorate,weekly,gifts};
root.StudioNovidades.register({id:'oferta',label:'Estrutura da oferta',render:offerRender,bind:offerBind});
root.StudioNovidades.register({id:'relatorio',label:'Relatório semanal',render:reportRender,bind:reportBind});
})(globalThis);
