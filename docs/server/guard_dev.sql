-- 문파 자리·보호 (사용자 2027-01-02, 테스트용 gangho-dev 전용). loot_dev.sql 다음에 적용한다
-- 더하는 것: 차 있는 자리 보기, 보호패, 자리 옮기기. 바꾸는 것: 3일 동안 오지 않은 문파는 칠 수 없고, 유저끼리의 약탈은 서로 장문전 Lv20부터
begin;
alter table public.dev_loot_sect add column pass_until timestamptz;   -- 보호패가 끝나는 때

-- 0) 차 있는 자리. 문파를 세우기 전에도 보므로 계정을 묻지 않고, 문파 이름과 레벨만 보인다
create function public.dev_loot_lots() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', 'ok', 'rows', coalesce(jsonb_agg(jsonb_build_object('lot', s.lot, 'name', coalesce(nullif(u.sect, ''), '이름 없는 문파'), 'lv', s.lv)), '[]'::jsonb))
  from public.dev_loot_sect s join public.dev_duel_user u on u.name = s.name where s.updated_at > now() - interval '30 days' $$;

-- 2) 지도: 보호가 끝나는 때(약탈 뒤 보호와 보호패 가운데 늦은 것)와 오래 비운 문파 표시, 내 보호패
create or replace function public.dev_loot_map(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; me public.dev_loot_sect;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into me from public.dev_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  return jsonb_build_object('status', 'ok', 'shield', case when me.shield > now() then me.shield end, 'pass', case when me.pass_until > now() then me.pass_until end, 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select s.name as user, coalesce(nullif(u.sect, ''), s.name) as name, s.lot, s.lv, s.gate, s.def_n, s.def_lv, s.updated_at < now() - interval '3 days' as away,
      case when greatest(s.shield, s.pass_until) > now() then greatest(s.shield, s.pass_until) end as shield
    from public.dev_loot_sect s join public.dev_duel_user u on u.name = s.name
    where s.name <> p_name and s.updated_at > now() - interval '30 days' order by s.updated_at desc limit 700) x));
end $$;

-- 3) 약탈 출발. 보호패를 쓰는 중에 다른 유저를 치면 내 보호패가 풀린다
create or replace function public.dev_loot_start(p_name text, p_key text, p_foe text, p_at jsonb, p_sec int, p_rev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; me public.dev_loot_sect; f public.dev_loot_sect; r public.dev_loot_run; used int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._dev_loot_team(p_at); if t is null or (t->>'n')::int < 1 then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);                                                -- 두 명이 같은 성을 동시에 치지 못하게
  select count(*) into used from public.dev_loot_run where name = p_name and created_at >= public._dev_duel_day()::timestamp at time zone 'Asia/Seoul';
  if used >= 30 then return jsonb_build_object('status', 'limit'); end if;
  select * into me from public.dev_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  select * into f from public.dev_loot_sect where name = p_foe and name <> p_name; if not found then return jsonb_build_object('status', 'gone'); end if;
  if me.lv < 20 or f.lv < 20 then return jsonb_build_object('status', 'gone'); end if;    -- 약탈은 서로 장문전 Lv20 부터
  if p_rev is not null then
    if not exists (select 1 from public.dev_loot_run x where x.id = p_rev and x.foe = p_name and x.name = p_foe and x.win and x.land_at <= now() and x.land_at > now() - interval '3 days')
      or exists (select 1 from public.dev_loot_run x where x.rev = p_rev) then return jsonb_build_object('status', 'norev'); end if;
  elsif abs(f.lv - me.lv) > 5 then return jsonb_build_object('status', 'gone'); end if;
  -- 보호 중이거나, 3일 동안 오지 않았거나, 다른 약탈대가 이미 가고 있으면 칠 수 없다
  if f.shield > now() or f.pass_until > now() or f.updated_at < now() - interval '3 days' or exists (select 1 from public.dev_loot_run x where x.foe = p_foe and ((x.ended_at is null and x.created_at > now() - interval '10 minutes') or (x.win and x.land_at > now()))) then return jsonb_build_object('status', 'shield'); end if;
  update public.dev_loot_sect set pass_until = null where name = p_name and pass_until is not null;
  delete from public.dev_loot_run x where x.created_at < now() - interval '30 days';
  insert into public.dev_loot_run(name, foe, lv, seed, at, def, gate, gain, rev, land_at)
    values (p_name, p_foe, (t->>'lv')::int, floor(random() * 2147483647)::int, p_at, f.def, f.gate, public._dev_loot_gain(f), p_rev, now() + make_interval(secs => greatest(300, least(3600, coalesce(p_sec, 1800))))) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'mine', r.at, 'def', r.def, 'gate', r.gate, 'gain', r.gain);
end $$;

-- 6) 보호패 쓰기: 8시간 또는 24시간. 이미 쓰는 중이면 더 쓸 수 없다
create function public.dev_loot_guard(p_name text, p_key text, p_hours int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; u timestamptz;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_hours is null or p_hours not in (8, 24) then return jsonb_build_object('status', 'bad'); end if;
  update public.dev_loot_sect set pass_until = now() + make_interval(hours => p_hours) where name = p_name and (pass_until is null or pass_until <= now()) returning pass_until into u;
  if u is null then return jsonb_build_object('status', case when exists (select 1 from public.dev_loot_sect where name = p_name) then 'on' else 'nosect' end); end if;
  return jsonb_build_object('status', 'ok', 'until', u);
end $$;

-- 7) 자리 옮기기: 빈자리로만
create function public.dev_loot_move(p_name text, p_key text, p_lot int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_lot is null or p_lot not between 0 and 685 then return jsonb_build_object('status', 'bad'); end if;
  perform pg_advisory_xact_lock(884201);
  if not exists (select 1 from public.dev_loot_sect where name = p_name) then return jsonb_build_object('status', 'nosect'); end if;
  delete from public.dev_loot_sect where lot = p_lot and name <> p_name and updated_at < now() - interval '30 days';
  if exists (select 1 from public.dev_loot_sect where lot = p_lot and name <> p_name) then return jsonb_build_object('status', 'taken'); end if;
  update public.dev_loot_sect set lot = p_lot, updated_at = now() where name = p_name;
  return jsonb_build_object('status', 'ok', 'lot', p_lot);
end $$;

revoke all on function public.dev_loot_lots(), public.dev_loot_guard(text,text,int), public.dev_loot_move(text,text,int) from public, anon, authenticated;
grant execute on function public.dev_loot_lots(), public.dev_loot_guard(text,text,int), public.dev_loot_move(text,text,int) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행): 새 함수 셋과 pass_until 열을 지우고, dev_loot_map·dev_loot_start 를 loot_dev.sql 의 것으로 되돌린다
-- drop function public.dev_loot_lots(), public.dev_loot_guard(text,text,int), public.dev_loot_move(text,text,int);
