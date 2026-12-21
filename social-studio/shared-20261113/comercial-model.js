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
const editorial={
 '2026-12-22':{theme:'Carrossel premium: decidir pelo uso', prompts:['Enquete premium: câmera ou bateria no seu dia?','Compare a mesma tarefa em duas opções premium, sem prometer vantagem.','Responda quando faz sentido pagar a diferença.','Recapitule a comparação premium.']},
 '2026-12-23':{prompts:['Enquete de presente: pra quem é o celular?','Mostre uma tarefa que a pessoa presenteada usa de verdade.','Responda se precisa comprar o mais caro para acertar.','Lembre a dica para escolher o presente.']},
 '2026-12-24':{theme:'Bastidor de véspera com a equipe',human:true,prompts:['Bastidor da véspera: enquete com a equipe','Grave a equipe preparando a loja e agradecendo, sem mostrar clientes ou documentos.','Corte curto: um cuidado da equipe na hora de demonstrar um celular.','Feche a véspera com um agradecimento da equipe.']},
 '2026-12-26':{theme:'Reel de giro: 3 aparelhos parados',count:3,prompts:['Enquete do giro: qual uso você quer comparar em 3 celulares?','Mostre três aparelhos distintos, com a mesma tarefa em cada um, só se os três foram conferidos.','Responda uma objeção sobre a escolha entre três celulares.','Recapitule a prova dos três usos, sem inventar disponibilidade.']},
 '2026-12-28':{prompts:['Enquete da troca: o que faria você trocar seu celular?','Compare manter o celular atual com mudar de aparelho, sem prometer avaliação.','Responda o que pesa numa avaliação de troca.','Lembre os critérios antes de pedir uma avaliação.']}
};
const frameSets=[['1','enquete'],['2–3','demonstração e prova'],['4–5','objeção e CTA'],['6','lembrete do código']];
function schedule(date,strong=true,slot){
 const dow=new Date(date+'T12:00:00Z').getUTCDay(), f=fixed[date], e=editorial[date];
 const base=f||[dow===0?'Reel reaproveitado':dow===1||dow===4?'Carrossel':strong&&(dow===2||dow===6)?'Reel':'Stories','Escolha pelo uso',code('CELULAR',date),brands[(Number(date.slice(-2))-1)%5]];
 const [format,baseTheme,key,brand]=base, theme=e?.theme||baseTheme;
 const special=format==='Natal'||dow===0;
 const prompts=e?.prompts||['Enquete: '+theme,campaigns[brand][1],'Responda uma objeção sobre '+theme.toLowerCase()+'.','Resuma '+theme.toLowerCase()+' e repita o código.'];
 const story=(id,time,title,person,i)=>({id,time,title,person,format:'Stories',key,frame:frameSets[i],prompt:prompts[i]});
 const blocks=special?[{id:'principal',time:dow===0?'12:00':'11:00',title:theme,person:dow===0?'Sabrina · plantão online até 18h':'Publicação pré-programada · opcional',format,key}]:[
 story('enquete','09:00',prompts[0],'Isis',0),
 {...story('principal',['10:00','11:00','18:00'].includes(slot)?slot:'11:00',theme,'Isis (Karina se combinado)',1),format,storyTime:'11:00'},
 story('prova','14:00',date==='2026-12-24'?'Bastidor da equipe: cuidado na demonstração':theme+' · prova e objeção','Isis ou Karina',2),
 story('fecho','16:00',date==='2026-12-24'?'Agradecimento da equipe':theme+' · lembrete','Isis',3)];
 return {format,theme,key,brand,dow,special,blocks,noOffer:!!e?.human,unitCount:e?.count||1};
}
const checkStart='08:00',checkEnd='08:45';
function inWindow(time){return /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)&&time>=checkStart&&time<=checkEnd}
function physical(unit,date){return !!unit&&validModel(unit.brand,unit.model)&&unit.qty>0&&unit.checkedDate===date&&inWindow(unit.checkedTime)}
function publicPrice(unit,date){return physical(unit,date)&&Number.isFinite(unit.price)&&unit.price>0&&unit.valid>=date&&unit.priceChecked?unit.price:null}
function inventory(data,date){const latest=new Map();for(const d of data)for(const x of d.stock||[])if(x.added<=date&&validModel(x.brand,x.model))latest.set(x.id,x);return [...latest.values()].filter(x=>x.qty>0).sort((a,b)=>Number(physical(b,date))-Number(physical(a,date))||b.priority-a.priority||a.since.localeCompare(b.since)||a.model.localeCompare(b.model))}
function days(since,date){return Math.max(0,Math.floor((Date.parse(date)-Date.parse(since))/86400000))}
function build(date,day,block,units){
 const list=(Array.isArray(units)?units:[units]).filter(u=>physical(u,date));
 const products=block.id==='principal'&&!day.special&&!day.noOffer&&list.length>=day.unitCount?list.slice(0,day.unitCount):[];
 const one=products.length===1?products[0]:null, price=publicPrice(one,date), mode=products.length?'produto':'educativo', topic=block.title;
 const cta=day.key?'Mande '+day.key+' no WhatsApp da Zicão Store.':'Feliz Natal da equipe Zicão Store!';
 const campaign=campaigns[day.brand], name=products.map(u=>u.model).join(' / ');
 const intro=day.format==='Natal'?'Obrigado por fazer parte do nosso ano.':day.noOffer?'Um pedacinho da nossa véspera na Zicão Store.':block.id==='fecho'?'O que ainda ficou de dúvida sobre '+day.theme.toLowerCase()+'?':block.id==='prova'?'Uma dúvida que vale responder antes de decidir.':block.id==='enquete'?topic:day.unitCount===3?'Três critérios pra escolher seu próximo celular.':day.dow===0?'Qual dúvida sobre celular você quer levar resolvida pro próximo ano?':(campaign?.[0]||topic+'?');
 const caption=day.format==='Natal'?['Feliz Natal!','Obrigado por acompanhar a Zicão Store.','Que seja um dia especial do jeito de vocês.','Um carinho da nossa equipe, aqui de Itaú de Minas.','Boas festas!'].join('\n'):[intro,day.noOffer?'Pra quem acompanhou nossa rotina este ano.':name?'Pra quem está comparando: '+name+'.':'Pra quem quer escolher um celular sem adivinhar.',
 day.noOffer?'Obrigada por cada conversa com a nossa equipe.':one?'Condição: '+one.condition+(one.warranty?' · garantia: '+one.warranty:'')+(price?' · '+price.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})+' até '+one.valid.split('-').reverse().join('/'):'')+'.':products.length?'Compare a mesma tarefa nos três celulares.':'Dica: '+(day.unitCount===3?'compare leitura, câmera e conforto de uso antes de decidir.':(campaign?.[1]||'compare o que você usa no dia a dia.')),
 one?.pickup?'Retirada confirmada em Itaú de Minas.':one?.trade?'Avaliação de troca confirmada na Zicão Store.':'Da Zicão Store, em Itaú de Minas.',
 cta].join('\n');
 const speech=day.format==='Natal'?'Feliz Natal! Obrigada por acompanhar a Zicão Store.':day.noOffer?'Hoje a equipe veio mostrar um pedaço da nossa véspera. Obrigada por fazer parte dela! '+cta:name?'Olha como a mesma tarefa fica '+(products.length===1?'nesse celular: ':'nessas opções: ')+name+'. '+cta:intro+' '+(day.unitCount===3?'Compara leitura, câmera e conforto de uso. ':'')+cta;
 const how=day.special?(formats[block.format]||''):
 'Stories '+(block.storyTime?'às '+block.storyTime+' · ':'')+'frames '+block.frame[0]+': '+block.frame[1]+'. '+(block.prompt||'')+
 (block.id==='principal'&&block.format!=='Stories'?' Peça principal: '+formats[block.format]:'')+
 (day.unitCount===3&&block.id==='principal'&&!products.length?' Sem três celulares conferidos: faça o Reel educativo de três critérios, sem citar estoque ou preço.':'');
 return {mode,caption,speech,overlay:name||topic,code:day.key,guidance:how,units:products};
}
function canRecord(p,flags){return !!p&&['checked','price','phones','noData','copyReady'].every(k=>flags[k]===true)&&p.caption.split('\n').length===5&&p.caption.split('\n').every(noInternal)&&(!p.code||p.caption.split(p.code).length===2)}
function reportStatus(r){const keys=['respostas','whatsapp','orcamentos','vendas'];if(!r||!keys.every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)||typeof r.loss!=='string'||!r.loss.trim())return 'pendente';return keys.every(k=>r[k]===0)?'zerado':'registrado'}
const api={brands,local,validModel,noInternal,unpack,pack,schedule,physical,publicPrice,inventory,days,build,canRecord,reportStatus,inWindow,checkStart,checkEnd,formats,campaigns};
root.StudioComercial=api;if(typeof module==='object')module.exports=api;
})(globalThis);
