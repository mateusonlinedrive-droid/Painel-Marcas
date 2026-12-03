import {ui} from '@/lib/ui-generated';
import {logAccessFailure} from '@/lib/auth-errors';
import {configured,getAppUser} from '@/lib/auth';
import {appName,escapeHtml,html} from '@/lib/web';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request:Request){
 if(!configured())return Response.redirect(new URL('/configurar',request.url));
 try{if(!await getAppUser())return Response.redirect(new URL('/entrar',request.url));}catch(error){return Response.redirect(new URL('/entrar?erro='+logAccessFailure(error,'dashboard'),request.url));}
 return html(ui.replaceAll('__APP_NAME__',escapeHtml(appName())));
}
