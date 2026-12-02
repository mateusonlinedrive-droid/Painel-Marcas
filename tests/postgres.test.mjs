import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {build} from 'esbuild';
import {createDatabase} from '../lib/pg-compat.mjs';
const pg=new PGlite();
await pg.exec('CREATE SCHEMA auth; CREATE TABLE auth.users(id uuid primary key,email text); CREATE ROLE anon; CREATE ROLE authenticated;');
await pg.exec(fs.readFileSync('supabase/01_schema.sql','utf8'));
async function unsafe(target,query,params){const result=await target.query(query,params);const rows=result.rows;Object.defineProperty(rows,'count',{value:result.affectedRows||0});return rows;}
const sql={unsafe:(q,p)=>unsafe(pg,q,p),begin:fn=>pg.transaction(tx=>fn({unsafe:(q,p)=>unsafe(tx,q,p)}))};
globalThis.__testDB=createDatabase(sql);
globalThis.__testUser={email:'teste-local@example.test',userId:'local-only',displayName:'Teste local'};
fs.mkdirSync('.test-runtime',{recursive:true});
await build({entryPoints:['lib/server.ts'],outfile:'.test-runtime/server-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[{name:'isolated-postgres-fixtures',setup(b){b.onResolve({filter:/^\.\/database$/},()=>({path:'database',namespace:'local'}));b.onResolve({filter:/^\.\/auth$/},()=>({path:'auth',namespace:'local'}));b.onLoad({filter:/.*/,namespace:'local'},a=>({contents:a.path==='database'?'export const database=()=>globalThis.__testDB;':'export async function getAppUser(){return globalThis.__testUser;}'}));}}]});
const {handle,legacyData}=await import('../.test-runtime/server-test.mjs');
let assertions=0;async function request(path,body,expected=200,extra={}){const req=new Request('https://example.test/api/'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...extra},body:body?JSON.stringify(body):undefined}),res=await handle(req,path),data=await res.json();assert.equal(res.status,expected,JSON.stringify(data));assertions++;return data;}
const source={sourceId:'1HAGJRe3KUJzIz7046Qvt3s7hiYCqdxNy',sourceName:'fixture-local.xlsx',tab:'Empresas e Regras',headers:['Empresa'],brands:Array.from({length:98},(_,i)=>({sourceKey:'fixture:'+i,name:'Marca de teste origem '+i,sourceFields:{Empresa:'Marca de teste origem '+i}}))},legacy={spreadsheetId:'17yWdck4y_NqXVpPivm4K7tohFuyAk23vi8WScCzSlzY',sheets:[{name:'Empresas e Regras',values:[[],[],[],['Empresa'],...Array.from({length:98},(_,i)=>['Marca histórica de teste '+i])]},...Array.from({length:5},()=>({name:'Histórico de teste',values:[]}))]};
await request('bootstrap',{confirmed:true,cleanupApproved:true,catalogue:source,legacy});let state=await request('state');assert.equal(state.records.length,0);assert.equal(state.catalogue.brands.length,98);assert.equal(state.legacy.companies,98);assertions+=3;
globalThis.__testUser=null;await request('state',undefined,401);await request('bootstrap',undefined,401);await request('bootstrap',{confirmed:true,cleanupApproved:true,catalogue:source,legacy},401);await request('mutate',{confirmed:true,operationId:crypto.randomUUID(),type:'niche',action:'save',values:{name:'Unauthorized'}},401);globalThis.__testUser={email:'teste-local@example.test',userId:'local-only',displayName:'Teste local'};
async function save(type,values,more={}){const body={type,values,action:'save',confirmed:true,operationId:crypto.randomUUID(),...more};const result=await request('mutate',body);return {body,result};}
await request('mutate',{type:'niche',values:{name:'Sem confirmação'},action:'save',operationId:crypto.randomUUID()},400);
const niche=await save('niche',{name:'Nicho de teste'}),brand=await save('brand',{name:'Marca de teste',status:'Ativo',nicheId:niche.result.id}),creator=await save('creator',{name:'Creator de teste',handle:'@test.local',status:'Ativo',nicheId:niche.result.id});
const product=await save('product',{name:'Produto de teste',brandId:brand.result.id,nicheId:niche.result.id,creatorId:creator.result.id,status:'Ativo',priority:'Alta',date:'2026-12-02'});
const invite=await save('invite',{name:'Lote de teste',brandId:brand.result.id,productId:product.result.id,creatorId:creator.result.id,date:'2026-12-02',quantity:22,status:'Enviado',externalId:'local-invite-1'});
const repeated=await request('mutate',invite.body);assert.equal(repeated.repeated,true);assertions++;
await request('mutate',{...invite.body,operationId:crypto.randomUUID()},409);
await request('mutate',{...invite.body,operationId:crypto.randomUUID(),values:{...invite.body.values,brandId:'missing'}},400);
await request('mutate',{...invite.body,operationId:crypto.randomUUID()},403,{Origin:'https://another.test'});
const com=await save('commission',{name:'Comissão de teste',brandId:brand.result.id,productId:product.result.id,rate:12.5,sale:100,date:'2026-12-02',status:'Pendente'});state=await request('state');assert.equal(state.records.find(x=>x.id===com.result.id).values.amountCents,1250);assertions++;
const goal=await save('goal',{name:'Meta de teste',date:'2026-12-02',periodType:'Diária',target:30});
await save('goal',{name:'Meta de teste',date:'2026-12-02',periodType:'Diária',target:40},{id:goal.result.id,revision:1});
await request('mutate',{type:'goal',id:goal.result.id,revision:1,values:goal.body.values,action:'save',confirmed:true,operationId:crypto.randomUUID()},409);
state=await request('state');assert(state.audit.some(a=>a.record_id===goal.result.id&&a.changes.some(c=>c.field==='target'&&c.before===30&&c.after===40)));assertions++;
await request('mutate',{type:'brand',id:brand.result.id,revision:1,action:'archive',confirmed:true,operationId:crypto.randomUUID()});state=await request('state');assert(state.records.some(r=>r.id===com.result.id));assert(state.records.some(r=>r.id===invite.result.id));assertions+=2;
await request('mutate',{type:'product',action:'save',confirmed:true,operationId:crypto.randomUUID(),values:{name:'Outro produto',brandId:brand.result.id,status:'Ativo',priority:'Normal',date:'2026-12-02'}},400);
await request('mutate',{type:'brand',id:brand.result.id,revision:2,action:'restore',confirmed:true,operationId:crypto.randomUUID()});
const keys=source.brands.slice(0,2).map(x=>x.sourceKey);let imported=await request('import',{keys,sourceRevision:1,confirmed:true,operationId:crypto.randomUUID()});assert.equal(imported.imported,2);let ignored=await request('import',{keys,sourceRevision:1,confirmed:true,operationId:crypto.randomUUID()});assert.equal(ignored.imported,0);assert.equal(ignored.ignored,2);assertions+=3;
await request('source',{catalogue:{...source,sourceId:'wrong'},revision:1,confirmed:true,operationId:crypto.randomUUID()},400);
await request('source',{catalogue:source,revision:1,confirmed:true,operationId:crypto.randomUUID()});await request('source',{catalogue:source,revision:1,confirmed:true,operationId:crypto.randomUUID()},409);
assert.equal((await legacyData()).sheets.length,6);assertions++;
const final=await request('state');assert.equal(final.records.filter(r=>r.type==='invite').length,1);assertions++;
// Acesso direto às tabelas via Data API fica negado, mesmo com uma sessão autenticada.
for(const role of ['anon','authenticated']){
 await pg.exec('SET ROLE '+role);
 for(const query of ['SELECT * FROM records',"INSERT INTO records(id,type,data,created_at,updated_at) VALUES ('forbidden','brand','{}',now(),now())","UPDATE records SET archived=1",'DELETE FROM records']){
 let denied=false;try{await pg.exec(query);}catch(e){denied=e.code==='42501';}assert(denied,role+': '+query);assertions++;
 }
 await pg.exec('RESET ROLE');
}
const importSource=source.brands[0];assert(final.records.some(r=>r.type==='brand'&&r.values.provenance.sourceKey===importSource.sourceKey));assertions++;
// A autorização real usa getUser + UUID/e-mail autorizado, nunca o conteúdo do cookie.
process.env.SUPABASE_URL='https://fixture.invalid';process.env.SUPABASE_PUBLISHABLE_KEY='fixture';process.env.DATABASE_URL='postgres://fixture@invalid/test';
await build({entryPoints:['lib/auth.ts'],outfile:'.test-runtime/auth-test.mjs',bundle:true,platform:'node',format:'esm',plugins:[{name:'isolated-auth-fixtures',setup(b){
 b.onResolve({filter:/^server-only$/},()=>({path:'empty',namespace:'auth-fixture'}));
 b.onResolve({filter:/^@supabase\/ssr$/},()=>({path:'supabase',namespace:'auth-fixture'}));
 b.onResolve({filter:/^next\/headers$/},()=>({path:'headers',namespace:'auth-fixture'}));
 b.onResolve({filter:/^\.\/database$/},()=>({path:'database',namespace:'auth-fixture'}));
 b.onLoad({filter:/.*/,namespace:'auth-fixture'},a=>({contents:({empty:'',supabase:'export const createServerClient=()=>({auth:{getUser:async()=>globalThis.__fakeAuth}});',headers:'export const cookies=async()=>({getAll:()=>[{name:"forged-cookie",value:"forged"}],set(){}});',database:'export const database=()=>globalThis.__testDB;'})[a.path]}));
}}]});
const {getAppUser}=await import('../.test-runtime/auth-test.mjs');
const uid='11111111-1111-4111-8111-111111111111';
await pg.query('INSERT INTO auth.users(id,email) VALUES ($1,$2)',[uid,'owner@example.test']);
await pg.query('INSERT INTO app_members(user_id,email,display_name,active) VALUES ($1,$2,$3,1)',[uid,'owner@example.test','Pessoa autorizada']);
globalThis.__fakeAuth={data:{user:null},error:{message:'invalid cookie'}};assert.equal(await getAppUser(),null);assertions++;
globalThis.__fakeAuth={data:{user:{id:uid,email:'owner@example.test',email_confirmed_at:'2026-12-02'}},error:null};assert.equal((await getAppUser()).displayName,'Pessoa autorizada');assertions++;
globalThis.__fakeAuth={data:{user:{id:uid,email:'another@example.test',email_confirmed_at:'2026-12-02'}},error:null};await assert.rejects(()=>getAppUser(),e=>e.status===403);assertions++;
globalThis.__fakeAuth={data:{user:{id:uid,email:'owner@example.test',email_confirmed_at:null}},error:null};assert.equal(await getAppUser(),null);assertions++;
await pg.query('UPDATE app_members SET active=0 WHERE user_id=$1',[uid]);
globalThis.__fakeAuth={data:{user:{id:uid,email:'owner@example.test',email_confirmed_at:'2026-12-02'}},error:null};await assert.rejects(()=>getAppUser(),e=>e.status===403);assertions++;
console.log('PASS:',assertions,'validações em PostgreSQL local (PGlite), incluindo RLS, API, transações, duplicação e auditoria.');
await pg.close();
