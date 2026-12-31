-- 신수레이드 주간 피해량 순위 (테스트용 gangho-dev 전용). duel_dev.sql 을 먼저 적용해야 한다: 이름·열쇠 확인과 배치 검사를 함께 쓴다
begin;
create table public.dev_raid_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.dev_duel_user on delete cascade,
  wk date not null, beast text not null, seed int not null, at jsonb not null, lv int not null,
  score int check (score >= 0), created_at timestamptz not null default now(), ended_at timestamptz);
create index dev_raid_run_me on public.dev_raid_run(name, created_at desc);
-- 그 주 최고 기록 하나
create table public.dev_raid_best(
  wk date not null, name text not null references public.dev_duel_user on delete cascade,
  score int not null, run uuid not null references public.dev_raid_run on delete cascade, n int not null default 1,
  got_at timestamptz not null default now(), claimed boolean not null default false, primary key (wk, name));
create index dev_raid_best_top on public.dev_raid_best(wk, score desc);
alter table public.dev_raid_run enable row level security;
alter table public.dev_raid_best enable row level security;
revoke all on public.dev_raid_run, public.dev_raid_best from public, anon, authenticated;

-- 이번 주 신수. 게임의 raidBeast 와 같은 차례
create function public._dev_raid_beast(w date) returns text language sql immutable set search_path = '' as $$
  select (array['dragon','bird','kirin','tiger','turtle'])[((w - date '1970-01-01') + 3) / 7 % 5 + 1] $$;
-- 레벨에서 나올 수 있는 최고 점수(2026-12-31 측정: 모든 값이 최대일 때 Lv1 1.4만 · Lv21 5.5만 · Lv50 10만)에 여유를 둔 상한
create function public._dev_raid_cap(lv int) returns int language sql immutable set search_path = '' as $$ select 20000 + 2200 * lv $$;
-- 임의 문파 100곳의 이번 주 점수. 1번 약 3만 ~ 100번 약 3천, 주마다 ±8%
create function public._dev_raid_bots(w date) returns table(bot int, score int) language sql immutable set search_path = '' as $$
  select g, round((3000 + 27000 * power((100 - g) / 99.0, 1.6)) * (0.92 + 0.16 * (hashtext(w::text || ':' || g) & 65535) / 65535.0))::int from generate_series(1, 100) g $$;
-- 한 주의 순위: 유저와 임의 문파를 함께 센다. 점수가 같으면 유저가, 유저끼리는 먼저 낸 쪽이 앞
create function public._dev_raid_rank(w date) returns table(rank int, name text, bot int, score int, run uuid) language sql stable set search_path = '' as $$
  select row_number() over (order by x.score desc, (x.name is null), x.got_at, x.bot)::int, x.name, x.bot, x.score, x.run from (
    select b.name, null::int bot, b.score, b.run, b.got_at from public.dev_raid_best b where b.wk = w
    union all select null, t.bot, t.score, null, null from public._dev_raid_bots(w) t) x $$;

-- 1) 도전 시작: 서버가 신수와 씨앗을 정한다 (하루 2번은 게임이 지키고, 서버는 [테스트 · 횟수 채우기]를 위해 20번까지. 운영용은 2번)
create function public.dev_raid_start(p_name text, p_key text, p_sect text, p_at jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; v_lv int; used int; w date := public._dev_duel_wk(); r public.dev_raid_run;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  v_lv := public._dev_duel_check('team', p_at); if v_lv is null then return jsonb_build_object('status', 'badteam'); end if;
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;   -- 이 줄을 잠가 같은 이름의 동시 요청을 차례로 받는다
  select count(*) into used from public.dev_raid_run where name = p_name and created_at >= public._dev_duel_day()::timestamp at time zone 'Asia/Seoul';
  if used >= 20 then return jsonb_build_object('status', 'limit'); end if;
  delete from public.dev_raid_run x where x.name = p_name and x.created_at < now() - interval '14 days' and not exists (select 1 from public.dev_raid_best b where b.run = x.id);
  insert into public.dev_raid_run(name, wk, beast, seed, at, lv) values (p_name, w, public._dev_raid_beast(w), floor(random() * 2147483647)::int, p_at, v_lv) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'beast', r.beast, 'wk', r.wk, 'at', r.at);
end $$;

-- 2) 결과: 한 도전에 한 번, 10분 안, 같은 주, 상한 안의 점수만 받는다
create function public.dev_raid_end(p_name text, p_key text, p_id uuid, p_score int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r public.dev_raid_run; k int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into r from public.dev_raid_run where id = p_id and name = p_name for update;
  if not found or r.ended_at is not null or r.wk <> public._dev_duel_wk() or r.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  if p_score is null or p_score < 0 or p_score > public._dev_raid_cap(r.lv) then
    update public.dev_raid_run set ended_at = now() where id = p_id; return jsonb_build_object('status', 'badscore'); end if;
  update public.dev_raid_run set score = p_score, ended_at = now() where id = p_id;
  insert into public.dev_raid_best as b (wk, name, score, run) values (r.wk, p_name, p_score, p_id)
    on conflict (wk, name) do update set n = b.n + 1, score = greatest(b.score, excluded.score),
      run = case when excluded.score > b.score then excluded.run else b.run end, got_at = case when excluded.score > b.score then now() else b.got_at end;
  select x.rank into k from public._dev_raid_rank(r.wk) x where x.name = p_name;
  return jsonb_build_object('status', 'ok', 'rank', k, 'best', (select score from public.dev_raid_best where wk = r.wk and name = p_name));
end $$;

-- 3) 순위표: 상위 10곳과 내 앞뒤 5곳. 유저는 배치와 씨앗을 함께 주어 누구나 그 전투를 다시 볼 수 있다
create function public.dev_raid_board(p_name text) returns jsonb language sql stable security definer set search_path = '' as $$
  with a as materialized (select * from public._dev_raid_rank(public._dev_duel_wk())), me as (select rank from a where name = p_name)
  select jsonb_build_object('wk', public._dev_duel_wk(), 'beast', public._dev_raid_beast(public._dev_duel_wk()), 'rank', (select rank from me), 'total', (select count(*) from a),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'bot', a.bot, 'user', a.name, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', r.lv, 'seed', r.seed, 'at', r.at) order by a.rank), '[]'::jsonb))
  from a left join public.dev_duel_user u on u.name = a.name left join public.dev_raid_run r on r.id = a.run
  where a.rank <= 10 or abs(a.rank - (select rank from me)) <= 5 $$;

-- 4) 지난주 보상: 받을 순위를 한 번만 돌려주고, 게임이 정해진 표대로 우편을 만든다. 50위 밖은 그 주 3번 이상 도전해야 한다
create function public.dev_raid_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.dev_raid_best set claimed = true where name = p_name and not claimed and wk < public._dev_duel_wk() returning wk, n, score),
    d as (select c.wk, c.n, c.score, public._dev_raid_beast(c.wk) beast, k.rank from c cross join lateral (select x.rank from public._dev_raid_rank(c.wk) x where x.name = p_name) k)
  select coalesce(jsonb_agg(to_jsonb(d) order by d.wk), '[]'::jsonb) into r from d where d.rank <= 50 or d.n >= 3;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;

revoke all on function public._dev_raid_beast(date), public._dev_raid_cap(int), public._dev_raid_bots(date), public._dev_raid_rank(date),
  public.dev_raid_start(text,text,text,jsonb), public.dev_raid_end(text,text,uuid,int), public.dev_raid_board(text), public.dev_raid_claim(text,text) from public, anon, authenticated;
grant execute on function public.dev_raid_start(text,text,text,jsonb), public.dev_raid_end(text,text,uuid,int), public.dev_raid_board(text), public.dev_raid_claim(text,text) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행)
-- drop function public.dev_raid_start(text,text,text,jsonb), public.dev_raid_end(text,text,uuid,int), public.dev_raid_board(text), public.dev_raid_claim(text,text), public._dev_raid_rank(date), public._dev_raid_bots(date), public._dev_raid_cap(int), public._dev_raid_beast(date);
-- drop table public.dev_raid_best, public.dev_raid_run;
