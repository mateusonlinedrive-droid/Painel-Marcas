import {configured} from '@/lib/auth';
import {page,html,appName,escapeHtml} from '@/lib/web';
export const dynamic='force-dynamic';
export async function GET(request:Request){
 if(!configured())return Response.redirect(new URL('/configurar',request.url));
 const e=new URL(request.url).searchParams.get('erro');
 const errors:Record<string,string>={credenciais:'Não foi possível entrar. Confira seu e-mail e sua senha.',acesso:'Esta conta não foi liberada ou o banco ainda não está configurado. Confira o SQL de liberação de acesso.',origem:'Solicitação inválida. Abra a página novamente.',servico:'Não foi possível conectar ao serviço de login. Tente novamente em instantes.'};
 return html(page(`<h1>${escapeHtml(appName())}</h1><p>Entre com o e-mail e a senha cadastrados no seu projeto Supabase.</p>${e?`<p class="error" role="alert">${escapeHtml(errors[e]||'Não foi possível concluir o acesso.')}</p>`:''}<form method="post" action="/auth/entrar"><label for="email">E-mail<input id="email" name="email" type="email" autocomplete="username" required></label><label for="password">Senha<input id="password" name="password" type="password" autocomplete="current-password" required minlength="8"></label><button type="submit">Entrar</button></form><p class="muted">Acesso restrito às contas autorizadas. Não é uma senha do ChatGPT, Vercel ou do banco: é a senha do usuário criado em Authentication no Supabase.</p>`));
}
