"""천마레이드: 상대 고정·횟수·단계·보상, 상성, 공격 모양, 중독, 제한 시간, 전투와 섞이지 않는지, 화면 흐름."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

SETUP=r"""()=>{const D=DISC.load(),S=SECT.load();S.ver=3;S.founded=1;S.b.train=1;S.lv.train=1;S.lv.main=5;D.list.length=0;for(const k in MUG)D.own[k]=1;
  for(let i=0;i<2;i++){const q=__t.rcNew(D,'gi');q.lv=33;q.tal=null;q.eq.cs=[...SETS[i?'tlm':'mh'].slice(1),null,null];q.eq.si='gg';q.rlm=__t.rlmOf(q);D.list.push(q);}DISC.save();SECT.save();}"""
RULES=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),gold=()=>+store.get('gh-gold')||0;await prepareBattle();
  // 상대: 고른 그대로 남는다
  const d=cmData();for(const k of CM.order){d.foe=k;cmPay(k,1,false,0);ok(cmData().foe===k&&d.op[k]===1,'keeps');}
  ok(CM.order.every(k=>CM_F[k].a.length===5&&CM_A[k].length===5),'25 arts');
  // 보상: 승리, 첫 승리, 다음 단계, 패배는 깎은 만큼 은자만
  let g=gold(),c=coinOf().n,s=+store.get('gh-scroll')||0;let r=cmPay('monk',1,true,1,()=>.99);ok(r.gold===2000&&r.scroll===5&&r.first===30&&r.coin===1&&r.open===2&&gold()===g+2000&&coinOf().n===c+1&&(+store.get('gh-scroll'))===s+35,'win');
  r=cmPay('monk',1,true,1,()=>.99);ok(!r.first&&!r.open&&d.op.monk===2&&CM.order.slice(1).every(k=>d.op[k]===1),'once');r=cmPay('monk',2,false,.5);ok(r.gold===2000&&!r.scroll&&!r.coin&&d.op.monk===2,'lose');r=cmPay('sword',1,true,1,()=>.99);ok(!r.first&&r.open===2&&d.op.sword===2&&d.op.heaven===1,'each foe');
  const Z=CM.st.length;ok(Z===7&&CM.st.every((x,i)=>!i||x[1]>CM.st[i-1][1]&&x[2]>CM.st[i-1][2]),'seven');for(const k of CM.order)d.op[k]=Z;const j=bagOf().mat.jeol|0;r=cmPay('monk',Z,true,1,()=>.05);ok(r.jeol===1&&(bagOf().mat.jeol|0)===j+1&&!r.title,'jeol');for(const k of ['sword','heaven','blood'])ok(!cmPay(k,Z,true,1,()=>.9).title,'not yet');ok(cmPay('poison',Z,true,1,()=>.9).title===CM.title&&S.titles.filter(t=>t===CM.title).length===1&&!cmPay('poison',Z,true,1,()=>.9).title,'title');
  d.n=3;ok(cmLeft()===0,'limit');d.day='2000-01-01';ok(cmLeft()===3&&cmData().op.monk===7,'next day');
  // 상성
  const enter=(foe,q,st=3)=>{newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);cmBuild(foe,st);G.haedok=1;state='play';P.traits=null;return G.cm.b;},[sw,da]=D.list,X=(src)=>{const e=G.cm.b,h=e.hp;damage(e,100,1,0,0,false,false,true,src);const v=h-e.hp;e.hp=h;return v;};
  const base=q=>{enter('blood',q);return X(P.ld.baseS);},bs=base(sw),bd=base(da),near=(a,b)=>Math.abs(a/b-1)<.02;
  ok(P.ld.cs.filter(Boolean).every(x=>x.lv===5)&&bs>0&&bd>0,'max level');
  enter('sword',sw);ok(near(X(P.ld.baseS),bs*.75),'sword emperor vs sword');enter('sword',da);ok(near(X(P.ld.baseS),bd),'sword emperor vs dart');enter('heaven',da);ok(near(X(P.ld.baseS),bd*.4),'demon vs dart');enter('heaven',sw);ok(near(X(P.ld.baseS),bs),'demon vs sword');
  enter('monk',da);ok(X(SRC_DOT)===0&&near(X(P.ld.baseS),bd),'monk poison');G.cm.shield=4;ok(X(P.ld.baseS)===0,'deflect');enter('monk',sw);G.cm.shield=4;ok(near(X(P.ld.baseS),bs*.3),'golden body');enter('poison',da);ok(X(SRC_DOT)===0,'poison immune');enter('blood',da);ok(X(SRC_DOT)>0,'blood takes poison');
  ok(CM.order.every(k=>cmHp(k,1,'dagger')<cmHp(k,1,'sword')*.75)&&cmHp('heaven',1,'dagger')<cmHp('blood',1,'dagger'),'hp');
  // 기본 호법은 초식이 낮은 단계로 시작한다. 마지막 단계가 바뀌어 격파 기록은 새로 세고 칭호는 남는다
  for(const [s_,n] of Object.entries(CM.hero)){newGame('t');const k=sect;sect=s_;G.fighter={k:'hero',s:s_};newGame('t');G.fighter={k:'hero',s:s_};mgApply();hpInit(G.fighter);ldBuild(G.fighter);cmBuild('blood',1);ok(P.ld.cs.filter(Boolean).every(x=>x.lv===n),'guard '+s_);sect=k;}
  {const o=S.cm;S.cm={n:0,open:4,st:4,first:15,beat:3,last:null,day:msDates().day};ok(cmData().beat===0&&CM.order.every(k=>S.cm.op[k]===1)&&S.cm.first===15&&S.cm.open===undefined,'old record');S.cm=o;}
  // 모양
  enter('monk',sw);const at=(z,x,y)=>cmIn({x:0,y:0,...z},x,y);ok(at({k:'c',r:50},49,0)&&!at({k:'c',r:50},51,0)&&!at({k:'safe',r:50},10,0)&&at({k:'safe',r:50},60,0)&&at({k:'l',a:0,len:100,w:40},90,19)&&!at({k:'l',a:0,len:100,w:40},90,21)&&!at({k:'l',a:0,len:100,w:40},-30,0)&&at({k:'f',a:3.1,h:.5,r:80},-70,-5)&&!at({k:'f',a:3.1,h:.5,r:80},70,0),'shapes');
  // 모든 무공: 예고 전에는 안 맞고, 모두 끝까지 돈다. 비무대를 벗어나지 않는다
  for(const foe of CM.order)for(let i=0;i<5;i++){enter(foe,sw,1);const C=G.cm;C.next=99;C.ult=99;let first=0;const h0=hurt;P.x=-20;P.y=20;C.b.x=60;P.resist=0;P.ignP=0;P.shield=0;P.gj=0;cmCast(i);const w=C.z.length?Math.min(...C.z.map(z=>z.warn)):.5;for(let t=0;t<14&&state==='play';t+=1/40){const hp=P.hp;C.b.hp=C.b.mhp;P.hp=P.maxHp;P.ignP=0;C.next=99;update(1/40,1/40);if(P.hp<P.maxHp-1e-6&&!first)first=t+1/40;}
    ok(state==='play'&&(!first||first>=w-.03),foe+i+' early '+first+' '+w);ok(!C.z.length&&!C.s.length&&!C.q.length&&P.x>=CM.x0&&P.x<=CM.x1&&P.y>=CM.y0&&P.y<=CM.y1,foe+i+' ends');if(!(foe==='monk'&&i===1)&&!(foe==='sword'&&i===3)&&!(foe==='sword'&&i===4)&&!(foe==='heaven'&&i===4)&&!(foe==='poison'&&i===1))ok(first,foe+i+' hits');}
  // 중독: 세 겹까지, 만독불침은 면역, 정화로 풀림
  enter('poison',sw,1);const C=G.cm;P.resist=0;for(let i=0;i<5;i++){P.ignP=0;P.shield=0;P.inv=0;P.hp=P.maxHp;cmHurt(1,{st:'psn'});}ok(P.st.psn.n===3&&P.st.psn.t===5,'three');
  // 멀어지면 끌려가거나 상태이상. 다가가거나 경공이면 피한다
  for(const foe of CM.order){const A=CM_FAR[foe],far=(mid)=>{const b=enter(foe,sw,1),C=G.cm;P.resist=0;P.regen=0;b.spd=0;b.x=-300;b.y=0;P.x=60;P.y=0;C.next=99;let w=0;for(let t=0;t<3.6;t+=1/40){C.next=99;P.inv=0;if(C.farW>0&&!w){w=t;if(mid)mid(b);}update(1/40,1/40);}return{w,l:Math.hypot(P.x-b.x,P.y-b.y),st:Object.keys(P.st||{}).join()};};
    let r=far();ok(r.w>1.9&&r.w<2.2&&(A.pull?r.l<130:r.l>340)&&r.st===(A.st||''),foe+' far '+JSON.stringify(r));r=far(()=>{P.x=-100;});ok(!r.st&&r.l>150,foe+' near '+JSON.stringify(r));}
  enter('heaven',sw,1);G.cm.next=99;P.x=G.cm.b.x+200;P.y=G.cm.b.y;G.cm.b.spd=0;for(let i=0;i<160;i++){G.cm.next=99;update(1/40,1/40);}ok(!G.cm.farW&&!G.cm.farGap,'inside');
  // 하루 임무·점수·물건과 섞이지 않는다
  ok(G.wave===0&&!G.items.length&&!G.gems.length&&G.enemies.length===1,'no wave');newGame('t');ok(!G.cm&&!document.querySelector('#hud').classList.contains('cmOn'),'clean');state='title';d.foe=null;d.n=0;SECT.save();store.set('gh-lb','');}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(15000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000);page.evaluate(SETUP);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);DISC.setHead(DISC.load().list[0]);DISC.load().use=1;lobbyInfo();}")
    b=page.locator('.cmB:visible');assert '3/3' in b.inner_text();foe=page.evaluate("()=>cmData().foe");b.click();m=page.locator('#cmM')
    assert m.locator('.raidAtk p').count()==6 and page.evaluate("()=>CM_F[cmData().foe].n") in m.inner_text() and m.locator('.cmSt button:not(:disabled)').count()==7
    assert page.evaluate("()=>{const d=document.querySelector('#cmM').getBoundingClientRect(),b=document.querySelector('#cmM .duelGo').getBoundingClientRect();return b.bottom<=d.bottom+1&&b.right<=d.right+1&&b.height>=40;}")
    m.locator('.msBack').click();b.click();assert page.evaluate("()=>cmData().foe")==foe
    page.evaluate("()=>{cmData().op.blood=3;cmRender();}");m.locator('.cmFoe button').nth(3).click();assert page.evaluate("()=>cmData().foe")=='blood' and m.locator('.cmSt button:not(:disabled)').count()==3 and '혈마' in m.locator('.raidTop').inner_text();page.screenshot(path=f'/tmp/w/ui/cm_{size[0]}.png');foe='blood'
    m.locator('.cmWho:not(.cmFoe) button').nth(2).click();assert m.locator('.cmWho:not(.cmFoe) [aria-pressed=true]').count()==1
    m.locator('.cmSt button').first.click();m.locator('.duelGo').click();page.wait_for_function("()=>!!(G.cm&&state==='play')");page.wait_for_timeout(1500)
    assert '천마레이드 1단계' in page.locator('#hunt').inner_text() and page.evaluate("()=>cmData().n===1&&G.cm.left<180&&G.cm.left>170&&G.wave===0")
    # 그만두면 깎은 만큼만, 고른 상대는 그대로
    n=page.evaluate("()=>JSON.stringify(SECT.load().ms?.d?.n||{})");page.evaluate("()=>{G.cm.b.hp=G.cm.b.mhp*.5;}");page.locator('#pauseBtn').click();page.locator('#quitBtn').click();page.get_by_text('포기',exact=True).click()
    r=page.locator('#cmR');r.locator('.cmCard').wait_for();t=r.inner_text();assert '패배' in t and '깎은 체력' in t and '은자 +' in t and '비급' not in t,t
    assert page.evaluate("()=>JSON.stringify(SECT.load().ms?.d?.n||{})")==n
    r.get_by_text('다음 비무 2/3').click();assert m.is_visible() and page.evaluate("()=>cmData().foe")==foe
    # 이기면 승리 화면, 로비로
    m.locator('.duelGo').click();page.wait_for_function("()=>!!(G.cm&&state==='play')");page.evaluate("()=>{P.inv=99;G.cm.b.hp=1;const o=G.cm.F;damage(G.cm.b,999,0,0,0,false,false,true,{id:'x',w:'sword',po:0,rh:0});}")
    page.wait_for_function("()=>state==='over'");t=r.inner_text();assert '승리' in t and '무훈 코인 +1' in t,t
    r.get_by_text('로비로').click();assert page.locator('#lobby').is_visible() and not r.is_visible() and '1/3' in b.inner_text()
    # 사냥터 전투는 그대로
    page.evaluate("()=>startGame()");page.wait_for_function("()=>state==='play'");page.wait_for_timeout(600);assert page.evaluate("()=>!G.cm&&G.wave===1&&!!WM.m&&ZOOM>0")
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390),(320,568)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
