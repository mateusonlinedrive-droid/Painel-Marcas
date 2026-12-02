-- PRIMEIRO crie as contas em Supabase > Authentication > Users > Add user > Create user.
-- Defina e-mail, senha e confirmação de e-mail no painel. Não cole senhas neste SQL.
-- Depois substitua os e-mails e os nomes abaixo e execute no SQL Editor.
-- Você pode começar apenas com a primeira linha; adicione o sócio quando tiver a conta dele.
with pessoas(email,nome) as (
 values ('SEU_EMAIL_AQUI','Seu nome'),
        ('EMAIL_DO_SOCIO_AQUI','Nome do sócio')
)
insert into public.app_members(user_id,email,display_name,active)
select u.id,lower(u.email),p.nome,1
from auth.users u join pessoas p on lower(u.email)=lower(p.email)
on conflict(user_id) do update set email=excluded.email,display_name=excluded.display_name,active=1;

-- Confirme que os e-mails corretos aparecem. Se não aparecerem, confira Authentication > Users.
select email,display_name,active from public.app_members order by email;
