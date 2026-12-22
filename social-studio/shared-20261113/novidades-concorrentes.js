/* Observações manuais de preço de concorrentes; nunca altera estoque, legenda, preço ou plano. */
(function(root){
'use strict';
const MAX=3, CONDITIONS=['Novo lacrado','Novo aberto','Seminovo','Ativado'];
const PAYMENTS=['Pix','Dinheiro à vista','Cartão 1x','Cartão parcelado'];
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const trim=v=>String(v??'').trim().replace(/\s+/g,' ');
const norm=v=>trim(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const money=n=>(n/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const brDate=date=>String(date).split('-').reverse().join('/');
const model=()=>root.StudioComercial;
const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
function cleanUrl(s){
 s=trim(s);if(!s)return '';
 let u;try{u=new URL(s)}catch(_){throw Error('Use somente um endereço HTTPS público, ou deixe o link vazio.')}
 if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||/(?:^|\.)(?:localhost|local|internal|test)$/i.test(u.hostname)||/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname)||u.port)throw Error('Use somente um endereço HTTPS público, sem senha ou porta.');
 const result=u.origin+u.pathname; // Não persiste parâmetros/tokens/fragmentos.
 let decoded;try{decoded=decodeURI(u.pathname)}catch(_){throw Error('Endereço inválido. Informe apenas a página pública.')}
 if(result.length>160||/\b\d{11,}\b/.test(decoded))throw Error('Link muito longo ou com identificador. Informe apenas a página pública.');
 return result;
}
function make(input,now=Date.now()){
 const M=model(),vendor=trim(input.vendor),brand=trim(input.brand),name=trim(input.model),color=trim(input.color),condition=trim(input.condition),gb=Number(input.gb),payment=trim(input.payment),rawPrice=String(input.price??'').trim(),priceNum=Number(rawPrice),cents=Math.round(priceNum*100),installments=payment===PAYMENTS[3]?Number(input.installments):1;
 if(!vendor||vendor.length>40||!/^[\p{L}\p{N} .&()'-]+$/u.test(vendor)||/\d{9,}|\b(?:cpf|cnpj|imei|serial|senha)\b/i.test(vendor))throw Error('Informe só o nome da loja (até 40 caracteres), sem dados pessoais.');
 if(!M?.validModel(brand,name))throw Error('Informe somente um modelo de celular válido da marca escolhida.');
 if(!Number.isInteger(gb)||gb<8||gb>4096)throw Error('Informe a capacidade de armazenamento em GB (8–4096).');
 if(!/^[\p{L} -]{2,18}$/u.test(color)||!M.noInternal(color))throw Error('Informe a cor confirmada, sem observações.');
 if(!CONDITIONS.includes(condition))throw Error('Confira a condição do aparelho.');
 if(!PAYMENTS.includes(payment)||!Number.isInteger(installments)||installments<1||installments>24||(payment===PAYMENTS[3]&&installments<2))throw Error('Informe a mesma condição de pagamento e, se parcelado, o número de parcelas.');
 if(!/^\d{1,5}(?:\.\d{1,2})?$/.test(rawPrice)||!Number.isFinite(priceNum)||cents<1||cents>9999900)throw Error('Informe o preço TOTAL observado (R$ 0,01 a R$ 99.999,00).');
 const source=cleanUrl(input.source);
 if(!Number.isSafeInteger(now)||now<0)throw Error('Data inválida.');
 return {vendor,brand,model:name,gb,color,condition,payment,installments,cents,source,at:now};
}
function safeRow(raw,date,index){
 if(!validDate(date)||!raw||typeof raw!=='object')return null;
 try{
  if(!Number.isSafeInteger(raw.cents))return null;
  return {...make({...raw,price:(raw.cents/100).toFixed(2)},raw.at),date,index};
 }catch(_){return null}
}
const key=r=>[norm(r.vendor),norm(r.brand),norm(r.model),r.gb,norm(r.color),r.condition,r.payment,r.installments].join('|');
function history(dates,getEntry,until){
 const result=[];
 for(const date of [...new Set(dates)].filter(d=>validDate(d)&&d<=until).sort()){
  const data=getEntry(date),rows=Array.isArray(data?.competitors)?data.competitors:[];
  rows.forEach((r,i)=>{const safe=safeRow(r,date,i);if(safe)result.push(safe)});
 }
 result.sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at||a.index-b.index);
 const last=new Map();
 return result.map(row=>{
  const k=key(row),prev=last.get(k);last.set(k,row);
  return {...row,previous:prev||null,change:prev?row.cents-prev.cents:null};
 });
}
function append(existing,input,now){
 if(!Array.isArray(existing))throw Error('Registro antigo incompatível; não foi alterado. Avise o gestor.');
 if(existing.length>=MAX)throw Error('Limite de '+MAX+' observações neste dia. Nenhuma observação anterior será apagada.');
 const row=make(input,now),prior=existing.map((x,i)=>safeRow(x,'2026-12-22',i)).filter(x=>x&&key(x)===key(row)).at(-1);
 if(prior&&prior.cents===row.cents&&prior.source===row.source)throw Error('Já existe observação igual neste dia. Confira o histórico.');
 return [...existing,row];
}
const paymentLabel=r=>r.payment===PAYMENTS[3]?'Cartão '+r.installments+'x (total)':r.payment;
function alert(r){
 if(r.change===null)return '<span class="mini">Primeira observação comparável.</span>';
 if(r.change===0)return '<span class="so-good">Sem mudança desde '+E(brDate(r.previous.date))+'.</span>';
 return '<span class="so-bad" role="status"><b>Preço observado '+(r.change>0?'subiu':'caiu')+' '+E(money(Math.abs(r.change)))+'</b> — antes '+E(money(r.previous.cents))+' em '+E(brDate(r.previous.date))+'.</span>';
}
const select=(name,label,values)=>'<label class="so-field">'+E(label)+'<select name="'+name+'" required><option value="">Selecione</option>'+values.map(x=>'<option value="'+E(x)+'">'+E(x)+'</option>').join('')+'</select></label>';
const input=(name,label,type,attrs)=>'<label class="so-field">'+E(label)+'<input name="'+name+'" type="'+type+'" '+attrs+'></label>';
function render(ctx,api){
 const M=model(),date=ctx.date,entries=Array.isArray(ctx.d?.competitors)?ctx.d.competitors:[],dates=api?.dates?.()||[date];
 const rows=history([...dates,date],d=>d===date?ctx.d:api?.entry(d),date).reverse();
 const today=rows.filter(r=>r.date===date),changed=today.filter(r=>typeof r.change==='number'&&r.change!==0).length;
 const future=date>(api?.local?.()?.date||M.local().date),disabled=future||entries.length>=MAX||!api?.ready?.();
 const rowHtml=r=>'<li><b>'+E(r.vendor)+' · '+E(r.model)+' '+r.gb+' GB</b><p class="mini">'+E(r.color)+' · '+E(r.condition)+' · '+E(paymentLabel(r))+' · '+E(brDate(r.date))+'</p><p><strong>'+E(money(r.cents))+'</strong> · '+alert(r)+'</p>'+(r.source?'<p><a class="btn small" target="_blank" rel="noopener noreferrer" href="'+E(r.source)+'">Conferir fonte registrada ↗</a></p>':'<p class="mini">Fonte: conferência manual, link não informado.</p>')+'</li>';
 let body='<div class="so-box"><h2>Preços de concorrentes</h2><p>Uso interno · Karina e gestor. Cadastre o preço que viu, não um preço estimado. Não há pesquisa automática, nem alteração de valor, desconto ou publicação. Confira novamente antes de decidir uma oferta da Zicão.</p><p><b>Data observada:</b> '+E(brDate(date))+' · '+entries.length+'/'+MAX+' observações no dia.</p>';
 if(future)body+='<p class="so-bad">Selecione hoje ou a data passada em que conferiu o preço.</p>';
 if(entries.length>=MAX)body+='<p class="so-bad">Limite do dia atingido. Os registros anteriores foram preservados.</p>';
 if(!api?.ready?.())body+='<p class="mini">Conecte ao Studio para salvar. Nenhum preço será registrado sem sincronização.</p>';
 if(changed)body+='<p class="so-bad" role="status"><b>'+changed+' mudança(s) de preço comparável observada(s) nesta data.</b> É um alerta interno, não uma recomendação de desconto.</p>';
 body+='<form data-comp-form><fieldset '+(disabled?'disabled':'')+' style="border:0;padding:0;margin:0"><div class="so-grid">'+
 input('vendor','Loja concorrente','text','required maxlength="40" placeholder="Nome comercial"')+
 select('brand','Marca',M.brands)+
 input('model','Modelo exato','text','required maxlength="50" placeholder="Ex.: Redmi Note 17"')+
 input('gb','Armazenamento (GB)','number','required min="8" max="4096" step="1"')+
 input('color','Cor confirmada','text','required maxlength="18"')+
 select('condition','Condição',CONDITIONS)+select('payment','Pagamento',PAYMENTS)+
 '<label class="so-field" data-comp-parcels hidden>Parcelas (mesma condição)<input name="installments" type="number" min="2" max="24" step="1" disabled></label>'+
 input('price','Preço total observado (R$)','number','required min="0.01" max="99999" step="0.01" inputmode="decimal" placeholder="0,00"')+
 input('source','Link público HTTPS (opcional)','url','maxlength="200" placeholder="https://…"')+
 '</div><p class="mini">Compare na mesma loja, modelo, GB, cor, condição e pagamento. Preço total, não o valor de uma parcela. O link é salvo sem parâmetros ou fragmentos.</p><label class="so-check"><input type="checkbox" name="observed" required> Conferi o preço e as condições na data acima. Não é uma oferta da Zicão.</label><button class="btn primary" type="submit">Registrar preço observado</button></fieldset><p data-comp-message role="status" class="mini" aria-live="polite"></p></form>';
 body+='<h3>Observações desta data</h3>'+(today.length?'<ul class="so-days">'+today.map(rowHtml).join('')+'</ul>':'<p>Nenhum preço observado nesta data.</p>');
 const past=rows.filter(r=>r.date!==date).slice(0,12);
 body+='<details><summary>Histórico de observações anteriores ('+past.length+' mais recentes)</summary>'+(past.length?'<ul class="so-days">'+past.map(rowHtml).join('')+'</ul>':'<p>Sem observações anteriores nesta amostra.</p>')+'</details><p class="mini">Preços de terceiros podem mudar sem aviso. O alerta depende de uma nova observação manual e só compara condições equivalentes.</p></div>';
 return body;
}
function bind(el,ctx,api){
 const form=el.querySelector('[data-comp-form]');if(!form)return;
 const parcels=form.querySelector('[data-comp-parcels]'),inst=form.elements.installments,msg=form.querySelector('[data-comp-message]');
 const partial=()=>{const show=form.elements.payment.value===PAYMENTS[3];parcels.hidden=!show;inst.disabled=!show;inst.required=show;if(!show)inst.value=''};
 form.elements.payment.addEventListener('change',partial);partial();
 form.addEventListener('submit',event=>{
  event.preventDefault();
  try{
   if(!api.ready())throw Error('Aguarde a sincronização antes de salvar.');
   const now=api.local();if(!validDate(ctx.date)||ctx.date>now.date)throw Error('Não é possível registrar observação futura.');
   const data=new FormData(form);if(!data.has('observed'))throw Error('Confirme a observação e as condições.');
   const current=api.entry(ctx.date);if(!current||typeof current!=='object')throw Error('O registro ainda não está disponível.');
   const next=append(current.competitors===undefined?[]:current.competitors,Object.fromEntries(data),Date.now());
   api.update(ctx.date,{competitors:next});
   api.redraw();api.toast('Observação registrada. Confira a sincronização.');
  }catch(e){msg.textContent=String(e.message||e);msg.className='so-bad';}
 });
}
const API={make,append,cleanUrl,history,key,MAX,render,bind};
root.StudioConcorrentes=API;if(typeof module==='object')module.exports=API;
root.StudioNovidades?.register({id:'concorrentes',label:'Concorrentes',render,bind});
})(globalThis);
