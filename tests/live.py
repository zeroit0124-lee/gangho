"""본섭과 똑같이 하기: 배율·모집 확률·지급·테스트 도구가 꺼지고, 저장이 따로이며, 돌아오면 테스트 문파가 그대로인지."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(15000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP)
        page.evaluate("()=>{localStorage.setItem('gh-gold','777');const S=SECT.load();S.name='청운문';S.founded=1;S.ver=3;S.lv.main=12;SECT.save();DISC.save();store.set('gh-acct','시험');store.set('gh-name','시험');store.set('gh-gold','5555');}")
        assert page.evaluate("()=>!GH_LIVE&&xgain(1)===100&&DROP_X===100&&rcGodk(1)===50");page.evaluate("()=>{show('#start',false);show('#lobby',true);devSettings();}");m=page.locator('#setM');assert m.get_by_text('무공 전체 개방').count()==1
        m.get_by_text('본섭과 똑같이 하기').click();page.screenshot(path=f'/tmp/w/ui/live_ask_{s[0]}.png')
        with page.expect_navigation():m.get_by_text('본섭 규칙으로 시작').click()
        page.wait_for_function("()=>typeof devSettings==='function'&&typeof rcGodk==='function'")
        r=page.evaluate("()=>[GH_LIVE,xgain(1),DROP_X,rcGodk(1)<5,SECT.load().founded|0,DISC.load().list.length,store.get('gh-acct'),store.get('gh-gold')||0,document.querySelector('#devBadge').textContent]");assert r[:4]==[True,1,1,True] and r[4]==0 and r[5]==0 and r[6]=='시험' and r[7]==0 and '본섭' in r[8],r
        page.evaluate("()=>{show('#start',false);finishEnter('시험');SECT.load().name='새문파';SECT.save();}");page.wait_for_timeout(300);assert page.evaluate("()=>(+store.get('gh-gold')||0)<100000&&(+store.get('gh-geum')||0)<1000")
        # 문파를 처음 세울 때 시작 우편 한 통
        r=page.evaluate("()=>{const S=SECT.load();S.founded=0;S.name='';const g=()=>mailList().filter(m=>m.r.geum===1000&&m.r.gold===100000).length,a=g();const one=fdFound('새문파','sword',null),b=g(),two=fdFound('또세움','sword',null),c=g(),G=+store.get('gh-gold')||0,J=+store.get('gh-geum')||0;const m=mailList().find(m=>m.r.geum===1000);return[a,!!one,b,two,c,mailKeep(m),mailBlocked(m)||''];}");assert r==[0,True,1,None,1,True,''],r
        # 이미 문파를 세워 둔 저장도 들어올 때 한 번 받는다
        r=page.evaluate("()=>{const S=SECT.load();S.mail=[];delete S.gift0;const c=()=>mailList().filter(m=>m.r.geum===1000).length;finishEnter('시험');const a=c();finishEnter('시험');return[a,c()];}");assert r==[1,1],r;page.evaluate("()=>{show('#start',false);show('#lobby',true);}")
        page.evaluate("()=>devSettings()");t=m.inner_text();assert '무공 전체 개방' not in t and '강화 재료' not in t and '본섭과 같은 규칙' in t,t;page.screenshot(path=f'/tmp/w/ui/live_set_{s[0]}.png')
        m.get_by_text('테스트 규칙으로 돌아가기').click()
        with page.expect_navigation():m.get_by_text('테스트 규칙으로',exact=True).click()
        page.wait_for_function("()=>typeof devSettings==='function'");assert page.evaluate("()=>!GH_LIVE&&SECT.load().name==='청운문'&&SECT.load().lv.main===12&&store.get('gh-gold')==='5555'&&localStorage.getItem('gh-gold')==='777'&&JSON.parse(localStorage.getItem('ghlive-sect2')).name==='새문파'")
        # 처음부터: 본섭 규칙의 저장만 지운다
        page.evaluate("()=>{localStorage.setItem('ghmode','live');}");page.reload(timeout=90000);page.evaluate("()=>{show('#start',false);show('#lobby',true);devSettings();}");m.get_by_text('본섭 규칙으로 처음부터').click()
        with page.expect_navigation():m.get_by_text('지우고 처음부터').click()
        page.wait_for_function("()=>typeof devSettings==='function'");assert page.evaluate("()=>GH_LIVE&&SECT.load().name!=='새문파'&&JSON.parse(localStorage.getItem('ghdev-sect2')).name==='청운문'&&localStorage.getItem('gh-gold')==='777'")
        assert not err,err[:2];page.close();print('live',s,'PASS',flush=True)
    br.close()
