import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
if(!fs.existsSync(path.join(root,'package.json')))throw new Error('Raiz do projeto inválida.');
// Remove only obsolete application code, never user records or database objects.
for(const target of ['app/auth','app/entrar','lib/auth.ts','lib/auth-errors.ts','proxy.ts','middleware.ts']){
 fs.rmSync(path.join(root,target),{recursive:true,force:true});
}
console.log('Código antigo de login removido. Nenhum dado do banco foi alterado.');
