-- 봉문과 자리 비우기 (사용자 2027-01-02 07:25~07:27, 테스트용 gangho-dev 전용). guard_dev.sql 다음에 적용한다
-- 30일 동안 오지 않은 문파는 지우지 않고 봉문한다: 지도의 자리(lot)만 비운다. 돌아오면 자리를 골라(dev_loot_move) 그대로 이어 간다
begin;
alter table public.dev_loot_sect alter column lot drop not null;
create function public._dev_loot_seal() returns void language sql security definer set search_path = '' as $$
  update public.dev_loot_sect set lot = null where lot is not null and updated_at < now() - interval '30 days' $$;

-- 1) 내 문파 올리기. 봉문한 문파면 'sealed' 만 돌려주고 아무것도 바꾸지 않는다
create or replace function public.dev_loot_put(p_name text, p_key text, p_sect text, p_lots int[], p_lv int, p_gate int, p_def jsonb, p_stock jsonb, p_rate jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; l int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._dev_loot_team(p_def);
  if t is null or p_lv is null or p_lv not between 1 and 30 or p_gate is null or p_gate not between 0 and p_lv then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);
  perform public._dev_loot_seal();
  select lot into l from public.dev_loot_sect where name = p_name;
  if found and l is null then return jsonb_build_object('status', 'sealed'); end if;
  if l is null then
    select x.v into l from unnest(p_lots[1:700]) with ordinality x(v, n) where x.v between 0 and 685 and not exists (select 1 from public.dev_loot_sect s where s.lot = x.v) order by x.n limit 1;
    if l is null then return jsonb_build_object('status', 'full'); end if;
  end if;
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.dev_loot_sect as s (name, lot, lv, gate, def, def_n, def_lv, stock, rate)
    values (p_name, l, p_lv, p_gate, p_def, (t->>'n')::int, (t->>'lv')::int, public._dev_loot_nums(p_stock, 12), public._dev_loot_nums(p_rate, 1))
    on conflict (name) do update set lv = excluded.lv, gate = excluded.gate, def = excluded.def, def_n = excluded.def_n, def_lv = excluded.def_lv, stock = excluded.stock, rate = excluded.rate, updated_at = now();
  return jsonb_build_object('status', 'ok', 'lot', l);
end $$;

-- 7) 자리 옮기기와 봉문 풀기: 빈자리로만
create or replace function public.dev_loot_move(p_name text, p_key text, p_lot int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_lot is null or p_lot not between 0 and 685 then return jsonb_build_object('status', 'bad'); end if;
  perform pg_advisory_xact_lock(884201);
  if not exists (select 1 from public.dev_loot_sect where name = p_name) then return jsonb_build_object('status', 'nosect'); end if;
  perform public._dev_loot_seal();
  if exists (select 1 from public.dev_loot_sect where lot = p_lot and name <> p_name) then return jsonb_build_object('status', 'taken'); end if;
  update public.dev_loot_sect set lot = p_lot, updated_at = now() where name = p_name;
  return jsonb_build_object('status', 'ok', 'lot', p_lot);
end $$;

-- 8) 「처음부터」로 문파를 지울 때 지도에서도 뺀다. 계정과 대련·레이드·명인록 기록은 그대로 둔다
create function public.dev_loot_leave(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  delete from public.dev_loot_sect where name = p_name;
  return jsonb_build_object('status', 'ok');
end $$;
revoke all on function public._dev_loot_seal(), public.dev_loot_leave(text,text) from public, anon, authenticated;
grant execute on function public.dev_loot_leave(text,text) to anon;
commit;

-- 지우기: dev_loot_leave·_dev_loot_seal 을 지우고 dev_loot_put(loot_dev.sql)·dev_loot_move(guard_dev.sql)를 되돌린다
