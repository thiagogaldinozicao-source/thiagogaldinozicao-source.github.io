/* Prepare a copy of the existing regression suite; update only the old outside-range example. */
const fs=require('node:fs'),path=require('node:path');
const [src,dst]=process.argv.slice(2);
if(!src||!dst||path.resolve(src)===path.resolve(dst)||fs.existsSync(dst))throw Error('Use arquivo original e destino novo.');
const input=fs.readFileSync(src,'utf8'),old="assertFails(write(db('isis'),'notes~2027-01-01',entry('isis','notes','2027-01-01')))",next="assertFails(write(db('isis'),'notes~2027-03-01',entry('isis','notes','2027-03-01')))";
if(input.split(old).length!==2)throw Error('Fixture original mudou; revise antes de aplicar.');
fs.writeFileSync(dst,input.replace(old,next)+'\n'+fs.readFileSync(path.join(__dirname,'horizon-rules.test.cjs'),'utf8'),{flag:'wx'});
