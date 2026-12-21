(function(root){'use strict';
const brands=['iPhone','Xiaomi','Redmi','POCO','Realme'];
const blocked=/\b(?:iptv|tv(?:\s*box)?|televis(?:ão|ao)|fire\s*stick|smart\s*tv|tablet|ipad|acess[oó]rios?|carregador|cabo|fone|capinha|pel[ií]cula|relogio|watch|roteador|monitor|imei|serial|cpf|rg|cnpj|documento|senh[aá])\b/i;
const dirty=/[\r\n]|\b(?:observa[cç][aã]o interna|nota interna|conferir|a confirmar|validar|pendente|rascunho|intern[ao])\b|\b\d{11,}\b/i;
const models={iPhone:/^iphone\s+\d{1,2}[a-z]?(?:\s+(?:pro|max|plus|mini|air|se))*$/i,Xiaomi:/^(?:xiaomi\s+)?(?:mi\s+)?(?:\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|lite|t|5g|4g))*|mix\s+(?:fold|flip)\s*\d{0,2})$/i,Redmi:/^(?:xiaomi\s+)?redmi\s+(?:(?:note|k|a)\s*)?\d{1,2}[a-z]?(?:\s+(?:pro\+?|plus|max|turbo|5g|4g))*$/i,POCO:/^(?:xiaomi\s+)?poco\s+[cfmx]\s*\d{1,2}[a-z]?(?:\s+(?:ultra|pro|max|plus|5g|4g))*$/i,Realme:/^realme\s+(?:(?:note|narzo|gt|c)\s*)?\d{1,2}[a-z]?(?:\s+(?:ultra|pro\+?|plus|max|lite|5g|4g|turbo))*$/i};
const campaigns={iPhone:['Qual iPhone vale a diferença?','Compare uma tarefa do dia com o aparelho atual.'],Xiaomi:['Qual Xiaomi combina com seu uso?','Demonstre leitura, digitação ou câmera nas mesmas condições.'],Redmi:['Qual Redmi resolve o básico pra você?','Mostre leitura e mensagens usando dados fictícios.'],POCO:['POCO é só pra quem joga?','Compare duas tarefas reais, sem prometer desempenho.'],Realme:['Qual Realme faz sentido como presente?','Demonstre o uso com as mesmas tarefas, sem prometer recursos.']};
const formats={'Carrossel':'Capa com pergunta → dor → comparação lado a lado → condição e garantia ou troca só se confirmadas → código.',
'Reel':'18–30 s · 0–2 s: gancho · 2–12 s: prova visual · 12–23 s: para quem vale e para quem não vale · feche com o código.',
'Stories':'6 frames · enquete → aparelho conferido → demonstração → objeção → CTA único → lembrete do mesmo código.',
'Vídeo':'Gancho curto → cena humana → agradecimento → código, sem prometer expediente.',
'Reel reaproveitado':'Reveja o Reel escolhido → retire valores e condições antigas → reaproveite a prova visual → código do plantão.',
'Natal':'Mensagem opcional de agradecimento. Sem oferta, sem cobrança, sem CTA comercial.'};
const fixed={
'2026-12-22':['Carrossel','Decisão premium','PREMIUM22','iPhone'],
'2026-12-23':['Reel','Presente sem adivinhar','PRESENTE23','Xiaomi'],
'2026-12-24':['Vídeo','Véspera humana','VESPERA24','Redmi'],
'2026-12-25':['Natal','Natal: agradecimento sem oferta','','iPhone'],
'2026-12-26':['Reel','Estoque parado: prova visual','PARADO26','POCO'],
'2026-12-27':['Reel reaproveitado','Plantão: reaproveitar o melhor Reel seguro','JANEIRO27','Realme'],
'2026-12-28':['Carrossel','Troca: como decidir se vale','TROCA28','iPhone']};
const prefix='\n[[STUDIO_OPERACAO_V1 ',suffix=' ]]';
const clean=x=>String(x??'').trim();
const nowParts=(date=new Date())=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).map(p=>[p.type,p.value]));
function local(date=new Date()){const p=nowParts(date);return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute}}
function unpack(value,legacy) {const a=legacy.split(value);const i=a.text.lastIndexOf(prefix);if(i<0||!a.text.endsWith(suffix))return {...a,data:{}};try{const d=JSON.parse(a.text.slice(i+prefix.length,-suffix.length));if(d.v===1)return {pin:a.pin,text:a.text.slice(0,i),data:d};}catch{}return {...a,data:{}}}
function pack(value,patch,legacy){const a=unpack(value,legacy);return legacy.join(a.text+prefix+JSON.stringify({...a.data,...patch,v:1})+suffix,a.pin)}
function validModel(brand,model){const s=clean(model);return brands.includes(brand)&&!!s&&!blocked.test(s)&&!dirty.test(s)&&models[brand].test(s)}
function noInternal(text){return !blocked.test(clean(text))&&!dirty.test(clean(text))}
function code(label,date){return label+date.slice(-2)}
function schedule(date,strong=true){const dow=new Date(date+'T12:00:00Z').getUTCDay(), f=fixed[date];
 const base=f||[dow===0?'Reel reaproveitado':dow===1||dow===4?'Carrossel':strong&&(dow===2||dow===6)?'Reel':'Stories','Escolha pelo uso',code('CELULAR',date),brands[(Number(date.slice(-2))-1)%5]];
 const [format,theme,key,brand]=base;
 const special=format==='Natal'||dow===0;
 const blocks=special?[{id:'principal',time:dow===0?'12:00':'11:00',title:theme,person:dow===0?'Sabrina · plantão online até 18h':'Publicação pré-programada · opcional',format}]:
 [{id:'enquete',time:'09:00',title:'Abrir com enquete de uso',person:'Isis',format:'Stories'},{id:'principal',time:'11:00',title:theme,person:'Isis (Karina se combinado)',format},{id:'prova',time:'14:00',title:'Prova visual e objeção',person:'Isis ou Karina',format:'Stories'},{id:'fecho',time:'16:00',title:'Lembrete com o código do dia',person:'Isis',format:'Stories'}];
 return {format,theme,key,brand,dow,special,blocks};
}
function physical(unit,date){return !!unit&&validModel(unit.brand,unit.model)&&unit.qty>0&&unit.checkedDate===date&&/^\d\d:\d\d$/.test(unit.checkedTime)&&unit.checkedTime<='08:45'}
function publicPrice(unit,date){return physical(unit,date)&&Number.isFinite(unit.price)&&unit.price>0&&unit.valid>=date&&unit.priceChecked?unit.price:null}
function inventory(data,date){const latest=new Map();for(const d of data)for(const x of d.stock||[])if(x.added<=date&&validModel(x.brand,x.model))latest.set(x.id,x);return [...latest.values()].filter(x=>x.qty>0).sort((a,b)=>Number(physical(b,date))-Number(physical(a,date))||b.priority-a.priority||a.since.localeCompare(b.since)||a.model.localeCompare(b.model))}
function days(since,date){return Math.max(0,Math.floor((Date.parse(date)-Date.parse(since))/86400000))}
function build(date,day,block,unit){
 const product=block.id==='principal'&&day.dow!==0&&day.format!=='Natal'&&physical(unit,date)?unit:null;
 const price=publicPrice(product,date), mode=product?'produto':'educativo', topic=block.title;
 const cta=day.key?'Mande '+day.key+' no WhatsApp da Zicão Store.':'Feliz Natal da equipe Zicão Store!';
 const campaign=campaigns[day.brand];
 const intro=day.format==='Natal'?'Obrigado por fazer parte do nosso ano.':block.id==='enquete'?'O que mais pesa na hora de escolher seu celular?':block.id==='fecho'?'O que você precisa que o próximo celular resolva?':day.dow===0?'Qual dúvida sobre celular você quer levar resolvida pro próximo ano?':block.id==='principal'?(campaign?.[0]||topic+'?'):topic+'?';
 const name=product?product.model:null;
 const caption=day.format==='Natal'?['Feliz Natal!','Obrigado por acompanhar a Zicão Store.','Que seja um dia especial do jeito de vocês.','Um carinho da nossa equipe, aqui de Itaú de Minas.','Boas festas!'].join('\n'):[intro,name?'Pra quem está avaliando se o '+name+' faz sentido na rotina.':'Pra quem quer escolher um celular sem adivinhar.',
 name?'Condição: '+product.condition+(product.warranty?' · garantia: '+product.warranty:'')+(price?' · '+price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' até '+product.valid.split('-').reverse().join('/'):'')+'.':'Dica: '+(campaign?.[1]||'compare o que você realmente usa no dia a dia.')+'',
 product?.pickup?'Retirada confirmada em Itaú de Minas.':product?.trade?'Avaliação de troca confirmada na Zicão Store.':'Da Zicão Store, em Itaú de Minas.',
 cta].join('\n');
 const speech=day.format==='Natal'?'Feliz Natal! Obrigada por acompanhar a Zicão Store. Que seja um dia especial, do jeito de vocês!':name?'Hoje eu trouxe o '+name+' pra mostrar uma coisa que importa no uso real. Olha esse detalhe e pensa se faz diferença na sua rotina. '+cta:day.format==='Vídeo'&&block.id==='principal'?'Passando pra desejar uma boa véspera. Obrigada por cada conversa com a equipe neste ano. '+cta:day.dow===0?'Qual dúvida mais pesa na hora de comprar celular? Vamos rever uma dica que ajudou muita gente a decidir. '+cta:'Antes de escolher um celular, me conta: o que mais pesa no seu uso? Olha esse critério e compara com o que você já usa. '+cta;
 const frames={enquete:'Frame 1: enquete de uso.',principal:'Frames 2 e 3: demonstração e prova visual.',prova:'Frames 4 e 5: objeção e CTA.',fecho:'Frame 6: lembrete com o mesmo código.'};
 return {mode,caption,speech,overlay:name||topic,code:day.key,guidance:day.special?(formats[block.format]||''):(frames[block.id]||'')+(block.id==='principal'&&block.format!=='Stories'?' Peça principal: '+formats[block.format]:'')};
}
function canRecord(p,flags){return !!p&&flags.clean&&flags.phones&&flags.noData&&flags.cta&&(p.mode!=='produto'||flags.checked)&&(!p.caption.includes('R$')||flags.price)&&p.caption.split('\n').length===5&&p.caption.split('\n').every(noInternal)&&(!p.code||p.caption.split(p.code).length===2)}
const api={brands,local,validModel,noInternal,unpack,pack,schedule,physical,publicPrice,inventory,days,build,canRecord,formats,campaigns};
root.StudioComercial=api;if(typeof module==='object')module.exports=api;
})(globalThis);
