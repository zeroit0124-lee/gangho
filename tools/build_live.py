"""본섭에 올릴 묶음과 서버 변경안(SQL)을 만든다. 만들기만 하고 어디에도 올리거나 적용하지 않는다.
  python3 tools/build_live.py <내보낼 폴더>   → index.html, js/, assets/ (테스트 도구와 테스트 규칙을 뺌)
  docs/server/live/gh2.sql                   → 운영용 SQL. 테스트용 SQL에서 이름(dev_ → gh2_), 계정 확인, 하루 횟수, 약탈 레벨만 바꿈"""
import re,shutil,subprocess,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent
ENV='''/* ---------- 본섭 규칙 (tools/build_live.py 가 만든 파일). 테스트 서버의 배율·지급·도구가 없다 ---------- */
const GH_DEV=false,GH_LIVE=false,DEV_RULE=false,LIVE_NET=true,SAVE_PRE='gh-';
const xgain=v=>v,DROP_X=1,dropN=(p,rnd=Math.random)=>{const n=Math.floor(p+1e-9);return n+(rnd()<p-n?1:0);};
const rlGold=()=>{},rlRun=()=>{};
'''
def one(s,a,b,n=1):
    assert s.count(a)>=1,a[:80];return s.replace(a,b) if n==0 else s.replace(a,b,n)
def sql():
    D=R/'docs/server';rd=lambda f:(D/f).read_text()
    def body(t):   # begin; ~ commit; 사이만
        return t.split('\nbegin;\n',1)[1].rsplit('\ncommit;',1)[0]
    duel,raid,rank,loot,fist,guard,seal,acc=[body(rd(f)) for f in ('duel_dev.sql','raid_dev.sql','rank_dev.sql','loot_dev.sql','rank_fist_dev.sql','guard_dev.sql','seal_dev.sql','account_dev.sql')]
    # 명인록 무기 다섯: 표의 조건까지 rank_fist_dev 가 바꾼다
    a=duel.index('create function public._dev_duel_auth(');b=duel.index('end $$;',a)+7
    duel=duel[:a]+'''create function public._dev_duel_auth(p_name text, p_key text) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;   -- 기존 _gh_auth 가 표 이름을 짧게 쓸 수 있어 이 함수만 public 을 본다
begin
  -- 운영 계정의 이름과 비밀번호 네 자리를 기존 확인 함수로 본다(없는 계정은 만들지 않음). 비밀번호는 저장하지 않는다
  if p_name is null or char_length(p_name) not between 1 and 8 or p_key is null or p_key !~ '^[0-9]{4}$' then return 'bad'; end if;
  s := public._gh_auth(p_name, p_key, false);
  if s is distinct from 'ok' then return case when s = 'locked' then 'locked' else 'badkey' end; end if;
  insert into public.dev_duel_user(name, key_hash) values (p_name, '') on conflict do nothing;
  return 'ok';
end $$;'''+duel[b:]
    duel=one(duel,'if used >= 50 then','if used >= 5 then');raid=one(raid,'if used >= 20 then','if used >= 2 then')
    def lim(t):t=one(t,'where name = p_name and created_at >=','where name = p_name and rev is null and created_at >=');return one(t,'if used >= 30 then','if p_rev is null and used >= 3 then')
    loot=one(lim(loot),'if me.lv < 10 or f.lv < 10','if me.lv < 20 or f.lv < 20');guard=lim(guard)
    t='\n\n'.join(['-- 1. 대련',duel,'-- 2. 신수레이드',raid,'-- 3. 명인록',rank,fist,'-- 4. 약탈',loot,'-- 5. 문파 자리와 보호',guard,seal])
    t+='''

-- 6. 진행 저장. 기존 gh_save 는 20,000바이트까지만 받아, 많이 키운 문파(잰 값 약 75,000)가 저장되지 않는다. 기존 함수는 두고 큰 저장을 받는 것을 더한다
create function public.gh2_save(p_name text, p_pin text, p_save jsonb) returns text language plpgsql security definer set search_path = public, extensions, pg_temp as $$
declare s text;
begin
  if p_save is null or jsonb_typeof(p_save) <> 'object' or p_save = '{}'::jsonb or pg_column_size(p_save) > 300000 then return 'badsave'; end if;
  s := public._gh_auth(p_name, p_pin, false); if s is distinct from 'ok' then return coalesce(s, 'bad'); end if;
  update public.players set save = p_save, updated_at = now() where name = p_name;
  return 'ok';
end $$;
revoke all on function public.gh2_save(text,text,jsonb) from public, anon, authenticated;
grant execute on function public.gh2_save(text,text,jsonb) to anon;'''
    acc=one(acc,"  perform public._dev_duel_drop(p_name);","  st := null; perform public._dev_duel_drop(p_name);\n  delete from public.runs where name = p_name;\n  delete from public.players where name = p_name;")
    acc=one(acc,"  st := public._dev_duel_auth(p_name, p_key); if st <> 'ok' then","  st := public._gh_auth(p_name, p_key, false); if st is distinct from 'ok' then")
    acc=one(acc,"returns jsonb language plpgsql security definer set search_path = '' as","returns jsonb language plpgsql security definer set search_path = public, extensions, pg_temp as").replace("  st := null; perform","  perform")
    t+='\n\n-- 7. 계정 삭제. 옛 명인록(runs)과 계정(players)까지 지운다\n'+acc
    t=re.sub(r'--[^\n]*(테스트|운영용은|운영 표|gangho-dev)[^\n]*\n','\n',t)
    t=t.replace('-- 유저: 이 기기에서 만든 임의 열쇠로 구분한다. 열쇠 원문은 저장하지 않는다.','-- 유저: 운영 계정 이름. key_hash 는 쓰지 않아 늘 비어 있다(비밀번호를 저장하지 않는다)').replace('-- 처음 보는 이름이면 등록하고, 있는 이름이면 열쇠가 맞아야 한다','-- 계정 확인')
    t=t.replace('_dev_','_gh2_').replace('dev_','gh2_');assert 'dev_' not in t
    fn=sorted(set(re.findall(r'create (?:or replace )?function public\.(_?gh2_\w+)',t)));tb=re.findall(r'create table public\.(gh2_\w+)',t)
    head='''-- 강호생존기 본섭(운영 프로젝트)용 서버 변경안. 만든 것: tools/build_live.py. 아직 어디에도 적용하지 않았다.
-- 적용 전에: 1) 사용자 승인 2) players 백업. 로그인 확인 함수 _gh_auth(이름, 비밀번호, 만들기) 는 2027-01-02 운영에서 구조를 읽어 맞췄다
-- 새 표와 함수는 모두 gh2_ 로 시작한다. 기존 표의 구조와 gh_ 함수는 바꾸지 않는다. 계정 확인에 _gh_auth 를 부르고, gh2_save 가 players.save 를 갱신한다(기존 gh_save 와 같은 일).
-- 되돌리기: 아래 「지우기」. 게임이 부르지 않으면 아무 영향이 없으므로, 화면을 옛 버전으로 되돌려도 지울 필요는 없다.
begin;
'''
    drop='\n-- 지우기 (필요할 때만 직접 실행. 대련·레이드·명인록·약탈 기록이 모두 사라진다)\n-- do $x$ declare r record; begin for r in select oid::regprocedure f from pg_proc where pronamespace = \'public\'::regnamespace and proname = any(array['+', '.join(f"'{f}'" for f in fn)+']) loop execute \'drop function \' || r.f || \' cascade\'; end loop; end $x$;\n-- drop table '+', '.join('public.'+x for x in reversed(tb))+' cascade;\n'
    (D/'live').mkdir(exist_ok=True);(D/'live/gh2.sql').write_text(head+t+'\ncommit;\n'+drop);return fn,tb
def build(out):
    out=Path(out);shutil.rmtree(out,ignore_errors=True);out.mkdir(parents=True)
    for d in ('js','assets'):shutil.copytree(R/'dev'/d,out/d)
    (out/'js/99_test.js').unlink();(out/'js/03_env.js').write_text(ENV)
    h=(R/'dev/index.html').read_text();h,n=re.subn(r'<script src="js/99_test\.js\?v=\d+"></script>\n?','',h);assert n==1;(out/'index.html').write_text(h)
    for f in (out/'js').glob('*.js'):
        s=f.read_text();assert 'devSettings=' not in s and 'DEV_TOOLS' not in s and 'window.__t=' not in s,f.name
    return sorted(p.name for p in (out/'js').glob('*.js'))
if __name__=='__main__':
    print('SQL 함수 %d · 표 %d'%tuple(map(len,sql())))
    if len(sys.argv)>1:print('js',len(build(sys.argv[1])),'개 →',sys.argv[1])
