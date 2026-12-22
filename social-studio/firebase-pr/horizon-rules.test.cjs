/* Append to the original isolated rule suite; run only in a demo emulator. */
test('jan-fev allow valid notes for existing authorized editor, preserve old notes',async()=>{
 await assertSucceeds(write(db('isis'),'notes~2026-12-31',entry('isis','notes','2026-12-31','historico')));
 await assertSucceeds(write(db('isis'),'notes~2027-01-01',entry('isis','notes','2027-01-01','plano')));
 await assertSucceeds(write(db('karina'),'notes~2027-02-28',entry('karina','notes','2027-02-28','estoque')));
 assert.equal((await getDoc(reference(db('karina'),'notes~2026-12-31'))).data().value,'historico');
});
test('jan-fev reject invalid dates and beyond horizon, anonymous remains denied',async()=>{
 for(const d of ['2027-02-29','2027-01-32','2027-03-01','2026-11-10'])await assertFails(write(db('isis'),'notes~'+d,entry('isis','notes',d,'nao')));
 await assertFails(write(db('stranger'),'notes~2027-01-01',entry('stranger','notes','2027-01-01','nao')));
 await assertFails(write(env.unauthenticatedContext().firestore(),'notes~2027-01-01',entry('isis','notes','2027-01-01','nao')));
});
test('new dates preserve done, checks, overrides and metrics suffix guards',async()=>{
 const database=db('isis');
 for(const [sec,key,value] of [['done','2027-02-28-story',1],['checks','2027-02-28-prep-0',true],['overrides','2027-01-01:p0','teste'],['metrics','2027-02-28|directs','0']])await assertSucceeds(write(database,sec+'~'+key,entry('isis',sec,key,value)));
 for(const [sec,key,value] of [['done','2027-03-01-story',1],['checks','2027-01-01-prep-9',true],['overrides','2027-01-01:p9','teste'],['metrics','2027-02-28|foo','0']])await assertFails(write(database,sec+'~'+key,entry('isis',sec,key,value)));
});
test('new date still requires exact actor and immutable history',async()=>{
 await assertFails(write(db('isis'),'notes~2027-01-03',entry('karina','notes','2027-01-03','forjado')));
 await assertSucceeds(write(db('isis'),'notes~2027-01-03',entry('isis','notes','2027-01-03','original')));
 await assertFails(write(db('isis'),'notes~2027-01-03',entry('isis','notes','2027-01-03','sobrescreve',1)));
 await assertFails(deleteDoc(reference(db('isis'),'notes~2027-01-03')));
});
