/* Zicão Social Studio — criativos educativos, edição local, revisão manual.
 * Sem postagem, voz sintética, imagens de aparelho inventadas ou integração externa. */
(function(root){
'use strict';
const REV='creative-20261222-interno', FORMAT={Reel:'reel','Reel reaproveitado':'reel',Carrossel:'carousel'};
const DUR=[4,8,12,18,24,30];
const TOPICS={
 uso:{
   label:'Escolher pelo uso',title:'Seu celular combina com seu dia?',question:'O que você mais usa no celular?',
   slides:['Seu celular combina com seu dia?','O que pesa na sua escolha?','Compare a mesma tarefa: leitura, mensagens e câmera.','Escolha pelo seu uso. Nem sempre o mais caro é necessário.','Quer comparar opções com calma?'],
   speech:['Seu celular combina com o seu dia?','Pense nas tarefas que você faz toda hora.','Compare leitura, mensagens e câmera com a mesma tarefa.','Observe o conforto de uso, sem confiar só no nome do modelo.','Nem sempre a opção mais cara é a melhor para você.','Aqui em Itaú de Minas, nossa equipe pode orientar essa comparação.'],
   short:'Compare leitura, mensagens e câmera na mesma tarefa.'
 },
 troca:{
   label:'Decidir sobre a troca',title:'Vale a pena trocar agora?',question:'O que faria você trocar de celular?',
   slides:['Vale a pena trocar agora?','Qual tarefa está difícil no seu celular?','Compare o seu aparelho com outra opção, usando a mesma tarefa.','Troque se a mudança fizer sentido para seu uso e seu orçamento.','Quer entender os critérios de escolha?'],
   speech:['Vale a pena trocar de celular agora?','Comece pelo que incomoda no seu aparelho.','Compare a mesma tarefa no celular atual e em outra opção.','Pense no conforto de leitura, na câmera e no que você mais usa.','Não precisa trocar só porque existe um modelo mais novo.','Nossa equipe, em Itaú de Minas, pode ajudar você a avaliar essas escolhas.'],
   short:'Identifique a tarefa que incomoda antes de trocar.'
 },
 presente:{
   label:'Escolher presente',title:'Como escolher um celular de presente?',question:'Para quem seria o celular?',
   slides:['Como escolher um celular de presente?','Para quem é o celular?','Pense em mensagens, fotos e facilidade de usar.','Considere as tarefas da pessoa, e não apenas o modelo.','Quer conversar sobre o presente?'],
   speech:['Como escolher um celular de presente?','Pense no que a pessoa faz todo dia.','Ela usa mais mensagens, fotos ou vídeos?','Considere a facilidade de uso antes de se decidir pelo modelo.','Compare opções pensando no gosto e na rotina de quem vai receber.','Nossa equipe em Itaú de Minas pode ajudar nessa escolha.'],
   short:'Pense nas tarefas e no conforto de uso da pessoa.'
 }
};
const CHECKS=['O roteiro e as imagens são educativos, sem anúncio de estoque ou especificação não conferida.','Não há preço, desconto, bônus ou promessa sem autorização.','São materiais próprios/autorizados; nenhum IMEI, serial, documento ou dado de cliente.','Conferi toda a narração ou cada slide e a legenda completa.','A chamada usa somente o controle interno do dia, no WhatsApp da loja.'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const available=c=>!!(c&&c.date>='2026-12-21'&&c.day&&!c.day.special&&!c.day.noOffer&&c.day.key&&FORMAT[c.day.format]);
const primary=c=>c.block?.id==='principal';
const completed=c=>!!c.done?.principal;
const clean=(c)=>{const x=c.d?.creative;if(!x||x.v!==1||!TOPICS[x.topic]||!DUR.includes(x.seconds)||x.kind!==FORMAT[c.day?.format])return null;return x};
const code=c=>String(c.day.key||'');
const current=(c,api)=>api.local().date===c.date;
const signature=(c,x)=>{
 // The key detects any drift in the fields and generated text, not an auth signature.
 const raw=JSON.stringify([REV,c.date,c.day.format,c.day.brand,c.day.key,x.kind,x.topic,x.seconds,x.active===true]);
 let h=2166136261;for(let i=0;i<raw.length;i++){h^=raw.charCodeAt(i);h=Math.imul(h,16777619)}
 return (h>>>0).toString(16).padStart(8,'0');
};
function script(x){
 const t=TOPICS[x.topic],n=DUR.indexOf(x.seconds)+1;
 const speech=t.speech.slice(0,n).join(' ');
 const shots=t.slides.slice(0,Math.min(n,4));if(n>4)shots.push(t.slides[4]);
 const scene=shots.map((s,i)=>({start:Math.floor(i*x.seconds/shots.length),end:Math.floor((i+1)*x.seconds/shots.length),text:s}));
 return {speech,scene};
}
function packageFor(c,x){
 const t=TOPICS[x.topic],cta='Quer avaliar seu usado? Chame a Zicão Store no WhatsApp.';
 const caption=[t.title,'Pra quem está pesquisando '+(['iPhone','Xiaomi','Redmi','POCO','Realme'].includes(c.day.brand)?c.day.brand:'um celular')+' com calma.',t.short,'Conversa com nossa equipe em Itaú de Minas e região.',cta].join('\n');
 const {speech,scene}=script(x);
 return {title:t.title,caption,speech,scene,slides:t.slides.map((title,i)=>({title,detail:i===4?'Chame a Zicão Store no WhatsApp.':i===0?'A escolha começa pelo seu dia.':i===1?'Comece com uma pergunta.':i===2?'Compare nas mesmas condições.':'Decida quando faz sentido.'})),code:code(c)};
}
const approved=(c,x)=>!!(x&&x.reviewed===signature(c,x)&&x.approved===signature(c,x));
function canPublish(c){
 if(!primary(c)||c.d?.creative?.active!==true)return true;
 // A stale creative from a different scheduled format must never block a normal task.
 const x=clean(c);if(!available(c)||!x)return true;return approved(c,x);
}
function content(c){
 const x=clean(c);if(!available(c)||!primary(c)||!x?.active)return null;
 const p=packageFor(c,x);
 return {mode:'educativo',units:[],caption:p.caption,speech:x.kind==='reel'?p.speech:'Carrossel de decisão educativo, leia os slides na aba Reel e carrossel.',overlay:p.title,guidance:x.kind==='reel'?'Reel sem gravar · '+x.seconds+' s · texto, fundos tipográficos e narração manual. Prévia e revisão do Thiago na aba Reel e carrossel.':'Carrossel educativo · 5 slides · exporte um PNG por vez após a revisão do Thiago.',code:p.code};
}
const option=(v,t,selected)=>'<option value="'+esc(v)+'"'+(selected?' selected':'')+'>'+esc(t)+'</option>';
const button=(action,label,disabled=false,cl='')=>'<button type="button" data-cr="'+action+'" class="btn '+cl+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
function render(c){
 let h='<section class="so-box cr-panel"><h2>Reel e carrossel · criação</h2><p>Peça principal sem gravação nova: visual tipográfico, narração humana ou slides para editar/publicar no canal da loja após aprovação. Sem anúncio automático.</p>';
 if(!available(c))return h+'<p class="mini">A peça prevista para este dia não é um Reel comercial ou carrossel. O calendário continua como está.</p>'+(c.d?.creative?.active?'<p class="so-bad">O criativo antigo não segue a programação atual e não será usado no bloco normal. Desative-o antes de prepará-lo novamente.</p>'+(!completed(c)?button('discard','Desativar criativo antigo'):''):'')+'</section>';
 const x=clean(c),kind=FORMAT[c.day.format];
 const isActive=!!x?.active,ready=approved(c,x),p=x?packageFor(c,x):null;
 h+='<p class="mini">'+esc(c.date.split('-').reverse().join('/'))+' · '+esc(c.day.theme)+' · '+esc(code(c))+'</p>';
 if(c.d?.creative?.active&&!x)h+='<p class="so-bad">O criativo anterior não segue a programação atual e não será utilizado. Desative-o ou salve um novo rascunho antes de reaproveitar.</p>'+(!completed(c)?button('discard','Desativar criativo antigo'):'');
 if(c.p?.mode==='produto'||c.units?.length||isActive)h+='<p class="so-bad">O rascunho é educativo. Se você ativá-lo, substitui a peça principal de oferta por conteúdo sem preço ou unidade anunciada, sem mudar o horário e o controle interno. O estoque conferido e a prioridade de giro continuam no cadastro.</p>';
 if(completed(c))return h+'<p>Peça principal já registrada. O rascunho permanece preservado.</p>'+(p?'<pre class="so-caption">'+esc(p.caption)+'</pre>':'')+'</section>';
 h+='<form data-cr-form><div class="so-grid"><label class="so-field">Tema da peça educativa<select name="topic">'+Object.entries(TOPICS).map(([id,t])=>option(id,t.label,id===(x?.topic||'uso'))).join('')+'</select></label>';
 if(kind==='reel')h+='<label class="so-field">Duração do Reel<select name="seconds">'+DUR.map(n=>option(n,n+' segundos',n===(x?.seconds||18))).join('')+'</select></label>';
 h+='</div><p class="mini">O rascunho só entra no bloco principal ao ativá-lo. Modificações no tema ou na duração exigem nova prévia e aprovação.</p><div class="so-actions"><button class="btn primary" type="submit">Salvar rascunho</button>'+(x?button('activate',isActive?'Retirar do bloco principal':'Usar no bloco principal'):'')+'</div></form>';
 if(!p)return h+'<p>Salve o rascunho para ver a peça.</p></section>';
 h+='<p class="'+(ready?'so-good':'so-bad')+'" data-cr-status><b>'+(isActive?'Selecionado no bloco principal. ':'Rascunho separado. ')+(ready?'Aprovado por Thiago (revisão deste rascunho).':'Aguardando prévia e aprovação.')+'</b></p><h3>Legenda pronta</h3><pre data-cr-caption class="so-caption">'+esc(p.caption)+'</pre><div class="so-actions">'+button('copy','Copiar legenda',!ready)+ '</div>';
 if(kind==='reel'){
  h+='<h3>Narração · '+esc(x.seconds)+' s</h3><pre class="so-caption" data-cr-script>'+esc(p.speech)+'</pre><div class="so-actions">'+button('copy-speech','Copiar narração',!ready)+'</div><p class="mini">Texto para narrar; ajuste a velocidade da voz sem mudar a mensagem. Sem gravar novas imagens: use os quadros tipográficos ou material próprio/autorizado.</p><ol class="so-days">'+p.scene.map(s=>'<li><b>'+s.start+'–'+s.end+' s</b> · '+esc(s.text)+'</li>').join('')+'</ol>';
 }else h+='<h3>Carrossel · arte pronta</h3><p class="mini">1080 × 1350 px · preto, amarelo e branco · logotipo oficial, sem recriar a marca. Baixe cada imagem depois de conferir todos os slides e receber aprovação.</p>';
 const count=kind==='reel'?p.scene.length:p.slides.length;
 h+='<div class="so-actions">'+button('preview','Montar e ver '+(kind==='reel'?'quadros':'todos os slides'))+'</div><div data-cr-previews class="cr-previews" aria-live="polite"></div>';
 if(!ready)h+='<form data-cr-review><h3>Checklist do Thiago</h3><p class="mini">Abra a prévia desta versão antes de aprovar. Só o administrador tem o botão de aprovação no Studio.</p>'+CHECKS.map((c,i)=>'<label class="so-check"><input type="checkbox" name="check'+i+'"> '+esc(c)+'</label>').join('')+'<button class="btn primary" type="submit" disabled>Registrar aprovação</button></form>';
 else h+='<div class="so-actions">'+button('revoke','Reabrir revisão')+'</div>';
 return h+'<p class="mini">A aprovação registra esta versão no fluxo do Studio, não publica no Instagram nem substitui a responsabilidade da equipe. Se o plano mudar, a aprovação deixa de valer.</p></section>';
}
function logo(){
 return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Logotipo original indisponível. Confira a conexão.'));im.src=new URL('logo-original.png',scriptBase).href;});
}
const scriptBase=(typeof document!=='undefined'&&document.currentScript?.src)||'';
function wrap(g,text,maxW){
 const out=[];let line='';
 for(const word of String(text).split(/\s+/)){const next=line?line+' '+word:word;if(g.measureText(next).width>maxW&&line){out.push(line);line=word;}else line=next;}
 if(line)out.push(line);return out;
}
function paint(im,item,i,n,kind,c){
 const canvas=document.createElement('canvas'),W=1080,H=kind==='reel'?1920:1350;canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d');g.fillStyle='#080808';g.fillRect(0,0,W,H);
 g.fillStyle='#f8d132';g.fillRect(0,0,W,28);g.fillRect(0,H-28,W,28);
 // Exact crop already used in the official Studio masthead. Original artwork, unmodified pixels.
 const sx=991,sy=2013,sw=5006,sh=2209,dw=285,dh=dw*sh/sw;
 g.drawImage(im,sx,sy,sw,sh,85,80,dw,dh);
 g.font='700 31px system-ui,sans-serif';g.textAlign='right';g.fillStyle='#f8d132';g.fillText((kind==='reel'?'QUADRO ':'SLIDE ')+(i+1)+'/'+n,995,140);
 g.textAlign='left';g.font='700 38px system-ui,sans-serif';g.fillStyle='#f8d132';g.fillText('ESCOLHA COM CONSCIÊNCIA',85,310);
 const title=item.title??item.text; let size=102,lines;
 while(size>=58){g.font='800 '+size+'px system-ui,sans-serif';lines=wrap(g,title,910);if(lines.length<=4)break;size-=4;}
 let y=440;for(const line of lines){g.fillStyle='#fff';g.fillText(line,85,y);y+=Math.round(size*1.16);}
 g.fillStyle='#f8d132';g.fillRect(85,y+25,135,9);y+=125;
 g.fillStyle='#eee';g.font='500 52px system-ui,sans-serif';
 for(const line of wrap(g,item.detail??'Dica da equipe Zicão Store.',910)){g.fillText(line,85,y);y+=68;}
 g.fillStyle='#f8d132';g.font='700 41px system-ui,sans-serif';const footer=i===n-1?'FALE COM A ZICÃO STORE':'ITAÚ DE MINAS  ·  MG';
 g.fillText(footer,85,H-125);return canvas;
}
function bind(el,c,api){
 const x=clean(c),kind=FORMAT[c.day.format];if(completed(c))return;
 const canEdit=()=>api.ready()&&current(c,api)&&!api.entry(c.date)?.done?.principal;
 // api.entry is the authoritative date's shared record. Detect stale forms before writing.
 const fresh=()=>{const freshD=api.entry(c.date);const cur={...c,d:freshD};if(!canEdit())throw Error('Selecione hoje, espere sincronizar e confira se o bloco já foi concluído.');return cur};
 const update=(value)=>{api.update(c.date,{creative:value});api.redraw()};
 const message=e=>api.toast(e?.message||String(e));
 let canvases=[],reviewHash='';
 const getDraft=()=>{const ctx=fresh(),d=clean(ctx);if(!d)throw Error('Salve o rascunho antes.');if(signature(ctx,d)!==signature(c,x))throw Error('O rascunho mudou. Reabra esta aba.');return [ctx,d]};
 const form=el.querySelector('[data-cr-form]'),review=el.querySelector('[data-cr-review]');
 const approvalButton=review?.querySelector('button[type="submit"]');
 function guardReview(){if(approvalButton)approvalButton.disabled=!(api.role()==='owner'&&canEdit()&&reviewHash&&CHECKS.every((_,i)=>review.elements['check'+i].checked));}
 if(form){
  for(const b of form.querySelectorAll('button,input,select'))b.disabled=!canEdit();
  form.addEventListener('submit',e=>{e.preventDefault();try{const ctx=fresh(),old=clean(ctx),topic=form.elements.topic.value,seconds=kind==='reel'?Number(form.elements.seconds.value):18;if(!TOPICS[topic]||!DUR.includes(seconds))throw Error('Escolha um tema e duração válidos.');const next={v:1,kind,topic,seconds,active:old?.active===true};if(old&&signature(ctx,old)===signature(ctx,next)){api.toast('Rascunho sem alteração.');return}update(next);api.toast('Rascunho salvo sem aprovação. Confira a nova prévia.')}catch(error){message(error)}});
 }
 if(review){if(api.role()!=='owner'||api.person&&api.person()!=='Thiago'){review.querySelectorAll('input').forEach(i=>i.disabled=true);review.querySelector('.mini').textContent='Thiago deve entrar com a conta de administrador para conferir a prévia e aprovar.';}
 review.addEventListener('change',guardReview);review.addEventListener('submit',e=>{e.preventDefault();try{const [ctx,d]=getDraft();if(api.role()!=='owner'||api.person&&api.person()!=='Thiago'||reviewHash!==signature(ctx,d)||!CHECKS.every((_,i)=>review.elements['check'+i].checked))throw Error('Thiago precisa abrir a prévia e marcar todos os itens.');update({...d,reviewed:reviewHash,approved:reviewHash});api.toast('Versão aprovada. Confira a sincronização.')}catch(error){message(error)}});}
 const section=el.querySelector('.cr-panel')||el;
 section.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-cr]');if(!b)return;const action=b.dataset.cr;
  try{
   if(action==='discard'){const ctx=fresh(),old=ctx.d?.creative;if(old?.active!==true)throw Error('O criativo já está desativado.');update({...old,active:false,reviewed:null,approved:null});api.toast('Criativo antigo desativado. Calendário normal preservado.');return}
   if(action==='activate'){const [ctx,d]=getDraft();const next={v:1,kind:d.kind,topic:d.topic,seconds:d.seconds,active:!d.active};update(next);api.toast(next.active?'Rascunho selecionado. Abra a prévia para aprovar.':'Retirado do bloco principal.');return}
   if(action==='revoke'){const [ctx,d]=getDraft();if(api.role()!=='owner'||api.person&&api.person()!=='Thiago')throw Error('Somente Thiago reabre a revisão.');update({...d,approved:null,reviewed:null});return}
   if(action==='copy'||action==='copy-speech'){const [ctx,d]=getDraft();if(!approved(ctx,d))throw Error('A revisão precisa ser aprovada antes de copiar.');const p=packageFor(ctx,d);api.copy(action==='copy-speech'?p.speech:p.caption);return}
   if(action==='preview'){
    const [ctx,d]=getDraft();const p=packageFor(ctx,d),items=kind==='reel'?p.scene:p.slides,host=section.querySelector('[data-cr-previews]');
    b.disabled=true;host.textContent='Preparando as imagens com o logotipo original…';reviewHash='';guardReview();
    try{
      const im=await logo();if(!section.isConnected)return;const [fctx,fd]=getDraft();
      canvases=items.map((it,i)=>paint(im,it,i,items.length,kind,ctx));host.replaceChildren();
      canvases.forEach((cv,i)=>{const card=document.createElement('div');card.className='cr-slide';cv.setAttribute('role','img');cv.setAttribute('aria-label',(kind==='reel'?'Quadro ':'Slide ')+(i+1)+': '+(items[i].title??items[i].text));card.append(cv);const down=document.createElement('button');down.type='button';down.className='btn';down.dataset.cr='download';down.dataset.index=String(i);down.textContent='Baixar imagem '+(i+1);down.disabled=!approved(fctx,fd);card.append(down);host.append(card);});
      reviewHash=signature(fctx,fd);guardReview();
      api.toast('Prévia montada. '+(approved(fctx,fd)?'Baixe cada imagem individualmente.':'Thiago deve conferir todos os quadros/slide e marcar o checklist.'));
    }finally{b.disabled=false;}
    return;
   }
   if(action==='download'){
    const [ctx,d]=getDraft();if(!approved(ctx,d)||reviewHash!==signature(ctx,d))throw Error('Abra a prévia aprovada antes de baixar.');const i=Number(b.dataset.index),cv=canvases[i];if(!cv)throw Error('Prévia não carregada.');
    cv.toBlob(blob=>{if(!blob){api.toast('Falha ao gerar PNG.');return;}try{const [nc,nd]=getDraft();if(!approved(nc,nd))throw Error('A aprovação mudou. Gere uma nova prévia.');const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download='zicao-'+ctx.date+'-'+(i+1)+'.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}catch(error){message(error)}},'image/png');
   }
  }catch(e){message(e)}
 });
 guardReview();
}
root.StudioNovidadesCreative={available,content,canPublish,packageFor,signature,approved,render,bind};
if(typeof module==='object')module.exports=root.StudioNovidadesCreative;
root.StudioNovidades?.register({id:'criativos',label:'Reel e carrossel',render,bind});
})(globalThis);
