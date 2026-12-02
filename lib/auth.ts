import 'server-only';
import {createServerClient} from '@supabase/ssr';
import {cookies} from 'next/headers';
import {database} from './database';
export function configured(){return !!(process.env.SUPABASE_URL&&process.env.SUPABASE_PUBLISHABLE_KEY&&process.env.DATABASE_URL);}
export async function supabaseServer(){
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_PUBLISHABLE_KEY)throw new Error('Configure as variáveis do Supabase.');
 const jar=await cookies();
 return createServerClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{cookies:{getAll:()=>jar.getAll(),setAll:(items)=>{for(const {name,value,options} of items)jar.set(name,value,options);}}});
}
export class AccessError extends Error{status=403;}
export async function getAppUser(){
 if(!configured())return null;
 const supabase=await supabaseServer();
 // getUser revalidates with Supabase Auth. Cookie contents alone never authorize a request.
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user||!user.email||!user.email_confirmed_at)return null;
 const member=await database().prepare('SELECT user_id,email,display_name FROM app_members WHERE user_id=? AND lower(email)=? AND active=1').bind(user.id,user.email.toLowerCase()).first();
 if(!member)throw new AccessError('Sua conta não foi autorizada. Confira o arquivo SQL de liberação de acesso.');
 return {userId:user.id,email:user.email,displayName:member.display_name||user.email};
}
