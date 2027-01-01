create function public.gh2_duel_end(p_name text, p_key text, p_id uuid, p_win boolean) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; m public.gh2_duel_match; me int; q int;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_settle();
  perform pg_advisory_xact_lock(884200);
  select * into m from public.gh2_duel_match where id = p_id and name = p_name for update;
  if not found or m.ended_at is not null or m.created_at < now() - interval '10 minutes' then return jsonb_build_object('status', 'closed'); end if;
  if p_win and m.foe_lv > m.my_lv + 15 then p_win := false; end if;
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
create function public.gh2_duel_board(p_name text, p_mode text) returns jsonb language sql stable security definer set search_path = '' as $$
  with me as (select rank from public.gh2_duel_rank where mode = p_mode and name = p_name)
  select jsonb_build_object('rank', (select rank from me), 'total', (select max(rank) from public.gh2_duel_rank where mode = p_mode),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', r.rank, 'bot', r.bot, 'user', r.name, 'name', coalesce(nullif(u.sect, ''), r.name), 'lv', t.lv,
      'who', case when p_mode = 'solo' then (select e->>'n' from jsonb_array_elements(t.at) e where jsonb_typeof(e) = 'object' limit 1) end) order by r.rank), '[]'::jsonb))
  from public.gh2_duel_rank r left join public.gh2_duel_user u on u.name = r.name left join public.gh2_duel_team t on t.name = r.name and t.mode = r.mode
  where r.mode = p_mode and (r.rank <= 10 or abs(r.rank - (select rank from me)) <= 10) $$;
create function public.gh2_duel_log(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  return jsonb_build_object('status', 'ok', 'rows', (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb) from (
    select mode, name as attacker, win as lost, foe_rank as my_rank, my_rank as attacker_rank, seed, my_at as attacker_at, foe_at as my_at, ended_at
    from public.gh2_duel_match where foe_name = p_name and ended_at is not null order by created_at desc limit 20) x));
end $$;
create function public.gh2_duel_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._gh2_duel_settle();
  with c as (update public.gh2_duel_week set claimed = true where name = p_name and not claimed returning wk, mode, rank, n)
  select coalesce(jsonb_agg(to_jsonb(c)), '[]'::jsonb) into r from c where c.rank <= 50 or c.n >= 5;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;
create table public.gh2_raid_run(
  id uuid primary key default gen_random_uuid(),
  name text not null references public.gh2_duel_user on delete cascade,
  wk date not null, beast text not null, seed int not null, at jsonb not null, lv int not null,
  score int check (score >= 0), created_at timestamptz not null default now(), ended_at timestamptz);
create index gh2_raid_run_me on public.gh2_raid_run(name, created_at desc);
create table public.gh2_raid_best(
  wk date not null, name text not null references public.gh2_duel_user on delete cascade,
  score int not null, run uuid not null references public.gh2_raid_run on delete cascade, n int not null default 1,
  got_at timestamptz not null default now(), claimed boolean not null default false, primary key (wk, name));
create index gh2_raid_best_top on public.gh2_raid_best(wk, score desc);
alter table public.gh2_raid_run enable row level security;
alter table public.gh2_raid_best enable row level security;
revoke all on public.gh2_raid_run, public.gh2_raid_best from public, anon, authenticated;
create function public._gh2_raid_beast(w date) returns text language sql immutable set search_path = '' as $$
  select (array['dragon','bird','kirin','tiger','turtle'])[((w - date '1970-01-01') + 3) / 7 % 5 + 1] $$;
create function public._gh2_raid_cap(lv int) returns int language sql immutable set search_path = '' as $$ select 20000 + 2200 * lv $$;
create function public._gh2_raid_bots(w date) returns table(bot int, score int) language sql immutable set search_path = '' as $$
  select g, round((3000 + 27000 * power((100 - g) / 99.0, 1.6)) * (0.92 + 0.16 * (hashtext(w::text || ':' || g) & 65535) / 65535.0))::int from generate_series(1, 100) g $$;
create function public._gh2_raid_rank(w date) returns table(rank int, name text, bot int, score int, run uuid) language sql stable set search_path = '' as $$
  select row_number() over (order by x.score desc, (x.name is null), x.got_at, x.bot)::int, x.name, x.bot, x.score, x.run from (
    select b.name, null::int bot, b.score, b.run, b.got_at from public.gh2_raid_best b where b.wk = w
    union all select null, t.bot, t.score, null, null from public._gh2_raid_bots(w) t) x $$;
create function public.gh2_raid_start(p_name text, p_key text, p_sect text, p_at jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; v_lv int; used int; w date := public._gh2_duel_wk(); r public.gh2_raid_run;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  v_lv := public._gh2_duel_check('team', p_at); if v_lv is null then return jsonb_build_object('status', 'badteam'); end if;
  update public.gh2_duel_user set sect = left(coalesce(p_sect, ''), 12), updated_at = now() where name = p_name;
  select count(*) into used from public.gh2_raid_run where name = p_name and created_at >= public._gh2_duel_day()::timestamp at time zone 'Asia/Seoul';
  if used >= 2 then return jsonb_build_object('status', 'limit'); end if;
  delete from public.gh2_raid_run x where x.name = p_name and x.created_at < now() - interval '14 days' and not exists (select 1 from public.gh2_raid_best b where b.run = x.id);
  insert into public.gh2_raid_run(name, wk, beast, seed, at, lv) values (p_name, w, public._gh2_raid_beast(w), floor(random() * 2147483647)::int, p_at, v_lv) returning * into r;
  return jsonb_build_object('status', 'ok', 'id', r.id, 'seed', r.seed, 'beast', r.beast, 'wk', r.wk, 'at', r.at);
end $$;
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
create function public.gh2_raid_board(p_name text) returns jsonb language sql stable security definer set search_path = '' as $$
  with a as materialized (select * from public._gh2_raid_rank(public._gh2_duel_wk())), me as (select rank from a where name = p_name)
  select jsonb_build_object('wk', public._gh2_duel_wk(), 'beast', public._gh2_raid_beast(public._gh2_duel_wk()), 'rank', (select rank from me), 'total', (select count(*) from a),
    'rows', coalesce(jsonb_agg(jsonb_build_object('rank', a.rank, 'bot', a.bot, 'user', a.name, 'name', coalesce(nullif(u.sect, ''), a.name), 'score', a.score, 'lv', r.lv, 'seed', r.seed, 'at', r.at) order by a.rank), '[]'::jsonb))
  from a left join public.gh2_duel_user u on u.name = a.name left join public.gh2_raid_run r on r.id = a.run
  where a.rank <= 10 or abs(a.rank - (select rank from me)) <= 5 $$;
create function public.gh2_raid_claim(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text; r jsonb;
begin
  st := public._gh2_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  with c as (update public.gh2_raid_best set claimed = true where name = p_name and not claimed and wk < public._gh2_duel_wk() returning wk, n, score),
    d as (select c.wk, c.n, c.score, public._gh2_raid_beast(c.wk) beast, k.rank from c cross join lateral (select x.rank from public._gh2_raid_rank(c.wk) x where x.name = p_name) k)
  select coalesce(jsonb_agg(to_jsonb(d) order by d.wk), '[]'::jsonb) into r from d where d.rank <= 50 or d.n >= 3;
  return jsonb_build_object('status', 'ok', 'prizes', r);
end $$;
revoke all on function public.gh2_duel_end(text,text,uuid,boolean), public.gh2_duel_board(text,text), public.gh2_duel_log(text,text), public.gh2_duel_claim(text,text), public._gh2_raid_beast(date), public._gh2_raid_cap(int), public._gh2_raid_bots(date), public._gh2_raid_rank(date), public.gh2_raid_start(text,text,text,jsonb), public.gh2_raid_end(text,text,uuid,int), public.gh2_raid_board(text), public.gh2_raid_claim(text,text) from public, anon, authenticated;
