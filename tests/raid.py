"""신수레이드: 무작위 공격, 상태, 상성, 보상, 횟수, 화면 흐름."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""()=>{
  const t=__t,D=t.DISC.load(),S=t.SECT.load(),ok=(c,m)=>{if(!c)throw Error(m);};
  S.ver=3;S.founded=1;S.b.train=1;S.lv.train=1;S.lv.main=13;D.list.length=0;for(const k in MUG)D.own[k]=1;
  for(let i=0;i<7;i++){const q=t.rcNew(D,'gi');q.lv=35;q.jl=Object.fromEntries(Object.keys(JLN).map(k=>[k,7]));q.eq.cs=[...SETS[i<4?'mh':'bd'].slice(1),null,null];q.eq.si='tn';q.rlm=t.rlmOf(q);D.list.push(q);}t.DISC.save();
  duelTab='raid';t.duelLine('mh');ok(t.duelAt('raid').filter(Boolean).length===5&&!t.duelAt('team').some(Boolean),'own board');ok(t.raidPlay()===null,'lock');S.lv.main=14;
  // 상성: 이기는 속성 +30%, 지는 속성 −15%
  ok(t.raidEl('metal','dragon')===1.3&&t.raidEl('earth','dragon')===.85&&t.raidEl('fire','dragon')===1&&t.raidEl(null,'dragon')===1&&t.raidEl('earth','turtle')===1.3,'element');
  const mine=()=>({at:t.duelAt('raid').map(q=>q&&{...t.duelStat(q),el:null}),form:'mh'});
  for(const b in t.RAID_B){
    ok(t.RAID_B[b].a.length===3,'three '+b);const seen=[0,0,0],sc=[];let run=0;
    for(let k=0;k<24;k++){const B=t.duelRun(t.raidNew(mine(),b,k*97+3)),L=B.boss.log;L.forEach((v,i)=>{seen[v]++;if(i>1&&L[i-1]===v&&L[i-2]===v)run++;});sc.push(t.raidScore(B));
      ok(B.t<=60.1&&B.U.every(u=>!u.dead||u.beast||u.hp===0)&&B.boss.hp>0&&Number.isFinite(sc.at(-1)),'end '+b);}
    ok(!run,'no triple '+b);const sum=seen.reduce((a,c)=>a+c);ok(seen.every(v=>v>sum*.2),'random '+b+seen);
    const m=sc.reduce((a,c)=>a+c)/sc.length,mn=Math.min(...sc),mx=Math.max(...sc);ok(new Set(sc).size>20&&mn>m*.7&&mx<m*1.35,'spread '+b+[mn,m,mx]);}
  // 같은 씨앗은 같은 결과
  ok(t.raidScore(t.duelRun(t.raidNew(mine(),'tiger',5)))===t.raidScore(t.duelRun(t.raidNew(mine(),'tiger',5))),'same seed');
  // 공격마다 노리는 곳
  const B=t.raidNew(mine(),'dragon',1),T=k=>t.raidTargets(B,{t:k,n5:4}),live=B.U.filter(u=>!u.side);ok(T('all').length===5&&T('back3').length===3&&T('last')[0].row===0&&T('front').every(u=>u.row===2)&&T('mid').every(u=>u.row===1)&&T('claw').length===4&&T('self').length===0,'targets');ok(new Set(T('lane').map(u=>u.lane)).size===1,'lane');
  live.forEach(u=>u.dead=1);ok(T('one').length===0,'nobody');
  // 단계와 보상, 하루 두 번, 최고 기록, 주가 바뀌면 새로
  ok([0,4999,5000,10000,18000,26000,9e9].map(t.raidTier).join()==='0,0,1,2,3,4,4','tier');
  const g0=+t.store.get('gh-gold')||0,r=t.raidPlay(()=>.3),d=t.raidData();ok(r&&(+t.store.get('gh-gold'))-g0===t.RAID.tier[r.tier][1]&&S.bag.mat.jung===t.RAID.tier[r.tier][2]&&d.best===r.score&&d.n===1,'pay');
  ok(t.raidScore(t.duelRun(t.raidNew(r.mine,r.beast,r.seed)))===r.score,'replay');const r2=t.raidPlay(()=>.8);ok(r2&&d.best===Math.max(r.score,r2.score)&&t.raidLeft()===0&&t.raidPlay()===null,'limit');
  d.day='2000-01-01';ok(t.raidLeft()===2&&t.raidData().best>0,'next day');d.wk='1999-12-27';ok(t.raidData().best===0,'next week');
  ok(new Set(['2026-12-28','2027-01-04','2027-01-11','2027-01-18','2027-01-25'].map(t.raidBeast)).size===5&&t.raidBeast('2026-12-28')===t.raidBeast('2027-02-01'),'five weeks');
  // 대련 배치와 섞이지 않는다
  duelTab='team';t.duelAuto('team');ok(t.duelAt('team').filter(Boolean).length===5,'team board');t.SECT.save();t.DISC.save();
}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(9000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();}")
    b=page.locator('.raidB:visible').first;assert '2/2' in b.inner_text();b.click();host=page.locator('#duelM')
    assert '신수레이드' in host.inner_text() and host.locator('.raidAtk p').count()==3 and '매화진 발동' in host.locator('.duelJin').inner_text()
    assert page.evaluate("()=>{const d=document.querySelector('#duelM').getBoundingClientRect(),b=document.querySelector('.duelGo').getBoundingClientRect();return b.bottom<=d.bottom+1&&b.right<=d.right+1;}")
    # 신수마다 문장·전장이 다르고, 신수가 바뀌면 함께 바뀐다
    art=page.evaluate("()=>raidIcons.decode().then(()=>{const seen=[];for(let i=0;i<5;i++){const c=document.querySelector('.raidB canvas');seen.push([raidBeast(),c.toDataURL().length,c.toDataURL().slice(-400),document.querySelector('.raidTop').style.backgroundImage]);RAID.order.push(RAID.order.shift());raidRender();raidBadge();}return Promise.all(RAID_ART.map(b=>raidBg(b).decode().then(()=>raidBg(b).naturalWidth))).then(w=>({seen,w}));})")
    assert art['w']==[1342]*5 and len({x[1] for x in art['seen']})==5 and all('raid-bg-'+x[0]+'.webp?v=2' in x[3] for x in art['seen']) and len({x[0] for x in art['seen']})==5,art
    host.locator('.duelGo').click();page.wait_for_timeout(4200);assert int(host.locator('.raidNow').inner_text().replace(',',''))>0 and host.locator('.duelUnit').count()==5
    host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for();txt=host.locator('.duelRes').inner_text();assert '단계' in txt and '신수의 정수 +' in txt and '이번 주 최고' in txt,txt
    host.get_by_text('배치로').click();assert '1/2' in host.locator('.duelLeft').inner_text();host.locator('.mwBack').click()
    # 대련으로 들어가면 대련 화면이 나온다
    page.locator('#lmDuel:visible,#pmDuel:visible').first.click();assert host.locator('.mbTabs button').count()==2 and '신수' not in host.locator('h2').inner_text()
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390),(320,568)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
