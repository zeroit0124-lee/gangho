-- 명인록 주간 시즌 (테스트용 gangho-dev 전용). duel_dev.sql 과 raid_dev.sql 을 먼저 적용해야 한다. 시즌 = 월요일 0시(한국)부터 한 주
begin;
create table public.dev_fight_best(
  wk date not null, weapon text not null check (weapon in ('sword','dagger')), name text not null references public.dev_duel_user on delete cascade,
  score int not null check (score > 0), lv int not null, secs int not null, bosses int not null, who text not null default '', got_at timestamptz not null default now(),
  primary key (wk, weapon, name));
create index dev_fight_best_top on public.dev_fight_best(wk, weapon, score desc);
alter table public.dev_fight_best enable row level security;
revoke all on public.dev_fight_best from public, anon, authenticated;

-- 1) 전투 기록: 그 주 무기별 최고 점수 하나. 점수 = (파×1000 + 처치) × 등급(최대 3)이고 한 파는 게임 시간 10초 이상이라, 시간으로 나올 수 없는 점수는 거절한다
create function public.dev_fight_put(p_name text, p_key text, p_sect text, p_weapon text, p_score int, p_lv int, p_secs int, p_bosses int, p_who text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; w date := public._dev_duel_wk(); k int; v int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_weapon is null or p_weapon not in ('sword','dagger') or p_score is null or p_secs is null or p_score <= 0 or p_secs not between 1 and 7200 or coalesce(p_lv, 0) not between 1 and 999 or coalesce(p_bosses, -1) not between 0 and 100
    or p_score > 3 * (least(p_secs / 10 + 2, 100) * 1000 + least(p_secs * 60, 60000)) then return jsonb_build_object('status', 'badscore'); end if;
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.dev_fight_best as b (wk, weapon, name, score, lv, secs, bosses, who) values (w, p_weapon, p_name, p_score, p_lv, p_secs, p_bosses, left(coalesce(p_who, ''), 10))
    on conflict (wk, weapon, name) do update set score = excluded.score, lv = excluded.lv, secs = excluded.secs, bosses = excluded.bosses, who = excluded.who, got_at = now() where excluded.score > b.score;
  select score into v from public.dev_fight_best where wk = w and weapon = p_weapon and name = p_name;
  select count(*) + 1 into k from public.dev_fight_best b, public.dev_fight_best m where m.wk = w and m.weapon = p_weapon and m.name = p_name and b.wk = w and b.weapon = p_weapon and (b.score > m.score or b.score = m.score and b.got_at < m.got_at);
  return jsonb_build_object('status', 'ok', 'best', v, 'rank', k);
end $$;

-- 신수 p_beast 가 나온 주. p_back = 0 이면 가장 최근, 1 이면 그 앞번(다섯 주 전)
create function public._dev_raid_wk(p_beast text, p_back int) returns date language sql stable set search_path = '' as $$
  select w - 35 * p_back from (select public._dev_duel_wk() - 7 * g w from generate_series(0, 4) g) x where public._dev_raid_beast(w) = p_beast $$;

-- 2) 명인록: kind fight(sword·dagger) · raid(신수) · duel(solo·team), p_back 0 = 이번 시즌, 1 = 지난 시즌. 상위 10곳과 내 앞뒤 2곳
create function public.dev_rank_board(p_name text, p_kind text, p_sub text, p_back int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public._dev_duel_wk() - 7 * p_back; r jsonb; me int; n int;
begin
  if p_back is null or p_back not in (0, 1) or coalesce(p_kind, '') not in ('fight','raid','duel') or p_sub is null
    or not (case p_kind when 'fight' then p_sub in ('sword','dagger') when 'duel' then p_sub in ('solo','team') else p_sub in ('dragon','bird','kirin','tiger','turtle') end) then return jsonb_build_object('status', 'bad'); end if;
  perform public._dev_duel_settle();
  if p_kind = 'raid' then w := public._dev_raid_wk(p_sub, p_back); end if;
  with a as materialized (
    select row_number() over (order by b.score desc, b.got_at)::int rank, b.name, null::int bot, b.score, b.lv, b.who, b.secs from public.dev_fight_best b where p_kind = 'fight' and b.wk = w and b.weapon = p_sub
    union all select x.rank, x.name, x.bot, x.score, y.lv, null, null from public._dev_raid_rank(w) x left join public.dev_raid_run y on y.id = x.run where p_kind = 'raid' and w >= date '2026-12-28'
    union all select x.rank, x.name, x.bot, null, t.lv, null, null from public.dev_duel_rank x left join public.dev_duel_team t on t.name = x.name and t.mode = x.mode where p_kind = 'duel' and p_back = 0 and x.mode = p_sub
    union all select x.rank, x.name, null, null, null, null, null from public.dev_duel_week x where p_kind = 'duel' and p_back = 1 and x.wk = w and x.mode = p_sub),
  m as (select a.rank from a where a.name = p_name)
  select (select m.rank from m), (select count(*) from a), coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'user', a.name, 'bot', a.bot, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', a.lv, 'who', a.who, 'secs', a.secs) order by a.rank), '[]'::jsonb)
    into me, n, r from a left join public.dev_duel_user u on u.name = a.name where a.rank <= 10 or abs(a.rank - (select m.rank from m)) <= 2;
  return jsonb_build_object('status', 'ok', 'wk', w, 'rank', me, 'total', n, 'rows', r);
end $$;

revoke all on function public._dev_raid_wk(text,int), public.dev_fight_put(text,text,text,text,int,int,int,int,text), public.dev_rank_board(text,text,text,int) from public, anon, authenticated;
grant execute on function public.dev_fight_put(text,text,text,text,int,int,int,int,text), public.dev_rank_board(text,text,text,int) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행)
-- drop function public.dev_fight_put(text,text,text,text,int,int,int,int,text), public.dev_rank_board(text,text,text,int), public._dev_raid_wk(text,int);
-- drop table public.dev_fight_best;
