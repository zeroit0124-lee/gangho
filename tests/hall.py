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
    open_roles()
    head=page.locator('[data-slot="pos-head"]')
    def appoint(name):
        head.click()
        page.locator('.asgSheet .mwRec').filter(has_text=name).click()
        assert name in head.inner_text()
    appoint('건축가')
    assert page.evaluate("""()=>{const t=window.__t,h=t.DISC.head();
      return t.bdTime('train',2)===168 && Math.abs(t.prodMul('bank')-1-t.officerEff(h,'bank')-.1)<1e-6;
    }""")
    page.locator('[data-slot="pos-hwasan"]').click()
    page.locator('#gdBody .gdRec').filter(has_text='호위검').click()
    assert '호위검' in page.locator('#svBody .chiefBoard').inner_text()
    page.reload(timeout=90000)
    open_roles()
    assert '건축가' in head.inner_text() and '호위검' in page.locator('#svBody .chiefBoard').inner_text()
    page.screenshot(path='/tmp/hall-'+str(size[0])+'.png')
    appoint('후임자')
    assert page.evaluate("window.__t.bdTime('train',2)===240")
    head.click()
    page.locator('.asgSheet').get_by_text('해임',exact=True).click()
    page.get_by_role('alertdialog').get_by_text('확인',exact=True).click()
    assert '비어 있음' in head.inner_text()
    # 배치 칸은 채움·빈칸·잠김과 설명 줄 수에 상관없이 카드 위치와 크기가 같다.
    page.evaluate("""()=>{const t=window.__t,D=t.DISC.load(),S=t.SECT.load();
      for(const k of BKEYS)S.lv[k]=12;
      for(let i=0;i<1;i++){const q=t.rcNew(D,'beom');q.lv=25;q.personality='의협심';q.tal2=i?[]:['yakcho'];D.list.push(q);
        t.asgSet({t:'wk',b:'herb',i},q.id);}
      t.DISC.save();t.SECT.save();t.asgSet({t:'dang',b:'inn'},D.list.at(-1).id);}""")
    for key,tab in [('main','staff')]:
        page.evaluate("([k,t])=>{mainTab=t;window.__t.uiTest(k)}",[key,tab])
        rows=page.evaluate("""()=>[...document.querySelectorAll('#svBody .chiefGrid')].map(g=>[...g.children].slice(g.closest('.top')?1:0).map(c=>{
          const r=c.getBoundingClientRect(),f=c.querySelector('.gcard,i').getBoundingClientRect();
          return [r.width,r.height,f.width,f.height,f.y-r.y].map(Math.round).join();}))""")
        assert rows and all(len(set(row))==1 for row in rows),(key,rows)
    assert [len(r) for r in rows]==[2,3,6],rows
    # 임명하면 맡던 자리는 비고, 폐관·협행·호위·시술 중에는 임명할 수 없다
    page.evaluate("""()=>{const ok=(v,m)=>{if(!v)throw Error(m);},near=(a,b,m)=>ok(Math.abs(a-b)<1e-9,m+' '+a+' '+b),D=DISC.load(),S=SECT.load();
      for(const k of BKEYS)S.lv[k]=30;S.elder=[null,null,null];S.dang={};S.wk={};S.trn=[null,null,null,null,null];D.pos={head:null,elder:[]};D.list=[];
      for(let i=0;i<9;i++){const q=rcNew(D,'cheon');q.n='시험'+i;q.lv=30;q.rlm=2;q.personality='의협심';q.tal2=[];q.tal=null;q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};D.list.push(q);}
      const [a,b,c,d,e]=D.list;asgSet({t:'dang',b:'bank'},a.id);asgSet({t:'trn',b:'train',i:0},a.id);ok(!headBlock(a)&&appointLoss(a,'head').includes('장원 당주'),'loss text');
      DISC.setHead(a.id);ok(DISC.head()===a&&!S.dang.bank&&S.trn[0]===a.id,'chief to head');
      asgSet({t:'elder',b:'elder',i:0},b.id);ok(appointLoss(b,'guard').includes('대장로')&&DISC.setGuard('hwasan',b)&&S.elder[0]===null&&eldWait(b)>11*3600000&&fightBlock(b).includes('장로 해임'),'elder to guard');
      asgSet({t:'wk',b:'herb',i:0},c.id);DISC.setHead(c.id);ok(DISC.head()===c&&!S.wk.herb[0]&&!asgRole(a.id),'worker to head');
      ok(DISC.setGuard('dang',c)&&!DISC.head()&&DISC.guard('dang')===c,'head to guard');DISC.setHead(b.id);ok(!DISC.guard('hwasan')&&DISC.head()===b&&guardWait('q:'+b.id)>0,'guard to head');
      // 금분세수: 해임된 기본 호법만, 한 번만, 상급 영약과 강화 조각. 그 뒤 자리는 비울 수 없다
      {const n=()=>bagCount('qi_3_none'),n0=n(),M=MG.load();DISC.setHead(null);ok(heroRetireBlock('hwasan')&&heroRetire('hwasan')===null&&n()===n0,'seated');const g1=D.list[7],g2=D.list[8];ok(DISC.setGuard('hwasan',g1)&&!heroRetireBlock('hwasan'),'dismissed');
        M.hwasan=[2,1,0,0,0];M.dang=[1,0,0,0,0];const c0=+store.get('gh-scroll')||0,r=heroRetire('hwasan');ok(r&&r.back===12&&(+store.get('gh-scroll'))===c0+12&&n()===n0+1&&M.dang[0]===1&&!M.hwasan.some(Boolean),'reward '+JSON.stringify(r));M.dang[0]=0;
        ok(heroRetire('hwasan')===null&&n()===n0+1&&!mwPeople().some(p=>p.k==='hero'&&p.s==='hwasan')&&mwPeople().some(p=>p.k==='hero'&&p.s==='dang'),'once');ok(!DISC.setGuard('hwasan',null)&&guardBlock('hwasan',null)==='금분세수','no return');
        ok(headBlock(g1).includes('먼저 임명'),'held');DISC.setHead(g1.id);ok(!DISC.head()&&DISC.guard('hwasan')===g1,'seat never empty');ok(DISC.setGuard('hwasan',g2)&&!headBlock(g1),'swap');DISC.d=null;ok(heroOut('hwasan'),'saved');}
      D.pos=DISC.load().pos;DISC.d=D;D.pos.out={};D.pos.gcd={};D.pos.guard={hwasan:null,dang:null};
      const old=(k,ids)=>{(PYO_DEF[k]?pyoData(S):qbData(S).run).push(PYO_DEF[k]?{k,qs:ids,until:SNOW()+9e6,rew:1000}:{k,qs:ids,until:SNOW()+9e6,fail:0,rew:1});return true;};qbData(S).run=[];S.pyo=[];ok(caveStart(d.id,8)&&headBlock(d)==='폐관수련 중'&&guardBlock('hwasan',d)==='폐관수련 중','cave');ok(old('bandit',[e.id])&&headBlock(e)==='협행 중'&&!DISC.setGuard('hwasan',e),'quest');
      ok(old('near',[D.list[5].id])&&headBlock(D.list[5])==='호위 중','escort');D.procedures=[{kind:'calm',doc:D.list[6].id,patient:D.list[7].id,until:9e15}];ok(headBlock(D.list[6])==='시술 중'&&guardBlock('hwasan',D.list[7])==='시술 중','treatment');
      // 장로 역할과 보너스
      D.procedures=[];S.qb.run=[];S.pyo=[];S.cave2=[];D.pos={head:null,elder:[]};S.elder=[null,null,null];const [p,q,r]=D.list;p.jl.ng=18;q.jl.os=18;r.jl.sb=18;p.eld=q.eld=r.eld=0;const m0=prodMul('bank'),a0=armSec('n'),b0=brewSec(),g0=qbMul(),f0=qbFail('bounty',[D.list[8]]);
      ok([1,9,10,20,30].map(l=>slotsOf('elder','seat',l)).join()==='1,1,2,3,3','seats');[p,q,r].forEach((x,i)=>ok(asgSet({t:'elder',b:'elder',i},x.id),'elder '+i));
      near(eldVal(0),.114,'grand');near(elderFx().take,.076,'take');p.tal2=['veteran'];near(elderFx().out,.134,'veteran');near(prodMul('bank')-m0,.114,'inner');near(prodMul('train'),1,'only estate');ok(armSec('n')<a0&&brewSec()<b0&&Math.abs(b0/brewSec()-1.114)<.01,'craft');near(qbMul()/g0,1.114,'outer');near(f0-qbFail('bounty',[D.list[8]]),.057,'fail');
      S.lv.elder=1;near(eldVal(1),0,'closed inner');near(eldVal(0),.002+.054+.02,'level 1');S.lv.elder=30;
      S.elder=[null,null,null];ok(asgAuto([1,0,2].map(i=>({t:'elder',b:'elder',i})))===3&&S.elder.join()===[p,q,r].map(x=>x.id).join(),'auto fits role');
      SECT.save();DISC.save();mainTab='staff';sectSel='main';sectRender();}""")
    # 확인 창: 당주를 장문인으로 올리면 자리가 비는 것을 먼저 알린다
    page.evaluate("()=>{asgSet({t:'dang',b:'inn'},DISC.load().list[4].id);sectRender();}")
    head.click();page.locator('.asgSheet .mwRec').filter(has_text='시험4').click()
    ask=page.get_by_role('alertdialog');assert '객잔 당주에서 빠집니다' in ask.inner_text()
    ask.get_by_text('취소',exact=True).click();assert '비어 있음' in head.inner_text()
    page.locator('.asgSheet .mwRec').filter(has_text='시험4').click();ask.get_by_text('확인',exact=True).click()
    assert '시험4' in head.inner_text() and '비어 있음' in page.locator('[data-slot="dang-inn"]').inner_text()
    page.wait_for_timeout(1500);page.screenshot(path=f'/tmp/hall-board-{size[0]}.png')
    # 문원 「임명」도 같은 판: 장문인·호법·장로·당주를 바꾸고 상태창으로 가고, 닫으면 시트가 남지 않는다
    page.evaluate("()=>{show('#sectM',false);const D=DISC.load();SECT.load().elder=[null,null,null];for(const q of D.list){q.eld=0;q.post=null;}mwBackTo=null;mwOpen('pos');}")
    mw=page.locator('#mwBody');slot=lambda k:mw.locator(f'[data-slot="{k}"]')
    assert page.evaluate("new Set([...document.querySelectorAll('#mwBody .chiefSec:not(.top) .asgSlot:not(.lock)')].map(e=>{const c=getComputedStyle(e);return c.borderColor+c.boxShadow+c.borderWidth})).size")==1
    assert mw.locator('.chiefSec').count()==3 and mw.locator('.chiefGrid>*').count()==12 and mw.locator('.mwTab[aria-selected="true"]').inner_text()=='임명'
    slot('dang-inn').click();page.locator('#mwM .asgSheet .asgCand').filter(has_text='시험3').click();assert '시험3' in slot('dang-inn').inner_text()
    slot('dang-inn').click();page.locator('#mwM .asgSheet').get_by_text('빼기',exact=True).click();assert '비어 있음' in slot('dang-inn').inner_text()
    slot('elder-elder-0').click();page.locator('#mwM .asgSheet .asgCand').filter(has_text='시험0').click();assert '시험0' in slot('elder-elder-0').inner_text()
    slot('pos-dang').click();page.locator('#gdBody .gdRec').filter(has_text='시험8').click();assert '시험8' in slot('pos-dang').inner_text()
    slot('pos-head').click();page.locator('#mwM .asgSheet .mwRec').filter(has_text='시험5').click()
    if ask.count():ask.get_by_text('확인',exact=True).click()
    assert '시험5' in slot('pos-head').inner_text()
    mw.get_by_text('자동 임명').click();assert '당주 4 / 6 · 장로 3 / 3' in mw.inner_text(),mw.inner_text()[:80]
    slot('elder-elder-0').click();page.locator('#mwM .asgSheet').get_by_text('상태창',exact=True).click();assert '시험0' in mw.inner_text() and page.evaluate("mwTab==='st'&&!document.querySelector('.asgSheet')")
    page.evaluate("()=>{mwTab='pos';mwRender();}");slot('elder-elder-1').click();page.evaluate('mwClose()');assert page.locator('.asgSheet').count()==0
    page.evaluate("()=>{const S=SECT.load();S.b={main:1};store.set('gh-aexp','0');mwOpen('pos');}")
    assert mw.locator('.chiefSec.top .lock').count()==(0 if page.evaluate('sectFounded()') else 1)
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
