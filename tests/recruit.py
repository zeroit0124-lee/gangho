"""Isolated click-through tests. Run python3 tests/recruit.py from repo root."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

def check(browser, url, size, failed=False):
    page = browser.new_page(viewport=dict(width=size[0], height=size[1]))
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    if failed:
        for name in ['hero-guard-s','hero-bm-s','hero-bf-s','hero-head-s']:
            page.route('**/'+name+'.webp',lambda route:route.abort())
    page.goto(url,timeout=90000)
    page.evaluate("""()=>{const t=window.__t;t.store.set('gh-geum','150');
        t.store.set('gh-gold','100000');t.uiTest('inn');t.SECT.save();}""")
    if failed:
        assert page.evaluate('window.__t.PSPR.hwasan.failed && window.__t.PSPR.dang.failed')
    rows = page.locator('.offerRow')
    def portraits(n):
        assert rows.count()==n and page.locator('.offerRow.empty').count()==0
        assert page.locator('.offerDeck canvas').evaluate_all("""els=>els.every(cv=>{
          const data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
          return cv.clientWidth>60&&cv.clientHeight>60&&data.filter((v,i)=>i%4===3&&v>0).length>600;
        })""")
    def flip(row):
        button=row.locator('.offerCard')
        button.click()
        assert row.locator('.offerBack').is_visible() and not row.locator('canvas').is_visible()
        assert row.locator('.offerStats span').count()==6
        assert row.locator('.offerBack').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
        button.click()
        assert row.locator('canvas').is_visible() and not row.locator('.offerBack').is_visible()
    def reject(row,confirm):
        row.get_by_text('파문',exact=True).click()
        page.get_by_role('alertdialog').get_by_text('확인' if confirm else '취소',exact=True).click()
    # 화면 스크롤을 뺀, 본문 안에서의 위치
    def place():
        return page.locator('.rcBtn:not(.paid)').evaluate("e=>{const r=e.getBoundingClientRect(),b=e.closest('.bdBody');return [r.x,r.y+b.scrollTop,r.width,r.height].map(Math.round)}")
    def blank():
        assert page.locator('.rcStage .offerRow.empty').count()==1 and page.locator('#svBody canvas').count()==0
        assert page.locator('.rcBtn:not(.paid)').is_enabled()
        return place()
    at=blank()
    page.locator('.rcBtn:not(.paid)').click()
    portraits(1)
    assert page.locator('.rcBtn:not(.paid)').is_disabled() and page.locator('.rcBtn.paid').is_disabled()
    assert place()==at
    flip(rows.first)
    reject(rows.first,False)
    portraits(1)
    reject(rows.first,True)
    assert blank()==at
    page.locator('.rcBtn.paid').click()
    portraits(1)
    rows.first.get_by_text('영입',exact=True).click()
    assert page.evaluate('window.__t.DISC.load().list.length===1')
    assert blank()==at
    page.get_by_text('금자 10명',exact=False).first.click()
    portraits(10)
    ids=page.evaluate('window.__t.rcPending().map(q=>q.id)')
    assert len(set(ids))==10
    assert page.evaluate("Number(window.__t.store.get('gh-geum'))===40")
    page.reload(timeout=90000)
    page.evaluate("window.__t.uiTest('inn')")
    portraits(10)
    assert ids==page.evaluate('window.__t.rcPending().map(q=>q.id)')
    for row in rows.all():flip(row)
    rows.first.get_by_text('영입',exact=True).click()
    reject(rows.first,True)
    portraits(8)
    page.reload(timeout=90000)
    page.evaluate("window.__t.uiTest('inn')")
    portraits(8)
    assert ids[2:]==page.evaluate('window.__t.rcPending().map(q=>q.id)')
    assert page.evaluate('id=>window.__t.DISC.load().list.filter(q=>q.id===id).length===1',ids[0])
    # Finish the batch, then reload an older save with two recent recruits.
    for _ in range(7):
        reject(rows.first,True)
    rows.first.get_by_text('영입',exact=True).click()
    # 영입이나 파문이 끝나면 빈칸이고, 다시 들어와도 이전 제자가 남지 않는다.
    blank()
    page.reload(timeout=90000)
    page.evaluate("window.__t.uiTest('inn')")
    blank()
    assert page.evaluate('window.__t.DISC.load().list.length')==3
    assert not errors, errors[:3]
    print(size,'fallback' if failed else 'normal','PASS',flush=True)
    page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(844,390)]:
            check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size,size[0]==844)
        browser.close()
        server.shutdown()
