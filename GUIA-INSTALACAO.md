# Instalação manual — sua Vercel e seu Supabase

Este guia não exige terminal. Você usará os painéis do Supabase, GitHub e Vercel no navegador. Todas as contas e os dados de conexão serão seus.

## 1. Extraia o pacote

Você encontrará:

- `projeto/`: código que será enviado ao GitHub.
- `dados_privados/`: JSON com a fonte auditada e o histórico. Essa pasta NÃO vai ao GitHub.
- Este guia.

O arquivo `package.json` deve ficar na raiz do repositório GitHub. Portanto, envie **o conteúdo de projeto**, sem criar uma pasta adicional envolvendo os arquivos.

## 2. Crie o Supabase

Entre em https://supabase.com/dashboard com seu e-mail pessoal.

1. Clique em New project.
2. Escolha sua organização pessoal e o nome do projeto.
3. Crie e guarde a senha do banco. Ela é diferente da sua senha de acesso ao Supabase e da futura senha de login do painel.
4. Escolha a região desejada e aguarde a criação.

Use um projeto novo, dedicado ao painel. A instalação não precisa acessar nem alterar as planilhas do Drive.

## 3. Crie as tabelas

No Supabase, abra **SQL Editor > New query**.

1. Abra `projeto/supabase/01_schema.sql` no computador.
2. Copie todo o conteúdo, cole no SQL Editor e clique em Run.
3. Espere a mensagem de sucesso.

O script cria cinco tabelas: `app_members`, `records`, `audit`, `operations` e `documents`. Ele também bloqueia consultas e alterações diretas pelo navegador. Nenhuma marca é cadastrada nessa etapa.

## 4. Crie os logins

Abra **Authentication > Users**.

1. Em Add user, escolha Create user.
2. Cadastre seu e-mail pessoal e uma senha de no mínimo oito caracteres para entrar no painel.
3. Marque a opção de confirmar automaticamente o usuário/e-mail, se exibida.
4. Repita para seu sócio quando tiver o e-mail dele. Vocês podem ter senhas diferentes.
5. Nas configurações de Authentication, localize **Allow new users to sign up** e desative. Mantenha o provedor Email ativo.

O aplicativo não tem cadastro público. Também exige a autorização na tabela de membros, feita na etapa seguinte.

## 5. Libere os acessos

Abra `projeto/supabase/02_liberar_acesso.sql` e substitua:

| Texto no arquivo | O que preencher |
| --- | --- |
| `SEU_EMAIL_AQUI` | O e-mail exato do usuário criado em Authentication |
| `Seu nome` | Como você quer aparecer no painel e na auditoria |
| `EMAIL_DO_SOCIO_AQUI` | O e-mail exato do usuário do seu sócio |
| `Nome do sócio` | O nome dele |

Você pode começar apenas com sua conta. Um e-mail ainda não cadastrado em Authentication não gera autorização.

Cole o SQL ajustado em uma nova consulta do SQL Editor e execute. A consulta final deve mostrar seu e-mail e `active = 1`. Se não mostrar, confira o e-mail e se o usuário foi criado.

Para adicionar o sócio depois, crie a conta em Authentication e execute o script novamente com o e-mail dele. Para revogar acesso, defina `active = 0` na linha correspondente de `app_members` pelo painel Supabase.

## 6. Separe os valores de conexão

Não cole esses valores no chat ou no GitHub. Você os colocará diretamente nas variáveis da Vercel.

| Variável | Onde obter / valor |
| --- | --- |
| `SUPABASE_URL` | URL do projeto no diálogo Connect ou em Project Settings > API/Data API |
| `SUPABASE_PUBLISHABLE_KEY` | Publishable key do projeto (`sb_publishable_...`); se seu painel ainda usar chaves legadas, a chave anon equivalente |
| `DATABASE_URL` | Connect > Transaction pooler > URI. Copie usuário, host e porta da string fornecida. Substitua somente o marcador da senha pela senha do banco |
| `APP_NAME` | Nome que você quer no sistema, por exemplo o nome da sua operação |

Use **Transaction pooler**, normalmente porta `6543`. O código já desativa prepared statements e pipeline e limita as conexões por instância.

Se a senha contiver caracteres reservados de uma URL, eles precisam ser codificados no trecho da senha. Exemplo: `@` vira `%40`, `#` vira `%23`, `%` vira `%25`. Não codifique a URL inteira. Nunca use um site público para processar uma senha real. Se tiver dúvida nessa parte, diga apenas quais nomes de campos aparecem, sem enviar a senha.

A variável `DATABASE_URL` é secreta e não pode ter prefixo `NEXT_PUBLIC_`. Não é necessário configurar service_role, secret key administrativa, integração Google ou credenciais do ChatGPT.

## 7. Crie seu repositório GitHub

Entre em https://github.com com sua conta pessoal.

1. Crie um repositório privado, com o nome que desejar.
2. Você pode marcar Add a README file para habilitar a tela inicial de arquivos.
3. Use **Add file > Upload files**.
4. Arraste os arquivos e as pastas que estão DENTRO de `projeto/`.
5. Confira que `package.json`, `package-lock.json`, `app/`, `lib/`, `ui/`, `legacy/`, `scripts/` e `supabase/` aparecem na raiz.
6. Confirme o envio em Commit changes.

Não envie `dados_privados/`, `.env.local`, `node_modules/`, `.next/` ou arquivos com senhas. O pacote já foi preparado sem essas pastas de instalação/build e inclui `.gitignore`.

## 8. Publique na sua Vercel

Entre em https://vercel.com com seu e-mail pessoal.

1. Clique em **Add New > Project**.
2. Conecte sua conta GitHub e selecione o repositório privado do painel. Autorize apenas o acesso necessário pelo fluxo da própria Vercel.
3. Confirme o framework **Next.js**.
4. Root Directory: a raiz que contém `package.json` — normalmente `./`.
5. Mantenha Build Command como `npm run build` e Install Command como `npm ci`.
6. Em Environment Variables, adicione as quatro variáveis da etapa 6. Use os valores do seu Supabase.
7. Clique em Deploy.

Se adicionar ou alterar uma variável após o deploy, faça um **Redeploy**. Uma mudança de variável não altera sozinha o processo que já está publicado.

O endereço será criado dentro da SUA conta Vercel. Um domínio próprio é opcional e pode ser configurado depois.

## 9. Faça o primeiro login

Abra o endereço retornado pela Vercel.

- Entre com o usuário de Authentication e a senha definida na etapa 4.
- Não use a senha do banco ou da sua conta Vercel.
- Seu nome, configurado em `app_members`, aparece na interface e nas alterações.

Em **Authentication > URL Configuration** no Supabase, configure Site URL com o endereço final da Vercel. O login por senha deste pacote não exige OAuth ou callback externo, mas é útil manter o endereço oficial correto para os fluxos de e-mail do projeto.

## 10. Carregue os dados manualmente

O banco começa vazio de propósito.

1. Abra **Configurações** no painel publicado.
2. Clique em **Carregar migração inicial**.
3. Selecione `dados_privados/migracao-inicial.json` do pacote extraído.
4. Leia o resumo e clique em **Confirmar migração para meu Supabase**.

Só nessa confirmação o arquivo é enviado para o seu banco Supabase. A fonte passa a oferecer as 98 marcas da auditoria e as seis abas históricas ficam preservadas. **O catálogo ativo continua com zero marcas.**

Depois abra **Marcas > + IMPORTAR MARCAS**, pesquise, selecione apenas as desejadas e confirme a importação. Os nichos reais associados às selecionadas também são identificados na confirmação. Marcas não selecionadas não são importadas.

## 11. Uso dos módulos

- **Marcas:** importar, pesquisar, editar, arquivar e restaurar.
- **Creators:** cadastrar usuário TikTok, contatos, nicho e responsável.
- **Convites:** registrar quantidade, marca, produto, creator, data, status e responsável. Apenas Enviado entra no realizado.
- **Metas:** configurar dia ou semana iniciada na segunda-feira. O progresso usa os convites efetivamente enviados do mesmo escopo.
- **Produtos foco:** cadastrar produtos estratégicos e prioridade; não há inferência de vendas.
- **Nichos:** personalizar os nichos e seus vínculos.
- **Comissões:** registrar venda e taxa para calcular o valor. Sem venda, o valor não é inventado. Paga fica separada de Pendente/Aprovada.
- **Relatórios:** histórico de alterações, exportações e backup com histórico preservado.
- **Configurações:** atualizar a leitura XLSX e consultar a fonte.

Todas as alterações operacionais apresentam confirmação com valores anteriores e novos. Arquivar mantém os registros relacionados.

## 12. Confira antes de usar na operação

1. O login com seu usuário funciona e o nome do sistema está correto.
2. Seu sócio entra com a conta dele e vê a mesma base.
3. Sem login, a URL do painel mostra o formulário de entrada, e não os dados.
4. O catálogo ativo está vazio antes da primeira importação escolhida por você.
5. Ao cancelar uma edição, o valor original permanece.
6. Após confirmar e atualizar a página, a alteração continua salva.
7. Uma importação repetida não duplica a marca.
8. O histórico anterior está disponível após a migração.

## Solução de problemas

| Sintoma | O que conferir |
| --- | --- |
| “Configure seu projeto” | As variáveis obrigatórias foram adicionadas à Vercel? Houve Redeploy? |
| Login recusado | O usuário existe em Authentication? O e-mail está confirmado? A senha é a do usuário, não a do banco? |
| “Conta não foi autorizada” | Execute o SQL 02 com o e-mail correto e confira `app_members` |
| Erro de conexão com banco | Confira Transaction pooler, host, usuário, porta, senha codificada e `DATABASE_URL` |
| Erro de certificado TLS | Baixe a CA do banco nas configurações SSL do Supabase e configure `DATABASE_SSL_CA` na Vercel; não desligue a verificação TLS |
| Lista de importação vazia | Carregue o JSON da migração em Configurações |
| Histórico ainda não carregado | Confirme a migração inicial; ele não é carregado automaticamente no deploy |
| GitHub/Vercel não detecta Next.js | `package.json` deve estar na Root Directory selecionada |

## O que foi validado e o que depende de você

Foram executados o build Next.js, o TypeScript e testes locais com PostgreSQL embarcado, cobrindo regras de cálculo, autenticação, membros autorizados/desativados, tabelas bloqueadas ao acesso direto, transações, duplicação e auditoria.

Não foram acessadas suas contas pessoais, não houve deploy na sua Vercel e nenhum dado foi enviado ao seu Supabase. Login real, conexão real e permissões finais precisam ser conferidos depois das etapas manuais acima.

Referências oficiais: https://supabase.com/docs/guides/auth/server-side/creating-a-client · https://supabase.com/docs/guides/database/connecting-to-postgres · https://vercel.com/docs/frameworks/full-stack/nextjs
