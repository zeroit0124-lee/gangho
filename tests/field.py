"""정예 사냥터: 열림, 단계, 몹·파·보스, 상태이상, 보상, 순위 제외, 일반 사냥터 불변, 화면."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""async()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load();await prepareBattle();window.requestAnimationFrame=()=>0;S.ver=3;S.founded=1;S.b.train=1;S.lv.train=1;S.lv.main=10;for(const k in MUG)D.own[k]=1;D.list.length=0;const q=__t.rcNew(D,'gi');q.lv=40;q.tal=null;q.eq.cs=[...SETS.mh.slice(1),null,null];D.list.push(q);DISC.setHead(q);DISC.setUse(1);
  const begin=(grade,ef)=>{newGame('t');G.grade=grade;G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);if(ef){store.set('gh-eg',String(ef));efStart('north');buildWorld('north');}else buildWorld('plain');G.quit=0;G.cons=[null,null];state='play';};
  // 일반은 그대로: 100파, 배율, 몹
  begin(3);ok(waveMax()===100&&gMul('hp')===1.7&&gMul('atk')===1.6&&gMul('rew')===1.7,'plain mult');startWave();ok(G.spawnLeft===12&&ET[pickType(1)],'plain wave');
  // 잠김: 정예를 골라도 일반 사냥터. 일반 2등급으로는 안 열리고 3등급 100파로 열린다
  store.set('gh-hunt','north');ok(huntId()==='plain'&&!efCan('north'),'locked');begin(2);G.clear=true;ok(!efUnlock(),'grade 2');begin(3);G.clear=false;ok(!efUnlock(),'not clear');G.clear=true;ok(efUnlock()&&!efUnlock()&&huntId()==='north'&&efCan('north')&&efCan('south')&&!efCan('none'),'open');
  // 단계: 앞 단계를 이기면 다음
  store.set('gh-eg','3');ok(efMax('north')===1&&efStage('north')===1,'stage lock');await efLoad('north');
  for(const k of ['wolf','guard','spirit','elite','boss'])ok(MSPR['ef_north_'+k].move[0].n.width>50,'art '+k);ok(MAPS4.north.obs.every(([k])=>WS[k]&&COL[k])&&WT2.north,'world art');
  begin(5,1);ok(WM.id==='north'&&WM.obs.length>200&&G.ef.st===1&&waveMax()===50,'start');
  // 파: 5 정예 하나, 10 정예 둘, 50 보스. 일반 몹은 세 종류만
  const at=n=>{G.wave=n-1;G.enemies=[];startWave();return G.enemies.map(e=>e.sk);};ok(at(4).length===0&&at(5).join()==='ef_north_elite'&&at(10).join()==='ef_north_elite,ef_north_elite'&&at(50).join()==='ef_north_boss'&&G.boss.final&&G.boss.nm==='북해 빙궁주','waves');G.wave=50;const sl=G.spawnLeft;startWave();ok(G.wave===50&&G.spawnLeft===sl,'end');
  const seen=new Set();for(let i=0;i<300;i++)seen.add(efPick());ok([...seen].sort().join()==='ef_north_guard,ef_north_spirit,ef_north_wolf','mobs');
  G.wave=1;const a=gMul('hp'),b=gMul('atk');G.wave=50;ok(gMul('hp')>a*3&&gMul('atk')>b&&gMul('rew')===3.5,'ramp');
  // 보스 공격 세 가지
  const e=G.boss;for(const n of [3,6,9]){G.hazards=[];efPat(e);ok(G.hazards.length===n&&G.hazards.every(h=>h.warn>=.6),'pattern '+n);}
  // 상태이상: 둔화·내상만, 일반 < 정예 < 보스
  P.resist=0;const rate=x=>{let n=0;for(let i=0;i<600;i++){P.st={};P.stRe={};stFoe(x);const k=Object.keys(P.st);ok(k.every(s=>s==='slow'||s==='inner'),'kind');n+=k.length;}return n/600;};const r=[{t:'ef_north_wolf'},{t:'elite',sk:'ef_north_elite'},{t:'boss',sk:'ef_north_boss'}].map(rate);ok(Math.abs(r[0]-.1)<.05&&Math.abs(r[1]-.5)<.08&&Math.abs(r[2]-.75)<.08,'rate '+r);
  // 이기면 정수는 단계만큼 하루 두 번, 다음 단계가 열린다. 지면 없다
  const j=()=>bagOf().mat.jung|0,j0=j();G.clear=false;ok(!efFinish().length,'lose');G.clear=true;let o=efFinish();ok(j()===j0+1&&efMax('north')===2&&o.length===3,'win');efFinish();efFinish();ok(j()===j0+2,'twice a day');S.ef.day='2000-01-01';efFinish();ok(j()===j0+3,'next day');
  // 나머지 네 곳: 그림·몹·보스·상태이상·특산
  const Z={south:['warrior','hunter','panther','conf','burn'],blood:['cult','corpse','bat','bleed','inner'],toxic:['snake','toad','leper','psn','burn'],thunder:['ape','hawk','bandit','shock','seal']};
  for(const id in Z){const F=EF[id],ks=Z[id].slice(0,3),st=Z[id].slice(3);S.ef.st[id]=2;await efLoad(id);ok([...ks,'elite','boss'].every(k=>MSPR[efKey(id,k)].move[0].n.width>50)&&MSPR[efKey(id,'boss')].pat.length===4,'art '+id);ok([...MAPS4[id].obs,...MAPS4[id].dec].every(([k])=>WS[k])&&MAPS4[id].obs.every(([k])=>COL[k])&&WT2[id],'world '+id);
    newGame('t');G.fighter={k:'head',q};discApply(q);hpInit(G.fighter);ldBuild(G.fighter);store.set('gh-eg','3');efStart(id);buildWorld(id);state='play';P.resist=0;ok(WM.id===id&&WM.obs.length>200,'map '+id);
    const mobs=new Set();for(let i=0;i<300;i++)mobs.add(efPick());ok([...mobs].sort().join()===ks.map(k=>efKey(id,k)).sort().join(),'mobs '+id);ok(at(50).join()===efKey(id,'boss')&&G.boss.nm===F.boss[0],'boss '+id);
    const got=new Set();for(let i=0;i<300;i++){P.st={};P.stRe={};stFoe({t:'boss',sk:efKey(id,'boss')});Object.keys(P.st).forEach(k=>got.add(k));}ok([...got].sort().join()===[...st].sort().join(),'status '+id+[...got]);ok(efPrizeTxt(F,3).length>5,'text');G.clear=true;}
  // 특산: 3단계, 추가 특산은 확률(0=당첨, .99=꽝)
  const win=(id,r)=>{G.ef={id,st:3,pat:0};G.clear=true;S.ef.day='2000-01-01';return efFinish(()=>r);},M=bagOf().mat,sc=()=>+store.get('gh-scroll')||0;let h0=M.herb|0,c0=bagCount('sansam');win('south',.99);ok((M.herb|0)===h0+30&&bagCount('sansam')===c0,'herb');win('south',0);ok((M.herb|0)===h0+60&&bagCount('sansam')===c0+1,'sansam');
  let s0=sc(),j1=M.jeol|0;win('blood',.99);ok(sc()===s0+9&&(M.jeol|0)===j1,'scroll');win('blood',0);ok((M.jeol|0)===j1+1,'jeol');
  const qn=t=>Object.keys(qiElements).reduce((a,e)=>a+bagCount(qiItem(t,e)),0),q1=qn(1),q2=qn(2);win('toxic',.99);ok(qn(1)===q1+1&&qn(2)===q2,'qi');win('toxic',0);ok(qn(1)===q1+2&&qn(2)===q2+1,'qi2');const o0=M.ore|0,y0=M.hy|0;win('thunder',.99);ok((M.ore|0)===o0+30&&(M.hy|0)===y0+2,'ore');
  // 하루 횟수는 다섯 곳 합계
  const o1=M.ore;G.ef.id='north';efFinish();G.ef.id='thunder';efFinish();ok(M.ore===o1,'shared day');G.ef.id='north';G.wave=50;
  ok(runPay().passed===50&&runPay().gold>0,'pay');state='title';store.set('gh-hunt','plain');S.ef={open:0,st:{},n:0};SECT.save();DISC.save();}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(20000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();huntOpen();}");m=page.locator('#huntM');assert m.locator('.huntRow').count()==4
    m.locator('.huntTab').nth(1).click();assert m.locator('.huntRow').count()==5 and m.locator('.huntRow:disabled').count()==0 and m.locator('.huntOk').is_disabled() and '100파' in m.locator('.huntOk').inner_text()
    page.evaluate("()=>{devTool('open');huntRender();}");assert m.locator('.huntGr:disabled').count()==0;m.locator('.huntGr').nth(1).click();t=m.inner_text();assert '둔화 · 내상' in t and '요상단' in t and '신수의 정수 2개' in t,t
    page.wait_for_timeout(500);page.screenshot(path=f'/tmp/field{size[0]}.png');m.locator('.huntOk').click();assert '북해 · 정예 2단계' in page.locator('#lzHunt:visible,#pzHunt:visible').inner_text()
    page.evaluate("()=>startGame()");page.wait_for_function("()=>state==='play'");page.wait_for_timeout(1500);assert page.evaluate("()=>G.ef.id==='north'&&G.ef.st===2&&WM.id==='north'") and '북해 · 정예 2단계' in page.locator('#hunt').inner_text()
    best=page.evaluate("()=>store.get('gh-best')");page.evaluate("()=>{G.wave=50;G.clear=true;}");page.wait_for_function("()=>state==='over'");t=page.locator('#over').inner_text();assert '50파 돌파' in t and '신수의 정수' in t and '명인록에 넣지 않습니다' in t,t
    assert page.evaluate("()=>store.get('gh-best')")==best
    page.locator('#homeBtn').click();page.evaluate("()=>huntOpen()");assert m.locator('.huntTab').nth(1).get_attribute('aria-pressed')=='true';m.locator('.huntTab').nth(0).click();m.locator('.huntOk').click()
    page.evaluate("()=>startGame()");page.wait_for_function("()=>state==='play'");assert page.evaluate("()=>!G.ef&&WM.id==='plain'&&waveMax()===100")
    for i,n in enumerate(['남만','혈곡','독지','천산'],1):
        page.evaluate("()=>{G.ef=null;state='title';show('#over',false);show('#lobby',true);huntOpen();}");m.locator('.huntTab').nth(1).click();m.locator('.huntRow').nth(i).click();assert m.evaluate("e=>e.scrollWidth<=innerWidth+1");ok=m.locator('.huntOk');assert n+' · 정예' in ok.inner_text();ok.click()
        page.evaluate("()=>startGame()");page.wait_for_function("()=>state==='play'");assert page.evaluate("()=>WM.m.name")==n
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
