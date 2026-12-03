import {ui} from '@/lib/ui-generated';
import {appName,escapeHtml,html} from '@/lib/web';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request:Request){
 if(!process.env.DATABASE_URL)return Response.redirect(new URL('/configurar',request.url));
 return html(ui.replaceAll('__APP_NAME__',escapeHtml(appName())));
}
