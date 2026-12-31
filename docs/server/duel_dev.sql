-- 강호생존기 V2 · 유저 간 대련 (테스트 서버 전용). 2026-12-31 gangho-dev 프로젝트에만 적용. 운영 프로젝트에는 적용하지 않는다.
-- 모든 이름이 dev_duel_ 로 시작한다. 운영 표(players, runs)와 gh_ 함수는 읽지도 바꾸지도 않는다.
-- 되돌리기: 파일 끝의 「지우기」 블록.
begin;

-- 유저: 이 기기에서 만든 임의 열쇠로 구분한다. 열쇠 원문은 저장하지 않는다.
create table public.dev_duel_user(
  name text primary key check (char_length(name) between 1 and 8),
  key_hash text not null,
  sect text not null default '' check (char_length(sect) <= 12),
  day date, day_n int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

-- 방어 배치: 대련장에 배치한 제자의 기록. 전투 값이 아니라 레벨·자질·무공을 담는다.
create table public.dev_duel_team(
  name text not null references public.dev_duel_user on delete cascade,
  mode text not null check (mode in ('solo','team')),
  at jsonb not null, lv int not null check (lv between 1 and 50),
  updated_at timestamptz not null default now(), primary key (name, mode));

-- 순위: name 이 있으면 유저, bot 이 있으면 임의 문파(1~100번, 내용은 게임이 번호로 만든다)
create table public.dev_duel_rank(
  mode text not null check (mode in ('solo','team')),
  rank int not null check (rank >= 1),
  name text references public.dev_duel_user on delete cascade,
  bot int check (bot between 1 and 100),
  check ((name is null) <> (bot is null)),
  primary key (mode, rank) deferrable initially immediate);
create unique index dev_duel_rank_user on public.dev_duel_rank(mode, name) where name is not null;
insert into public.dev_duel_rank(mode, rank, bot) select m, g, g from unnest(array['solo','team']) m, generate_series(1,100) g;

create table public.dev_duel_match(
  id uuid primary key default gen_random_uuid(),
  mode text not null, name text not null references public.dev_duel_user on delete cascade,
  foe_name text, foe_bot int, my_rank int not null, foe_rank int not null, seed int not null,
  my_at jsonb not null, foe_at jsonb, my_lv int not null, foe_lv int not null,
  win boolean, new_rank int, created_at timestamptz not null default now(), ended_at timestamptz);
create index dev_duel_match_me on public.dev_duel_match(name, created_at desc);
create index dev_duel_match_foe on public.dev_duel_match(foe_name, created_at desc) where foe_name is not null;

-- 주간 순위 기록과 보상 수령
create table public.dev_duel_week(
  wk date not null, mode text not null, name text not null references public.dev_duel_user on delete cascade,
  rank int not null, n int not null, claimed boolean not null default false, primary key (wk, mode, name));
create table public.dev_duel_state(id int primary key check (id = 1), wk date not null);

alter table public.dev_duel_user enable row level security;
alter table public.dev_duel_team enable row level security;
alter table public.dev_duel_rank enable row level security;
alter table public.dev_duel_match enable row level security;
alter table public.dev_duel_week enable row level security;
alter table public.dev_duel_state enable row level security;
revoke all on public.dev_duel_user, public.dev_duel_team, public.dev_duel_rank, public.dev_duel_match, public.dev_duel_week, public.dev_duel_state from public, anon, authenticated;

create function public._dev_duel_day() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'Asia/Seoul')::date $$;
create function public._dev_duel_wk() returns date language sql stable set search_path = '' as $$ select date_trunc('week', now() at time zone 'Asia/Seoul')::date $$;
insert into public.dev_duel_state values (1, public._dev_duel_wk());

-- 처음 보는 이름이면 등록하고, 있는 이름이면 열쇠가 맞아야 한다
create function public._dev_duel_auth(p_name text, p_key text) returns text language plpgsql security definer set search_path = '' as $$
declare h text; v text;
begin
  if p_name is null or char_length(p_name) not between 1 and 8 or p_key is null or char_length(p_key) not between 20 and 64 then return 'bad'; end if;
  h := encode(sha256(convert_to(p_key, 'UTF8')), 'hex');
  select key_hash into v from public.dev_duel_user where name = p_name;
  if v is null then
    if (select count(*) from public.dev_duel_user) >= 500 then return 'full'; end if;
    insert into public.dev_duel_user(name, key_hash) values (p_name, h) on conflict do nothing;
    select key_hash into v from public.dev_duel_user where name = p_name;
  end if;
  return case when v = h then 'ok' else 'badkey' end;
end $$;

-- 숫자가 정수이고 범위 안인가
create function public._dev_duel_int(v jsonb, lo int, hi int) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) and (v #>> '{}')::numeric between lo and hi else false end $$;

-- 배치 검사: 게임에서 실제로 만들 수 있는 최대치를 넘으면 거절한다. 맞으면 평균 레벨, 아니면 null
create function public._dev_duel_check(p_mode text, p_at jsonb) returns int language plpgsql immutable set search_path = '' as $$
declare q jsonb; k text; e jsonb; n int := 0; s int := 0; lv int; names text[] := '{}';
begin
  if p_at is null or jsonb_typeof(p_at) <> 'array' or jsonb_array_length(p_at) <> 9 or octet_length(p_at::text) > 12000 then return null; end if;
  for q in select value from jsonb_array_elements(p_at) loop
    if jsonb_typeof(q) = 'null' then continue; end if;
    if jsonb_typeof(q) <> 'object' or jsonb_typeof(q->'n') is distinct from 'string' or char_length(q->>'n') not between 1 and 10 or (q->>'n') = any(names) then return null; end if;
    names := names || (q->>'n');
    if not coalesce(public._dev_duel_int(q->'lv', 1, 50), false) or not coalesce(public._dev_duel_int(q->'rlm', 0, 4), false) then return null; end if;
    lv := (q->>'lv')::int;
    if (q->>'rlm')::int > (lv - 1) / 10 then return null; end if;                      -- 경지는 레벨보다 앞설 수 없다
    if coalesce(q->>'apt','') not in ('beom','su','gi','cheon','godk','dun') then return null; end if;
    if jsonb_typeof(q->'jl') is distinct from 'object' or jsonb_typeof(q->'eq') is distinct from 'object' or jsonb_typeof(q->'eq'->'cs') is distinct from 'array' then return null; end if;
    foreach k in array array['gn','ch','sb','ng','os','ss'] loop if not coalesce(public._dev_duel_int(q->'jl'->k, 1, 18), false) then return null; end if; end loop;
    if jsonb_array_length(q->'eq'->'cs') > 5 then return null; end if;
    for k, e in select key, value from jsonb_each(case when jsonb_typeof(q->'eqp') = 'object' then q->'eqp' else '{}'::jsonb end) loop
      if jsonb_typeof(e) = 'null' then continue; end if;
      if k not in ('w','a','c') or jsonb_typeof(e) <> 'object' or not coalesce(public._dev_duel_int(e->'g', 0, 1), false) or coalesce(e->'en', '0'::jsonb) <> '0'::jsonb then return null; end if;   -- 지금 만들 수 있는 하급·중급만
      if e ? 'v' and not coalesce(public._dev_duel_int(e->'v', 1, case k when 'w' then case when e->>'g' = '0' then 9 else 18 end when 'a' then case when e->>'g' = '0' then 7 else 14 end else case when e->>'g' = '0' then 5 else 9 end end), false) then return null; end if;
    end loop;
    n := n + 1; s := s + lv;
  end loop;
  if n <> (case p_mode when 'solo' then 1 when 'team' then 5 else -1 end) then return null; end if;
  return round(s::numeric / n);
end $$;

-- 월요일 0시(한국)를 넘긴 뒤 처음 불린 때 지난주 순위를 한 번만 남긴다
create function public._dev_duel_settle() returns void language plpgsql security definer set search_path = '' as $$
declare w date := public._dev_duel_wk(); old date;
begin
  select wk into old from public.dev_duel_state where id = 1;
  if old >= w then return; end if;
  perform pg_advisory_xact_lock(884200); -- 순위를 바꾸는 모든 함수와 같은 자물쇠
  select wk into old from public.dev_duel_state where id = 1 for update;
  if old >= w then return; end if;
  insert into public.dev_duel_week(wk, mode, name, rank, n)
    select old, r.mode, r.name, r.rank, c.n from public.dev_duel_rank r
    join lateral (select count(*)::int n from public.dev_duel_match m where m.name = r.name and m.mode = r.mode
      and m.created_at >= old::timestamp at time zone 'Asia/Seoul' and m.created_at < (old + 7)::timestamp at time zone 'Asia/Seoul') c on true
    where r.name is not null and c.n > 0 on conflict do nothing;
  update public.dev_duel_state set wk = w where id = 1;
  delete from public.dev_duel_match where created_at < now() - interval '60 days';
end $$;

-- 1) 방어 배치 올리기. 처음이면 맨 아래 순위로 들어가고 가장 약한 임의 문파 하나가 빠진다
create function public.dev_duel_put(p_name text, p_key text, p_sect text, p_mode text, p_at jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; v_lv int; v_rank int; last int; gone int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  v_lv := public._dev_duel_check(p_mode, p_at); if v_lv is null then return jsonb_build_object('status', 'badteam'); end if;
  perform public._dev_duel_settle();
  perform pg_advisory_xact_lock(884200);
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.dev_duel_team(name, mode, at, lv) values (p_name, p_mode, p_at, v_lv)
    on conflict (name, mode) do update set at = excluded.at, lv = excluded.lv, updated_at = now();
  select rank into v_rank from public.dev_duel_rank where mode = p_mode and name = p_name;
  if v_rank is null then
    set constraints public.dev_duel_rank_pkey deferred;
    select max(rank) into gone from public.dev_duel_rank where mode = p_mode and bot is not null;
    if gone is not null then
      delete from public.dev_duel_rank where mode = p_mode and rank = gone;
      update public.dev_duel_rank set rank = rank - 1 where mode = p_mode and rank > gone;
    end if;
    select coalesce(max(rank), 0) + 1 into last from public.dev_duel_rank where mode = p_mode;
    insert into public.dev_duel_rank(mode, rank, name) values (p_mode, last, p_name); v_rank := last;
  end if;
  return jsonb_build_object('status', 'ok', 'rank', v_rank);
end $$;

-- 2) 대련 시작 (하루 5번은 게임이 지키고, 서버는 [테스트 · 횟수 채우기]를 위해 50번까지 받는다. 운영용은 5번): 횟수를 쓰고 서버가 상대와 씨앗을 정한다. 끝내지 않고 나가면 진 것으로 남는다
create function public.dev_duel_start(p_name text, p_key text, p_mode text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; d date := public._dev_duel_day(); used int; me int; last int; up int; down int; q int; t public.dev_duel_team; f public.dev_duel_rank; ft public.dev_duel_team; m public.dev_duel_match; sc text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._dev_duel_settle();
  perform pg_advisory_xact_lock(884200);
  select * into t from public.dev_duel_team where name = p_name and mode = p_mode; if not found then return jsonb_build_object('status', 'noteam'); end if;
  select case when day = d then day_n else 0 end into used from public.dev_duel_user where name = p_name for update;
  if used >= 50 then return jsonb_build_object('status', 'limit'); end if;
  select rank into me from public.dev_duel_rank where mode = p_mode and name = p_name;
  select max(rank) into last from public.dev_duel_rank where mode = p_mode;
  up := least(10, me - 1); down := least(10, last - me);
  if up > 0 and (down = 0 or random() < 0.7) then q := me - 1 - floor(random() * up)::int; else q := me + 1 + floor(random() * down)::int; end if;
  select * into f from public.dev_duel_rank where mode = p_mode and rank = q;
  if f.name is not null then select * into ft from public.dev_duel_team where name = f.name and mode = p_mode; select sect into sc from public.dev_duel_user where name = f.name; end if;
  update public.dev_duel_user set day = d, day_n = used + 1 where name = p_name;
  insert into public.dev_duel_match(mode, name, foe_name, foe_bot, my_rank, foe_rank, seed, my_at, foe_at, my_lv, foe_lv)
    values (p_mode, p_name, f.name, f.bot, me, q, floor(random() * 2147483647)::int, t.at, ft.at, t.lv, coalesce(ft.lv, round(8 + 42 * (100 - f.bot) / 99.0)::int)) returning * into m;
  return jsonb_build_object('status', 'ok', 'id', m.id, 'seed', m.seed, 'rank', me, 'left', 49 - used, 'mine', m.my_at,
    'foe', jsonb_build_object('rank', q, 'bot', f.bot, 'user', f.name, 'name', coalesce(nullif(sc, ''), f.name), 'lv', m.foe_lv, 'at', m.foe_at));
end $$;

-- 3) 대련 끝: 이겼고 상대가 아직 내 앞이면 그 자리를 차지한다
create function public.dev_duel_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; m public.dev_duel_match; me int; q int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._dev_duel_settle();
  perform pg_advisory_xact_lock(884200);
  select * into m from public.dev_duel_match where id = p_id and name = p_name for update;
  if not found or m.ended_at is not null or m.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  if p_win and m.foe_lv > m.my_lv + 15 then p_win := false; end if;                    -- 레벨 차가 너무 큰 승리는 인정하지 않는다
  select rank into me from public.dev_duel_rank where mode = m.mode and name = p_name;
  if p_win then
    select rank into q from public.dev_duel_rank where mode = m.mode and ((m.foe_name is not null and name = m.foe_name) or (m.foe_bot is not null and bot = m.foe_bot));
    if q < me then
      set constraints public.dev_duel_rank_pkey deferred;
      update public.dev_duel_rank set rank = case when name = p_name then q else rank + 1 end where mode = m.mode and rank between q and me;
      me := q;
    end if;
  end if;
  update public.dev_duel_match set win = coalesce(p_win, false), new_rank = me, ended_at = now() where id = p_id;
  return jsonb_build_object('status', 'ok', 'win', coalesce(p_win, false), 'was', m.my_rank, 'rank', me);
end $$;

-- 4) 순위표: 상위 10곳과 내 앞뒤 10곳
create function public.dev_duel_board(p_name text, p_mode text) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select rank from public.dev_duel_rank where mode = p_mode and name = p_name)
  select jsonb_build_object('rank', (select rank from me), 'total', (select max(rank) from public.dev_duel_rank where mode = p_mode),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', r.rank, 'bot', r.bot, 'user', r.name, 'name', coalesce(nullif(u.sect, ''), r.name), 'lv', t.lv,
      'who', case when p_mode = 'solo' then (select e->>'n' from jsonb_array_elements(t.at) e where jsonb_typeof(e) = 'object' limit 1) end) order by r.rank), '[]'::jsonb))
  from public.dev_duel_rank r left join public.dev_duel_user u on u.name = r.name left join public.dev_duel_team t on t.name = r.name and t.mode = r.mode
  where r.mode = p_mode and (r.rank <= 10 or abs(r.rank - (select rank from me)) <= 10) $$;

-- 5) 방어 기록 최근 20건. 상대의 배치와 씨앗이 있어 그대로 다시 볼 수 있다
create function public.dev_duel_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  return jsonb_build_object('status', 'ok', 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select mode, name as attacker, win as lost, foe_rank as my_rank, my_rank as attacker_rank, seed, my_at as attacker_at, foe_at as my_at, ended_at
    from public.dev_duel_match where foe_name = p_name and ended_at is not null order by created_at desc limit 20) x));
end $$;

-- 6) 주간 보상 받기: 받을 순위를 한 번만 돌려주고, 게임이 정해진 표대로 우편을 만든다
create function public.dev_duel_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._dev_duel_settle();
  with c as (update public.dev_duel_week set claimed = true where name = p_name and not claimed returning wk, mode, rank, n)
  select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into r from c where c.rank <= 50 or c.n >= 5;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;

-- 게임(공개 열쇠)은 위의 여섯 함수만 부를 수 있다
revoke all on function public._dev_duel_day(), public._dev_duel_wk(), public._dev_duel_auth(text,text), public._dev_duel_int(jsonb,int,int), public._dev_duel_check(text,jsonb), public._dev_duel_settle(),
  public.dev_duel_put(text,text,text,text,jsonb), public.dev_duel_start(text,text,text), public.dev_duel_end(text,text,uuid,boolean), public.dev_duel_board(text,text), public.dev_duel_log(text,text), public.dev_duel_claim(text,text) from public, anon, authenticated;
grant execute on function public.dev_duel_put(text,text,text,text,jsonb), public.dev_duel_start(text,text,text), public.dev_duel_end(text,text,uuid,boolean), public.dev_duel_board(text,text), public.dev_duel_log(text,text), public.dev_duel_claim(text,text) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행)
-- drop function public.dev_duel_put(text,text,text,text,jsonb), public.dev_duel_start(text,text,text), public.dev_duel_end(text,text,uuid,boolean), public.dev_duel_board(text,text), public.dev_duel_log(text,text), public.dev_duel_claim(text,text), public._dev_duel_auth(text,text), public._dev_duel_check(text,jsonb), public._dev_duel_int(jsonb,int,int), public._dev_duel_settle(), public._dev_duel_day(), public._dev_duel_wk();
-- drop table public.dev_duel_week, public.dev_duel_state, public.dev_duel_match, public.dev_duel_rank, public.dev_duel_team, public.dev_duel_user;
