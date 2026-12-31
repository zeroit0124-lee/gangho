"""Library: placing a disciple produces scroll fragments automatically; mastery research is gone."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(7000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000)
    assert not errors,errors
    page.evaluate("""()=>{const t=window.__t,D=t.DISC.load(),S=t.SECT.load();S.founded=true;
      for(const k of BKEYS)S.lv[k]=20;
      for(let i=0;i<4;i++){const q=t.rcNew(D,'beom');q.lv=25;q.personality='의협심';q.tal2=[];D.list.push(q);}
      t.DISC.save();t.SECT.save();buildingView.lib='staff';t.uiTest('lib');}""")
    body=page.locator('#svBody')
    page.locator('[data-slot="lib-lib-0"]').click()
    page.locator('.asgSheet .asgCand:not(:disabled)').first.click()
    assert '조각 시간당' in page.locator('[data-slot="lib-lib-0"]').inner_text()
    page.screenshot(path=f'/tmp/lib-staff-{size[0]}.png')
    # 배치만 하면 다른 선택 없이 조각이 쌓인다
    r=page.evaluate("""()=>{const t=window.__t,S=t.SECT.load(),D=t.DISC.load(),a=ACC.scroll,rate=libTotal();S.rp2={scroll:0};
      libTick(S,D,10);const one=ACC.scroll-a+S.rp2.scroll;
      const q=D.list[1],id=q.eq.cs[0],pf=q.pf?.[id]||0,gain=pfMul(q,id);
      S.lib2[1]={q:q.id,job:'pf',id,h:12,until:SNOW()+9e6};q.post='lib';
      libDone(S,D);const got=q.pf[id]-pf;libDone(S,D);
      return {rate,one,got,gain,again:q.pf[id]-pf,job:S.lib2[1].job,two:libTotal()};}""")
    assert r['rate']>0 and abs(r['one']-r['rate']*10)<1e-6,r
    assert abs(r['got']-r['gain'])<1e-9 and r['again']==r['got'] and r['job']=='frag' and r['two']>r['rate'],r
    page.locator('#svBody [data-view="study"]').click()
    text=body.inner_text()
    assert '비급 조각 자동 생산' in text and '숙련 연구' not in text and '연구 대상 변경' not in text
    page.screenshot(path=f'/tmp/lib-study-{size[0]}.png')
    page.evaluate("()=>{const t=window.__t;asgSet({t:'lib',b:'lib',i:0},null);asgSet({t:'lib',b:'lib',i:1},null);t.uiTest('lib');}")
    assert '배치 탭에서' in body.inner_text()
    assert not errors,errors
    print(size,'PASS');page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(844,390)]:check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size)
