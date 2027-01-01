-- 계정 삭제 (사용자 2027-01-02 08:20, 테스트용 gangho-dev 전용). seal_dev.sql 다음에 적용한다
-- 문파 자리·대련·레이드·명인록·약탈 기록이 함께 지워지고(외래키), 대련 순위의 빈 번호를 당긴다. 되돌릴 수 없다
begin;
create function public._dev_duel_drop(p_name text) returns void language plpgsql security definer set search_path = '' as $$
declare m text; g int; b int;
begin
  perform pg_advisory_xact_lock(884200);
  perform pg_advisory_xact_lock(884201);
  set constraints public.dev_duel_rank_pkey deferred;
  foreach m in array array['solo','team'] loop
    select rank into g from public.dev_duel_rank where mode = m and name = p_name;
    if g is null then continue; end if;
    delete from public.dev_duel_rank where mode = m and name = p_name;
    update public.dev_duel_rank set rank = rank - 1 where mode = m and rank > g;
    select min(x) into b from generate_series(1, 100) x where not exists (select 1 from public.dev_duel_rank r where r.mode = m and r.bot = x);
    if b is not null then insert into public.dev_duel_rank(mode, rank, bot) select m, coalesce(max(rank), 0) + 1, b from public.dev_duel_rank where mode = m; end if;
  end loop;
  delete from public.dev_duel_user where name = p_name;
end $$;
create function public.dev_duel_delete(p_name text, p_key text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare st text;
begin
  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then return jsonb_build_object('status', st); end if;
  perform public._dev_duel_drop(p_name);
  return jsonb_build_object('status', 'ok');
end $$;
revoke all on function public._dev_duel_drop(text), public.dev_duel_delete(text,text) from public, anon, authenticated;
grant execute on function public.dev_duel_delete(text,text) to anon;
commit;

-- 지우기: drop function public.dev_duel_delete(text,text), public._dev_duel_drop(text);
