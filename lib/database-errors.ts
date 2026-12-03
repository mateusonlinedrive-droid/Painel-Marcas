export function databaseDiagnostic(error:unknown){
 const reasons:Record<string,string>={
 '28P01':'O banco recusou a senha de DATABASE_URL. Confira a senha atual do banco e sua codificação na URI do Transaction pooler.',
 '28000':'O banco recusou a credencial da conexão. Confira o usuário e a senha do Transaction pooler.',
 '42P01':'A conexão funciona, mas faltam tabelas. Execute o SQL de instalação no banco correto.',
 '42501':'A conexão não tem permissão para consultar as tabelas.',
 SELF_SIGNED_CERT_IN_CHAIN:'Falha de certificado TLS. Configure DATABASE_SSL_CA com a CA do seu Supabase.',
 DEPTH_ZERO_SELF_SIGNED_CERT:'Falha de certificado TLS. Confira DATABASE_SSL_CA.',
 UNABLE_TO_VERIFY_LEAF_SIGNATURE:'Não foi possível validar a cadeia do certificado. Confira DATABASE_SSL_CA.',
 UNABLE_TO_GET_ISSUER_CERT_LOCALLY:'Certificado emissor não encontrado. Confira DATABASE_SSL_CA.',
 ERR_TLS_CERT_ALTNAME_INVALID:'O certificado não corresponde ao host. Confira o host do Transaction pooler.',
 CERT_HAS_EXPIRED:'O certificado da conexão expirou. Confira a CA atual no Supabase.',
 ENOTFOUND:'O endereço do banco não foi encontrado. Confira o host em DATABASE_URL.',
 ECONNREFUSED:'O banco recusou a conexão. Confira host e porta.',
 CONNECT_TIMEOUT:'A conexão com o banco excedeu o tempo de espera.',
 ETIMEDOUT:'A conexão com o banco excedeu o tempo de espera.',
 '3D000':'O banco informado na conexão não existe.'
 };
 let e:any=error;for(let n=0;e&&n<5;n++,e=e.cause)if(typeof e.code==='string'&&Object.hasOwn(reasons,e.code))return {code:e.code,message:reasons[e.code]};
 return {code:'DATABASE_ERROR',message:'Não foi possível consultar o banco. Confira DATABASE_URL e as configurações do Supabase.'};
}
