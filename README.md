# Painel de gestão — acesso público, sem login

O proprietário escolheu explicitamente acesso livre para qualquer pessoa com o link.

Esta versão não exige usuário Supabase, senha do painel, cookie ou autorização em app_members. Qualquer visitante pode consultar, cadastrar, editar, importar, arquivar e exportar dados. A auditoria identifica as ações como `acesso-publico-nao-identificado`; não identifica pessoas individualmente.

As confirmações das alterações, as validações, o controle de revisão, as transações e a proteção contra duplicidades continuam ativos. As tabelas e os históricos existentes são preservados. A credencial DATABASE_URL fica no servidor; as permissões diretas das tabelas não são liberadas ao navegador.

## Instalar a atualização manualmente

1. Extraia Atualizacao-Painel-Sem-Login.zip.
2. No GitHub Desktop, abra Painel-Marcas e use Repository > Show in Explorer.
3. Copie o conteúdo do ZIP para a raiz do repositório, junto de package.json. Mescle as pastas e substitua os arquivos correspondentes.
4. Faça Commit to main e depois Push origin.
5. Aguarde o deploy novo na Vercel ficar Ready e abra-o pelo botão Visit.

O aplicativo passa a abrir sem o formulário de login. Se a própria Vercel apresentar uma tela de proteção, confira Deployment Protection no projeto: ela é independente do login que foi removido do aplicativo. Para o acesso livre escolhido, a URL de produção também precisa estar liberada nessa configuração.

## Conexão do banco

Remover o login não corrige uma senha de banco recusada. DATABASE_URL deve conter a conexão correta do Transaction pooler. O erro 28P01 indica rejeição da senha enviada ao PostgreSQL. Corrija essa credencial no seu painel da Vercel e faça Redeploy para carregar e salvar dados.

DATABASE_SSL_CA continua sendo usada quando necessária para a validação TLS. APP_NAME continua personalizando o nome do painel. SUPABASE_URL e SUPABASE_PUBLISHABLE_KEY não são mais usadas pelo acesso nesta versão.

Nenhuma senha, string real de conexão ou dado privado faz parte deste pacote de atualização. Nenhum dado ou tabela é apagado por este ajuste.

## Validação

Build Next.js e TypeScript aprovados. Testes de modo público e 58 verificações das APIs com PostgreSQL local passaram, junto aos testes de domínio. Os testes conferem acesso sem credencial de login, identificação anônima na auditoria, confirmações obrigatórias, origem de gravações, transações, duplicação, arquivamento e restrições de acesso direto às tabelas.

Não houve acesso à conta Vercel do usuário nem modificação no Supabase hospedado. O deploy e a correção de DATABASE_URL são feitos manualmente pelo proprietário.
