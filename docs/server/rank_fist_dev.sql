-- 명인록 전투 부문에 권장(fist)을 더한다 (테스트용 gangho-dev 전용). rank_spear_dev.sql 다음에 적용한다. 이미 쌓인 기록은 바뀌지 않는다
begin;
alter table public.dev_fight_best drop constraint dev_fight_best_weapon_check;
alter table public.dev_fight_best add constraint dev_fight_best_weapon_check check (weapon in ('sword','dagger','blade','spear','fist'));

create or replace function public.dev_fight_put(p_name text, p_key text, p_sect text, p_weapon text, p_score int, p_lv int, p_secs int, p_bosses int, p_who text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; w date := public._dev_duel_wk(); k int; v int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_weapon is null or p_weapon not in ('sword','dagger','blade','spear','fist') or p_score is null or p_secs is null or p_score <= 0 or p_secs not between 1 and 7200 or coalesce(p_lv, 0) not between 1 and 999 or coalesce(p_bosses, -1) not between 0 and 100
    or p_score > 3 * (least(p_secs / 10 + 2, 100) * 1000 + least(p_secs * 60, 60000)) then return jsonb_build_object('status', 'badscore'); end if;
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.dev_fight_best as b (wk, weapon, name, score, lv, secs, bosses, who) values (w, p_weapon, p_name, p_score, p_lv, p_secs, p_bosses, left(coalesce(p_who, ''), 10))
    on conflict (wk, weapon, name) do update set score = excluded.score, lv = excluded.lv, secs = excluded.secs, bosses = excluded.bosses, who = excluded.who, got_at = now() where excluded.score > b.score;
  select score into v from public.dev_fight_best where wk = w and weapon = p_weapon and name = p_name;
  select count(*) + 1 into k from public.dev_fight_best b, public.dev_fight_best m where m.wk = w and m.weapon = p_weapon and m.name = p_name and b.wk = w and b.weapon = p_weapon and (b.score > m.score or b.score = m.score and b.got_at < m.got_at);
  return jsonb_build_object('status', 'ok', 'best', v, 'rank', k);
end $$;

create or replace function public.dev_rank_board(p_name text, p_kind text, p_sub text, p_back int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare w date := public._dev_duel_wk() - 7 * p_back; r jsonb; me int; n int;
begin
  if p_back is null or p_back not in (0, 1) or coalesce(p_kind, '') not in ('fight','raid','duel') or p_sub is null
    or not (case p_kind when 'fight' then p_sub in ('sword','dagger','blade','spear','fist') when 'duel' then p_sub in ('solo','team') else p_sub in ('dragon','bird','kirin','tiger','turtle') end) then return jsonb_build_object('status', 'bad'); end if;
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
commit;
