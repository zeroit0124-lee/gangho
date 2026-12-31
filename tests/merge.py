"""폐관동→연무장 통합, 당주 한 자리, 장문전 배치, 정원. Run with python3 -B tests/merge.py"""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""()=>{
 const ok=(v,m)=>{if(!v)throw Error(m);},near=(a,b,m)=>ok(Math.abs(a-b)<1e-9,m+' '+a+' '+b),D=DISC.load(),S=SECT.load();
 ok([1,10,20,30].map(dormCap).join()==='10,16,23,30'&&dormCap(0)===10,'capacity');
 ok([1,9,10,20,29,30].map(l=>slotsOf('train','trn',l)).join()==='2,2,3,4,4,5','trainees');
 ok(DANG_B.length===9&&!DANG_B.some(k=>['main','dorm','elder'].includes(k)),'chief buildings');
 S.founded=1;for(const k of BKEYS)S.lv[k]=30;
 for(let i=0;i<20;i++){const q=rcNew(D,'cheon');q.lv=25;q.personality='의협심';q.tal2=[];q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};q.lg={};q.gk={};q.st={};q.pf={};D.list.push(q);}
 const [a,b]=D.list;
 ok(!asgSet({t:'dang',b:'elder'},a.id)&&!asgSet({t:'dang',b:'dorm'},a.id)&&!asgSet({t:'dang',b:'main'},a.id),'removed seats');
 S.lv.arm=0;ok(!asgSet({t:'dang',b:'arm'},a.id),'unbuilt');S.lv.arm=30;
 ok(!asgSet({t:'wk',b:'elix',i:0},a.id)&&!asgSet({t:'wk',b:'bank',i:1},a.id)&&asgSet({t:'wk',b:'bank',i:0},a.id),'workers');
 ok(!asgSet({t:'dang',b:'inn'},a.id),'one seat each');asgSet({t:'wk',b:'bank',i:0},null);
 // 연무장 레벨이 폐관 칸·시간·돌파를 정한다
 for(const [l,n] of [[4,0],[5,1],[10,2],[20,3]]){S.lv.train=l;ok(caveSlots()===n,'cave slots '+l);}
 S.lv.train=4;S.b.train=1;ok(!caveStart(a.id,8),'closed');const r0=brkRate(a,null);S.lv.train=30;near(brkRate(a,null)-r0,.15,'breakthrough');near(caveHours(8,b),8*.6,'time');
 S.dang.train=b.id;near(brkRate(a,null)-r0,.15+.5*.15,'chief body');near(caveHours(8,a),8*.6/1.1,'chief heart');
 b.pf={sj:1e6};near(trainBonus(a).of('sj'),.5,'teaching');ok(trainBonus(a).of('ny')===0,'only known arts');S.dang={};
 for(let i=0;i<5;i++)ok(asgSet({t:'trn',b:'train',i},D.list[i+5].id),'trainee '+i);ok(!asgSet({t:'trn',b:'train',i:5},D.list[12].id),'five only');
 ok(caveStart(a.id,8)&&postOf(a)==='cave'&&S.trn.filter(x=>x!=null).length===5,'separate');
 S.cave2=[];S.trn=[null,null,null,null,null];for(const q of D.list)q.post=null;S.lv.arm=0;S.lv.elix=0;SECT.save();DISC.save();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(7000)
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);assert not errors,errors
    page.evaluate(RULES)
    page.evaluate("window.__t.uiTest('bank')")
    body=page.locator('#svBody')
    assert body.locator('[data-slot="wk-bank-0"]').count()==1 and not body.locator('.mbTabs').count()
    page.screenshot(path=f'/tmp/merge-bank-{size[0]}.png')
    body.get_by_text('장문전에서 배치').click()
    assert body.locator('.chiefGrid [data-slot^="dang-"]').count()==7 and body.locator('.chiefGrid .lock').count()==2
    page.screenshot(path=f'/tmp/merge-empty-{size[0]}.png')
    body.locator('[data-slot="dang-inn"]').click()
    name=page.locator('.asgSheet .asgCand:not(:disabled) .tx b').first.inner_text().split(' ')[0]
    page.locator('.asgSheet .asgCand:not(:disabled)').first.click()
    assert name in body.locator('[data-slot="dang-inn"]').inner_text()
    body.get_by_text('자동 배치').click()
    assert '당주 7 / 7' in body.inner_text()
    page.wait_for_timeout(2500);page.screenshot(path=f'/tmp/merge-full-{size[0]}.png')
    page.evaluate("window.__t.uiTest('inn')");assert '당주 '+name in body.inner_text()
    for view in ['train','brk','cave']:
        page.evaluate("v=>{buildingView.train=v;window.__t.uiTest('train')}",view)
        assert body.locator('.bdBody').evaluate('e=>e.scrollWidth<=e.clientWidth+2'),view
        page.screenshot(path=f'/tmp/merge-{view}-{size[0]}.png')
    page.evaluate("()=>{const S=SECT.load();S.lv.train=3;S.b.train=1;sectSel='train';sectRender()}");assert '연무장 Lv5부터' in body.inner_text()
    page.evaluate("window.__t.uiTest('lib')");page.screenshot(path=f'/tmp/merge-lib-{size[0]}.png')
    page.evaluate("()=>{sectSel=null;sectRender()}");assert '폐관동' not in body.inner_text();page.screenshot(path=f'/tmp/merge-map-{size[0]}.png')
    assert not errors,errors
    print(size,'PASS');page.close()

if __name__=='__main__':
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which('chromium'))
        for size in [(390,844),(844,390)]:check(browser,f'http://127.0.0.1:{server.server_port}/dev/?test=1',size)
