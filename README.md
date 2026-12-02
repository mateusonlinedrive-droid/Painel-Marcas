# Minha Operação — Vercel + Supabase

Aplicação particular de gestão de marcas, creators, convites, metas, produtos foco, nichos e comissões. Este pacote adapta o projeto existente: preserva a interface e os cálculos e troca a hospedagem, a autenticação e o banco.

- Next.js 16 em Node.js, pronto para Vercel.
- Supabase Auth com e-mail e senha; usuários criados manualmente.
- PostgreSQL do Supabase, por conexão de servidor (transaction pooler).
- Cadastros compartilhados somente entre os UUIDs/e-mails autorizados em `app_members`.
- Nenhuma dependência de conta ChatGPT, Sites, Cloudflare ou do e-mail da Elevate.

## Instalação manual

O guia completo está no arquivo `GUIA-INSTALACAO.md` que acompanha o pacote. Resumo:

1. Crie um projeto Supabase novo.
2. Execute `supabase/01_schema.sql` no SQL Editor.
3. Crie os usuários em Authentication > Users, com e-mail, senha e confirmação.
4. Ajuste seus e-mails e nomes em `supabase/02_liberar_acesso.sql` e execute-o.
5. Suba **o conteúdo desta pasta `projeto`** para um repositório GitHub privado. `package.json` deve ficar na raiz do repositório. Não envie a pasta `dados_privados`.
6. Importe o repositório na sua conta Vercel e configure `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL` e, opcionalmente, `APP_NAME`.
7. Faça o deploy e entre com a senha do usuário criado em Authentication.
8. Em Configurações, carregue o JSON de migração da pasta privada do pacote. Revise e confirme a cópia para **seu** banco. Nenhum dado é enviado antes dessa ação.
9. Na tela Marcas, use + IMPORTAR MARCAS, escolha as marcas e confirme.

Não existe importação automática de todas as marcas. O catálogo ativo começa vazio. O histórico fica separado em `/historico` depois da migração.

## Atualização da fonte

A fonte exclusiva é o Excel do Drive de ID `1HAGJRe3KUJzIz7046Qvt3s7hiYCqdxNy`. A primeira leitura vai no pacote privado. Para atualizar, baixe o XLSX atual dessa fonte e carregue em Configurações > Atualizar fonte XLSX, com confirmação. Isso atualiza a lista disponível, sem alterar marcas já cadastradas ou a planilha.

Não há sincronização automática com Google Drive nesta versão.

## Desenvolvimento opcional

```sh
npm ci
npm test
npm run build
```

Para executar no computador, configure `.env.local` com base em `.env.example`, depois `npm run dev`. A instalação via GitHub/Vercel não exige executar comandos no seu computador.

## Estrutura

- `app/`: páginas, rotas da API, login e logout.
- `lib/domain.mjs`: regras e validações compartilhadas, preservadas da versão anterior.
- `lib/server.ts`: gravações com confirmação, auditoria, revisão e idempotência.
- `lib/database.ts` e `lib/pg-compat.mjs`: conexão PostgreSQL e adaptação transacional das consultas existentes.
- `lib/auth.ts` e `proxy.ts`: Supabase Auth e verificação de autorização.
- `ui/`: interface operacional existente, com nome configurável e configuração inicial manual.
- `legacy/`: interface histórica, alimentada pelo documento de histórico do seu banco.
- `supabase/`: esquema e liberação manual dos usuários.
- `tests/`: regras de domínio, APIs e PostgreSQL local isolado.

## Segurança e integridade

A chave do banco `DATABASE_URL` só existe no servidor. Não use prefixo NEXT_PUBLIC para ela. O backend verifica a sessão com `auth.getUser()` e exige correspondência do UUID e e-mail com um membro ativo. Tabelas estão com RLS e sem permissões diretas de anon/authenticated; o navegador fala apenas com as rotas Next.js.

As gravações usam parâmetros SQL, transações, controle de revisão e chave de operação. Importações repetidas não duplicam marcas. Arquivar preserva os vínculos e a auditoria. Comissões sem venda permanecem sem valor; somente Paga entra no indicador de recebimento. Metas semanais usam segunda-feira a domingo.

Os campos operacionais são editáveis. IDs, proveniência original, revisões e trilha de auditoria são imutáveis para preservar a integridade.

O pool PostgreSQL usa uma conexão por instância, sem prepared statements e sem pipeline, compatível com transaction pooler. A conexão TLS verifica o certificado; se seu ambiente exigir certificado adicional, configure a CA em `DATABASE_SSL_CA`.

## Validação

O build de produção e a verificação TypeScript foram executados localmente. Testes usam PostgreSQL real embarcado (PGlite), sem enviar fixtures a um serviço externo. Cobrem cálculos, autenticação, membros desativados, RLS, CRUD, transações, duplicação, idempotência, concorrência por revisão e preservação de histórico.

O login real do seu projeto Supabase, a conexão do pooler e o deploy na sua conta Vercel só podem ser confirmados depois de você configurar suas contas. Não foram simulados como conexões ativas.
