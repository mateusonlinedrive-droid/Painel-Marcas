import {legacyHtml} from '@/lib/legacy-generated';
import {legacyData} from '@/lib/server';
import {getAppUser} from '@/lib/auth';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request:Request){if(!await getAppUser())return Response.redirect(new URL('/entrar',request.url));const data=await legacyData();if(!data)return new Response('Histórico ainda não inicializado. Em Configurações, carregue o pacote de migração inicial.',{status:404});const snapshot='<script>window.DASHBOARD_SNAPSHOT='+JSON.stringify(data).replace(/</g,'\\u003c')+';</script>';return new Response(legacyHtml.replace('<script>\n(()=>{',snapshot+'<script>\n(()=>{'),{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store'}});}
