"""상태이상 8가지: 효과, 겹, 저항·면역, 약 두 가지, 정화, 등급별 거는 적, 전투 칸, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load();await prepareBattle();window.requestAnimationFrame=()=>0;S.ver=3;S.founded=1;S.b.elix=1;S.lv.elix=1;S.lv.main=5;for(const k in MUG)D.own[k]=1;D.list.length=0;const q=__t.rcNew(D,'gi');q.lv=30;q.tal=null;q.personality='의협심';q.eq.cs=[...SETS.mh.slice(1),null,null];D.list.push(q);
  const start=(g=1)=>{newGame('t');G.grade=g;G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);buildWorld('plain');state='play';P.resist=0;P.ignP=0;P.regen=0;P.cleanse=false;P.gj=0;P.shield=0;P.dmgTake=1;G.spawnLeft=0;G.waveT=9e9;G.itemT=9e9;},run=(t,f)=>{for(let i=0;i<t*40;i++){G.enemies=[];if(f)f();update(1/40,1/40);}};
  const lost=k=>{start();ok(stAdd(k),k);P.hp=P.maxHp;run(8);return 1-P.hp/P.maxHp;},near=(a,b)=>Math.abs(a-b)<.004;
  ok(Object.keys(ST).length===8&&!ST.stun&&!ST.freeze,'eight');ok(near(lost('bleed'),.06)&&near(lost('burn'),.06)&&near(lost('psn'),.05)&&lost('inner')===0,'dot');
  start();for(let i=0;i<5;i++)stAdd('psn');ok(P.st.psn.n===3,'stack');stAdd('bleed');stAdd('bleed');ok(P.st.bleed.n===1,'no stack');
  start();P.hp=P.maxHp*.2;const h=P.hp;heal(20,true);const full=P.hp-h;P.hp=h;stAdd('inner');heal(20,true);ok(Math.abs((P.hp-h)*2-full)<1e-6,'inner');
  // 조작: 둔화 30%, 혼란 반대, 감전 멈칫, 봉혈
  const walk=(k,t=1)=>{start();P.x=P.y=0;WM.obs=[];WM.grid=new Map();if(k)stAdd(k);keys.ArrowRight=true;run(t);keys.ArrowRight=false;return P.x;},w=walk();ok(Math.abs(walk('slow')/w-.7)<.02&&Math.abs(walk('conf')/w+1)<.02&&Math.abs(walk('shock')/w-.7)<.05,'move');
  start();stAdd('seal');const ch=P.dashCh;G.ult=100;dash();ultimate();ok(P.dashCh===ch&&G.ult===100,'seal');run(4.1);dash();ok(P.dashCh===ch-1&&!stAdd('seal'),'seal ends');run(3.1);ok(stAdd('seal'),'again');
  start();stAdd('slow');G.ult=100;{const c=P.dashCh;dash();ok(P.dashCh===c,'slow dash');ultimate();ok(G.ult===0,'slow ult');}
  // 저항·만독불침·정화
  start();P.resist=1;ok(!stAdd('bleed'),'resist');start();q.tal='mandok';ok(!stAdd('psn')&&stAdd('burn'),'mandok');q.tal=null;start();stAdd('bleed');stAdd('burn');P.cleanse=true;P.cleanseT=0;update(1/40,1/40);ok(Object.keys(P.st).length===1&&P.cleanseT>14,'cleanse one');
  // 약: 피독단은 중독만, 요상단은 나머지만. 쓸 일이 없는 요상단은 남는다
  start();G.cons=[{k:'haedok',x:0,used:0},{k:'chiryo',x:0,used:0}];ok(!useCons(1)&&!G.cons[1].used,'keep');stAdd('psn');for(const k of ['bleed','inner','burn','slow','shock','conf','seal'])ok(stAdd(k),k);
  ok(stNeed('haedok')&&stNeed('chiryo')&&useCons(0)&&!P.st.psn&&Object.keys(P.st).length===7&&!stAdd('psn'),'haedok');ok(useCons(1)&&!Object.keys(P.st).length&&!stAdd('bleed'),'chiryo');run(5.2);ok(stAdd('bleed')&&!stAdd('psn'),'safe 5');run(10);ok(stAdd('psn'),'safe 15');
  // 닳아서 쓰러진다
  start();P.hp=1;stAdd('burn');run(1);ok(state==='dying','die');
  // 1등급은 걸지 않고, 등급이 오를수록 자주. 일반 적은 걸지 않는다
  const hits=(g,sk)=>{let n=0;for(let i=0;i<400;i++){start.g=g;P.st={};P.stRe={};G.grade=g;stFoe({sk});n+=Object.keys(P.st).length;}return n/400;};start();ok(hits(1,'fox')===0&&hits(5,undefined)===0,'none');const a=hits(2,'swords'),b=hits(5,'swords');ok(a>.2&&a<.4&&b>.67&&b<.83,'grade '+a+' '+b);
  ok([...ELITES,...BOSSES].every(x=>ST_FOE[x[0]]?.every(k=>ST[k])),'foes');
  // 실제로 맞았을 때
  start(5);let got=0;for(let i=0;i<60&&!got;i++){P.inv=0;P.dashT=-1;P.hp=P.maxHp;const e=spawnEnemy('elite');e.sk='swords';e.x=P.x;e.y=P.y;G.enemies=[e];update(1/40,1/40);got=stOn('bleed');}ok(got,'contact');
  // 제약과 전투 칸, 부상 치료는 그대로
  state='title';const B=bagOf();B.mat.herb=50;store.set('gh-gold','9999');ok(pillMake('haedok')&&pillMake('chiryo')&&B.mat.herb===42&&ldSet(0,'haedok')&&ldSet(1,'chiryo'),'pills');q.inj=SNOW()+1e6;ok(healHow()==='cure'&&healOne(q)&&!injLeft(q)&&bagCount('chiryo')===0,'wound');
  pillMake('chiryo');DISC.setHead(q);DISC.setUse(1);store.set('gh-grade','3');DISC.save();SECT.save();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(15000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();huntOpen();}");assert '상태이상 45%' in page.locator('.huntMul').inner_text();page.evaluate("()=>show('#huntM',false)")
    page.evaluate("()=>startGame()");page.wait_for_function("()=>state==='play'");page.evaluate("()=>{P.resist=0;P.inv=99;P.hp=P.maxHp;P.dmgTake=.01;stAdd('psn');stAdd('psn');stAdd('slow');}");page.wait_for_timeout(300)
    t=page.locator('#buffs').inner_text();assert '중독 2겹' in t and '둔화' in t,t;assert page.locator('.itm.need').count()==2
    page.locator('#item1').dispatch_event('pointerdown');page.wait_for_timeout(300);t=page.locator('#buffs').inner_text();assert '중독' not in t and '둔화' in t and page.locator('.itm.need').count()==1,t
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
