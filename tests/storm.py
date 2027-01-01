"""뇌우의 밤: 열리는 날, 조각과 습득, 전투(벼락·버티기·결과), 지도 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP
RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),N=Date.now;S.lv.main=20;delete S.storm;
  const at=s=>{Date.now=()=>Date.parse(s);};at('2027-01-09T00:00:00+09:00');ok(stormOn()&&Math.abs(stormEnds()-Date.parse('2027-01-10T00:00:00+09:00'))<2e3,'sat '+new Date(SNOW()).toISOString());at('2027-01-09T23:59:00+09:00');ok(stormOn(),'late');at('2027-01-10T00:01:00+09:00');ok(!stormOn(),'sun');at('2027-01-08T23:00:00+09:00');ok(!stormOn(),'fri');S.lv.main=9;at('2027-01-09T10:00:00+09:00');ok(!stormOn(),'lv');S.lv.main=20;
  for(const k of ['nj','nj2','nj3'])delete D.own[k];ok(stormPay(12).add===0,'short');ok(stormPay(45).add===1&&stormPay(31).add===0&&stormPay(90).add===2&&stormData().book===3&&stormData().best===90&&!DISC.own('nj'),'best only');
  stormData().n=3;ok(!stormLeft(),'tries');at('2027-01-16T10:00:00+09:00');ok(stormLeft()===STORM.day&&stormData().book===3,'new week');const r=stormPay(90);ok(r.learn.join()==='nj'&&DISC.own('nj')&&wakeOk('nj')&&stormData().book===0&&stormNext()==='nj2','learn');
  D.own.nj2=D.own.nj3=1;at('2027-01-23T10:00:00+09:00');const s0=ACC.scroll,x=stormPay(90);ok(x.scroll===3*STORM.scroll&&ACC.scroll===s0+x.scroll&&!stormData().book,'scrolls');Date.now=N;for(const k of ['nj','nj2','nj3'])delete D.own[k];delete S.storm;stormData().test=msDates().day;SECT.save();DISC.save();MG.save();ok(stormOn(),'test day');}"""
FIGHT=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},q=DISC.load().list.find(q=>!fightBlock(q));q.lv=Math.max(q.lv,20);ok(await stormStart(q),'start');ok(G.storm&&G.fighter.q===q&&state==='play'&&stormData().n===1&&WM.id==='thunder'&&!G.wave,'mode');
  window.__raf=1;let seen=0;for(let i=0;i<30*12;i++){P.hp=P.maxHp;P.inv=9;update(1/30,1/30);seen=Math.max(seen,G.hazards.length);}ok(seen>1&&G.storm.n>4&&G.enemies.length>0&&!G.wave&&state==='play','strikes '+[seen,G.storm.n,G.enemies.length,state]);render();hud(1);ok(/1:1[789]$/.test($('#time').textContent),'hud '+$('#time').textContent);
  /* 피하지 않으면 여섯 번쯤에 쓰러진다 */
  G.hazards=[];P.inv=0;P.hp=P.maxHp;P.ignP=0;P.shield=0;P.barrier=0;P.dashT=-1;const h=P.hp;stormBolt(P.x,P.y,.01);update(1/30,1/30);ok(h-P.hp>P.maxHp*.05&&h-P.hp<P.maxHp*.2&&P.st?.shock,'hit '+(h-P.hp)/P.maxHp);
  return 1;}"""
server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(executable_path=which('chromium'))
    for s in ((393,760),(844,390)):
        page=br.new_context(viewport=dict(width=s[0],height=s[1]),service_workers='block').new_page();page.set_default_timeout(15000);err=[];page.on('pageerror',lambda e:err.append(str(e)))
        page.add_init_script("window.__RAF=window.requestAnimationFrame;")
        page.goto(f'http://127.0.0.1:{server.server_port}/dev/?test=1',timeout=90000);page.evaluate(SETUP);page.evaluate(RULES);page.reload(timeout=90000)
        page.evaluate("()=>{const S=SECT.load();S.founded=S.founded||1;S.lv.main=20;S.map=null;S.map={lot:gwFree()[6],at:qbWin(SNOW()),seq:1,runs:[],sites:[]};show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();gMapOpen();}")
        m=page.locator('#mapM');assert m.locator('.gwTag .storm').count()==1;c=m.locator('.stormCard');t=c.inner_text();assert '90초' in t and '조각 0/6' in t,t;page.wait_for_timeout(300);page.screenshot(path=f'/tmp/w/ui/storm_map_{s[0]}.png')
        m.locator('[data-reg="9"]').click();page.wait_for_timeout(700);assert m.locator('.stormAt').is_visible();page.screenshot(path=f'/tmp/w/ui/storm_reg_{s[0]}.png')
        m.locator('.stormCard .svBtn.red').click();assert m.locator('.asgCand').count()>0;page.keyboard.press('Escape');page.evaluate("()=>sheetClose()")
        page.evaluate(FIGHT);page.wait_for_timeout(200);page.evaluate("()=>{P.inv=99;render();}");page.screenshot(path=f'/tmp/w/ui/storm_fight_{s[0]}.png')
        page.evaluate("()=>{P.inv=99;P.hp=P.maxHp;G.storm.t=STORM.sec-.05;for(let i=0;i<4&&state==='play';i++)update(1/30,1/30);}");r=page.locator('#cmR');r.locator('h3').wait_for();t=r.inner_text();assert '끝까지 버텼습니다' in t and '조각 +3' in t and '다시 도전 2/3' in t,t;page.screenshot(path=f'/tmp/w/ui/storm_end_{s[0]}.png')
        r.get_by_text('다시 도전').click();assert m.is_visible() and '조각 3/6' in m.locator('.stormCard').inner_text()
        # 쓰러지면 버틴 시간만큼
        page.evaluate("async()=>{await stormStart(DISC.load().list.find(q=>!fightBlock(q)));G.storm.t=40;P.ignP=0;P.hp=1;P.inv=0;hurt(1e9);for(let i=0;i<60&&!document.querySelector('#cmR').classList.contains('on');i++){await new Promise(r=>setTimeout(r,50));}}");t=r.inner_text();assert '초' in t and '넘지 못해' in t,t
        r.get_by_text('로비로').click();assert page.locator('#lobby').is_visible();assert page.evaluate("()=>!$('#hud').classList.contains('cmOn')")
        # 그 뒤의 보통 전투는 그대로
        page.evaluate("async()=>{await startGame();}");assert page.evaluate("()=>!G.storm&&G.wave===1")
        assert not err,err[:2];page.close();print('storm',s,'PASS',flush=True)
    br.close()
