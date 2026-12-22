(function(root){'use strict';
const brands=['iPhone','Xiaomi','Redmi','POCO','Realme'];
const formats=['Demonstração','Comparação','Pergunta/objeção','Trend de edição','Bastidores'];
const max=3, E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').trim();
const deny=/\b(?:iptv|tv(?:\s*box)?|televis(?:ão|ao)|fire\s*stick|smart\s*tv|tablet|ipad|acess[oó]rios?|carregador|cabo|fone|capinha|pel[ií]cula|relogio|watch|roteador|monitor|imei|serial|cpf|rg|cnpj|documento|senh[aá]|pre[cç]o|promo[cç][aã]o|estoque|desconto|oferta|gr[aá]tis)\b/i;
function sourceURL(raw){
 if(typeof raw!=='string'||raw.length>350)throw Error('Link público inválido.');
 let u;try{u=new URL(raw.trim())}catch{throw Error('Cole o link público completo (HTTPS).')}
 if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Use um link público HTTPS, sem credenciais.');
 const h=u.hostname.toLowerCase(),p=u.pathname;
 let platform,path;
 if(['instagram.com','www.instagram.com'].includes(h)&&/^\/(?:reel|p)\/[A-Za-z0-9_-]{1,40}\/?$/.test(p)){platform='Instagram';path='https://www.instagram.com'+p.replace(/\/?$/,'/')}
 else if(['tiktok.com','www.tiktok.com'].includes(h)&&/^\/@[A-Za-z0-9._]{1,40}\/video\/\d{1,30}\/?$/.test(p)){platform='TikTok';path='https://www.tiktok.com'+p.replace(/\/$/,'')}
 else if(['youtube.com','www.youtube.com'].includes(h)&&/^\/shorts\/[A-Za-z0-9_-]{11}\/?$/.test(p)){platform='YouTube Shorts';path='https://www.youtube.com'+p.replace(/\/$/,'')}
 else throw Error('Aceitamos links diretos de Instagram (Reel/post), TikTok (vídeo) e YouTube Shorts. Abra o conteúdo original; links encurtados não são aceitos.');
 return {url:path,platform};
}
function safeHook(v){const s=norm(v);if(s.length<3||s.length>90||/[\r\n<>]|\b\d{11,}\b|R\$|\b(?:us\$|usd|brl)\b|https?:\/\//i.test(s)||deny.test(s))throw Error('Descreva a ideia em 3–90 caracteres, apenas sobre celulares; sem oferta, preço, identificadores ou links.');return s}
function viewCount(v){
 if(v===null||v===undefined||v==='')return null;
 if(typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=1000000000)return v;
 if(typeof v==='string'&&/^\d{1,10}$/.test(v)&&Number(v)<=1000000000)return Number(v);
 throw Error('Visualizações: número inteiro observado ou deixe vazio.');
}
function normalize(raw,date,source='Equipe',verified=false){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Cada sugestão deve ser um objeto.');
 const d=norm(raw.date||date),brand=norm(raw.brand),format=norm(raw.format);
 if(d!==date||!/^\d{4}-\d{2}-\d{2}$/.test(d))throw Error('O radar aceita apenas observações do dia selecionado.');
 if(!brands.includes(brand))throw Error('Escolha somente iPhone, Xiaomi, Redmi, POCO ou Realme.');
 if(!formats.includes(format))throw Error('Formato inválido. Use uma opção do radar.');
 const {url}=sourceURL(raw.url),hook=safeHook(raw.hook),views=viewCount(raw.views);
 return {url,brand,format,hook,views,source,verified:verified===true};
}
function read(v,date){
 const items=[];
 for(const raw of Array.isArray(v?.items)?v.items:[]){
  try{const x=normalize(raw,date,raw.source==='Muse'?'Muse':'Equipe',raw.verified===true);if(items.length<max&&!items.some(y=>y.url===x.url))items.push(x)}catch{}
 }
 const selected=items.some(x=>x.url===v?.selected&&x.verified)?v.selected:'';
 return {items,selected};
}
function add(old,incoming,date){
 const prev=read(old,date),seen=new Set(prev.items.map(x=>x.url));
 for(const x of incoming){if(seen.has(x.url))throw Error('Este conteúdo já está no radar.');seen.add(x.url)}
 if(prev.items.length+incoming.length>max)throw Error('O radar comporta até 3 referências por dia. Retire uma antes de acrescentar.');
 return {...prev,items:[...prev.items,...incoming]};
}
function importMuse(text,date){
 const source=norm(text);if(source.length>6000)throw Error('Importação grande demais. Envie no máximo 3 sugestões.');
 let input;
 try{input=JSON.parse(source.replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}catch{throw Error('Cole o JSON do Muse conforme o prompt. A equipe também pode cadastrar links manualmente.')}
 const rows=Array.isArray(input)?input:input?.items;
 if(!Array.isArray(rows)||rows.length<1||rows.length>max)throw Error('Informe entre 1 e 3 sugestões no formato solicitado.');
 return rows.map(r=>{if(typeof r?.date!=='string'||r.date!==date)throw Error('Data da referência ausente ou diferente do dia atual.');return normalize(r,date,'Muse',false)});
}
function order(items){
 // Só o número manualmente conferido participa da ordenação, nunca a estimativa do Muse.
 return items.map((r,i)=>({r,i})).sort((a,b)=>{
 const aa=a.r.verified&&a.r.views!==null,bb=b.r.verified&&b.r.views!==null;
 if(aa!==bb)return Number(bb)-Number(aa);
 return aa?b.r.views-a.r.views||a.i-b.i:a.i-b.i;
 });
}
const directions={
 'Demonstração':['Mostre o começo e o fim da mesma tarefa básica, usando dados de demonstração.','Não compare desempenho sem testar os aparelhos nas mesmas condições.'],
 'Comparação':['Mostre lado a lado dois critérios de escolha, como leitura e conforto ao usar.','Se não houver duas unidades conferidas, explique apenas os critérios, sem mostrar disponibilidade.'],
 'Pergunta/objeção':['Transforme a dúvida em uma pergunta curta; explique como testar o recurso pessoalmente.','Não prometa bateria, câmera ou velocidade.'],
 'Trend de edição':['Adapte só o ritmo dos cortes: pergunta na abertura, detalhe visual e resposta. Use som autorizado ou sua voz.','Não reutilize o vídeo, áudio ou fala do criador sem autorização.'],
 'Bastidores':['Mostre um cuidado da equipe ao preparar uma demonstração de celular.','Não enquadre clientes, conversas, documentos nem identificadores.']
};
function script(item,day){
 if(!item?.verified)return null;
 const d=directions[item.format]||directions['Pergunta/objeção'];
 const tema=item.hook.toLowerCase();
 const variante=/c[âa]mera|foto|filmar/.test(tema)?['Gosta de tirar fotos? Veja como escolher um celular para o seu uso.','Compare a mesma cena com a mesma luz e enquadramento, apenas com unidades conferidas.']: /bateria|autonomia/.test(tema)?['Usa celular o dia inteiro? Tem uma coisa que vale olhar antes de escolher.','Demonstre a leitura do consumo nas configurações de uma unidade conferida; sem prometer duração.']: /armazenamento|mem[óo]ria|espa[çc]o/.test(tema)?['Já ficou sem espaço no celular? Veja o que conferir.','Mostre onde verificar o armazenamento disponível numa unidade conferida, usando dados de demonstração.']: /jogo|jogar|game/.test(tema)?['Usa celular para jogar? Compare como ele se encaixa no seu uso.','Explique conforto ao segurar e como comparar a mesma tarefa, sem afirmar desempenho.']:null;
 const key=typeof day?.key==='string'&&/^[A-Z0-9]{1,30}$/.test(day.key)?day.key:'';
 return ['Roteiro original · Isis · 18–24 s',
 '0–2 s | "'+(variante?.[0]||'Pensando em escolher um '+item.brand+'? Veja uma coisa antes de decidir.')+'"',
 '2–12 s | '+(variante?.[1]||d[0]),
 '12–18 s | "O melhor pra você é o que faz sentido no seu uso."',
 key?'18–24 s | "É de Itaú de Minas ou região? Chame a Zicão Store no WhatsApp."':'18–24 s | "Um abraço da equipe Zicão Store, de Itaú de Minas."',
 'Estrutura de referência (não copie o conteúdo): '+item.hook+'.\nCuidados: '+d[1]+' Não invente especificações, disponibilidade ou preço. Confira a unidade no Agora; sem conferência, faça a versão educativa.'].join('\n')
}
function musePrompt(date){return [
 'Pesquise até 3 referências públicas de vídeos/posts de celulares para @zicao.store (Itaú de Minas/MG). Observação: '+date+'. Apenas iPhone, Xiaomi, Redmi, POCO ou Realme. Não incluir TV/tablets/acessórios. Prefira conteúdos relevantes a clientes regionais; não invente fontes nem métricas. Se não encontrar referência verificável, devolva lista vazia. A equipe conferirá cada sugestão antes de usar.',
 'Use link direto original HTTPS de Reel/post Instagram, vídeo TikTok ou YouTube Shorts, sem link curto. date = dia da observação. views = visualizações mostradas na fonte (inteiro), ou null se indisponíveis. hook = descrição própria da estrutura do gancho (máx. 90 caracteres), sem reproduzir a fala do criador, nem citar preço/estoque/especificação.',
 'format: Demonstração | Comparação | Pergunta/objeção | Trend de edição | Bastidores.',
 'Responda somente JSON: [{"url":"<link público real>","date":"'+date+'","brand":"<marca permitida>","format":"<formato permitido>","hook":"<estrutura em palavras próprias>","views":null}]. Nenhum preço, oferta ou alegação de viralidade sem dados.'
 ].join('\n')}
function select(k,label,values){return '<label class="so-field">'+E(label)+'<select name="'+k+'" required>'+values.map(x=>'<option>'+E(x)+'</option>').join('')+'</select></label>'}
function field(k,label,attrs){return '<label class="so-field">'+E(label)+'<input name="'+k+'" '+attrs+'></label>'}
function render(ctx){
 const r=read(ctx.d?.radar,ctx.date), today=root.StudioComercial?.local?.().date||ctx.date,same=ctx.date===today, chosen=r.items.find(x=>x.url===r.selected), s=script(chosen,ctx.day);
 const rows=order(r.items).map(({r:x,i})=>{
 const platform=sourceURL(x.url).platform;
 return '<li><div><b>'+E(x.brand)+' · '+E(x.format)+'</b> · '+E(platform)+' · '+E(x.source)+'<br><a href="'+E(x.url)+'" target="_blank" rel="noopener noreferrer">Abrir referência original</a></div><p>'+E(x.hook)+'</p><p class="'+(x.verified?'so-good':'mini')+'">'+(x.verified?'Conferido pela equipe':'Sugestão ainda não conferida')+' · '+(x.views===null?'Sem visualizações informadas':E(x.views.toLocaleString('pt-BR'))+' visualizações '+(x.verified?'observadas':'informadas, não verificadas'))+'</p>'+
 (same?'<form data-radar-form="verify" data-i="'+i+'"><label class="so-field">Views observadas agora<input name="views" type="number" min="0" max="1000000000" step="1" value="'+E(x.views??'')+'" placeholder="Deixe vazio se indisponível"></label><label class="so-check"><input type="checkbox" name="checked" required> Abri o conteúdo original e confirmei que é celular e que a métrica acima é a observada hoje.</label><button class="btn small" type="submit">'+(x.verified?'Atualizar conferência':'Confirmar observação')+'</button></form><div class="so-actions"><button class="btn small '+(r.selected===x.url?'on':'')+'" data-radar-action="choose" data-i="'+i+'" type="button" '+(!x.verified?'disabled ':'')+'aria-pressed="'+(r.selected===x.url)+'">'+(r.selected===x.url?'Escolhido pela equipe':'Selecionar para a Isis')+'</button><button class="btn small" type="button" data-radar-action="remove" data-i="'+i+'">Retirar referência</button></div>':'')+'</li>'
 }).join('');
 let h='<div class="so-box"><div class="so-kicker">RADAR DO DIA · '+E(ctx.date.split('-').reverse().join('/'))+'</div><h2>Radar de tendências de celulares</h2><p>Até três referências públicas para a Isis adaptar. Este ranking é só da amostra conferida hoje, por visualizações observadas; não é um ranking global nem compara alcance entre plataformas. Sem consultas automáticas.</p>';
 if(!same)h+='<p class="mini">Registro de outra data: referências preservadas, sem edição.</p>';
 if(same)h+='<details><summary>Adicionar referência manual</summary><form data-radar-form="manual"><div class="so-grid">'+field('url','Link público (HTTPS)','required type="url" maxlength="350"')+select('brand','Marca',brands)+select('format','Formato',formats)+field('hook','Estrutura do gancho (em palavras próprias)','required maxlength="90"')+field('views','Visualizações observadas (opcional)','type="number" min="0" max="1000000000" step="1"')+'</div><label class="so-check"><input name="checked" type="checkbox" required> Conferi o link e os dados observados hoje.</label><button class="btn primary" type="submit">Salvar referência</button></form></details><details><summary>Importar ideias do Muse</summary><p class="mini">Copie o prompt, use no Muse e cole o JSON. Nada é considerado conferido automaticamente. Não compartilhamos credenciais ou dados do Studio.</p><button type="button" class="btn small" data-radar-action="prompt">Copiar prompt para o Muse</button><form data-radar-form="import"><label class="so-field">Sugestões do Muse (JSON)<textarea class="smallform" name="json" rows="4" maxlength="6000" required placeholder="Cole o JSON gerado pelo Muse" style="width:100%;min-width:0"></textarea></label><button class="btn primary" type="submit">Importar como sugestões</button></form></details>';
 h+='<h3>Referências de hoje · '+r.items.length+'/'+max+'</h3>'+(rows?'<ul class="so-days">'+rows+'</ul>':'<p>Nenhuma referência registrada. Adicione links reais; sem dados, o radar não inventa trends.</p>');
 return h+(s?'<h3>Roteiro adaptado · '+E(chosen.brand)+'</h3><pre class="so-caption" aria-label="Roteiro para adaptar">'+E(s)+'</pre><button type="button" class="btn" data-radar-action="copy">Copiar roteiro</button>':'<p class="mini">Confirme uma referência e escolha qual adaptar para gerar um roteiro educativo.</p>')+'</div>'
}
function bind(el,ctx,api){
 const live=()=>read(api.entry(ctx.date)?.radar,ctx.date),val=(f,k)=>norm(f.get(k));
 const assertToday=()=>{if(!api.ready()||api.local().date!==ctx.date)throw Error('Aguarde a sincronização e selecione o dia de hoje.')};
 async function save(r,msg){await Promise.resolve(api.update(ctx.date,{radar:r}));api.redraw();api.toast(msg+' Confira a sincronização.')}
 el.addEventListener('submit',async ev=>{
 const form=ev.target.closest('[data-radar-form]');if(!form||!el.contains(form))return;ev.preventDefault();ev.stopPropagation();
 try{assertToday();const f=new FormData(form),r=live(),kind=form.dataset.radarForm;
 if(kind==='manual'){
 if(!f.has('checked'))throw Error('Confirme a observação de hoje antes de salvar.');
 const item=normalize({url:val(f,'url'),brand:val(f,'brand'),format:val(f,'format'),hook:val(f,'hook'),views:val(f,'views')},ctx.date,'Equipe',true);
 await save(add(r,[item],ctx.date),'Referência conferida e salva.');
 }else if(kind==='import'){
 await save(add(r,importMuse(val(f,'json'),ctx.date),ctx.date),'Sugestões importadas. A Isis deve conferir as fontes.');
 }else if(kind==='verify'){
 const i=Number(form.dataset.i);if(!r.items[i]||!f.has('checked'))throw Error('Confira a referência antes.');
 r.items[i]={...r.items[i],views:viewCount(val(f,'views')),verified:true};
 await save(r,'Observação conferida.');
 }
 }catch(e){api.toast(e.message)}
 });
 el.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-radar-action]');if(!b||!el.contains(b))return;ev.preventDefault();ev.stopPropagation();
 try{const action=b.dataset.radarAction;
 if(action==='prompt'){api.copy(musePrompt(ctx.date));return}
 if(action==='copy'){const r=live(),s=script(r.items.find(x=>x.url===r.selected),ctx.day);if(s)api.copy(s);return}
 assertToday();const r=live(),i=Number(b.dataset.i),item=r.items[i];if(!item)throw Error('Referência não encontrada.');
 if(action==='choose'){if(!item.verified)throw Error('Abra a fonte e confirme a observação antes de adaptar.');await save({...r,selected:item.url},'Referência escolhida no radar.')}
 else if(action==='remove'){await save({items:r.items.filter((_,n)=>n!==i),selected:r.selected===item.url?'':r.selected},'Referência retirada do radar.')}
 }catch(e){api.toast(e.message)}
 });
}
const plugin={id:'radar',label:'Radar de tendências',render,bind};
root.StudioNovidades?.register(plugin);
root.StudioRadarDaily={selected(v,date){const r=read(v,date);return r.items.find(x=>x.verified&&x.url===r.selected)||null}};
if(typeof module==='object')module.exports={brands,formats,sourceURL,safeHook,viewCount,normalize,read,add,importMuse,order,script,musePrompt,plugin};
})(globalThis);
