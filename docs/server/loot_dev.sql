-- 강호 지도 3단계 · 다른 유저의 성과 약탈 (테스트용 gangho-dev 전용). duel_dev.sql 을 먼저 적용해야 한다: 이름·열쇠 확인과 배치 검사를 함께 쓴다
-- 모든 이름이 dev_loot_ 로 시작한다. 운영 표와 gh_ 함수는 읽지도 바꾸지도 않는다. 되돌리기: 파일 끝의 「지우기」
begin;
-- 강호 지도에 들어선 문파. lot = 지도의 자리 번호(0~399, 한 자리에 한 문파). stock = 올린 때 장원에 쌓여 있던 양, rate = 시간당 생산량
create table public.dev_loot_sect(
  name text primary key references public.dev_duel_user on delete cascade,
  lot int not null unique check (lot between 0 and 399),
  lv int not null check (lv between 1 and 30), gate int not null check (gate between 0 and 30),
  def jsonb not null, def_n int not null check (def_n between 0 and 3), def_lv int not null,
  stock jsonb not null, rate jsonb not null,
  shield timestamptz, updated_at timestamptz not null default now());
-- 약탈 한 번. 팀이 도착하는 때(land_at)가 지나야 당한 쪽에 보인다
create table public.dev_loot_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.dev_duel_user on delete cascade,
  foe text not null references public.dev_duel_user on delete cascade,
  lv int not null, seed int not null, at jsonb not null, def jsonb not null, gate int not null, gain jsonb not null,
  rev uuid, win boolean, land_at timestamptz not null, seen boolean not null default false,
  created_at timestamptz not null default now(), ended_at timestamptz, check (name <> foe));
create index dev_loot_run_me on public.dev_loot_run(name, created_at desc);
create index dev_loot_run_foe on public.dev_loot_run(foe, land_at desc);
create unique index dev_loot_run_rev on public.dev_loot_run(rev) where rev is not null;   -- 복수는 한 번에 한 번
alter table public.dev_loot_sect enable row level security;
alter table public.dev_loot_run enable row level security;
revoke all on public.dev_loot_sect, public.dev_loot_run from public, anon, authenticated;

-- 배치 검사: 9칸에 0~3명. 한 명씩 대련의 검사를 그대로 거친다. 맞으면 {n, lv(평균)}, 아니면 null
create function public._dev_loot_team(p_at jsonb) returns jsonb language plpgsql immutable set search_path = '' as $$
declare q jsonb; v int; n int := 0; s int := 0; names text[] := '{}';
begin
  if p_at is null or jsonb_typeof(p_at) <> 'array' or jsonb_array_length(p_at) <> 9 or octet_length(p_at::text) > 12000 then return null; end if;
  for q in select value from jsonb_array_elements(p_at) loop
    if jsonb_typeof(q) = 'null' then continue; end if;
    v := public._dev_duel_check('solo', jsonb_build_array(q, null, null, null, null, null, null, null, null));
    if v is null or (q->>'n') = any(names) then return null; end if;
    names := names || (q->>'n'); n := n + 1; s := s + v;
  end loop;
  return case when n > 3 then null else jsonb_build_object('n', n, 'lv', case when n = 0 then 0 else round(s::numeric / n)::int end) end;
end $$;
-- 네 재화의 수를 정해진 상한 안의 정수로
create function public._dev_loot_nums(v jsonb, k numeric) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_object_agg(x.n, case when jsonb_typeof(v->x.n) = 'number' then greatest(0, least(x.m * k, floor((v->>x.n)::numeric))) else 0 end)
  from (values ('gold', 60000), ('herb', 90), ('ore', 90), ('hy', 20)) x(n, m) $$;
-- 지금 쌓여 있을 양의 10%: 올린 때의 양 + 그 뒤의 생산, 12시간분까지
create function public._dev_loot_gain(s public.dev_loot_sect) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_object_agg(k, floor(least(greatest((s.stock->>k)::numeric, (s.rate->>k)::numeric * 12), (s.stock->>k)::numeric + (s.rate->>k)::numeric * extract(epoch from now() - s.updated_at) / 3600) * 0.1))
  from unnest(array['gold','herb','ore','hy']) k $$;

-- 1) 내 문파 올리기. 처음이면 p_lots(들어가고 싶은 자리, 앞에서부터) 가운데 빈 첫 자리에 들어선다. 30일 동안 오지 않은 문파의 자리는 비운다
create function public.dev_loot_put(p_name text, p_key text, p_sect text, p_lots int[], p_lv int, p_gate int, p_def jsonb, p_stock jsonb, p_rate jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; l int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._dev_loot_team(p_def);
  if t is null or p_lv is null or p_lv not between 1 and 30 or p_gate is null or p_gate not between 0 and p_lv then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);
  select lot into l from public.dev_loot_sect where name = p_name;
  if l is null then
    delete from public.dev_loot_sect where updated_at < now() - interval '30 days';
    select x.v into l from unnest(p_lots[1:400]) with ordinality x(v, n) where x.v between 0 and 399 and not exists (select 1 from public.dev_loot_sect s where s.lot = x.v) order by x.n limit 1;
    if l is null then return jsonb_build_object('status', 'full'); end if;
  end if;
  update public.dev_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  insert into public.dev_loot_sect as s (name, lot, lv, gate, def, def_n, def_lv, stock, rate)
    values (p_name, l, p_lv, p_gate, p_def, (t->>'n')::int, (t->>'lv')::int, public._dev_loot_nums(p_stock, 12), public._dev_loot_nums(p_rate, 1))
    on conflict (name) do update set lv = excluded.lv, gate = excluded.gate, def = excluded.def, def_n = excluded.def_n, def_lv = excluded.def_lv, stock = excluded.stock, rate = excluded.rate, updated_at = now();
  return jsonb_build_object('status', 'ok', 'lot', l);
end $$;

-- 2) 지도에 들어선 다른 문파 모두. 방어 인원은 수와 평균 레벨만 보인다
create function public.dev_loot_map(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; me public.dev_loot_sect;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into me from public.dev_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  return jsonb_build_object('status', 'ok', 'shield', case when me.shield > now() then me.shield end, 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select s.name as user, coalesce(nullif(u.sect, ''), s.name) as name, s.lot, s.lv, s.gate, s.def_n, s.def_lv, case when s.shield > now() then s.shield end as shield
    from public.dev_loot_sect s join public.dev_duel_user u on u.name = s.name
    where s.name <> p_name order by s.updated_at desc limit 400) x));
end $$;

-- 3) 약탈 출발: 서버가 상대의 방어와 씨앗, 가져올 양을 정한다 (하루 3번은 게임이 지키고, 서버는 테스트를 위해 30번까지. 운영용은 3번)
create function public.dev_loot_start(p_name text, p_key text, p_foe text, p_at jsonb, p_sec int, p_rev uuid) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; t jsonb; me public.dev_loot_sect; f public.dev_loot_sect; r public.dev_loot_run; used int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  t := public._dev_loot_team(p_at); if t is null or (t->>'n')::int < 1 then return jsonb_build_object('status', 'badteam'); end if;
  perform pg_advisory_xact_lock(884201);                                                -- 두 명이 같은 성을 동시에 치지 못하게
  select count(*) into used from public.dev_loot_run where name = p_name and created_at >= public._dev_duel_day()::timestamp at time zone 'Asia/Seoul';
  if used >= 30 then return jsonb_build_object('status', 'limit'); end if;
  select * into me from public.dev_loot_sect where name = p_name; if not found then return jsonb_build_object('status', 'nosect'); end if;
  select * into f from public.dev_loot_sect where name = p_foe and name <> p_name; if not found then return jsonb_build_object('status', 'gone'); end if;
  if me.lv < 10 or f.lv < 10 then return jsonb_build_object('status', 'gone'); end if;    -- 약탈은 서로 장문전 Lv10 부터
  if p_rev is not null then
    if not exists (select 1 from public.dev_loot_run x where x.id = p_rev and x.foe = p_name and x.name = p_foe and x.win and x.land_at <= now() and x.land_at > now() - interval '3 days')
      or exists (select 1 from public.dev_loot_run x where x.rev = p_rev) then return jsonb_build_object('status', 'norev'); end if;
  elsif abs(f.lv - me.lv) > 5 then return jsonb_build_object('status', 'gone'); end if;
  -- 보호 중이거나 다른 약탈대가 이미 가고 있으면 칠 수 없다
  if f.shield > now() or exists (select 1 from public.dev_loot_run x where x.foe = p_foe and ((x.ended_at is null and x.created_at > now() - interval '10 minutes') or (x.win and x.land_at > now()))) then return jsonb_build_object('status', 'shield'); end if;
  delete from public.dev_loot_run x where x.created_at < now() - interval '30 days';
  insert into public.dev_loot_run(name, foe, lv, seed, at, def, gate, gain, rev, land_at)
    values (p_name, p_foe, (t->>'lv')::int, floor(random() * 2147483647)::int, p_at, f.def, f.gate, public._dev_loot_gain(f), p_rev, now() + make_interval(secs => greatest(300, least(3600, coalesce(p_sec, 1800))))) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'mine', r.at, 'def', r.def, 'gate', r.gate, 'gain', r.gain);
end $$;

-- 4) 결과: 한 번만, 10분 안. 이기면 도착한 때부터 8시간 동안 그 성을 보호한다
create function public.dev_loot_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r public.dev_loot_run; n int; l int;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into r from public.dev_loot_run where id = p_id and name = p_name for update;
  if not found or r.ended_at is not null or r.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  l := (public._dev_loot_team(r.def)->>'lv')::int;
  p_win := coalesce(p_win, false) and l <= r.lv + 15;                                   -- 레벨 차가 너무 큰 승리는 인정하지 않는다
  update public.dev_loot_run set win = p_win, ended_at = now() where id = p_id;
  if p_win then update public.dev_loot_sect set shield = r.land_at + interval '8 hours' where name = r.foe; end if;
  return jsonb_build_object('status', 'ok', 'win', p_win);
end $$;

-- 5) 내가 당한 기록: 도착했고 아직 받지 않은 것을 한 번만 돌려준다
create function public.dev_loot_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.dev_loot_run set seen = true where foe = p_name and not seen and ended_at is not null and land_at <= now() returning id, name, win, gain, land_at)
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'user', c.name, 'name', coalesce(nullif(u.sect, ''), c.name), 'win', c.win, 'gain', case when c.win then c.gain end, 'at', c.land_at) order by c.land_at), '[]'::jsonb)
    into r from c join public.dev_duel_user u on u.name = c.name;
  return jsonb_build_object('status', 'ok', 'rows', r);
end $$;

-- 게임(공개 열쇠)은 위의 다섯 함수만 부를 수 있다
revoke all on function public._dev_loot_team(jsonb), public._dev_loot_nums(jsonb,numeric), public._dev_loot_gain(public.dev_loot_sect),
  public.dev_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.dev_loot_map(text,text), public.dev_loot_start(text,text,text,jsonb,int,uuid), public.dev_loot_end(text,text,uuid,boolean), public.dev_loot_log(text,text) from public, anon, authenticated;
grant execute on function public.dev_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.dev_loot_map(text,text), public.dev_loot_start(text,text,text,jsonb,int,uuid), public.dev_loot_end(text,text,uuid,boolean), public.dev_loot_log(text,text) to anon;
commit;

-- 지우기 (필요할 때만 직접 실행)
-- drop function public.dev_loot_put(text,text,text,int[],int,int,jsonb,jsonb,jsonb), public.dev_loot_map(text,text), public.dev_loot_start(text,text,text,jsonb,int,uuid), public.dev_loot_end(text,text,uuid,boolean), public.dev_loot_log(text,text), public._dev_loot_gain(public.dev_loot_sect), public._dev_loot_nums(jsonb,numeric), public._dev_loot_team(jsonb);
-- drop table public.dev_loot_run, public.dev_loot_sect;
