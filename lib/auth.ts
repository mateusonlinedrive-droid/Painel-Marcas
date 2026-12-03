import 'server-only';
// Public access was explicitly selected by the owner. No Supabase Auth request,
// cookie, header, email allowlist, or app_members lookup is required in this mode.
export function configured(){return !!process.env.DATABASE_URL;}
export class AccessError extends Error{status=403;}
export async function getAppUser(){
 return {userId:'acesso-publico-nao-identificado',email:'',displayName:'Acesso público'};
}
