import {supabaseServer,getAppUser,configured} from '@/lib/auth';
import {sameOrigin} from '@/lib/web';
import {logAccessFailure} from '@/lib/auth-errors';
export const runtime='nodejs';
export async function POST(request:Request){
 const redirect=(reason:string)=>Response.redirect(new URL('/entrar?erro='+reason,request.url),303);
 if(!sameOrigin(request))return redirect('origem');if(!configured())return Response.redirect(new URL('/configurar',request.url),303);
 const form=await request.formData(),email=String(form.get('email')||'').trim(),password=String(form.get('password')||'');
 if(email.length>320||password.length>1024||!email||!password)return redirect('credenciais');
 try{
  const auth=await supabaseServer();
  const {error}=await auth.auth.signInWithPassword({email,password});
  if(error)return redirect(error.code==='email_not_confirmed'?'email_pendente':error.code==='invalid_credentials'?'credenciais':'servico');
  try{if(!await getAppUser()){await auth.auth.signOut();return redirect('sessao');}}
  catch(error){const reason=logAccessFailure(error,'login');try{await auth.auth.signOut();}catch{}return redirect(reason);}
  return Response.redirect(new URL('/',request.url),303);
 }catch{console.error('login-service-failed',{code:'AUTH_SERVICE_UNAVAILABLE'});return redirect('servico');}
}
