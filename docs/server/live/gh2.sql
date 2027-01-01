-- 강호생존기 본섭(운영 프로젝트)용 서버 변경안. 만든 것: tools/build_live.py. 아직 어디에도 적용하지 않았다.
-- 적용 전에: 1) 사용자 승인 2) players 백업. 로그인 확인 함수 _gh_auth(이름, 비밀번호, 만들기) 는 2027-01-02 운영에서 구조를 읽어 맞췄다
-- 새 표와 함수는 모두 gh2_ 로 시작한다. 기존 표의 구조와 gh_ 함수는 바꾸지 않는다. 계정 확인에 _gh_auth 를 부르고, gh2_save 가 players.save 를 갱신한다(기존 gh_save 와 같은 일).
-- 되돌리기: 아래 「지우기」. 게임이 부르지 않으면 아무 영향이 없으므로, 화면을 옛 버전으로 되돌려도 지울 필요는 없다.
begin;
-- 1. 대련


-- 유저: 운영 계정 이름. key_hash 는 쓰지 않아 늘 비어 있다(비밀번호를 저장하지 않는다)
create table public.gh2_duel_user(
  name text primary key check (char_length(name) between 1 and 8),
  key_hash text not null,
  sect text not null default '' check (char_length(sect) <= 12),
  day date, day_n int not null default 0,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());

-- 방어 배치: 대련장에 배치한 제자의 기록. 전투 값이 아니라 레벨·자질·무공을 담는다.
create table public.gh2_duel_team(
  name text not null references public.gh2_duel_user on delete cascade,
  mode text not null check (mode in ('solo','team')),
  at jsonb not null, lv int not null check (lv between 1 and 50),
  updated_at timestamptz not null default now(), primary key (name, mode));

-- 순위: name 이 있으면 유저, bot 이 있으면 임의 문파(1~100번, 내용은 게임이 번호로 만든다)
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

-- 주간 순위 기록과 보상 수령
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

-- 계정 확인
create function public._gh2_duel_auth(p_name text, p_key text) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;   -- 기존 _gh_auth 가 표 이름을 짧게 쓸 수 있어 이 함수만 public 을 본다
begin
  -- 운영 계정의 이름과 비밀번호 네 자리를 기존 확인 함수로 본다(없는 계정은 만들지 않음). 비밀번호는 저장하지 않는다
  if p_name is null or char_length(p_name) not between 1 and 8 or p_key is null or p_key !~ '^[0-9]{4}$' then return 'bad'; end if;
  s := public._gh_auth(p_name, p_key, false);
  if s is distinct from 'ok' then return case when s = 'locked' then 'locked' else 'badkey' end; end if;
  insert into public.gh2_duel_user(name, key_hash) values (p_name, '') on conflict do nothing;
  return 'ok';
end $$;

-- 숫자가 정수이고 범위 안인가
create function public._gh2_duel_int(v jsonb, lo int, hi int) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then (v #>> '{}')::numeric = trunc((v #>> '{}')::numeric) and (v #>> '{}')::numeric between lo and hi else false end $$;

-- 배치 검사: 게임에서 실제로 만들 수 있는 최대치를 넘으면 거절한다. 맞으면 평균 레벨, 아니면 null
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
    if (q->>'rlm')::int > (lv - 1) / 10 then return null; end if;                      -- 경지는 레벨보다 앞설 수 없다
    if coalesce(q->>'apt','') not in ('beom','su','gi','cheon','godk','dun') then return null; end if;
    if jsonb_typeof(q->'jl') is distinct from 'object' or jsonb_typeof(q->'eq') is distinct from 'object' or jsonb_typeof(q->'eq'->'cs') is distinct from 'array' then return null; end if;
    foreach k in array array['gn','ch','sb','ng','os','ss'] loop if not coalesce(public._gh2_duel_int(q->'jl'->k, 1, 18), false) then return null; end if; end loop;
    if jsonb_array_length(q->'eq'->'cs') > 5 then return null; end if;
    for k, e in select key, value from jsonb_each(case when jsonb_typeof(q->'eqp') = 'object' then q->'eqp' else '{}'::jsonb end) loop
      if jsonb_typeof(e) = 'null' then continue; end if;
      if k not in ('w','a','c') or jsonb_typeof(e) <> 'object' or not coalesce(public._gh2_duel_int(e->'g', 0, 2), false) or coalesce(e->'en', '0'::jsonb) <> '0'::jsonb then return null; end if;   -- 지금 만들 수 있는 하급·중급·명품만
      if e ? 'v' and not coalesce(public._gh2_duel_int(e->'v', 1, (case k when 'w' then array[9,18,24] when 'a' then array[7,14,19] else array[5,9,13] end)[(e->>'g')::int + 1]), false) then return null; end if;
    end loop;
    n := n + 1; s := s + lv;
  end loop;
  if n <> (case p_mode when 'solo' then 1 when 'team' then 5 else -1 end) then return null; end if;
  return round(s::numeric / n);
end $$;

-- 월요일 0시(한국)를 넘긴 뒤 처음 불린 때 지난주 순위를 한 번만 남긴다
create function public._gh2_duel_settle() returns void language plpgsql security definer set search_path = '' as $$
declare w date := public._gh2_duel_wk(); old date;
begin
  select wk into old from public.gh2_duel_state where id = 1;
  if old >= w then return; end if;
  perform pg_advisory_xact_lock(884200); -- 순위를 바꾸는 모든 함수와 같은 자물쇠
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

-- 1) 방어 배치 올리기. 처음이면 맨 아래 순위로 들어가고 가장 약한 임의 문파 하나가 빠진다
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

-- 3) 대련 끝: 이겼고 상대가 아직 내 앞이면 그 자리를 차지한다
create function public.gh2_duel_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; m public.gh2_duel_match; me int; q int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_settle();
  perform pg_advisory_xact_lock(884200);
  select * into m from public.gh2_duel_match where id = p_id and name = p_name for update;
  if not found or m.ended_at is not null or m.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  if p_win and m.foe_lv > m.my_lv + 15 then p_win := false; end if;                    -- 레벨 차가 너무 큰 승리는 인정하지 않는다
  select rank into me from public.gh2_duel_rank where mode = m.mode and name = p_name;
  if p_win then
    select rank into q from public.gh2_duel_rank where mode = m.mode and ((m.foe_name is not null and name = m.foe_name) or (m.foe_bot is not null and bot = m.foe_bot));
    if q < me then
      set constraints public.gh2_duel_rank_pkey deferred;
      update public.gh2_duel_rank set rank = case when name = p_name then q else rank + 1 end where mode = m.mode and rank between q and me;
      me := q;
    end if;
  end if;
  update public.gh2_duel_match set win = coalesce(p_win, false), new_rank = me, ended_at = now() where id = p_id;
  return jsonb_build_object('status', 'ok', 'win', coalesce(p_win, false), 'was', m.my_rank, 'rank', me);
end $$;

-- 4) 순위표: 상위 10곳과 내 앞뒤 10곳
create function public.gh2_duel_board(p_name text, p_mode text) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select rank from public.gh2_duel_rank where mode = p_mode and name = p_name)
  select jsonb_build_object('rank', (select rank from me), 'total', (select max(rank) from public.gh2_duel_rank where mode = p_mode),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', r.rank, 'bot', r.bot, 'user', r.name, 'name', coalesce(nullif(u.sect, ''), r.name), 'lv', t.lv,
      'who', case when p_mode = 'solo' then (select e->>'n' from jsonb_array_elements(t.at) e where jsonb_typeof(e) = 'object' limit 1) end) order by r.rank), '[]'::jsonb))
  from public.gh2_duel_rank r left join public.gh2_duel_user u on u.name = r.name left join public.gh2_duel_team t on t.name = r.name and t.mode = r.mode
  where r.mode = p_mode and (r.rank <= 10 or abs(r.rank - (select rank from me)) <= 10) $$;

-- 5) 방어 기록 최근 20건. 상대의 배치와 씨앗이 있어 그대로 다시 볼 수 있다
create function public.gh2_duel_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  return jsonb_build_object('status', 'ok', 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select mode, name as attacker, win as lost, foe_rank as my_rank, my_rank as attacker_rank, seed, my_at as attacker_at, foe_at as my_at, ended_at
    from public.gh2_duel_match where foe_name = p_name and ended_at is not null order by created_at desc limit 20) x));
end $$;

-- 6) 주간 보상 받기: 받을 순위를 한 번만 돌려주고, 게임이 정해진 표대로 우편을 만든다
create function public.gh2_duel_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_settle();
  with c as (update public.gh2_duel_week set claimed = true where name = p_name and not claimed returning wk, mode, rank, n)
  select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into r from c where c.rank <= 50 or c.n >= 5;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;

-- 게임(공개 열쇠)은 위의 여섯 함수만 부를 수 있다
revoke all on function public._gh2_duel_day(), public._gh2_duel_wk(), public._gh2_duel_auth(text,text), public._gh2_duel_int(jsonb,int,int), public._gh2_duel_check(text,jsonb), public._gh2_duel_settle(),
  public.gh2_duel_put(text,text,text,text,jsonb), public.gh2_duel_start(text,text,text), public.gh2_duel_end(text,text,uuid,boolean), public.gh2_duel_board(text,text), public.gh2_duel_log(text,text), public.gh2_duel_claim(text,text) from public, anon, authenticated;
grant execute on function public.gh2_duel_put(text,text,text,text,jsonb), public.gh2_duel_start(text,text,text), public.gh2_duel_end(text,text,uuid,boolean), public.gh2_duel_board(text,text), public.gh2_duel_log(text,text), public.gh2_duel_claim(text,text) to anon;

-- 2. 신수레이드

create table public.gh2_raid_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.gh2_duel_user on delete cascade,
  wk date not null, beast text not null, seed int not null, at jsonb not null, lv int not null,
  score int check (score >= 0), created_at timestamptz not null default now(), ended_at timestamptz);
create index gh2_raid_run_me on public.gh2_raid_run(name, created_at desc);
-- 그 주 최고 기록 하나
create table public.gh2_raid_best(
  wk date not null, name text not null references public.gh2_duel_user on delete cascade,
  score int not null, run uuid not null references public.gh2_raid_run on delete cascade, n int not null default 1,
  got_at timestamptz not null default now(), claimed boolean not null default false, primary key (wk, name));
create index gh2_raid_best_top on public.gh2_raid_best(wk, score desc);
alter table public.gh2_raid_run enable row level security;
alter table public.gh2_raid_best enable row level security;
revoke all on public.gh2_raid_run, public.gh2_raid_best from public, anon, authenticated;

-- 이번 주 신수. 게임의 raidBeast 와 같은 차례
create function public._gh2_raid_beast(w date) returns text language sql immutable set search_path = '' as $$
  select (array['dragon','bird','kirin','tiger','turtle'])[((w - date '1970-01-01') + 3) / 7 % 5 + 1] $$;
-- 레벨에서 나올 수 있는 최고 점수(2026-12-31 측정: 모든 값이 최대일 때 Lv1 1.4만 · Lv21 5.5만 · Lv50 10만)에 여유를 둔 상한
create function public._gh2_raid_cap(lv int) returns int language sql immutable set search_path = '' as $$ select 20000 + 2200 * lv $$;
-- 임의 문파 100곳의 이번 주 점수. 1번 약 3만 ~ 100번 약 3천, 주마다 ±8%
create function public._gh2_raid_bots(w date) returns table(bot int, score int) language sql immutable set search_path = '' as $$
  select g, round((3000 + 27000 * power((100 - g) / 99.0, 1.6)) * (0.92 + 0.16 * (hashtext(w::text || ':' || g) & 65535) / 65535.0))::int from generate_series(1, 100) g $$;
-- 한 주의 순위: 유저와 임의 문파를 함께 센다. 점수가 같으면 유저가, 유저끼리는 먼저 낸 쪽이 앞
create function public._gh2_raid_rank(w date) returns table(rank int, name text, bot int, score int, run uuid) language sql stable set search_path = '' as $$
  select row_number() over (order by x.score desc, (x.name is null), x.got_at, x.bot)::int, x.name, x.bot, x.score, x.run from (
    select b.name, null::int bot, b.score, b.run, b.got_at from public.gh2_raid_best b where b.wk = w
    union all select null, t.bot, t.score, null, null from public._gh2_raid_bots(w) t) x $$;


create function public.gh2_raid_start(p_name text, p_key text, p_sect text, p_at jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; v_lv int; used int; w date := public._gh2_duel_wk(); r public.gh2_raid_run;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  v_lv := public._gh2_duel_check('team', p_at); if v_lv is null then return jsonb_build_object('status', 'badteam'); end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;   -- 이 줄을 잠가 같은 이름의 동시 요청을 차례로 받는다
  select count(*) into used from public.gh2_raid_run where name = p_name and created_at >= public._gh2_duel_day()::timestamp at time zone 'Asia/Seoul';
  if used >= 2 then return jsonb_build_object('status', 'limit'); end if;
  delete from public.gh2_raid_run x where x.name = p_name and x.created_at < now() - interval '14 days' and not exists (select 1 from public.gh2_raid_best b where b.run = x.id);
  insert into public.gh2_raid_run(name, wk, beast, seed, at, lv) values (p_name, w, public._gh2_raid_beast(w), floor(random() * 2147483647)::int, p_at, v_lv) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'beast', r.beast, 'wk', r.wk, 'at', r.at);
end $$;

-- 2) 결과: 한 도전에 한 번, 10분 안, 같은 주, 상한 안의 점수만 받는다
create function public.gh2_raid_end(p_name text, p_key text, p_id uuid, p_score int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r public.gh2_raid_run; k int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into r from public.gh2_raid_run where id = p_id and name = p_name for update;
  if not found or r.ended_at is not null or r.wk <> public._gh2_duel_wk() or r.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  if p_score is null or p_score < 0 or p_score > public._gh2_raid_cap(r.lv) then
    update public.gh2_raid_run set ended_at = now() where id = p_id; return jsonb_build_object('status', 'badscore'); end if;
  update public.gh2_raid_run set score = p_score, ended_at = now() where id = p_id;
  insert into public.gh2_raid_best as b (wk, name, score, run) values (r.wk, p_name, p_score, p_id)
    on conflict (wk, name) do update set n = b.n + 1, score = greatest(b.score, excluded.score),
      run = case when excluded.score > b.score then excluded.run else b.run end, got_at = case when excluded.score > b.score then now() else b.got_at end;
  select x.rank into k from public._gh2_raid_rank(r.wk) x where x.name = p_name;
  return jsonb_build_object('status', 'ok', 'rank', k, 'best', (select score from public.gh2_raid_best where wk = r.wk and name = p_name));
end $$;

-- 3) 순위표: 상위 10곳과 내 앞뒤 5곳. 유저는 배치와 씨앗을 함께 주어 누구나 그 전투를 다시 볼 수 있다
create function public.gh2_raid_board(p_name text) returns jsonb language sql stable security definer set search_path = '' as $$
  with a as materialized (select * from public._gh2_raid_rank(public._gh2_duel_wk())), me as (select rank from a where name = p_name)
  select jsonb_build_object('wk', public._gh2_duel_wk(), 'beast', public._gh2_raid_beast(public._gh2_duel_wk()), 'rank', (select rank from me), 'total', (select count(*) from a),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'bot', a.bot, 'user', a.name, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', r.lv, 'seed', r.seed, 'at', r.at) order by a.rank), '[]'::jsonb))
  from a left join public.gh2_duel_user u on u.name = a.name left join public.gh2_raid_run r on r.id = a.run
  where a.rank <= 10 or abs(a.rank - (select rank from me)) <= 5 $$;

-- 4) 지난주 보상: 받을 순위를 한 번만 돌려주고, 게임이 정해진 표대로 우편을 만든다. 50위 밖은 그 주 3번 이상 도전해야 한다
create function public.gh2_raid_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.gh2_raid_best set claimed = true where name = p_name and not claimed and wk < public._gh2_duel_wk() returning wk, n, score),
    d as (select c.wk, c.n, c.score, public._gh2_raid_beast(c.wk) beast, k.rank from c cross join lateral (select x.rank from public._gh2_raid_rank(c.wk) x where x.name = p_name) k)
  select coalesce(jsonb_agg(to_jsonb(d) order by d.wk), '[]'::jsonb) into r from d where d.rank <= 50 or d.n >= 3;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;

revoke all on function public._gh2_raid_beast(date), public._gh2_raid_cap(int), public._gh2_raid_bots(date), public._gh2_raid_rank(date),
  public.gh2_raid_start(text,text,text,jsonb), public.gh2_raid_end(text,text,uuid,int), public.gh2_raid_board(text), public.gh2_raid_claim(text,text) from public, anon, authenticated;
grant execute on function public.gh2_raid_start(text,text,text,jsonb), public.gh2_raid_end(text,text,uuid,int), public.gh2_raid_board(text), public.gh2_raid_claim(text,text) to anon;

-- 3. 명인록

create table public.gh2_fight_best(
  wk date not null, weapon text not null check (weapon in ('sword','dagger')), name text not null references public.gh2_duel_user on delete cascade,
  score int not null check (score > 0), lv int not null, secs int not null, bosses int not null, who text not null default '', got_at timestamptz not null default now(),
  primary key (wk, weapon, name));
create index gh2_fight_best_top on public.gh2_fight_best(wk, weapon, score desc);
alter table public.gh2_fight_best enable row level security;
revoke all on public.gh2_fight_best from public, anon, authenticated;

-- 1) 전투 기록: 그 주 무기별 최고 점수 하나. 점수 = (파×1000 + 처치) × 등급(최대 3)이고 한 파는 게임 시간 10초 이상이라, 시간으로 나올 수 없는 점수는 거절한다
create function public.gh2_fight_put(p_name text, p_key text, p_sect text, p_weapon text, p_score int, p_lv int, p_secs int, p_bosses int, p_who text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; w date := public._gh2_duel_wk(); k int; v int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_weapon is null or p_weapon not in ('sword','dagger') or p_score is null or p_secs is null or p_score <= 0 or p_secs not between 1 and 7200 or coalesce(p_lv, 0) not between 1 and 999 or coalesce(p_bosses, -1) not between 0 and 100
    or p_score > 3 * (least(p_secs / 10 + 2, 100) * 1000 + least(p_secs * 60, 60000)) then return jsonb_build_object('status', 'badscore'); end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.gh2_fight_best as b (wk, weapon, name, score, lv, secs, bosses, who) values (w, p_weapon, p_name, p_score, p_lv, p_secs, p_bosses, left(coalesce(p_who, ''), 10))
    on conflict (wk, weapon, name) do update set score = excluded.score, lv = excluded.lv, secs = excluded.secs, bosses = excluded.bosses, who = excluded.who, got_at = now() where excluded.score > b.score;
  select score into v from public.gh2_fight_best where wk = w and weapon = p_weapon and name = p_name;
  select count(*) + 1 into k from public.gh2_fight_best b, public.gh2_fight_best m where m.wk = w and m.weapon = p_weapon and m.name = p_name and b.wk = w and b.weapon = p_weapon and (b.score > m.score or b.score = m.score and b.got_at < m.got_at);
  return jsonb_build_object('status', 'ok', 'best', v, 'rank', k);
end $$;

-- 신수 p_beast 가 나온 주. p_back = 0 이면 가장 최근, 1 이면 그 앞번(다섯 주 전)
create function public._gh2_raid_wk(p_beast text, p_back int) returns date language sql stable set search_path = '' as $$
  select w - 35 * p_back from (select public._gh2_duel_wk() - 7 * g w from generate_series(0, 4) g) x where public._gh2_raid_beast(w) = p_beast $$;

-- 2) 명인록: kind fight(sword·dagger) · raid(신수) · duel(solo·team), p_back 0 = 이번 시즌, 1 = 지난 시즌. 상위 10곳과 내 앞뒤 2곳
create function public.gh2_rank_board(p_name text, p_kind text, p_sub text, p_back int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public._gh2_duel_wk() - 7 * p_back; r jsonb; me int; n int;
begin
  if p_back is null or p_back not in (0, 1) or coalesce(p_kind, '') not in ('fight','raid','duel') or p_sub is null
    or not (case p_kind when 'fight' then p_sub in ('sword','dagger') when 'duel' then p_sub in ('solo','team') else p_sub in ('dragon','bird','kirin','tiger','turtle') end) then return jsonb_build_object('status', 'bad'); end if;
  perform public._gh2_duel_settle();
  if p_kind = 'raid' then w := public._gh2_raid_wk(p_sub, p_back); end if;
  with a as materialized (
    select row_number() over (order by b.score desc, b.got_at)::int rank, b.name, null::int bot, b.score, b.lv, b.who, b.secs from public.gh2_fight_best b where p_kind = 'fight' and b.wk = w and b.weapon = p_sub
    union all select x.rank, x.name, x.bot, x.score, y.lv, null, null from public._gh2_raid_rank(w) x left join public.gh2_raid_run y on y.id = x.run where p_kind = 'raid' and w >= date '2026-12-28'
    union all select x.rank, x.name, x.bot, null, t.lv, null, null from public.gh2_duel_rank x left join public.gh2_duel_team t on t.name = x.name and t.mode = x.mode where p_kind = 'duel' and p_back = 0 and x.mode = p_sub
    union all select x.rank, x.name, null, null, null, null, null from public.gh2_duel_week x where p_kind = 'duel' and p_back = 1 and x.wk = w and x.mode = p_sub),
  m as (select a.rank from a where a.name = p_name)
  select (select m.rank from m), (select count(*) from a), coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'user', a.name, 'bot', a.bot, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', a.lv, 'who', a.who, 'secs', a.secs) order by a.rank), '[]'::jsonb)
    into me, n, r from a left join public.gh2_duel_user u on u.name = a.name where a.rank <= 10 or abs(a.rank - (select m.rank from m)) <= 2;
  return jsonb_build_object('status', 'ok', 'wk', w, 'rank', me, 'total', n, 'rows', r);
end $$;

revoke all on function public._gh2_raid_wk(text,int), public.gh2_fight_put(text,text,text,text,int,int,int,int,text), public.gh2_rank_board(text,text,text,int) from public, anon, authenticated;
grant execute on function public.gh2_fight_put(text,text,text,text,int,int,int,int,text), public.gh2_rank_board(text,text,text,int) to anon;

alter table public.gh2_fight_best drop constraint gh2_fight_best_weapon_check;
alter table public.gh2_fight_best add constraint gh2_fight_best_weapon_check check (weapon in ('sword','dagger','blade','spear','fist'));

create or replace function public.gh2_fight_put(p_name text, p_key text, p_sect text, p_weapon text, p_score int, p_lv int, p_secs int, p_bosses int, p_who text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; w date := public._gh2_duel_wk(); k int; v int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_weapon is null or p_weapon not in ('sword','dagger','blade','spear','fist') or p_score is null or p_secs is null or p_score <= 0 or p_secs not between 1 and 7200 or coalesce(p_lv, 0) not between 1 and 999 or coalesce(p_bosses, -1) not between 0 and 100
    or p_score > 3 * (least(p_secs / 10 + 2, 100) * 1000 + least(p_secs * 60, 60000)) then return jsonb_build_object('status', 'badscore'); end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.gh2_fight_best as b (wk, weapon, name, score, lv, secs, bosses, who) values (w, p_weapon, p_name, p_score, p_lv, p_secs, p_bosses, left(coalesce(p_who, ''), 10))
    on conflict (wk, weapon, name) do update set score = excluded.score, lv = excluded.lv, secs = excluded.secs, bosses = excluded.bosses, who = excluded.who, got_at = now() where excluded.score > b.score;
  select score into v from public.gh2_fight_best where wk = w and weapon = p_weapon and name = p_name;
  select count(*) + 1 into k from public.gh2_fight_best b, public.gh2_fight_best m where m.wk = w and m.weapon = p_weapon and m.name = p_name and b.wk = w and b.weapon = p_weapon and (b.score > m.score or b.score = m.score and b.got_at < m.got_at);
  return jsonb_build_object('status', 'ok', 'best', v, 'rank', k);
end $$;

create or replace function public.gh2_rank_board(p_name text, p_kind text, p_sub text, p_back int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public._gh2_duel_wk() - 7 * p_back; r jsonb; me int; n int;
begin
  if p_back is null or p_back not in (0, 1) or coalesce(p_kind, '') not in ('fight','raid','duel') or p_sub is null
    or not (case p_kind when 'fight' then p_sub in ('sword','dagger','blade','spear','fist') when 'duel' then p_sub in ('solo','team') else p_sub in ('dragon','bird','kirin','tiger','turtle') end) then return jsonb_build_object('status', 'bad'); end if;
  perform public._gh2_duel_settle();
  if p_kind = 'raid' then w := public._gh2_raid_wk(p_sub, p_back); end if;
  with a as materialized (
    select row_number() over (order by b.score desc, b.got_at)::int rank, b.name, null::int bot, b.score, b.lv, b.who, b.secs from public.gh2_fight_best b where p_kind = 'fight' and b.wk = w and b.weapon = p_sub
    union all select x.rank, x.name, x.bot, x.score, y.lv, null, null from public._gh2_raid_rank(w) x left join public.gh2_raid_run y on y.id = x.run where p_kind = 'raid' and w >= date '2026-12-28'
    union all select x.rank, x.name, x.bot, null, t.lv, null, null from public.gh2_duel_rank x left join public.gh2_duel_team t on t.name = x.name and t.mode = x.mode where p_kind = 'duel' and p_back = 0 and x.mode = p_sub
    union all select x.rank, x.name, null, null, null, null, null from public.gh2_duel_week x where p_kind = 'duel' and p_back = 1 and x.wk = w and x.mode = p_sub),
  m as (select a.rank from a where a.name = p_name)
  select (select m.rank from m), (select count(*) from a), coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'user', a.name, 'bot', a.bot, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', a.lv, 'who', a.who, 'secs', a.secs) order by a.rank), '[]'::jsonb)
    into me, n, r from a left join public.gh2_duel_user u on u.name = a.name where a.rank <= 10 or abs(a.rank - (select m.rank from m)) <= 2;
  return jsonb_build_object('status', 'ok', 'wk', w, 'rank', me, 'total', n, 'rows', r);
end $$;

-- 4. 약탈

-- 강호 지도에 들어선 문파. lot = 지도의 자리 번호(0~685, 한 자리에 한 문파). stock = 올린 때 장원에 쌓여 있던 양, rate = 시간당 생산량
create table public.gh2_loot_sect(
  name text primary key references public.gh2_duel_user on delete cascade,
  lot int not null unique check (lot between 0 and 685),
  lv int not null check (lv between 1 and 30), gate int not null check (gate between 0 and 30),
  def jsonb not null, def_n int not null check (def_n between 0 and 3), def_lv int not null,
  stock jsonb not null, rate jsonb not null,
  shield timestamptz, updated_at timestamptz not null default now());
-- 약탈 한 번. 팀이 도착하는 때(land_at)가 지나야 당한 쪽에 보인다
create table public.gh2_loot_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.gh2_duel_user on delete cascade,
  foe text not null references public.gh2_duel_user on delete cascade,
  lv int not null, seed int not null, at jsonb not null, def jsonb not null, gate int not null, gain jsonb not null,
  rev uuid, win boolean, land_at timestamptz not null, seen boolean not null default false,
  created_at timestamptz not null default now(), ended_at timestamptz, check (name <> foe));
create index gh2_loot_run_me on public.gh2_loot_run(name, created_at desc);
create index gh2_loot_run_foe on public.gh2_loot_run(foe, land_at desc);
create unique index gh2_loot_run_rev on public.gh2_loot_run(rev) where rev is not null;   -- 복수는 한 번에 한 번
alter table public.gh2_loot_sect enable row level security;
alter table public.gh2_loot_run enable row level security;
revoke all on public.gh2_loot_sect, public.gh2_loot_run from public, anon, authenticated;

-- 배치 검사: 9칸에 0~3명. 한 명씩 대련의 검사를 그대로 거친다. 맞으면 {n, lv(평균)}, 아니면 null
create function public._gh2_loot_team(p_at jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare q jsonb; v int; n int := 0; s int := 0; names text[] := '{}';
begin
  if p_at is null or jsonb_typeof(p_at) <> 'array' or jsonb_array_length(p_at) <> 9 or octet_length(p_at::text) > 12000 then return null; end if;
  for q in select value from jsonb_array_elements(p_at) loop
    if jsonb_typeof(q) = 'null' then continue; end if;
    v := public._gh2_duel_check('solo', jsonb_build_array(q, null, null, null, null, null, null, null, null));
    if v is null or (q->>'n') = any(names) then return null; end if;
    names := names || (q->>'n'); n := n + 1; s := s + v;
  end loop;
  return case when n > 3 then null else jsonb_build_object('n', n, 'lv', case when n = 0 then 0 else round(s::numeric / n)::int end) end;
end $$;
-- 네 재화의 수를 정해진 상한 안의 정수로
create function public._gh2_loot_nums(v jsonb, k numeric) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_object_agg(x.n, case when jsonb_typeof(v->x.n) = 'number' then greatest(0, least(x.m * k, floor((v->>x.n)::numeric))) else 0 end)
  from (values ('gold', 60000), ('herb', 90), ('ore', 90), ('hy', 20)) x(n, m) $$;
-- 지금 쌓여 있을 양의 10%: 올린 때의 양 + 그 뒤의 생산, 12시간분까지
create function public._gh2_loot_gain(s public.gh2_loot_sect) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_object_agg(k, floor(least(greatest((s.stock->>k)::numeric, (s.rate->>k)::numeric * 12), (s.stock->>k)::numeric + (s.rate->>k)::numeric * extract(epoch from now() - s.updated_at) / 3600) * 0.1))
  from unnest(array['gold','herb','ore','hy']) k $$;

-- 1) 내 문파 올리기. 처음이면 p_lots(들어가고 싶은 자리, 앞에서부터) 가운데 빈 첫 자리에 들어선다. 30일 동안 오지 않은 문파의 자리는 비운다
create function public.gh2_loot_put(p_name text, p_key text, p_sect text, p_lots int[], p_lv int, p_gate int, p_def jsonb, p_stock jsonb, p_rate jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; l int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._gh2_loot_team(p_def);
  if t is null or p_lv is null or p_lv not between 1 and 30 or p_gate is null or p_gate not between 0 and p_lv then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);
  select lot into l from public.gh2_loot_sect where name = p_name;
  if l is null then
    delete from public.gh2_loot_sect where updated_at < now() - interval '30 days';
    select x.v into l from unnest(p_lots[1:700]) with ordinality x(v, n) where x.v between 0 and 685 and not exists (select 1 from public.gh2_loot_sect s where s.lot = x.v) order by x.n limit 1;
    if l is null then return jsonb_build_object('status', 'full'); end if;
  end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.gh2_loot_sect as s (name, lot, lv, gate, def, def_n, def_lv, stock, rate)
    values (p_name, l, p_lv, p_gate, p_def, (t->>'n')::int, (t->>'lv')::int, public._gh2_loot_nums(p_stock, 12), public._gh2_loot_nums(p_rate, 1))
    on conflict (name) do update set lv = excluded.lv, gate = excluded.gate, def = excluded.def, def_n = excluded.def_n, def_lv = excluded.def_lv, stock = excluded.stock, rate = excluded.rate, updated_at = now();
  return jsonb_build_object('status', 'ok', 'lot', l);
end $$;

-- 2) 지도에 들어선 다른 문파 모두. 방어 인원은 수와 평균 레벨만 보인다
create function public.gh2_loot_map(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; me public.gh2_loot_sect;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into me from public.gh2_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  return jsonb_build_object('status', 'ok', 'shield', case when me.shield > now() then me.shield end, 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select s.name as user, coalesce(nullif(u.sect, ''), s.name) as name, s.lot, s.lv, s.gate, s.def_n, s.def_lv, case when s.shield > now() then s.shield end as shield
    from public.gh2_loot_sect s join public.gh2_duel_user u on u.name = s.name
    where s.name <> p_name order by s.updated_at desc limit 700) x));
end $$;


create function public.gh2_loot_start(p_name text, p_key text, p_foe text, p_at jsonb, p_sec int, p_rev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; me public.gh2_loot_sect; f public.gh2_loot_sect; r public.gh2_loot_run; used int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._gh2_loot_team(p_at); if t is null or (t->>'n')::int < 1 then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);                                                -- 두 명이 같은 성을 동시에 치지 못하게
  select count(*) into used from public.gh2_loot_run where name = p_name and rev is null and created_at >= public._gh2_duel_day()::timestamp at time zone 'Asia/Seoul';
  if p_rev is null and used >= 3 then return jsonb_build_object('status', 'limit'); end if;
  select * into me from public.gh2_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  select * into f from public.gh2_loot_sect where name = p_foe and name <> p_name; if not found then return jsonb_build_object('status', 'gone'); end if;
  if me.lv < 20 or f.lv < 20 then return jsonb_build_object('status', 'gone'); end if;    -- 약탈은 서로 장문전 Lv10 부터
  if p_rev is not null then
    if not exists (select 1 from public.gh2_loot_run x where x.id = p_rev and x.foe = p_name and x.name = p_foe and x.win and x.land_at <= now() and x.land_at > now() - interval '3 days')
      or exists (select 1 from public.gh2_loot_run x where x.rev = p_rev) then return jsonb_build_object('status', 'norev'); end if;
  elsif abs(f.lv - me.lv) > 5 then return jsonb_build_object('status', 'gone'); end if;
  -- 보호 중이거나 다른 약탈대가 이미 가고 있으면 칠 수 없다
  if f.shield > now() or exists (select 1 from public.gh2_loot_run x where x.foe = p_foe and ((x.ended_at is null and x.created_at > now() - interval '10 minutes') or (x.win and x.land_at > now()))) then return jsonb_build_object('status', 'shield'); end if;
  delete from public.gh2_loot_run x where x.created_at < now() - interval '30 days';
  insert into public.gh2_loot_run(name, foe, lv, seed, at, def, gate, gain, rev, land_at)
    values (p_name, p_foe, (t->>'lv')::int, floor(random() * 2147483647)::int, p_at, f.def, f.gate, public._gh2_loot_gain(f), p_rev, now() + make_interval(secs => greatest(300, least(3600, coalesce(p_sec, 1800))))) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'mine', r.at, 'def', r.def, 'gate', r.gate, 'gain', r.gain);
end $$;

-- 4) 결과: 한 번만, 10분 안. 이기면 도착한 때부터 8시간 동안 그 성을 보호한다
create function public.gh2_loot_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r public.gh2_loot_run; n int; l int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into r from public.gh2_loot_run where id = p_id and name = p_name for update;
  if not found or r.ended_at is not null or r.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  l := (public._gh2_loot_team(r.def)->>'lv')::int;
  p_win := coalesce(p_win, false) and l <= r.lv + 15;                                   -- 레벨 차가 너무 큰 승리는 인정하지 않는다
  update public.gh2_loot_run set win = p_win, ended_at = now() where id = p_id;
  if p_win then update public.gh2_loot_sect set shield = r.land_at + interval '8 hours' where name = r.foe; end if;
  return jsonb_build_object('status', 'ok', 'win', p_win);
end $$;

-- 5) 내가 당한 기록: 도착했고 아직 받지 않은 것을 한 번만 돌려준다
create function public.gh2_loot_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.gh2_loot_run set seen = true where foe = p_name and not seen and ended_at is not null and land_at <= now() returning id, name, win, gain, land_at)
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'user', c.name, 'name', coalesce(nullif(u.sect, ''), c.name), 'win', c.win, 'gain', case when c.win then c.gain end, 'at', c.land_at) order by c.land_at), '[]'::jsonb)
    into r from c join public.gh2_duel_user u on u.name = c.name;
  return jsonb_build_object('status', 'ok', 'rows', r);
end $$;

-- 게임(공개 열쇠)은 위의 다섯 함수만 부를 수 있다
revoke all on function public._gh2_loot_team(jsonb), public._gh2_loot_nums(jsonb,numeric), public._gh2_loot_gain(public.gh2_loot_sect),
  public.gh2_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.gh2_loot_map(text,text), public.gh2_loot_start(text,text,text,jsonb,int,uuid), public.gh2_loot_end(text,text,uuid,boolean), public.gh2_loot_log(text,text) from public, anon, authenticated;
grant execute on function public.gh2_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.gh2_loot_map(text,text), public.gh2_loot_start(text,text,text,jsonb,int,uuid), public.gh2_loot_end(text,text,uuid,boolean), public.gh2_loot_log(text,text) to anon;

-- 5. 문파 자리와 보호

alter table public.gh2_loot_sect add column pass_until timestamptz;   -- 보호패가 끝나는 때

-- 0) 차 있는 자리. 문파를 세우기 전에도 보므로 계정을 묻지 않고, 문파 이름과 레벨만 보인다
create function public.gh2_loot_lots() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', 'ok', 'rows', coalesce(jsonb_agg(jsonb_build_object('lot', s.lot, 'name', coalesce(nullif(u.sect, ''), '이름 없는 문파'), 'lv', s.lv)), '[]'::jsonb))
  from public.gh2_loot_sect s join public.gh2_duel_user u on u.name = s.name where s.updated_at > now() - interval '30 days' $$;

-- 2) 지도: 보호가 끝나는 때(약탈 뒤 보호와 보호패 가운데 늦은 것)와 오래 비운 문파 표시, 내 보호패
create or replace function public.gh2_loot_map(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; me public.gh2_loot_sect;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into me from public.gh2_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  return jsonb_build_object('status', 'ok', 'shield', case when me.shield > now() then me.shield end, 'pass', case when me.pass_until > now() then me.pass_until end, 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select s.name as user, coalesce(nullif(u.sect, ''), s.name) as name, s.lot, s.lv, s.gate, s.def_n, s.def_lv, s.updated_at < now() - interval '3 days' as away,
      case when greatest(s.shield, s.pass_until) > now() then greatest(s.shield, s.pass_until) end as shield
    from public.gh2_loot_sect s join public.gh2_duel_user u on u.name = s.name
    where s.name <> p_name and s.updated_at > now() - interval '30 days' order by s.updated_at desc limit 700) x));
end $$;

-- 3) 약탈 출발. 보호패를 쓰는 중에 다른 유저를 치면 내 보호패가 풀린다
create or replace function public.gh2_loot_start(p_name text, p_key text, p_foe text, p_at jsonb, p_sec int, p_rev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; me public.gh2_loot_sect; f public.gh2_loot_sect; r public.gh2_loot_run; used int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._gh2_loot_team(p_at); if t is null or (t->>'n')::int < 1 then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);                                                -- 두 명이 같은 성을 동시에 치지 못하게
  select count(*) into used from public.gh2_loot_run where name = p_name and rev is null and created_at >= public._gh2_duel_day()::timestamp at time zone 'Asia/Seoul';
  if p_rev is null and used >= 3 then return jsonb_build_object('status', 'limit'); end if;
  select * into me from public.gh2_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  select * into f from public.gh2_loot_sect where name = p_foe and name <> p_name; if not found then return jsonb_build_object('status', 'gone'); end if;
  if me.lv < 20 or f.lv < 20 then return jsonb_build_object('status', 'gone'); end if;    -- 약탈은 서로 장문전 Lv20 부터
  if p_rev is not null then
    if not exists (select 1 from public.gh2_loot_run x where x.id = p_rev and x.foe = p_name and x.name = p_foe and x.win and x.land_at <= now() and x.land_at > now() - interval '3 days')
      or exists (select 1 from public.gh2_loot_run x where x.rev = p_rev) then return jsonb_build_object('status', 'norev'); end if;
  elsif abs(f.lv - me.lv) > 5 then return jsonb_build_object('status', 'gone'); end if;
  -- 보호 중이거나, 3일 동안 오지 않았거나, 다른 약탈대가 이미 가고 있으면 칠 수 없다
  if f.shield > now() or f.pass_until > now() or f.updated_at < now() - interval '3 days' or exists (select 1 from public.gh2_loot_run x where x.foe = p_foe and ((x.ended_at is null and x.created_at > now() - interval '10 minutes') or (x.win and x.land_at > now()))) then return jsonb_build_object('status', 'shield'); end if;
  update public.gh2_loot_sect set pass_until = null where name = p_name and pass_until is not null;
  delete from public.gh2_loot_run x where x.created_at < now() - interval '30 days';
  insert into public.gh2_loot_run(name, foe, lv, seed, at, def, gate, gain, rev, land_at)
    values (p_name, p_foe, (t->>'lv')::int, floor(random() * 2147483647)::int, p_at, f.def, f.gate, public._gh2_loot_gain(f), p_rev, now() + make_interval(secs => greatest(300, least(3600, coalesce(p_sec, 1800))))) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'mine', r.at, 'def', r.def, 'gate', r.gate, 'gain', r.gain);
end $$;

-- 6) 보호패 쓰기: 8시간 또는 24시간. 이미 쓰는 중이면 더 쓸 수 없다
create function public.gh2_loot_guard(p_name text, p_key text, p_hours int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; u timestamptz;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_hours is null or p_hours not in (8, 24) then return jsonb_build_object('status', 'bad'); end if;
  update public.gh2_loot_sect set pass_until = now() + make_interval(hours => p_hours) where name = p_name and (pass_until is null or pass_until <= now()) returning pass_until into u;
  if u is null then return jsonb_build_object('status', case when exists (select 1 from public.gh2_loot_sect where name = p_name) then 'on' else 'nosect' end); end if;
  return jsonb_build_object('status', 'ok', 'until', u);
end $$;

-- 7) 자리 옮기기: 빈자리로만
create function public.gh2_loot_move(p_name text, p_key text, p_lot int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_lot is null or p_lot not between 0 and 685 then return jsonb_build_object('status', 'bad'); end if;
  perform pg_advisory_xact_lock(884201);
  if not exists (select 1 from public.gh2_loot_sect where name = p_name) then return jsonb_build_object('status', 'nosect'); end if;
  delete from public.gh2_loot_sect where lot = p_lot and name <> p_name and updated_at < now() - interval '30 days';
  if exists (select 1 from public.gh2_loot_sect where lot = p_lot and name <> p_name) then return jsonb_build_object('status', 'taken'); end if;
  update public.gh2_loot_sect set lot = p_lot, updated_at = now() where name = p_name;
  return jsonb_build_object('status', 'ok', 'lot', p_lot);
end $$;

revoke all on function public.gh2_loot_lots(), public.gh2_loot_guard(text,text,int), public.gh2_loot_move(text,text,int) from public, anon, authenticated;
grant execute on function public.gh2_loot_lots(), public.gh2_loot_guard(text,text,int), public.gh2_loot_move(text,text,int) to anon;

alter table public.gh2_loot_sect alter column lot drop not null;
create function public._gh2_loot_seal() returns void language sql security definer set search_path = '' as $$
  update public.gh2_loot_sect set lot = null where lot is not null and updated_at < now() - interval '30 days' $$;

-- 1) 내 문파 올리기. 봉문한 문파면 'sealed' 만 돌려주고 아무것도 바꾸지 않는다
create or replace function public.gh2_loot_put(p_name text, p_key text, p_sect text, p_lots int[], p_lv int, p_gate int, p_def jsonb, p_stock jsonb, p_rate jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; l int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._gh2_loot_team(p_def);
  if t is null or p_lv is null or p_lv not between 1 and 30 or p_gate is null or p_gate not between 0 and p_lv then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);
  perform public._gh2_loot_seal();
  select lot into l from public.gh2_loot_sect where name = p_name;
  if found and l is null then return jsonb_build_object('status', 'sealed'); end if;
  if l is null then
    select x.v into l from unnest(p_lots[1:700]) with ordinality x(v, n) where x.v between 0 and 685 and not exists (select 1 from public.gh2_loot_sect s where s.lot = x.v) order by x.n limit 1;
    if l is null then return jsonb_build_object('status', 'full'); end if;
  end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.gh2_loot_sect as s (name, lot, lv, gate, def, def_n, def_lv, stock, rate)
    values (p_name, l, p_lv, p_gate, p_def, (t->>'n')::int, (t->>'lv')::int, public._gh2_loot_nums(p_stock, 12), public._gh2_loot_nums(p_rate, 1))
    on conflict (name) do update set lv = excluded.lv, gate = excluded.gate, def = excluded.def, def_n = excluded.def_n, def_lv = excluded.def_lv, stock = excluded.stock, rate = excluded.rate, updated_at = now();
  return jsonb_build_object('status', 'ok', 'lot', l);
end $$;

-- 7) 자리 옮기기와 봉문 풀기: 빈자리로만
create or replace function public.gh2_loot_move(p_name text, p_key text, p_lot int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_lot is null or p_lot not between 0 and 685 then return jsonb_build_object('status', 'bad'); end if;
  perform pg_advisory_xact_lock(884201);
  if not exists (select 1 from public.gh2_loot_sect where name = p_name) then return jsonb_build_object('status', 'nosect'); end if;
  perform public._gh2_loot_seal();
  if exists (select 1 from public.gh2_loot_sect where lot = p_lot and name <> p_name) then return jsonb_build_object('status', 'taken'); end if;
  update public.gh2_loot_sect set lot = p_lot, updated_at = now() where name = p_name;
  return jsonb_build_object('status', 'ok', 'lot', p_lot);
end $$;

-- 8) 「처음부터」로 문파를 지울 때 지도에서도 뺀다. 계정과 대련·레이드·명인록 기록은 그대로 둔다
create function public.gh2_loot_leave(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  delete from public.gh2_loot_sect where name = p_name;
  return jsonb_build_object('status', 'ok');
end $$;
revoke all on function public._gh2_loot_seal(), public.gh2_loot_leave(text,text) from public, anon, authenticated;
grant execute on function public.gh2_loot_leave(text,text) to anon;

-- 6. 진행 저장. 기존 gh_save 는 20,000바이트까지만 받아, 많이 키운 문파(잰 값 약 75,000)가 저장되지 않는다. 기존 함수는 두고 큰 저장을 받는 것을 더한다
create function public.gh2_save(p_name text, p_pin text, p_save jsonb) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;
begin
  if p_save is null or jsonb_typeof(p_save) <> 'object' or p_save = '{}'::jsonb or pg_column_size(p_save) > 300000 then return 'badsave'; end if;
  s := public._gh_auth(p_name, p_pin, false); if s is distinct from 'ok' then return coalesce(s, 'bad'); end if;
  update public.players set save = p_save, updated_at = now() where name = p_name;
  return 'ok';
end $$;
revoke all on function public.gh2_save(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.gh2_save(text,text,jsonb) to anon;

-- 7. 계정 삭제. 옛 명인록(runs)과 계정(players)까지 지운다
create function public._gh2_duel_drop(p_name text) returns void language plpgsql security definer set search_path = '' as $$
declare m text; g int; b int;
begin
  perform pg_advisory_xact_lock(884200);
  perform pg_advisory_xact_lock(884201);
  set constraints public.gh2_duel_rank_pkey deferred;
  foreach m in array array['solo','team'] loop
    select rank into g from public.gh2_duel_rank where mode = m and name = p_name;
    if g is null then continue; end if;
    delete from public.gh2_duel_rank where mode = m and name = p_name;
    update public.gh2_duel_rank set rank = rank - 1 where mode = m and rank > g;
    select min(x) into b from generate_series(1, 100) x where not exists (select 1 from public.gh2_duel_rank r where r.mode = m and r.bot = x);
    if b is not null then insert into public.gh2_duel_rank(mode, rank, bot) select m, coalesce(max(rank), 0) + 1, b from public.gh2_duel_rank where mode = m; end if;
  end loop;
  delete from public.gh2_duel_user where name = p_name;
end $$;
create function public.gh2_duel_delete(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare st text;
begin
  st := public._gh_auth(p_name, p_key, false); if st is distinct from 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_drop(p_name);
  delete from public.runs where name = p_name;
  delete from public.players where name = p_name;
  return jsonb_build_object('status', 'ok');
end $$;
revoke all on function public._gh2_duel_drop(text), public.gh2_duel_delete(text,text) from public, anon, authenticated;
grant execute on function public.gh2_duel_delete(text,text) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행. 대련·레이드·명인록·약탈 기록이 모두 사라진다)
-- do $x$ declare r record; begin for r in select oid::regprocedure f from pg_proc where pronamespace = 'public'::regnamespace and proname = any(array['_gh2_duel_auth', '_gh2_duel_check', '_gh2_duel_day', '_gh2_duel_drop', '_gh2_duel_int', '_gh2_duel_settle', '_gh2_duel_wk', '_gh2_loot_gain', '_gh2_loot_nums', '_gh2_loot_seal', '_gh2_loot_team', '_gh2_raid_beast', '_gh2_raid_bots', '_gh2_raid_cap', '_gh2_raid_rank', '_gh2_raid_wk', 'gh2_duel_board', 'gh2_duel_claim', 'gh2_duel_delete', 'gh2_duel_end', 'gh2_duel_log', 'gh2_duel_put', 'gh2_duel_start', 'gh2_fight_put', 'gh2_loot_end', 'gh2_loot_guard', 'gh2_loot_leave', 'gh2_loot_log', 'gh2_loot_lots', 'gh2_loot_map', 'gh2_loot_move', 'gh2_loot_put', 'gh2_loot_start', 'gh2_raid_board', 'gh2_raid_claim', 'gh2_raid_end', 'gh2_raid_start', 'gh2_rank_board', 'gh2_save']) loop execute 'drop function ' || r.f || ' cascade'; end loop; end $x$;
-- drop table public.gh2_loot_run, public.gh2_loot_sect, public.gh2_fight_best, public.gh2_raid_best, public.gh2_raid_run, public.gh2_duel_state, public.gh2_duel_week, public.gh2_duel_match, public.gh2_duel_rank, public.gh2_duel_team, public.gh2_duel_user cascade;
