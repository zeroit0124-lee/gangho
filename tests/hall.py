"""Check direct position management in a disposable development save."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]))
    page.set_default_timeout(7000)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.goto(url,timeout=90000)
    page.evaluate("""()=>{
      const t=window.__t,D=t.DISC.load(),S=t.SECT.load();
      for(const n of ['건축가','호위검','후임자']){
        const q=t.rcNew(D,'cheon');q.n=n;q.lv=25;q.tal2=n==='건축가'?['geonchuk','gyeongse']:[];
        D.list.push(q);
      }
      S.lv.main=5;S.lv.elder=0;S.founded=true;S.dang.main=D.list[0].id;
      t.DISC.save();t.SECT.save();
    }""")
    page.reload(timeout=90000)
    assert page.evaluate("""()=>{const t=window.__t,S=t.SECT.load(),q=t.DISC.load().list[0];
      return !t.DISC.head()&&!S.dang.main&&!t.asgRole(q.id)&&!t.asgSet({t:'dang',b:'main'},q.id);
    }""")
    def open_roles():
        page.evaluate("window.__t.uiTest('main')")
        page.locator('#svBody .mbTabs button').last.click()
        assert '당주' not in page.locator('#svBody').inner_text()
    open_roles()
    head=page.locator('.hallSeats button').nth(1)
    def appoint(name):
        head.click()
        page.locator('.asgSheet .mwRec').filter(has_text=name).click()
        assert name in head.inner_text()
    appoint('건축가')
    assert page.evaluate("""()=>{const t=window.__t,h=t.DISC.head();
      return t.bdTime('train',2)===168 && Math.abs(t.prodMul('bank')-1-t.officerEff(h,'bank')-.1)<1e-6;
    }""")
    page.locator('.hallSeats button').first.click()
    page.locator('#gdBody .gdRec').filter(has_text='호위검').click()
    assert '호위검' in page.locator('.hallSeats').inner_text()
    page.reload(timeout=90000)
    open_roles()
    assert '건축가' in head.inner_text() and '호위검' in page.locator('.hallSeats').inner_text()
    page.screenshot(path='/tmp/hall-'+str(size[0])+'.png')
    appoint('후임자')
    assert page.evaluate("window.__t.bdTime('train',2)===240")
    head.click()
    page.locator('.asgSheet').get_by_text('해임',exact=True).click()
    page.get_by_role('alertdialog').get_by_text('확인',exact=True).click()
    assert '미임명' in head.inner_text()
    # 배치 칸은 채움·빈칸·잠김과 설명 줄 수에 상관없이 카드 위치와 크기가 같다.
    page.evaluate("""()=>{const t=window.__t,D=t.DISC.load(),S=t.SECT.load();
      for(const k of BKEYS)S.lv[k]=12;
      for(let i=0;i<1;i++){const q=t.rcNew(D,'beom');q.lv=25;q.personality='의협심';q.tal2=i?[]:['yakcho'];D.list.push(q);
        t.asgSet({t:'wk',b:'herb',i},q.id);}
      t.DISC.save();t.SECT.save();t.asgSet({t:'dang',b:'inn'},D.list.at(-1).id);}""")
    for key,tab in [('main','roles'),('main','staff'),('lib','')]:
        page.evaluate("([k,t])=>{mainTab=t;window.__t.uiTest(k)}",[key,tab])
        rows=page.evaluate("""()=>[...document.querySelectorAll('#svBody .hallSeats,#svBody .asgCells,#svBody .trnGrid')].map(g=>[...g.children].map(c=>{
          const r=c.getBoundingClientRect(),f=c.querySelector('.gcard,i').getBoundingClientRect();
          return [r.width,r.height,f.width,f.height,f.y-r.y].map(Math.round).join();}))""")
        assert rows and all(len(set(row))==1 for row in rows),(key,rows)
    assert not errors,errors
    print(size,'PASS',flush=True)
    page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(1280,720)]:
            check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size)
        browser.close()
        server.shutdown()
