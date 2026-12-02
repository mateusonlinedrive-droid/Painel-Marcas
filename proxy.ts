import {createServerClient} from '@supabase/ssr';
import {NextRequest,NextResponse} from 'next/server';
export async function proxy(request:NextRequest){
 let response=NextResponse.next({request});
 if(!process.env.SUPABASE_URL||!process.env.SUPABASE_PUBLISHABLE_KEY)return response;
 const supabase=createServerClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{cookies:{
  getAll:()=>request.cookies.getAll(),
  setAll(items,cacheHeaders){for(const {name,value} of items)request.cookies.set(name,value);response=NextResponse.next({request});for(const {name,value,options} of items)response.cookies.set(name,value,options);for(const [name,value] of Object.entries(cacheHeaders||{}))response.headers.set(name,String(value));}
 }});
 await supabase.auth.getUser();
 response.headers.set('Cache-Control','private, no-store');
 return response;
}
export const config={matcher:['/','/api/:path*','/historico','/entrar','/auth/:path*']};
