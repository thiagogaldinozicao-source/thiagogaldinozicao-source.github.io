/* Compact daily product selection, synchronized through the existing notes record. */
(function(root){'use strict';
const prefix='\n[[STUDIO_ROTEIRO_V1 ',suffix=' ]]';
function split(note){const text=String(note||''),at=text.lastIndexOf(prefix);if(at<0||!text.endsWith(suffix))return {text,pin:null};try{const pin=JSON.parse(decodeURIComponent(text.slice(at+prefix.length,-suffix.length)));if(pin.v!==1||!Array.isArray(pin.units)||pin.units.length!==3||!pin.units.every(x=>x===null||x&&typeof x.modelo==='string'&&typeof x.tipo==='string'))return {text,pin:null};return {text:text.slice(0,at),pin}}catch{return {text,pin:null}}}
function compact(x){if(!x)return null;const out={};for(const key of ['tipo','modelo','cap','cond','cor','i'])if(x[key]!=null)out[key]=String(x[key]).slice(0,100);return out}
function pin(selection){return {v:1,units:[selection.a,selection.b,selection.third].map(compact)}}
function join(text,value){const result=String(text||'')+(value?prefix+encodeURIComponent(JSON.stringify(value))+suffix:'');if(result.length>4000)throw Error('As anotações deste dia estão cheias. Guarde uma cópia e reduza o texto antes de marcar. Nenhuma marcação foi alterada.');return result}
function key(x){return JSON.stringify(compact(x))}
function selection(value,items,pools){if(!value)return null;const units=value.units.map(x=>x?(items.find(row=>key(row)===key(x))||{...x,q:1,preco:0,obs:'Produto do roteiro salvo; confirmar disponibilidade e condição atuais.'}):null);return {pools,keys:[],a:units[0],b:units[1],third:units[2]}}
root.StudioRoteiro={split,pin,join,selection};
})(typeof window!=='undefined'?window:globalThis);
