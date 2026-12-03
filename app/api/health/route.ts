import {database} from '@/lib/database';
import {databaseDiagnostic} from '@/lib/database-errors';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export const maxDuration=30;
export async function GET(){
 const headers={'Cache-Control':'no-store'};let connected=false;
 if(!process.env.DATABASE_URL)return Response.json({configured:false,connected:false,schemaReady:false,code:'DATABASE_URL_MISSING',message:'Adicione DATABASE_URL na Vercel e faça Redeploy.'},{headers});
 try{
 const db=database();await db.prepare('SELECT 1 AS ok').first();connected=true;
 await db.prepare('SELECT id FROM records LIMIT 0').all();await db.prepare('SELECT id FROM audit LIMIT 0').all();await db.prepare('SELECT id FROM operations LIMIT 0').all();await db.prepare('SELECT key FROM documents LIMIT 0').all();
 return Response.json({configured:true,connected:true,schemaReady:true,message:'Banco conectado e tabelas disponíveis. Nenhum login de aplicativo é necessário.'},{headers});
 }catch(error){const info=databaseDiagnostic(error);console.error('database-check-failed',{code:info.code});return Response.json({configured:true,connected,schemaReady:false,...info},{headers});}
}
