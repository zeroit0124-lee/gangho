create function public.gh2_loot_map(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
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
create function public.gh2_loot_start(p_name text, p_key text, p_foe text, p_at jsonb, p_sec int, p_rev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; me public.gh2_loot_sect; f public.gh2_loot_sect; r public.gh2_loot_run; used int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._gh2_loot_team(p_at); if t is null or (t->>'n')::int < 1 then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);
  select count(*) into used from public.gh2_loot_run where name = p_name and rev is null and created_at >= public._gh2_duel_day()::timestamp at time zone 'Asia/Seoul';
  if p_rev is null and used >= 3 then return jsonb_build_object('status', 'limit'); end if;
  select * into me from public.gh2_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  select * into f from public.gh2_loot_sect where name = p_foe and name <> p_name; if not found then return jsonb_build_object('status', 'gone'); end if;
  if me.lv < 20 or f.lv < 20 then return jsonb_build_object('status', 'gone'); end if;
  if p_rev is not null then
    if not exists (select 1 from public.gh2_loot_run x where x.id = p_rev and x.foe = p_name and x.name = p_foe and x.win and x.land_at <= now() and x.land_at > now() - interval '3 days')
      or exists (select 1 from public.gh2_loot_run x where x.rev = p_rev) then return jsonb_build_object('status', 'norev'); end if;
  elsif abs(f.lv - me.lv) > 5 then return jsonb_build_object('status', 'gone'); end if;
  if f.shield > now() or f.pass_until > now() or f.updated_at < now() - interval '3 days' or exists (select 1 from public.gh2_loot_run x where x.foe = p_foe and ((x.ended_at is null and x.created_at > now() - interval '10 minutes') or (x.win and x.land_at > now()))) then return jsonb_build_object('status', 'shield'); end if;
  update public.gh2_loot_sect set pass_until = null where name = p_name and pass_until is not null;
  delete from public.gh2_loot_run x where x.created_at < now() - interval '30 days';
  insert into public.gh2_loot_run(name, foe, lv, seed, at, def, gate, gain, rev, land_at)
    values (p_name, p_foe, (t->>'lv')::int, floor(random() * 2147483647)::int, p_at, f.def, f.gate, public._gh2_loot_gain(f), p_rev, now() + make_interval(secs => greatest(300, least(3600, coalesce(p_sec, 1800))))) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'mine', r.at, 'def', r.def, 'gate', r.gate, 'gain', r.gain);
end $$;
create function public.gh2_loot_guard(p_name text, p_key text, p_hours int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; u timestamptz;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  if p_hours is null or p_hours not in (8, 24) then return jsonb_build_object('status', 'bad'); end if;
  update public.gh2_loot_sect set pass_until = now() + make_interval(hours => p_hours) where name = p_name and (pass_until is null or pass_until <= now()) returning pass_until into u;
  if u is null then return jsonb_build_object('status', case when exists (select 1 from public.gh2_loot_sect where name = p_name) then 'on' else 'nosect' end); end if;
  return jsonb_build_object('status', 'ok', 'until', u);
end $$;
alter table public.gh2_loot_sect alter column lot drop not null;
create function public._gh2_loot_seal() returns void language sql security definer set search_path = '' as $$
  update public.gh2_loot_sect set lot = null where lot is not null and updated_at < now() - interval '30 days' $$;
create function public.gh2_loot_put(p_name text, p_key text, p_sect text, p_lots int[], p_lv int, p_gate int, p_def jsonb, p_stock jsonb, p_rate jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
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
create function public.gh2_loot_move(p_name text, p_key text, p_lot int) returns jsonb language plpgsql security definer set search_path = '' as $$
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
create function public.gh2_loot_leave(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  delete from public.gh2_loot_sect where name = p_name;
  return jsonb_build_object('status', 'ok');
end $$;
create function public.gh2_save(p_name text, p_pin text, p_save jsonb) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;
begin
  if p_save is null or jsonb_typeof(p_save) <> 'object' or p_save = '{}'::jsonb or pg_column_size(p_save) > 300000 then return 'badsave'; end if;
  s := public._gh_auth(p_name, p_pin, false); if s is distinct from 'ok' then return coalesce(s, 'bad'); end if;
  update public.players set save = p_save, updated_at = now() where name = p_name;
  return 'ok';
end $$;
revoke all on function public.gh2_loot_map(text,text), public.gh2_loot_start(text,text,text,jsonb,int,uuid), public.gh2_loot_guard(text,text,int), public._gh2_loot_seal(), public.gh2_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.gh2_loot_move(text,text,int), public.gh2_loot_leave(text,text), public.gh2_save(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.gh2_duel_put(text,text,text,text,jsonb), public.gh2_duel_start(text,text,text), public.gh2_duel_end(text,text,uuid,boolean), public.gh2_duel_board(text,text), public.gh2_duel_log(text,text), public.gh2_duel_claim(text,text) to anon;
grant execute on function public.gh2_raid_start(text,text,text,jsonb), public.gh2_raid_end(text,text,uuid,int), public.gh2_raid_board(text), public.gh2_raid_claim(text,text) to anon;
grant execute on function public.gh2_fight_put(text,text,text,text,int,int,int,int,text), public.gh2_rank_board(text,text,text,int) to anon;
grant execute on function public.gh2_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.gh2_loot_map(text,text), public.gh2_loot_start(text,text,text,jsonb,int,uuid), public.gh2_loot_end(text,text,uuid,boolean), public.gh2_loot_log(text,text) to anon;
grant execute on function public.gh2_loot_lots(), public.gh2_loot_guard(text,text,int), public.gh2_loot_move(text,text,int) to anon;
grant execute on function public.gh2_loot_leave(text,text) to anon;
grant execute on function public.gh2_save(text,text,jsonb) to anon;
