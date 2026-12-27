-- =====================================================================
-- ESCALA MINISTÉRIO VIP — banco de dados no Supabase
-- Cole tudo isto em: Supabase → SQL Editor → New query → Run
-- =====================================================================

-- 1) Pedidos de troca
create table if not exists public.trocas (
  id            bigint generated always as identity primary key,
  culto_data    date        not null,
  culto_horario text        not null default '',
  culto_nome    text,
  funcao        text        not null,
  pessoa        text        not null,
  motivo        text,
  sugestao      text,
  substituto    text,
  status        text        not null default 'pendente'
                check (status in ('pendente', 'aprovada', 'recusada')),
  criado_em     timestamptz not null default now(),
  resolvido_em  timestamptz,
  resolvido_por text
);

-- 2) Quem é líder (só esses e-mails entram na área do líder)
create table if not exists public.lideres (
  email text primary key,
  nome  text not null
);

-- Cadastre os líderes à parte, direto no SQL Editor (não guarde e-mails reais neste arquivo):
--   insert into public.lideres (email, nome) values ('email@exemplo.com', 'Nome')
--   on conflict (email) do update set nome = excluded.nome;

-- 3) Função que responde "quem está logado é líder?"
create or replace function public.eh_lider()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.lideres
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 4) Regras de acesso (RLS)
alter table public.trocas    enable row level security;
alter table public.lideres   enable row level security;


drop policy if exists "trocas: cooperador pede"       on public.trocas;
drop policy if exists "trocas: todos veem aprovadas"  on public.trocas;
drop policy if exists "trocas: lider ve tudo"         on public.trocas;
drop policy if exists "trocas: lider resolve"         on public.trocas;
create policy "trocas: cooperador pede"      on public.trocas for insert to anon, authenticated
  with check (status = 'pendente' and substituto is null and resolvido_em is null);
create policy "trocas: todos veem aprovadas" on public.trocas for select to anon, authenticated
  using (status = 'aprovada');
create policy "trocas: lider ve tudo"        on public.trocas for select to authenticated
  using (public.eh_lider());
create policy "trocas: lider resolve"        on public.trocas for update to authenticated
  using (public.eh_lider()) with check (public.eh_lider());

drop policy if exists "lideres: so lider le" on public.lideres;
create policy "lideres: so lider le" on public.lideres for select to authenticated
  using (public.eh_lider());

-- 5) Permissões da API
grant usage on schema public to anon, authenticated;
grant select, insert          on public.trocas    to anon;
grant select, insert, update  on public.trocas    to authenticated;
grant select                  on public.lideres   to authenticated;
grant execute on function public.eh_lider() to anon, authenticated;

-- 6) Pedido de troca único por vaga (se a pessoa tocar nos dois botões, vale só 1 pedido)
delete from public.trocas a using public.trocas b
  where a.status = 'pendente' and b.status = 'pendente'
    and a.culto_data = b.culto_data and a.culto_horario = b.culto_horario
    and a.funcao = b.funcao and a.pessoa = b.pessoa and a.id > b.id;
create unique index if not exists trocas_pendente_unica
  on public.trocas (culto_data, culto_horario, funcao, pessoa) where status = 'pendente';

-- 7) Disponibilidades (respostas do formulário de indisponibilidades) — só líderes enxergam
create table if not exists public.disponibilidades (
  nome_chave    text primary key,
  nome          text not null,
  equipe        text,
  respondido_em timestamptz,
  datas         date[] not null default '{}',
  atualizado_em timestamptz not null default now()
);
alter table public.disponibilidades enable row level security;
drop policy if exists "disp: lider tudo" on public.disponibilidades;
create policy "disp: lider tudo" on public.disponibilidades for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select, insert, update, delete on public.disponibilidades to authenticated;

-- 8) Escala publicada pela Simulação de escala (todos veem; só líderes gravam)
create table if not exists public.escala_publicada (
  culto_data    date not null,
  culto_horario text not null default '',
  funcao        text not null,
  pessoa        text not null,
  publicado_em  timestamptz not null default now(),
  primary key (culto_data, culto_horario, funcao)
);
alter table public.escala_publicada enable row level security;
drop policy if exists "pub: todos veem" on public.escala_publicada;
drop policy if exists "pub: lider grava" on public.escala_publicada;
create policy "pub: todos veem"  on public.escala_publicada for select to anon, authenticated using (true);
create policy "pub: lider grava" on public.escala_publicada for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select on public.escala_publicada to anon, authenticated;
grant insert, update, delete on public.escala_publicada to authenticated;

-- 9) Configurações (só líderes): guarda o link da planilha de respostas
create table if not exists public.configuracoes (
  chave text primary key,
  valor text not null
);
alter table public.configuracoes enable row level security;
drop policy if exists "cfg: lider tudo" on public.configuracoes;
create policy "cfg: lider tudo" on public.configuracoes for all to authenticated
  using (public.eh_lider()) with check (public.eh_lider());
grant select, insert, update, delete on public.configuracoes to authenticated;

-- 10) Relógio de Oração: pedidos de oração (todos veem e podem publicar; só líderes apagam)
create table if not exists public.pedidos_oracao (
  id        bigint generated always as identity primary key,
  nome      text check (nome is null or char_length(nome) <= 60),
  pedido    text not null check (char_length(btrim(pedido)) between 1 and 600),
  criado_em timestamptz not null default now()
);
alter table public.pedidos_oracao enable row level security;
drop policy if exists "oracao: todos veem"  on public.pedidos_oracao;
drop policy if exists "oracao: todos pedem" on public.pedidos_oracao;
drop policy if exists "oracao: lider apaga" on public.pedidos_oracao;
create policy "oracao: todos veem"  on public.pedidos_oracao for select to anon, authenticated using (true);
create policy "oracao: todos pedem" on public.pedidos_oracao for insert to anon, authenticated with check (true);
create policy "oracao: lider apaga" on public.pedidos_oracao for delete to authenticated using (public.eh_lider());
grant select, insert on public.pedidos_oracao to anon, authenticated;
grant delete on public.pedidos_oracao to authenticated;

-- 11) Aniversariantes (todos veem; só líderes adicionam e apagam). Guarda só dia e mês.
create table if not exists public.aniversariantes (
  id        bigint generated always as identity primary key,
  nome      text     not null check (char_length(btrim(nome)) between 1 and 60),
  dia       smallint not null,
  mes       smallint not null check (mes between 1 and 12),
  criado_em timestamptz not null default now(),
  check (dia >= 1 and dia <= case when mes = 2 then 29 when mes in (4, 6, 9, 11) then 30 else 31 end)
);
create unique index if not exists aniversariantes_unico on public.aniversariantes (lower(nome), dia, mes);
alter table public.aniversariantes enable row level security;
drop policy if exists "niver: todos veem"    on public.aniversariantes;
drop policy if exists "niver: lider adiciona" on public.aniversariantes;
drop policy if exists "niver: lider apaga"   on public.aniversariantes;
create policy "niver: todos veem"     on public.aniversariantes for select to anon, authenticated using (true);
create policy "niver: lider adiciona" on public.aniversariantes for insert to authenticated with check (public.eh_lider());
create policy "niver: lider apaga"    on public.aniversariantes for delete to authenticated using (public.eh_lider());
grant select on public.aniversariantes to anon, authenticated;
grant insert, delete on public.aniversariantes to authenticated;

-- 12) Formulário de indisponibilidades no próprio site (aba Servir)
alter table public.disponibilidades add column if not exists meses text[] not null default '{}';

-- O público não lê nem grava a tabela direto: só usa as duas funções abaixo.
create or replace function public.lista_formulario()
returns table (nome text, equipe text)
language sql security definer set search_path = public stable as $$
  select d.nome, d.equipe from public.disponibilidades d order by d.nome;
$$;

create or replace function public.enviar_indisponibilidade(p_nome text, p_equipe text, p_mes text, p_datas date[])
returns void language plpgsql security definer set search_path = public as $$
declare
  v_nome   text := btrim(regexp_replace(coalesce(p_nome, ''), '\s+', ' ', 'g'));
  v_equipe text := btrim(coalesce(p_equipe, ''));
  v_chave  text;
  v_datas  date[] := coalesce(p_datas, '{}');
begin
  v_chave := btrim(regexp_replace(translate(lower(v_nome),
    'áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ',
    'aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn'), '[^a-z0-9]+', ' ', 'g'));
  if char_length(v_chave) < 2 or char_length(v_nome) > 60 or char_length(v_equipe) not between 1 and 40 then
    raise exception 'nome ou equipe inválidos';
  end if;
  if coalesce(p_mes, '') !~ '^\d{4}-(0[1-9]|1[0-2])$'
     or p_mes < to_char(now(), 'YYYY-MM') or p_mes > to_char(now() + interval '3 months', 'YYYY-MM') then
    raise exception 'mês inválido';
  end if;
  if cardinality(v_datas) > 31 or exists (select 1 from unnest(v_datas) x where x is null or to_char(x, 'YYYY-MM') <> p_mes) then
    raise exception 'datas inválidas';
  end if;
  -- limite contra envio em massa
  if (select count(*) from public.disponibilidades) >= 500
     and not exists (select 1 from public.disponibilidades where nome_chave = v_chave) then
    raise exception 'limite de respostas atingido';
  end if;
  insert into public.disponibilidades as d (nome_chave, nome, equipe, respondido_em, datas, meses, atualizado_em)
  values (v_chave, v_nome, v_equipe, now(), v_datas, array[p_mes], now())
  on conflict (nome_chave) do update set
    nome = excluded.nome, equipe = excluded.equipe, respondido_em = now(), atualizado_em = now(),
    -- troca só as datas do mês respondido e mantém as dos outros meses
    datas = array(select x from unnest(d.datas) x where to_char(x, 'YYYY-MM') <> p_mes
                  union select y from unnest(excluded.datas) y order by 1),
    meses = array(select distinct m from unnest(d.meses || excluded.meses) m order by 1);
end $$;

revoke all on function public.lista_formulario() from public;
revoke all on function public.enviar_indisponibilidade(text, text, text, date[]) from public;
grant execute on function public.lista_formulario() to anon, authenticated;
grant execute on function public.enviar_indisponibilidade(text, text, text, date[]) to anon, authenticated;

-- 13) Ajustes de um culto específico pelo líder (equipe vazia = aguardando escala)
create table if not exists public.escala_ajustes (
  culto_data    date  not null,
  culto_horario text  not null default '',
  equipe        jsonb not null default '{}',
  anterior      jsonb not null default '{}',
  atualizado_em timestamptz not null default now(),
  primary key (culto_data, culto_horario)
);
alter table public.escala_ajustes enable row level security;
drop policy if exists "ajuste: todos veem"   on public.escala_ajustes;
drop policy if exists "ajuste: lider grava"  on public.escala_ajustes;
create policy "ajuste: todos veem"  on public.escala_ajustes for select to anon, authenticated using (true);
create policy "ajuste: lider grava" on public.escala_ajustes for all to authenticated using (public.eh_lider()) with check (public.eh_lider());
grant select on public.escala_ajustes to anon, authenticated;
grant insert, update, delete on public.escala_ajustes to authenticated;
