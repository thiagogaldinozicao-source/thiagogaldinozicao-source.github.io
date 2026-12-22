/* Prepare only a new local rules file. No Firebase deploy, network, or permission changes. */
const fs=require('node:fs');const path=require('node:path');
const old="function dateKey(key, suffix) { return key.matches('2026-(11-(1[2-9]|2[0-9]|30)|12-(0[1-9]|[12][0-9]|3[01]))' + suffix); }";
const next="function dateKey(key, suffix) { return key.matches('(2026-(11-(1[2-9]|2[0-9]|30)|12-(0[1-9]|[12][0-9]|3[01]))|2027-(01-(0[1-9]|[12][0-9]|3[01])|02-(0[1-9]|1[0-9]|2[0-8])))' + suffix); }";
function prepare(input){if(typeof input!=='string'||input.split(old).length!==2)throw Error('As regras de origem diferem da versão auditada. Não altere automaticamente.');return input.replace(old,next)}
module.exports={prepare,old,next};
if(require.main===module){const [a,b]=process.argv.slice(2);if(!a||!b||path.resolve(a)===path.resolve(b)||fs.existsSync(b))throw Error('Use origem e novo arquivo de destino inexistente.');fs.writeFileSync(b,prepare(fs.readFileSync(a,'utf8')),{flag:'wx'});console.log('Candidato local criado; nenhuma regra publicada.')}
