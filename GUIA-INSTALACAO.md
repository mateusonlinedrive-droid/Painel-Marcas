# PainelMarcas — somente banco

Versão 2.1.0. O aplicativo não tem login, sessão, cookies de autenticação nem dependência de Supabase Auth. Qualquer visitante pode consultar e modificar os dados. A auditoria registra as ações como acesso público não identificado.

## Atualizar seu GitHub e Vercel

1. Extraia este ZIP. Os arquivos `package.json` e a pasta `app` devem ficar na raiz do repositório Painel-Marcas.
2. No GitHub Desktop, abra Painel-Marcas e escolha Repository > Show in Explorer.
3. Copie todo o conteúdo extraído para essa pasta, mesclando pastas e substituindo os arquivos existentes. Não copie uma pasta externa envolvendo o projeto.
4. Faça Commit e Push origin. A Vercel fará o novo deploy. Se necessário, use Redeploy.
5. Abra o site e clique em **Testar banco**. Não haverá tela de login do aplicativo.

O script `prebuild` remove automaticamente os arquivos antigos de autenticação antes de compilar, inclusive se ainda existirem no repositório após a atualização. Ele remove somente código antigo, sem executar SQL ou apagar registros.

## Variáveis na Vercel

| Variável | Uso |
| --- | --- |
| DATABASE_URL | Obrigatória. URI do Transaction pooler do seu Supabase, com o usuário e a senha do banco. |
| DATABASE_SSL_CA | Certificado CA, quando necessário para validar TLS. Preserve o que já configurou. |
| APP_NAME | Opcional. Nome exibido no painel. |

Não são necessárias SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, usuários em Authentication ou liberações na tabela app_members. Variáveis antigas podem ser removidas se este for o único aplicativo que as usa. Nunca publique DATABASE_URL ou certificados com chaves privadas no GitHub, no chat ou em variáveis NEXT_PUBLIC_.

**28P01** significa que o banco recusou a senha da conexão. Retirar o login do aplicativo não resolve essa credencial. Corrija DATABASE_URL e faça Redeploy. Não use a senha da Vercel, do e-mail ou do usuário Authentication como senha do banco.

As credenciais permanecem no servidor da Vercel. O navegador chama a API pública do painel. A conexão PostgreSQL continua validando certificados TLS.

## Banco existente

Esta atualização de código não limpa o banco nem exige refazer migrações. Não execute novamente a migração inicial se já carregou seus dados. A tabela app_members existente pode permanecer sem uso.

Para um banco novo e vazio, execute `supabase/01_schema.sql` no SQL Editor. Depois, em Configurações no painel, use seu arquivo privado `migracao-inicial.json`, obtido no pacote anterior. Este ZIP contém código, sem os dados privados das planilhas. Nenhuma planilha de origem é alterada.

## Verificação

`npm ci`, `npm test` e `npm run build`. A compilação remove arquivos obsoletos de login e gera a interface a partir de `ui/` e `legacy/`.

A página `/api/health` verifica uma conexão real e a presença das tabelas. Não exibe senha nem conteúdo dos registros. Uma eventual tela de autenticação da própria plataforma Vercel pertence a Deployment Protection e é independente deste aplicativo.
