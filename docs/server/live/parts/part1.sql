create table public.gh2_duel_user(
  name text primary key check (char_length(name) between 1 and 8),
  key_hash text not null,
  sect text not null default '' check (char_length(sect) <= 12),
  day date, day_n int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table public.gh2_duel_team(
  name text not null references public.gh2_duel_user on delete cascade,
  mode text not null check (mode in ('solo','team')),
  at jsonb not null, lv int not null check (lv between 1 and 50),
  updated_at timestamptz not null default now(), primary key (name, mode));
create table public.gh2_duel_rank(
  mode text not null check (mode in ('solo','team')),
  rank int not null check (rank >= 1),
  name text references public.gh2_duel_user on delete cascade,
  bot int check (bot between 1 and 100),
  check ((name is null) <> (bot is null)),
  primary key (mode, rank) deferrable initially immediate);
create unique index gh2_duel_rank_user on public.gh2_duel_rank(mode, name) where name is not null;
insert into public.gh2_duel_rank(mode, rank, bot) select m, g, g from unnest(array['solo','team']) m, generate_series(1,100) g;
create table public.gh2_duel_match(
  id uuid primary key default gen_random_uuid(),
  mode text not null, name text not null references public.gh2_duel_user on delete cascade,
  foe_name text, foe_bot int, my_rank int not null, foe_rank int not null, seed int not null,
  my_at jsonb not null, foe_at jsonb, my_lv int not null, foe_lv int not null,
  win boolean, new_rank int, created_at timestamptz not null default now(), ended_at timestamptz);
create index gh2_duel_match_me on public.gh2_duel_match(name, created_at desc);
create index gh2_duel_match_foe on public.gh2_duel_match(foe_name, created_at desc) where foe_name is not null;
create table public.gh2_duel_week(
  wk date not null, mode text not null, name text not null references public.gh2_duel_user on delete cascade,
  rank int not null, n int not null, claimed boolean not null default false, primary key (wk, mode, name));
create table public.gh2_duel_state(id int primary key check (id = 1), wk date not null);
alter table public.gh2_duel_user enable row level security;
alter table public.gh2_duel_team enable row level security;
alter table public.gh2_duel_rank enable row level security;
alter table public.gh2_duel_match enable row level security;
alter table public.gh2_duel_week enable row level security;
alter table public.gh2_duel_state enable row level security;
revoke all on public.gh2_duel_user, public.gh2_duel_team, public.gh2_duel_rank, public.gh2_duel_match, public.gh2_duel_week, public.gh2_duel_state from public, anon, authenticated;
create function public._gh2_duel_day() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create function public._gh2_duel_wk() returns date language sql stable set search_path = '' as $$ select date_trunc('week', now() at time zone 'Asia/Seoul')::date $$;
insert into public.gh2_duel_state values (1, public._gh2_duel_wk());
create function public._gh2_duel_auth(p_name text, p_key text) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;
begin
  if p_name is null or char_length(p_name) not between 1 and 8 or p_key is null or p_key !~ '^[0-9]{4}$' then return 'bad'; end if;
  s := public._gh_auth(p_name, p_key, false);
  if s is distinct from 'ok' then return case when s = 'locked' then 'locked' else 'badkey' end; end if;
  insert into public.gh2_duel_user(name, key_hash) values (p_name, '') on conflict do nothing;
  return 'ok';
end $$;
create function public._gh2_duel_int(v jsonb, lo int, hi int) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) and (v #>> '{}')::numeric between lo and hi else false end $$;
create function public._gh2_duel_check(p_mode text, p_at jsonb) returns int language plpgsql immutable set search_path = '' as $$
declare q jsonb; k text; e jsonb; n int := 0; s int := 0; lv int; names text[] := '{}';
begin
  if p_at is null or jsonb_typeof(p_at) <> 'array' or jsonb_array_length(p_at) <> 9 or octet_length(p_at::text) > 12000 then return null; end if;
  for q in select value from jsonb_array_elements(p_at) loop
    if jsonb_typeof(q) = 'null' then continue; end if;
    if jsonb_typeof(q) <> 'object' or jsonb_typeof(q->'n') is distinct from 'string' or char_length(q->>'n') not between 1 and 10 or (q->>'n') = any(names) then return null; end if;
    names := names || (q->>'n');
    if not coalesce(public._gh2_duel_int(q->'lv', 1, 50), false) or not coalesce(public._gh2_duel_int(q->'rlm', 0, 4), false) then return null; end if;
    lv := (q->>'lv')::int;
    if (q->>'rlm')::int > (lv - 1) / 10 then return null; end if;
    if coalesce(q->>'apt','') not in ('beom','su','gi','cheon','godk','dun') then return null; end if;
    if jsonb_typeof(q->'jl') is distinct from 'object' or jsonb_typeof(q->'eq') is distinct from 'object' or jsonb_typeof(q->'eq'->'cs') is distinct from 'array' then return null; end if;
    foreach k in array array['gn','ch','sb','ng','os','ss'] loop if not coalesce(public._gh2_duel_int(q->'jl'->k, 1, 18), false) then return null; end if; end loop;
    if jsonb_array_length(q->'eq'->'cs') > 5 then return null; end if;
    for k, e in select key, value from jsonb_each(case when jsonb_typeof(q->'eqp') = 'object' then q->'eqp' else '{}'::jsonb end) loop
      if jsonb_typeof(e) = 'null' then continue; end if;
      if k not in ('w','a','c') or jsonb_typeof(e) <> 'object' or not coalesce(public._gh2_duel_int(e->'g', 0, 2), false) or coalesce(e->'en', '0'::jsonb) <> '0'::jsonb then return null; end if;
      if e ? 'v' and not coalesce(public._gh2_duel_int(e->'v', 1, (case k when 'w' then array[9,18,24] when 'a' then array[7,14,19] else array[5,9,13] end)[(e->>'g')::int + 1]), false) then return null; end if;
    end loop;
    n := n + 1; s := s + lv;
  end loop;
  if n <> (case p_mode when 'solo' then 1 when 'team' then 5 else -1 end) then return null; end if;
  return round(s::numeric / n);
end $$;
create function public._gh2_duel_settle() returns void language plpgsql security definer set search_path = '' as $$
declare w date := public._gh2_duel_wk(); old date;
begin
  select wk into old from public.gh2_duel_state where id = 1;
  if old >= w then return; end if;
  perform pg_advisory_xact_lock(884200);
  select wk into old from public.gh2_duel_state where id = 1 for update;
  if old >= w then return; end if;
  insert into public.gh2_duel_week(wk, mode, name, rank, n)
    select old, r.mode, r.name, r.rank, c.n from public.gh2_duel_rank r
    join lateral (select count(*)::int n from public.gh2_duel_match m where m.name = r.name and m.mode = r.mode
      and m.created_at >= old::timestamp at time zone 'Asia/Seoul' and m.created_at < (old + 7)::timestamp at time zone 'Asia/Seoul') c on true
    where r.name is not null and c.n > 0 on conflict do nothing;
  update public.gh2_duel_state set wk = w where id = 1;
  delete from public.gh2_duel_match where created_at < now() - interval '60 days';
end $$;
create function public.gh2_duel_put(p_name text, p_key text, p_sect text, p_mode text, p_at jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; v_lv int; v_rank int; last int; gone int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  v_lv := public._gh2_duel_check(p_mode, p_at); if v_lv is null then return jsonb_build_object('status', 'badteam'); end if;
  perform public._gh2_duel_settle();
  perform pg_advisory_xact_lock(884200);
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.gh2_duel_team(name, mode, at, lv) values (p_name, p_mode, p_at, v_lv)
    on conflict (name, mode) do update set at = excluded.at, lv = excluded.lv, updated_at = now();
  select rank into v_rank from public.gh2_duel_rank where mode = p_mode and name = p_name;
  if v_rank is null then
    set constraints public.gh2_duel_rank_pkey deferred;
    select max(rank) into gone from public.gh2_duel_rank where mode = p_mode and bot is not null;
    if gone is not null then
      delete from public.gh2_duel_rank where mode = p_mode and rank = gone;
      update public.gh2_duel_rank set rank = rank - 1 where mode = p_mode and rank > gone;
    end if;
    select coalesce(max(rank), 0) + 1 into last from public.gh2_duel_rank where mode = p_mode;
    insert into public.gh2_duel_rank(mode, rank, name) values (p_mode, last, p_name); v_rank := last;
  end if;
  return jsonb_build_object('status', 'ok', 'rank', v_rank);
end $$;
create function public.gh2_duel_start(p_name text, p_key text, p_mode text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; d date := public._gh2_duel_day(); used int; me int; last int; up int; down int; q int; t public.gh2_duel_team; f public.gh2_duel_rank; ft public.gh2_duel_team; m public.gh2_duel_match; sc text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_settle();
  perform pg_advisory_xact_lock(884200);
  select * into t from public.gh2_duel_team where name = p_name and mode = p_mode; if not found then return jsonb_build_object('status', 'noteam'); end if;
  select case when day = d then day_n else 0 end into used from public.gh2_duel_user where name = p_name for update;
  if used >= 5 then return jsonb_build_object('status', 'limit'); end if;
  select rank into me from public.gh2_duel_rank where mode = p_mode and name = p_name;
  select max(rank) into last from public.gh2_duel_rank where mode = p_mode;
  up := least(10, me - 1); down := least(10, last - me);
  if up > 0 and (down = 0 or random() < 0.7) then q := me - 1 - floor(random() * up)::int; else q := me + 1 + floor(random() * down)::int; end if;
  select * into f from public.gh2_duel_rank where mode = p_mode and rank = q;
  if f.name is not null then select * into ft from public.gh2_duel_team where name = f.name and mode = p_mode; select sect into sc from public.gh2_duel_user where name = f.name; end if;
  update public.gh2_duel_user set day = d, day_n = used + 1 where name = p_name;
  insert into public.gh2_duel_match(mode, name, foe_name, foe_bot, my_rank, foe_rank, seed, my_at, foe_at, my_lv, foe_lv)
    values (p_mode, p_name, f.name, f.bot, me, q, floor(random() * 2147483647)::int, t.at, ft.at, t.lv, coalesce(ft.lv, round(8 + 42 * (100 - f.bot) / 99.0)::int)) returning * into m;
  return jsonb_build_object('status', 'ok', 'id', m.id, 'seed', m.seed, 'rank', me, 'left', 49 - used, 'mine', m.my_at,
    'foe', jsonb_build_object('rank', q, 'bot', f.bot, 'user', f.name, 'name', coalesce(nullif(sc, ''), f.name), 'lv', m.foe_lv, 'at', m.foe_at));
end $$;
revoke all on function public._gh2_duel_day(), public._gh2_duel_wk(), public._gh2_duel_auth(text,text), public._gh2_duel_int(jsonb,int,int), public._gh2_duel_check(text,jsonb), public._gh2_duel_settle(), public.gh2_duel_put(text,text,text,text,jsonb), public.gh2_duel_start(text,text,text) from public, anon, authenticated;
