"""Isolated building jobs, accelerated deadlines and collection after reload."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]))
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.set_default_timeout(5000)
    page.goto(url,wait_until='domcontentloaded',timeout=90000)
    def run(body):
        return page.evaluate("""()=>{
          const t=window.__t,D=t.DISC.load(),S=t.SECT.load(),bag=t.bagOf(),gold=()=>+t.store.get('gh-gold');
          const jobs=()=>[t.cave2()[0],t.qbData().run[0],t.pyoData()[0],t.armData().jobs[0],t.elixData().pots[0]];
        """+body+"}")
    def click(k,selector,tab=None):
        run("t.uiTest('"+k+"')")
        if tab:
            page.locator('#svBody [data-view="'+tab+'"]').first.click()
        page.locator('#svBody '+selector).first.click()
    run("""
      S.founded=true;
      for(const k of 'main inn lib train bank elix arm quest elder'.split(' '))S.lv[k]=30;
      for(let i=0;i<12;i++){
        const q=t.rcNew(D,'cheon');q.lv=35;q.tal2=[];q.personality='의협심';q.jl={gn:5,ch:5,sb:5,ng:5,os:5,ss:5};q.lg={};q.st={};q.gk={};
        q.eq=t.newEq('sword');q.pf={};D.list.push(q);
      }
      const [a,b,c,d]=D.list;
      D.pos.head=a.id;S.dang.lib=a.id;
      if(Math.abs(t.dangEff('lib')-.1)>1e-6)throw Error('duplicate head');
      for(const k of ['lib','inn','arm','elix','train']){
        S.dang[k]=b.id;
        for(const q of [a,b,c])q.tal2=['myeongsa'];
        if(Math.abs(t.workFactor(k)-1/1.4)>1e-6)throw Error(k+' '+t.workFactor(k));
      }
      if(Math.abs(t.libTotal()-3*1.4*t.lvv('lib','frag',30))>.001)throw Error('lib');
      if(Math.abs(t.missionEff([])-.2)>1e-6||Math.abs(t.missionEff([b,c])-.4)>1e-6)throw Error('mission '+t.missionEff([b,c]));
      for(const q of [a,b,c]){q.tal2=['baekrak'];q.jl.ss=10}
      const w=t.rcRates(30);
      if(w.some(x=>x<0)||Math.abs(w.reduce((a,b)=>a+b)-100)>.001)throw Error('rates');
      D.pos.head=null;S.dang={};
      for(const q of [a,b,c])q.tal2=[];
      bag.mat.ore=bag.mat.hy=bag.mat.herb=10000;t.store.set('gh-gold','1000000');
      t.sectTick2(S,D,12);['bandit','near','bandit'].forEach((k,i)=>t.qbData().cards[i].k=k);
      if(!t.caveStart(a.id,8))throw Error('dispatch');
      // Keep the final four disciples free for treatment tests.
      for(const q of D.list.slice(-4))q.lv=31;
    """)
    for k in ['quest','pyo']:
        run("t.uiTest('quest')")
        card=page.locator('.pyoCard' if k=='pyo' else '.qbCard:not(.pyoCard)').first
        assert card.locator('.qbGo').is_disabled()
        card.locator('.missionTeam button').first.click()
        page.locator('.asgSheet .asgCand').first.click()
        assert card.locator('.missionTeam button').count()==3 and card.locator('.missionTeam button').last.inner_text()=='출발' and page.locator('#svBody .missionAuto').count()==1
        assert run("return !t." + ("qbData().run" if k=='quest' else "pyoData()")+".length")
        card.locator('.qbGo').click()
    # Additional building controls
    click('inn','.dmCard','cap')
    page.locator('#mwM .mwBack').click()
    run("t.store.set('gh-scroll','100');t.uiTest('lib')")
    page.locator('.studyFilters [data-type="sword"]').click()
    row=page.locator('.studyRow[data-skill="sj"]')
    assert row.locator('.locked').count()==2
    action=row.locator('button.svBtn')
    run("t.store.set('gh-geum','10')")
    action.click()
    assert run("return +t.store.get('gh-scroll')===95&&S.studies.length===1")
    page.reload(wait_until='domcontentloaded',timeout=90000)
    run("t.uiTest('lib')")
    assert row.locator('progress').count()==1
    action.click()
    page.locator('#sectM .mwAsk .gold').click()
    assert row.locator('.locked').count()==1
    action.click()
    run("S.studies[0].until=1;t.uiTest('lib')")
    assert action.inner_text()=='도감'
    action.click()
    page.locator('#sectM .mwAsk .gold').click()
    page.locator('#svBody [data-view="upgrade"]').click()
    action.click()
    assert run("return t.studyLevel('sj')===0&&t.mupOf().job.k==='sj'") and '가속' in action.inner_text()
    run("t.mupOf().job.until=1;t.uiTest('lib')")
    page.locator('#svBody [data-view="upgrade"]').click()
    assert action.inner_text()=='결과 확인';action.click()
    assert run("return t.studyLevel('sj')===1&&+t.store.get('gh-scroll')===85")
    ids=run("""
      const [a,b]=D.list.slice(-2);
      for(const q of [a,b]){t.qiInit(q);q.qi.years=40;q.qi.lock='none';q.eq.si='tn'}
      b.deviation=true;t.uiTest('elder');return [a.id,b.id]
    """)
    # 재능 설명을 봐도 고르던 창은 그대로 남는다 (전수 스승·제자, 연무장 배치)
    run("for(const q of D.list){q.tal2=q.tal2?.length?q.tal2:['sword2'];}t.uiTest('elder')")
    page.locator('#svBody [data-view="transfer"]').click()
    page.locator('.tsCard[data-role="m"]').click()
    pick=page.locator('#sectM .tsPick');assert pick.count()==1
    assert run("const m={lv:40},w=l=>t.tsPupilWhy(m,{lv:l});return w(39)===''&&w(40)===''&&w(41)!==''&&t.tsPupilWhy(m,m)!==''")
    pick.locator('[data-trait]').first.click()
    assert page.locator('#sectM .mwAsk').count()==2
    page.locator('#sectM .mwAsk').last.locator('.gold').click()
    assert pick.count()==1 and page.locator('#sectM .mwAsk').count()==1
    pick.locator('.pfX').click()
    run("candSheet({t:'trn',b:'train',i:0})")
    sheet=page.locator('#sectM .asgSheet');sheet.locator('[data-trait]').first.click()
    page.locator('#sectM .mwAsk .gold').click()
    assert sheet.count()==1
    sheet.get_by_text('닫기').click()
    page.locator('#svBody [data-view="wash"]').click()
    assert page.locator('.washStart').is_disabled()
    page.locator('.washSlot').click()
    assert not page.locator(f'[data-doc="{ids[1]}"]').count()
    page.locator(f'[data-doc="{ids[0]}"]').click()
    page.locator('.washStart').click()
    page.locator('#sectM .mwAsk .gold').click()
    run("t.procedureList()[0].until=1;t.uiTest('elder')")
    page.locator('.washFinish').click()
    assert run("return !D.list.at(-1).deviation&&!!D.list.at(-2).inj&&!t.procedureList().length")
    click('train','.asgAutoB','train')
    assert run("""
      const q=D.list.find(q=>S.trn.includes(q.id)),k=q.eq.cs[0],v=q.pf[k]||0;
      t.sectTick2(S,D,1);return q.pf[k]>v
    """)
    before=run('return [gold(),bag.mat.ore,bag.mat.herb,bag.mat.hy]')
    click('bank','#bankGet')
    after=run('return [gold(),bag.mat.ore,bag.mat.herb,bag.mat.hy]')
    assert all(a>b for a,b in zip(after,before)),(before,after)
    assert page.locator('#svBody #bankGet').is_disabled()
    before=run('return gold()')
    click('arm','.armGo')
    assert run('return gold()')<before
    before=run('return [gold(),bag.mat.herb]')
    click('elix','.brewGo','brew')
    assert run('return [gold(),bag.mat.herb]')==[before[0]-3000,before[1]-20]
    before=run('return [gold(),bag.mat.herb,t.bagCount("hoebok")]')
    click('elix','.pillRow[data-k="hoebok"] [data-n="5"]','make')
    assert run('return [gold(),bag.mat.herb,t.bagCount("hoebok")]')==[before[0]-1500,before[1]-15,before[2]+5] and page.locator('#svBody .pillRow.off button').count()==0
    run("""
      const [c,q,p]=jobs();
      if(t.caveClaim(c.q)||t.qbClaim(q)||t.pyoClaim(p)||t.armClaim(0)||t.brewClaim(0))throw Error('early');
      t.SECT.save();t.DISC.save();
    """)
    page.reload(wait_until='domcontentloaded',timeout=90000)
    run("""
      if(!jobs().every(j=>j&&j.until>1))throw Error('reload');
      for(const j of jobs())j.until=1;
      window.oldJobs=jobs();
    """)
    for k,sel,tab in [('train','.caveGet','cave'),('quest','.qbGet',None),('quest','.pyoGet',None),('arm','.armGet',None),('elix','.pot.done','brew')]:
        click(k,sel,tab)
        page.evaluate("document.querySelector('.asgSheet button:last-child')?.click()")
    assert run("""const [c,q,p]=window.oldJobs;
      return !jobs().some(Boolean)&&D.list[0].pc===1&&bag.it.some(i=>i.p==='w')&&
        !t.caveClaim(c.q)&&!t.qbClaim(q)&&!t.pyoClaim(p)&&!t.armClaim(0)&&!t.brewClaim(0)""")
    # Check paid acceleration after all free rewards.
    # Both conditions use one wash. Reload with the procedure still running.
    doc=run("""
      const [a,b]=D.list.slice(-4,-2);
      S.trn=[];a.post=b.post=null;
      for(const q of [a,b]){t.qiInit(q);q.qi.years=40;q.qi.lock='none';q.inj=0}
      b.blockedMeridian=true;
      for(const lv of [35,40]){
        a.lv=lv;
        if(t.procedureStart('wash',a,b))throw Error('underlevel wash');
      }
      b.deviation=true;
      if(t.procedureStart('wash',a,b))throw Error('underlevel combined');
      a.lv=41;a.qi.years=30;
      t.store.set('gh-geum','0');t.uiTest('elder');return a.id
    """)
    page.locator('#svBody [data-view="wash"]').click()
    page.locator('.washSlot').click()
    assert '초절정 이상' in page.locator('.asgSheet').inner_text()
    assert page.locator('.asgSheet [data-doc]').count()==1
    page.locator(f'[data-doc="{doc}"]').click()
    page.locator('.washStart').click()
    page.locator('#sectM .mwAsk .gold').click()
    assert page.locator('.washRush').is_disabled()
    assert run("return t.procedurePrice(t.procedureList()[0])===24&&!t.procedureFinish(t.procedureList()[0],true)")
    # Prior saves can have a Lv35 doctor already operating.
    run("D.list.at(-4).lv=35;t.DISC.save()")
    page.reload(wait_until='domcontentloaded',timeout=90000)
    run("t.store.set('gh-geum','25');t.uiTest('elder')")
    page.locator('#svBody [data-view="wash"]').click()
    page.locator('.washRush').click()
    page.locator('#sectM .mwAsk .sub').click()
    assert run("return +t.store.get('gh-geum')===25&&t.procedureList().length===1")
    page.locator('.washRush').click()
    page.locator('#sectM .mwAsk .gold').click()
    assert run("""const b=D.list.at(-3);return !b.blockedMeridian&&!b.deviation&&
      +t.store.get('gh-geum')===1&&!t.procedureList().length""")
    # Repeat completed missions.
    # A repeat must claim only its own run and dispatch exactly the same party.
    run("""
      const q=t.rcNew(D,'cheon');q.lv=35;D.list.push(q);
      const cards=t.qbData().cards;cards.splice(0,9,{id:601,k:'bandit'},{id:602,k:'bandit'});
      if(!t.qbStart(cards[0].id,[q.id]))throw Error('repeat setup');
      t.qbData().run[0].until=1;t.uiTest('quest');
    """)
    for k in ['quest','pyo']:
        if k=='pyo':
            run("""
              const q=t.rcNew(D,'cheon');q.lv=35;D.list.push(q);
              t.qbData().cards.splice(0,9,{id:603,k:'near'},{id:604,k:'near'});if(!t.pyoStart('near',[q.id]))throw Error('escort setup');
              t.pyoData()[0].until=1;t.uiTest('quest');
            """)
        page.locator('#svBody').get_by_text('받고 재출발',exact=True).click()
        assert run("const jobsNow="+("t.pyoData()" if k=='pyo' else "t.qbData().run")+";return jobsNow.length===1&&jobsNow[0].until>1&&jobsNow[0].qs[0]===D.list.at(-1).id")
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
