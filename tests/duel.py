"""대련: 전투 계산·진법·보상·횟수·화면 흐름."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which

RULES=r"""()=>{
  const t=__t,D=t.DISC.load(),S=t.SECT.load(),ok=(c,m)=>{if(!c)throw Error(m);};
  const F=t.DUEL_FORM,arts=k=>Array.from({length:9},(_,i)=>F[k].c.includes(i)?k:null);
  // 진법: 자리와 무공이 모두 맞아야 발동하고, 16개 무공마다 하나씩 있다
  for(const k in SETS){ok(F[k],'form '+k);ok(t.duelForm(arts(k))===k,'on '+k);const a=arts(k);a[F[k].c[0]]=k==='sj'?'mh':'sj';ok(t.duelForm(a)!==k,'off '+k);}
  ok(F.tjh.c.length===5&&F.sj.c.length===3&&F.mh.c.length===3,'size');
  S.b.train=1;S.lv.train=1;S.lv.main=3;
  D.list.length=0;const mk=(lv,art)=>{const q=t.rcNew(D,'gi');q.lv=lv;q.eq.cs=[...SETS[art].slice(1),null,null];q.rlm=t.rlmOf(q);q.jl=Object.fromEntries(Object.keys(JLN).map(k=>[k,6]));D.list.push(q);return q;};
  for(const k in MUG)D.own[k]=1;
  const L=['mh','mh','mh','bd','bd','sj','sj'].map(a=>mk(20,a));t.DISC.save();
  t.duelAuto('team');ok(t.duelPlay('team')===null,'main lv lock');S.lv.main=4;
  // 전투 값 계산은 출전 상태를 바꾸지 않는다
  const g=JSON.stringify(Object.keys(t.G).length),p0=t.P,own=D.own;t.duelStat(L[0]);t.duelStat({...L[0],id:-1},true);ok(t.P===p0&&D.own===own,'state kept');
  const low=mk(5,'sj'),hi=mk(40,'sj');ok(t.duelPower(t.duelStat(hi))>1.5*t.duelPower(t.duelStat(low)),'growth');D.list.splice(-2);
  // 배치: 다섯 명까지, 자리 바꾸기, 못 나가는 제자
  t.duelLine('mh');let at=t.duelAt('team');ok(at.filter(Boolean).length===5&&t.duelForm(at.map(q=>q&&q.eq.cs[0]))==='mh','line');
  const out=L.find(q=>!at.includes(q)),free=at.indexOf(null);ok(!t.duelPut('team',free,out.id),'six');
  const a0=at[2].id,b0=at[4].id;t.duelPut('team',2,b0);at=t.duelAt('team');ok(at[2].id===b0&&at[4].id===a0,'swap');t.duelPut('team',2,a0);
  L[0].inj=Date.now()+9e6;ok(t.duelBlock(L[0])&&t.duelAt('team').filter(Boolean).length===4&&t.duelPlay('team')===null,'injured');L[0].inj=0;
  // 같은 씨앗은 같은 결과, 한쪽 체력이 모두 0이면 끝
  const gold=+t.store.get('gh-gold')||0,pf=L[0].pf.mh||0,r=t.duelPlay('team',()=>.37),B=t.duelRun(t.duelNew(r.mine,r.foe,r.seed));
  ok(B.win===r.win&&B.U.some(u=>u.side===(r.win?1:0))&&B.U.filter(u=>u.side===(r.win?1:0)).every(u=>u.dead&&u.hp===0),'replay');ok(r.mine.form==='mh','form in fight');
  const X=t.duelData(S);ok(+t.store.get('gh-gold')-gold===(r.win?1500:500)&&X.n===1&&X.team.wn===1&&X.team.w+X.team.l===1&&X.team.rank===(r.win&&r.foe.rank<101?r.foe.rank:101),'pay');ok(L[0].pf.mh>pf,'proficiency');
  ok(S.ms.d.n.arena===1,'mission');
  t.duelAuto('solo');for(let i=0;i<4;i++)ok(t.duelPlay('solo'),'solo '+i);ok(t.duelLeft()===0&&t.duelPlay('solo')===null,'daily');X.day--;ok(t.duelLeft()===5,'next day');
  // 진법 효과: 같은 다섯 명과 상대로 여러 번 겨루면 발동한 쪽이 더 이긴다
  X.team.rank=64;const mine=form=>({at:t.duelAt('team').map(q=>q&&t.duelStat(q)),form}),power=r=>t.duelTeam(t.duelBot('team',r)).power,my=mine().at.filter(Boolean).reduce((n,u)=>n+t.duelPower(u),0);
  let near=100;while(near>1&&power(near-1)<my*1.03)near--;const foe=t.duelTeam(t.duelBot('team',near)),win=f=>{let n=0;for(let i=0;i<60;i++)n+=t.duelRun(t.duelNew(mine(f),foe,i*31+7)).win;return n;};
  const w0=win(null),w1=win('mh');ok(w1>w0,'form effect '+w0+' '+w1);
  // 순위: 앞뒤 10명, 앞 순위를 이기면 그 자리, 져도 그대로
  let up=0;for(const rank of [101,60,5,1])for(let i=0;i<60;i++){X.solo.rank=rank;X.solo.w=i;const r=t.duelNext('solo');ok(r!==rank&&Math.abs(r-rank)<=10&&r>=1&&r<=101,'near '+rank+' '+r);if(rank===60&&r<60)up++;}ok(up>30&&up<54,'up '+up);
  X.solo.rank=50;ok(t.duelAtRank('solo',49)===49&&t.duelAtRank('solo',50)===0&&t.duelAtRank('solo',51)===50&&t.duelAtRank('solo',101)===100,'order');
  // 임의 문파: 이름이 겹치지 않고, 순위가 높을수록 세고, 내 문파 보정에 영향받지 않는다
  ok(new Set(Array.from({length:100},(_,i)=>t.duelBotName(i+1))).size===100,'names');const pw=[100,70,40,20,1].map(power);ok(pw.every((v,i)=>!i||v>pw[i-1]*1.1),'ladder '+pw);
  const b1=JSON.stringify(t.duelTeam(t.duelBot('team',3))),st=D.study;D.study={mh:10,tjh:10,sj:10,tlm:10};ok(JSON.stringify(t.duelTeam(t.duelBot('team',3)))===b1,'neutral');D.study=st;ok(t.duelTeam(t.duelBot('team',3)).form&&t.duelTeam(t.duelBot('team',30)).form,'bot form');
  // 주간 보상: 한 번만, 참가한 유형만
  const M=()=>S.mail.filter(m=>m.src==='duel');X.solo.rank=1;X.solo.wn=1;X.team.rank=80;X.team.wn=4;X.wk='2000-01-03';ok(t.duelWeek(S)&&!t.duelWeek(S),'once');
  let ml=M();ok(ml.length===1&&ml[0].r.gold===50000&&ml[0].r.scroll===30&&ml[0].r.titles[0]==='천하제일인'&&X.solo.rank===1&&X.solo.wn===0,'solo prize');
  X.team.wn=5;X.wk='2000-01-03';t.duelWeek(S);ml=M();ok(ml.length===2&&ml[1].r.gold===3000&&!ml[1].r.scroll,'team prize');
  X.solo.rank=101;  X.team.rank=101;X.n=0;t.DISC.save();t.SECT.save();
}"""

def check(browser,url,size):
    page=browser.new_page(viewport=dict(width=size[0],height=size[1]));page.set_default_timeout(9000);errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)));page.goto(url,timeout=90000)
    page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();}")
    page.locator('#lmDuel:visible,#pmDuel:visible').first.click()
    host=page.locator('#duelM');tabs=host.locator('.mbTabs button');tabs.nth(1).click()
    assert '매화진 발동' in host.locator('.duelJin').inner_text()
    host.locator('.duelJin').click();host.locator('.duelBookRow').filter(has_text='매화진').get_by_role('button').click()
    assert host.locator('.duelCell.jin').count()==3
    assert page.evaluate("()=>{const d=document.querySelector('#duelM').getBoundingClientRect(),b=document.querySelector('.duelGo').getBoundingClientRect();return b.bottom<=d.bottom+1&&b.right<=d.right+1;}")
    host.get_by_text('순위표').click();assert '101위' in host.locator('.duelRanks .me').inner_text();host.get_by_text('닫기').click()
    host.locator('.duelGo').click();page.wait_for_timeout(2600)
    name=host.locator('.duelBar').all_inner_texts();assert len(name)==2 and '상대' in name[1]
    assert host.locator('.duelUnit').count()==10 and not errors,errors
    host.get_by_text('전투 스킵').click();host.locator('.duelRes').wait_for()
    assert host.locator('.duelRes h3').inner_text() in ('승리','패배') and host.locator('.duelOut').count()==5
    host.get_by_text('배치로').click();tabs.nth(0).click();host.get_by_text('자동 배치').click();host.locator('.duelGo').click();page.wait_for_timeout(2200)
    assert host.locator('.duelUnit').count()==2
    # 도중에 닫아도 결과와 횟수는 남는다
    page.reload(timeout=90000);assert page.evaluate("()=>__t.duelLeft()")==3
    assert not errors,errors;page.close()

if __name__=="__main__":
    ThreadingHTTPServer.request_queue_size=128
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        browser=p.chromium.launch(executable_path=which("chromium"))
        for size in [(390,844),(844,390),(320,568)]:check(browser,f"http://127.0.0.1:{server.server_port}/dev/?test=1",size)
        browser.close()
    print("ok")
