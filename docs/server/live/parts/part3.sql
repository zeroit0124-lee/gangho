create table public.gh2_fight_best(
  wk date not null, weapon text not null check (weapon in ('sword','dagger')), name text not null references public.gh2_duel_user on delete cascade,
  score int not null check (score > 0), lv int not null, secs int not null, bosses int not null, who text not null default '', got_at timestamptz not null default now(),
  primary key (wk, weapon, name));
create index gh2_fight_best_top on public.gh2_fight_best(wk, weapon, score desc);
alter table public.gh2_fight_best enable row level security;
revoke all on public.gh2_fight_best from public, anon, authenticated;
create function public._gh2_raid_wk(p_beast text, p_back int) returns date language sql stable set search_path = '' as $$
  select w - 35 * p_back from (select public._gh2_duel_wk() - 7 * g w from generate_series(0, 4) g) x where public._gh2_raid_beast(w) = p_beast $$;
alter table public.gh2_fight_best drop constraint gh2_fight_best_weapon_check;
alter table public.gh2_fight_best add constraint gh2_fight_best_weapon_check check (weapon in ('sword','dagger','blade','spear','fist'));
create function public.gh2_fight_put(p_name text, p_key text, p_sect text, p_weapon text, p_score int, p_lv int, p_secs int, p_bosses int, p_who text) returns jsonb language plpgsql security definer set search_path = '' as $$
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
create function public.gh2_rank_board(p_name text, p_kind text, p_sub text, p_back int) returns jsonb language plpgsql security definer set search_path = '' as $$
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
create table public.gh2_loot_sect(
  name text primary key references public.gh2_duel_user on delete cascade,
  lot int not null unique check (lot between 0 and 685),
  lv int not null check (lv between 1 and 30), gate int not null check (gate between 0 and 30),
  def jsonb not null, def_n int not null check (def_n between 0 and 3), def_lv int not null,
  stock jsonb not null, rate jsonb not null,
  shield timestamptz, updated_at timestamptz not null default now());
create table public.gh2_loot_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.gh2_duel_user on delete cascade,
  foe text not null references public.gh2_duel_user on delete cascade,
  lv int not null, seed int not null, at jsonb not null, def jsonb not null, gate int not null, gain jsonb not null,
  rev uuid, win boolean, land_at timestamptz not null, seen boolean not null default false,
  created_at timestamptz not null default now(), ended_at timestamptz, check (name <> foe));
create index gh2_loot_run_me on public.gh2_loot_run(name, created_at desc);
create index gh2_loot_run_foe on public.gh2_loot_run(foe, land_at desc);
create unique index gh2_loot_run_rev on public.gh2_loot_run(rev) where rev is not null;
alter table public.gh2_loot_sect enable row level security;
alter table public.gh2_loot_run enable row level security;
revoke all on public.gh2_loot_sect, public.gh2_loot_run from public, anon, authenticated;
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
create function public._gh2_loot_nums(v jsonb, k numeric) returns jsonb language sql immutable set search_path = '' as $$
  select jsonb_object_agg(x.n, case when jsonb_typeof(v->x.n) = 'number' then greatest(0, least(x.m * k, floor((v->>x.n)::numeric))) else 0 end)
  from (values ('gold', 60000), ('herb', 90), ('ore', 90), ('hy', 20)) x(n, m) $$;
create function public._gh2_loot_gain(s public.gh2_loot_sect) returns jsonb language sql stable set search_path = '' as $$
  select jsonb_object_agg(k, floor(least(greatest((s.stock->>k)::numeric, (s.rate->>k)::numeric * 12), (s.stock->>k)::numeric + (s.rate->>k)::numeric * extract(epoch from now() - s.updated_at) / 3600) * 0.1))
  from unnest(array['gold','herb','ore','hy']) k $$;
create function public.gh2_loot_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r public.gh2_loot_run; n int; l int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  select * into r from public.gh2_loot_run where id = p_id and name = p_name for update;
  if not found or r.ended_at is not null or r.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  l := (public._gh2_loot_team(r.def)->>'lv')::int;
  p_win := coalesce(p_win, false) and l <= r.lv + 15;
  update public.gh2_loot_run set win = p_win, ended_at = now() where id = p_id;
  if p_win then update public.gh2_loot_sect set shield = r.land_at + interval '8 hours' where name = r.foe; end if;
  return jsonb_build_object('status', 'ok', 'win', p_win);
end $$;
create function public.gh2_loot_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.gh2_loot_run set seen = true where foe = p_name and not seen and ended_at is not null and land_at <= now() returning id, name, win, gain, land_at)
  select coalesce(jsonb_agg(jsonb_build_object('id', c.id, 'user', c.name, 'name', coalesce(nullif(u.sect, ''), c.name), 'win', c.win, 'gain', case when c.win then c.gain end, 'at', c.land_at) order by c.land_at), '[]'::jsonb)
    into r from c join public.gh2_duel_user u on u.name = c.name;
  return jsonb_build_object('status', 'ok', 'rows', r);
end $$;
alter table public.gh2_loot_sect add column pass_until timestamptz;
create function public.gh2_loot_lots() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('status', 'ok', 'rows', coalesce(jsonb_agg(jsonb_build_object('lot', s.lot, 'name', coalesce(nullif(u.sect, ''), '이름 없는 문파'), 'lv', s.lv)), '[]'::jsonb))
  from public.gh2_loot_sect s join public.gh2_duel_user u on u.name = s.name where s.updated_at > now() - interval '30 days' $$;
revoke all on function public._gh2_raid_wk(text,int), public.gh2_fight_put(text,text,text,text,int,int,int,int,text), public.gh2_rank_board(text,text,text,int), public._gh2_loot_team(jsonb), public._gh2_loot_nums(jsonb,numeric), public._gh2_loot_gain(public.gh2_loot_sect), public.gh2_loot_end(text,text,uuid,boolean), public.gh2_loot_log(text,text), public.gh2_loot_lots() from public, anon, authenticated;
