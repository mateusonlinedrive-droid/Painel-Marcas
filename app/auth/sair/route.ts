import {supabaseServer} from '@/lib/auth';
import {sameOrigin} from '@/lib/web';
export async function POST(request:Request){if(!sameOrigin(request))return new Response('Origem inválida.',{status:403});const auth=await supabaseServer();await auth.auth.signOut();return Response.redirect(new URL('/entrar',request.url),303);}
