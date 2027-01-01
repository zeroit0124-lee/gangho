"""게임과 서버 SQL을 함께: 문파 세우기, 처음부터 하면 옛 자리가 비는지, 이동패로 옮기면 다른 유저에게 옛 자리가 비고 새 자리에 보이는지. 임시 DB(PGlite)만 쓴다.
  PGLITE=<@electric-sql/pglite/dist/index.js 경로> python3 tests/server_e2e.py"""
import json,os,subprocess,urllib.request
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which, Path
from duel_net import SETUP
PORT=18991;PGL=os.environ.get('PGLITE','/tmp/w/pg/node_modules/@electric-sql/pglite/dist/index.js')
def post(path,body):return json.loads(urllib.request.build_opener(urllib.request.ProxyHandler({})).open(urllib.request.Request(f'http://127.0.0.1:{PORT}{path}',data=body.encode(),method='POST'),timeout=20).read())
sql=lambda q:post('/sql',q)
def user(b,url,size,ident):
    c=b.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers='block');page=c.new_page();page.set_default_timeout(9000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
    def api(r):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'}
        if r.request.method=='OPTIONS':return r.fulfill(status=200,headers=H)
        try:r.fulfill(status=200,headers=H,body=json.dumps(post('/rpc/'+r.request.url.split('/rpc/')[1],r.request.post_data)))
        except Exception as e:print('api',r.request.url.split('/rpc/')[1],getattr(e,'read',lambda:e)());r.abort()
    page.route('**/*.supabase.co/**',api);page.goto(url,timeout=90000);return page,err
ENTER="n=>{store.set('gh-acct',n);ACC.id=n;show('#start',false);show('#lobby',true);msReady=true;}"
FOUND="""async([name,lot])=>{const S=SECT.load();S.founded=0;S.ver=3;const got=fdFound(name,'sword',lot);await lootSync(true);return[!!got,gwHome(),LNET.st,gMapData().free|0];}"""
def check(b,url,size):
    sql('delete from dev_loot_sect');A,ea=user(b,url,size,'갑');B,eb=user(b,url,size,'을');A.evaluate(ENTER,'검운');B.evaluate(ENTER,'이웃')
    L=A.evaluate("()=>{const r=gwRegOf(gwFree()[0]);return gwFree().filter(l=>gwRegOf(l)===r).slice(0,6);}");rows=lambda:{r['lot']:r['name'] for r in sql('select lot,name from dev_loot_sect')}
    assert A.evaluate(FOUND,['첫문파',L[0]])==[True,L[0],'ok',0];assert B.evaluate(FOUND,['이웃문',L[1]])==[True,L[1],'ok',0]
    seen=lambda:B.evaluate("async()=>{await lootSync(true);return LNET.rows.map(r=>[r.lot,r.name]);}");assert seen()==[[L[0],'첫문파']],seen()
    # 이동패: 산 것을 쓰고 지도에서 옮긴다. 옛 자리는 비고 새 자리에만 있다
    A.evaluate("()=>{store.set('gh-geum','400');shopBuy('gold','move');gMapOpen();gMapList=true;gMapRender();}");m=A.locator('#mapM');m.locator('.guardC',has_text='이동패').locator('.svBtn').click();A.wait_for_timeout(300)
    A.evaluate("l=>{gwEnter(gwRegOf(l));}",L[2]);assert m.locator('.mapSect.user').count()==1 and m.locator(f'.mapLot[data-lot="{L[1]}"]').count()==0
    A.evaluate("l=>{gMapPick.lot=l;gMapRender();}",L[2]);m.locator('.gwPickGo').click();A.wait_for_function("l=>gwHome()===l",arg=L[2]);A.wait_for_timeout(500);assert A.evaluate("()=>bagCount('movepass')")==0
    assert set(rows())=={L[1],L[2]},rows();assert seen()==[[L[2],'첫문파']],seen();assert A.evaluate("async()=>{await lootSync(true);return[gwHome(),gMapData().free|0];}")==[L[2],0]
    B.evaluate("()=>{gMapOpen();gMapChoose({name:'x',move:1,done:()=>{}});}");B.wait_for_timeout(400);B.evaluate("l=>gwEnter(gwRegOf(l))",L[0]);mb=B.locator('#mapM');assert mb.locator(f'.mapLot[data-lot="{L[0]}"]').count()==1 and mb.locator(f'.mapLot[data-lot="{L[2]}"]').count()==0
    # 찬 자리로는 옮기지 않는다 (서버가 거절)
    A.evaluate("()=>{bagAdd({t:'cs',k:'movepass',x:0,n:1});LNET.rows=[];}");assert '다른 문파' in A.evaluate("l=>moveGo(l,false,0)",L[1]) and A.evaluate("()=>[gwHome(),bagCount('movepass')]")==[L[2],1]
    # 처음부터: 옛 자리가 비고, 새 문파는 고른 자리에 하나만 있다
    with A.expect_navigation():A.evaluate("()=>{devWipe()}")
    A.wait_for_function("()=>typeof devSettings==='function'");assert set(rows())=={L[1]},rows();assert seen()==[]
    A.evaluate(ENTER,'검운');assert A.evaluate(FOUND,['새문파',L[3]])==[True,L[3],'ok',0];assert seen()==[[L[3],'새문파']],seen()
    # 문파만 지우기(옛 방식)도 같다. 끊겨서 비우지 못했어도 새로 고른 자리로 옮겨진다
    A.evaluate("()=>{devReset()}");A.wait_for_timeout(500);assert set(rows())=={L[1]};A.evaluate(FOUND,['셋째',L[4]]);A.evaluate("()=>{const f=sectLeave;sectLeave=async()=>{};devReset();sectLeave=f;}");assert A.evaluate(FOUND,['넷째',L[5]])==[True,L[5],'ok',0] and seen()==[[L[5],'넷째']],seen()
    # 봉문: 30일 비우면 지도에서만 빠진다. 돌아와 자리를 고르면 레벨·제자·재화 그대로 이어 간다
    keep="()=>{const S=SECT.load();return JSON.stringify([S.name,S.lv,DISC.load().list.map(q=>[q.n,q.lv,q.exp]),ACC.gold,ACC.geum,S.founded]);}"
    A.evaluate("()=>{SECT.load().lv.main=17;DISC.load().list[0].lv=23;DISC.save();SECT.save();}");was=A.evaluate(keep);me=A.evaluate('netMe()');sql(f"update dev_loot_sect set updated_at=now()-interval '31 days' where name='{me}'")
    assert seen()==[] and A.evaluate("async()=>{await lootSync(true);return[gwChosen(),gMapData().sealed];}")==[False,1];ask=A.locator('.sealAsk');assert '그대로' in ask.inner_text();A.screenshot(path=f'/tmp/w/ui/seal_{size[0]}.png')
    assert [r['lot'] for r in sql(f"select lot from dev_loot_sect where name='{me}'")]==[None] and B.evaluate("l=>moveGo.length&&gwFree().includes(l)",L[5])
    ask.get_by_text('자리 고르기').click();A.wait_for_timeout(300);A.evaluate("l=>{gwEnter(gwRegOf(l));}",L[0]);assert '봉문을 풀고' in m.locator('.mapPane').inner_text();A.evaluate("l=>{gMapPick.lot=l;gMapRender();}",L[0]);m.locator('.gwPickGo').click();A.wait_for_function("()=>LNET.st==='ok'")
    assert A.evaluate("()=>[gwHome(),gMapData().sealed|0,gMapData().free|0]")==[L[0],0,0] and A.evaluate(keep)==was and seen()==[[L[0],'넷째']],(seen(),A.evaluate(keep),was)
    # 계정 삭제: 설정에서 두 번 확인. 서버와 이 기기의 기록이 모두 사라지고 이웃은 그대로, 본섭 저장(gh-)은 건드리지 않는다
    A.evaluate("async()=>{localStorage.setItem('gh-gold','777');gMapPick=null;show('#mapM',false);await netCall('fight_put',{p_sect:'x',p_weapon:'sword',p_score:5000,p_lv:9,p_secs:100,p_bosses:0,p_who:'가'});store.set('gh-gold','5');devSettings();}");me=A.evaluate('()=>netMe()');st=A.locator('#setM')
    T="select (select count(*) from dev_duel_user where name='%s')+(select count(*) from dev_loot_sect where name='%s')+(select count(*) from dev_fight_best where name='%s') n"%(me,me,me);assert int(sql(T)[0]['n'])>=2
    st.get_by_text('계정 삭제',exact=True).click();assert '되돌릴 수 없습니다' in st.inner_text();st.get_by_text('취소').click();assert int(sql(T)[0]['n'])>=2;A.evaluate('()=>devSettings()');st.get_by_text('계정 삭제',exact=True).click();st.get_by_text('계속',exact=True).click();go=st.get_by_text('영구 삭제');assert go.is_disabled()
    A.screenshot(path=f'/tmp/w/ui/accdel_{size[0]}.png');st.locator('.accDelIn').fill('삭제');assert go.is_enabled()
    with A.expect_navigation():go.click()
    A.wait_for_function("()=>typeof devSettings==='function'");assert int(sql(T)[0]['n'])==0 and L[1] in rows() and A.evaluate("()=>[localStorage.getItem('gh-gold'),localStorage.getItem('ghdev-duelname'),localStorage.getItem('ghdev-acct'),!!SECT.load().founded]")==['777',None,None,False],(sql(T),A.evaluate("()=>Object.keys(localStorage)"))
    assert not ea+eb,(ea+eb)[:3];print('e2e',size,'PASS',flush=True);A.context.close();B.context.close()
if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128;pr=subprocess.Popen(['node',str(Path(__file__).with_name('pg_rpc.mjs')),PGL,str(PORT)],stdout=subprocess.PIPE,text=True)
    try:
        assert pr.stdout.readline().strip()=='ready'
        with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
            threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
            for s in [(393,760),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1&duelnet=1',s)
            b.close()
    finally:pr.terminate()
