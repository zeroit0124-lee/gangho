"""신수레이드 주간 순위: 서버 흐름, 보상 우편, 다시 보기, 끊김. 실제 서버에는 접속하지 않는다."""
import json
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

def check(browser,url,size):
    page=browser.new_context(bypass_csp=True,viewport=dict(width=size[0],height=size[1]),service_workers="block").new_page();page.set_default_timeout(9000);errors=[];calls=[];S=dict(off=False,end_fail=False,score=0,prizes=[dict(wk='2026-12-21',n=4,score=9000,beast='tiger',rank=1),dict(wk='2026-12-14',n=1,score=1,beast='__proto__',rank=2)])
    page.on("pageerror",lambda e:errors.append(str(e)))
    def api(route):
        H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Content-Type':'application/json'};r=route.request
        if S['off']:return route.abort()
        if r.method=='OPTIONS':return route.fulfill(status=200,headers=H)
        fn=r.url.split('/rpc/')[1];a=json.loads(r.post_data)
        if not fn.startswith('dev_raid_'):return route.fulfill(status=200,headers=H,body='{"status":"ok"}')   # 명인록 등 다른 함수
        calls.append((fn,a));j=dict(status='ok')
        if fn=='dev_raid_start':S['at']=a['p_at'];j.update(id='00000000-0000-0000-0000-000000000001',seed=77,beast=S['beast'],wk='2026-12-28',at=a['p_at'])
        if fn=='dev_raid_end':
            if S['end_fail']:return route.abort()
            S['score']=max(S['score'],a['p_score']);j.update(rank=7,best=S['score'])
        if fn=='dev_raid_board':
            rows=[dict(rank=1,bot=3,score=31000),dict(rank=2,user='다른이',name='<b>방</b>',lv=30,score=30000,seed=5,at=S.get('at'))]
            if S['score']:rows.append(dict(rank=7,user=a['p_name'],name='청운문',lv=30,score=S['score'],seed=77,at=S['at']))
            j=dict(wk='2026-12-28',beast=S['beast'],rank=7 if S['score'] else None,total=101,rows=rows)
        if fn=='dev_raid_claim':j['prizes']=S['prizes'];S['prizes']=[]
        route.fulfill(status=200,headers=H,body=json.dumps(j))
    page.route('**/*.supabase.co/**',api);page.goto(url+'&duelnet=1',timeout=90000);page.evaluate(SETUP)
    page.evaluate("()=>{const t=__t;t.SECT.load().lv.main=14;duelTab='raid';t.duelLine('mh');t.SECT.save();}");S['beast']=page.evaluate("()=>raidBeast()");page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);raidOpen();}");page.wait_for_function("RNET.st==='ok'")
    host=page.locator('#duelM');assert '아직 기록 없음' in host.locator('.raidRank').inner_text() and not any(f=='dev_raid_claim' for f,_ in calls)
    assert calls[0][1]['p_name']=='' # 등록 전에는 이름을 보내지 않는다
    # 도전: 서버 씨앗으로 계산한 점수를 보낸다. 배치 기록으로 잰 값은 이 기기에서 잰 값과 같다
    assert page.evaluate("()=>{const a=raidMine(duelAt('raid')),b=raidMine(duelClean({at:JSON.parse(JSON.stringify(duelSnap('raid')))}).at,true),s=m=>raidScore(duelRun(raidNew(m,raidBeast(),9)));return a.form===b.form&&s(a)===s(b);}")
    host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();txt=host.locator('.duelRes').inner_text();sent=[a for f,a in calls if f=='dev_raid_end'][0]['p_score'];assert '이번 주 순위 7위' in txt and f'{sent:,}' in txt and sent>0,txt
    host.get_by_text('배치로').click();assert '7위 / 101' in host.locator('.raidRank').inner_text();page.evaluate("()=>raidSync()");page.wait_for_function("RNET.st==='ok'")
    # 보상 우편: 정수·은자·칭호. 모르는 신수의 줄은 버린다
    page.evaluate("()=>raidSync()");page.wait_for_function("RNET.st==='ok'");assert page.evaluate("()=>SECT.load().mail.filter(m=>m.src==='raid').map(m=>[m.r.gold,m.r.jung,m.r.titles[0]].join())")==['50000,10,신수를 꺾은 자']
    assert page.evaluate("()=>{const j=bagOf().mat.jung;mailTakeAll();return bagOf().mat.jung-j+SECT.load().titles.filter(t=>t==='신수를 꺾은 자').length;}")==11
    # 순위표와 다시 보기: 같은 씨앗이면 같은 점수, 다르면 알려 준다
    host.locator('.raidRank').get_by_text('순위표').click();assert '<b>방</b>' in host.locator('.raidRanks .user').inner_text() and '나' in host.locator('.raidRanks .me').inner_text()
    for who,same in (('.me',True),('.user',False)):
        host.locator('.raidRanks '+who).get_by_text('다시 보기').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();t=host.locator('.duelRes').inner_text();assert (f'{sent:,}' in t)==same and ('다릅니다' in t)!=same,(who,t);host.get_by_text('순위표로').click()
    host.get_by_text('닫기').click()
    # 결과를 못 보내면 남겨 두었다가 다시 보낸다
    S['end_fail']=True;host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '다시 연결되면' in host.locator('.duelRes').inner_text() and page.evaluate("()=>!!raidData().pend")
    S['end_fail']=False;n=len(calls);host.get_by_text('배치로').click();page.evaluate("()=>raidSync()");page.wait_for_function("RNET.st==='ok'");assert any(f=='dev_raid_end' for f,_ in calls[n:]) and page.evaluate("()=>!raidData().pend")
    # 끊기거나 테스트로 신수를 바꾸면 순위 없이 도전한다
    page.evaluate("()=>{raidData().n=0;raidRender();}");page.evaluate("()=>{devTool('raid');raidRender();}");n=len(calls);host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '순위에는 남지 않습니다' in host.locator('.duelRes').inner_text() and len(calls)==n
    host.get_by_text('배치로').click();[page.evaluate("()=>{devTool('raid');raidRender();}") for _ in range(4)];S['off']=True;host.locator('.duelGo').click();host.locator('.duelBar').first.wait_for();host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();assert '연결되지 않아' in host.locator('.duelRes').inner_text() and page.evaluate("()=>raidLeft()")==0
    host.get_by_text('배치로').click();assert '연결되지 않았습니다' in host.locator('.raidRank').inner_text() and host.locator('.raidRank button').is_disabled()
    assert not errors,errors;page.context.close()

if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server,sync_playwright() as play:
        threading.Thread(target=server.serve_forever,daemon=True).start();browser=play.chromium.launch(executable_path=which("chromium"))
        for size in ((390,844),(844,390)):check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close();server.shutdown()
    print("ok")
