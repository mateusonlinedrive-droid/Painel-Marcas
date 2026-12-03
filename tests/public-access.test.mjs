import assert from 'node:assert/strict';
import {build} from 'esbuild';
import fs from 'node:fs';
fs.mkdirSync('.test-runtime',{recursive:true});
const plugin={name:'isolated-health',setup(b){
 b.onResolve({filter:/^(?:@\/lib\/database|server-only)$/},a=>({path:a.path,namespace:'test'}));
 b.onLoad({filter:/.*/,namespace:'test'},a=>({contents:a.path==='server-only'?'':'export const database=()=>globalThis.__healthDB;'}));
}};
await build({entryPoints:['app/api/health/route.ts'],outfile:'.test-runtime/health.mjs',bundle:true,platform:'node',format:'esm',plugins:[plugin]});
const {GET}=await import('../.test-runtime/health.mjs');
delete process.env.DATABASE_URL;
let response=await GET();let result=await response.json();assert.equal(result.configured,false);assert.equal(result.connected,false);
process.env.DATABASE_URL='postgresql://placeholder.invalid/test';
let queries=[];
globalThis.__healthDB={prepare(query){queries.push(query);return {first:async()=>({ok:1}),all:async()=>({results:[]})};}};
result=await (await GET()).json();assert.equal(result.connected,true);assert.equal(result.schemaReady,true);assert.equal(queries.length,5);
const savedLog=console.error;console.error=()=>{};
try{
 globalThis.__healthDB={prepare(){throw Object.assign(new Error('sensitive-password-must-never-appear'),{code:'28P01'});}};
 result=await (await GET()).json();assert.equal(result.connected,false);assert.equal(result.code,'28P01');assert(!JSON.stringify(result).includes('sensitive-password'));
 globalThis.__healthDB={prepare(query){return {first:async()=>({ok:1}),all:async()=>{throw Object.assign(new Error('missing table'),{code:'42P01'});}};}};
 result=await (await GET()).json();assert.equal(result.connected,true);assert.equal(result.schemaReady,false);assert.equal(result.code,'42P01');
}finally{console.error=savedLog;}
for(const old of ['lib/auth.ts','lib/auth-errors.ts','app/auth','app/entrar','proxy.ts','middleware.ts'])assert(!fs.existsSync(old),old);
const pkg=JSON.parse(fs.readFileSync('package.json','utf8'));
assert(!Object.keys(pkg.dependencies).some(x=>x.startsWith('@supabase/')));
assert(!fs.readFileSync('lib/server.ts','utf8').includes('getAppUser'));
assert(!fs.readFileSync('supabase/01_schema.sql','utf8').includes('app_members'));
assert(!fs.readFileSync('ui/index.html','utf8').includes('Sair da conta'));
console.log('PASS: autenticação removida e diagnóstico de banco sem exposição de credenciais.');
