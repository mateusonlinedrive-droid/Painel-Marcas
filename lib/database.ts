import 'server-only';
import postgres from 'postgres';
import {createDatabase} from './pg-compat.mjs';
let client:ReturnType<typeof postgres>|undefined;
export function database(){
 if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL não configurada.');
 if(!client){const ca=process.env.DATABASE_SSL_CA?.replace(/\\n/g,'\n');client=postgres(process.env.DATABASE_URL,{max:1,max_pipeline:1,prepare:false,ssl:{rejectUnauthorized:true,...(ca?{ca}:{})},idle_timeout:20,connect_timeout:15});}
 return createDatabase(client);
}
