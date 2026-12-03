// Only fixed, non-sensitive codes are rendered or logged. Never log a database URL,
// provider response body, password, raw error message or token.
export function classifyAccessFailure(error:unknown){
 const codes:string[]=[];let item:any=error;
 for(let depth=0;item&&depth<5;depth++,item=item.cause){if(item.status===403)return {reason:'acesso',code:'MEMBER_NOT_ALLOWED'};if(typeof item.code==='string')codes.push(item.code);}
 const known:Record<string,string>={
  '28P01':'senha_banco','28000':'senha_banco','42P01':'tabelas','42501':'permissao_banco',
  SELF_SIGNED_CERT_IN_CHAIN:'certificado',DEPTH_ZERO_SELF_SIGNED_CERT:'certificado',
  UNABLE_TO_VERIFY_LEAF_SIGNATURE:'certificado',UNABLE_TO_GET_ISSUER_CERT_LOCALLY:'certificado',
  CERT_HAS_EXPIRED:'certificado',ERR_TLS_CERT_ALTNAME_INVALID:'certificado',
  CONNECT_TIMEOUT:'conexao_banco',CONNECTION_CLOSED:'conexao_banco',CONNECTION_ENDED:'conexao_banco',
  ECONNREFUSED:'conexao_banco',ENOTFOUND:'conexao_banco',ETIMEDOUT:'conexao_banco',EAI_AGAIN:'conexao_banco',
  '3D000':'conexao_banco','53300':'conexao_banco','57P03':'conexao_banco'
 };
 const code=codes.find(c=>Object.hasOwn(known,c));
 return code?{reason:known[code],code}:{reason:'banco',code:'UNCLASSIFIED'};
}
export function logAccessFailure(error:unknown,stage:string){const info=classifyAccessFailure(error);console.error('access-verification-failed',{stage,code:info.code,reason:info.reason});return info.reason;}
