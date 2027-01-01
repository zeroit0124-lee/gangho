"""Library: scroll fragments accumulate without seats; old research seats are retired."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(7000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000)
    assert not errors,errors
    page.evaluate("""()=>{const t=window.__t,D=t.DISC.load(),S=t.SECT.load();S.founded=true;
      for(const k of BKEYS)S.lv[k]=20;
      for(let i=0;i<4;i++){const q=t.rcNew(D,'beom');q.lv=25;q.personality='의협심';q.tal2=[];q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};D.list.push(q);}
      t.DISC.save();t.SECT.save();t.uiTest('lib');}""")
    body=page.locator('#svBody')
    # 배치 없이 저절로 쌓인다. 옛 연구 칸은 비우고 남은 숙련 연구는 한 번만 완료해 준다
    r=page.evaluate("""()=>{const t=window.__t,S=t.SECT.load(),D=t.DISC.load(),a=ACC.scroll,out={};
      out.rates=[1,9,10,20,29,30].map(l=>{S.lv.lib=l;return libTotal()/(lvv('lib','frag',l)*[1,1,2,2,2,3][[1,9,10,20,29,30].indexOf(l)]);});
      S.lv.lib=20;const rate=libTotal();S.rp2={scroll:0};libTick(S,D,10);out.one=ACC.scroll-a+S.rp2.scroll-rate*10;
      S.dang.lib=D.list[2].id;out.chief=libTotal()/rate;S.dang={};
      const q=D.list[1],id=q.eq.cs[0],pf=q.pf?.[id]||0;out.gain=pfMul(q,id);
      S.lib2=[{q:D.list[0].id,job:'frag'},{q:q.id,job:'pf',id,h:12,until:SNOW()+9e6},null];D.list[0].post=q.post='lib';S.trn[0]=q.id;
      trnSync();out.got=q.pf[id]-pf;trnSync();out.again=q.pf[id]-pf;out.seat=[S.lib2===undefined,D.list[0].post,q.post,S.trn[0]===q.id];return out;}""")
    assert all(abs(x-1)<1e-9 for x in r['rates']),r
    assert abs(r['one'])<1e-6 and abs(r['chief']-1.1)<1e-9,r
    assert abs(r['got']-r['gain'])<1e-9 and r['again']==r['got'] and r['seat']==[True,None,'train',True],r
    # 무공 강화: 한 칸, 시간, 실패 보정, 즉시 완료, 저장, 모두 받기
    page.evaluate("""()=>{const t=window.__t,ok=(c,m)=>{if(!c)throw Error(m);},S=t.SECT.load(),D=t.DISC.load(),sc=()=>ACC.scroll,now=SNOW();S.lv.lib=20;S.dang={};D.own.sj=D.own.mh=1;D.study={sj:9};S.mup=undefined;t.store.set('gh-scroll','1000');t.store.set('gh-geum','20');
      ok(t.mupHours('sj')===12&&t.mupHours('mh')===1/6&&t.mupRate('sj')===10&&t.mupRate('mh')===100,'table');
      ok(t.mupStart('sj')&&!t.mupStart('mh')&&sc()===900&&t.study('ny')&&t.mupClaim()===null,'one slot, research free');const j=t.mupOf().job;ok(Math.abs(j.until-j.start-432e5)<2&&svCount().run>=1,'12h');
      ok(t.mupRush()&&!t.mupRush()&&ACC.geum===8&&t.mupDone(),'rush');ok(t.mupClaim(()=>.5).ok===false&&t.studyLevel('sj')===9&&t.mupRate('sj')===20&&t.mupOf().job===null,'pity');
      for(let i=3;i<=10;i++){t.mupStart('sj');t.mupOf().job.until=1;ok(t.mupClaim(()=>.9999).ok===false&&t.mupRate('sj')===i*10,'pity '+i);}
      t.store.set('gh-scroll','500');const c=sc();t.mupStart('sj');ok(sc()===c-100,'cost');t.mupOf().job.until=1;ok(svCanCollect()&&svCount().done>0,'collect ready');svCollect();ok(t.studyLevel('sj')===10&&!t.mupOf().bad.sj&&!t.mupStart('sj'),'sure at 100');
      t.mupStart('mh');const b=sc();devMaxStudy();ok(!t.mupOf().job&&sc()===b+5,'max refund');D.study={};t.store.set('gh-scroll','100');t.mupStart('mh');t.SECT.save();t.DISC.save();}""")
    page.reload(timeout=90000);page.evaluate("()=>{window.__t.uiTest('lib');}");page.locator('#svBody [data-view="upgrade"]').click();row=page.locator('.studyRow').first
    assert row.get_attribute('data-skill')=='mh' and row.locator('progress').count()==1 and '가속' in row.locator('.svBtn').inner_text() and page.locator('.studyRow .svBtn:not(:disabled)').count()<=1
    page.evaluate("()=>{const t=window.__t;t.DISC.load().own.sj=1;t.DISC.load().study={sj:6};t.mupOf().bad.sj=1;t.mupOf().job=null;t.uiTest('lib');}");page.locator('#svBody [data-view="upgrade"]').click();t=page.locator('.studyRow[data-skill="sj"]');assert '4시간' in t.inner_text() and '성공 50%' in t.inner_text(),t.inner_text()
    t.locator('.svBtn').click();page.screenshot(path=f'/tmp/lib-up-{size[0]}.png');page.evaluate("()=>{window.__t.mupOf().job.until=1;sectRender();}");page.screenshot(path=f'/tmp/lib-up2-{size[0]}.png');assert page.locator('.studyRow').first.locator('.svBtn').inner_text()=='결과 확인'
    page.locator('.studyRow').first.locator('.svBtn').click();assert page.evaluate("()=>!window.__t.mupOf().job")
    page.locator('#svBody [data-view="study"]').click()
    page.evaluate("window.__t.uiTest('lib')")
    text=body.inner_text()
    assert '비급 조각 자동 생산' in text and '연구 제자' not in text and '숙련 연구' not in text
    page.screenshot(path=f'/tmp/lib-study-{size[0]}.png')
    assert not errors,errors
    print(size,'PASS');page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(844,390)]:check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size)
