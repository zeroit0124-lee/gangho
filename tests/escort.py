"""의사당 호위 통합과 테스트 저장 초기화. Run with python3 -B tests/escort.py"""
import json
import threading
from functools import partial
from http.server import ThreadingHTTPServer
from pathlib import Path
from shutil import which

from playwright.sync_api import sync_playwright

from u00 import Handler

OLD = r"""()=>{
 const D=DISC.load(),S=SECT.load();S.founded=1;for(const k of BKEYS)S.lv[k]=15;
 for(let i=0;i<6;i++){const q=rcNew(D,'gi');q.lv=25;q.rlm=2;q.personality='의협심';q.tal2=[];D.list.push(q);}
 const [a,b,c,d]=D.list;S.dang.bank=d.id;
 S.pyo=[{k:'near',qs:[c.id],until:SNOW()+9e6,rew:1234}];store.set('gh-gold','5000');DISC.save();SECT.save();return{c:c.id,d:d.id};
}"""
NEW = r"""o=>{
 const ok=(v,m)=>{if(!v)throw Error(m);},S=SECT.load(),D=DISC.load();
 ok(!BKEYS.includes('pyo')&&!BDEF.pyo&&!BDEF.cave&&BKEYS.length===10,'building list');
 ok(D.list.length===6&&S.pyo.length===1&&postOf(D.list.find(q=>q.id===o.c))==='pyo'&&asgRole(o.d).b==='bank','saved');
}"""
RULES = r"""o=>{
 const ok=(v,m)=>{if(!v)throw Error(m);},S=SECT.load(),D=DISC.load(),free=()=>D.list.filter(q=>!qbCan(q)).map(q=>q.id);
 ok(qbSlots().used===1&&pyoSlots().run===qbSlots().run&&qbSlots().run===2,'shared');ok([1,10,20,30].map(l=>slotsOf('quest','run',l)+'x'+slotsOf('quest','team',l)).join()==='2x1,2x2,3x2,3x2','teams');
 // 경지 조건: 협행은 한 명만, 호위는 모두. 주화입마는 못 간다. 갈 수 없는 등급은 게시판에 안 나온다
 {const [a,b]=D.list,z=[a,b].map(q=>[q.lv,q.rlm]),set=(q,l,r)=>{q.lv=l;q.rlm=r;};
  for(const [k,l,r] of [['bandit',1,0],['horse',11,1],['cult',21,2],['bounty',31,3]]){set(a,l,r);ok(qbFit(a,k),'fit '+k);if(r){set(a,l-1,r-1);ok(!qbFit(a,k),'low '+k);}}
  set(a,21,2);set(b,5,0);ok(Math.abs(qbFail('cult',[a,b])-.15)<1e-9&&Math.abs(qbFail('cult',[a])-.25)<1e-9&&!pyoWhy(a,'far')&&pyoWhy(b,'mid')==='이류 필요','rates');
  a.deviation=true;ok(qbCan(a)==='주화입마','deviation');a.deviation=false;
  const keep=JSON.stringify(S.qb),lv=S.lv.quest,all=D.list.map(q=>[q.lv,q.rlm]);S.lv.quest=30;const kinds=new Set();for(const [l,r,max] of [[5,0,0],[15,1,1],[25,2,2],[35,3,3]]){D.list.forEach(q=>set(q,l,r));const seen=new Set();for(let i=0;i<150;i++){S.qb.at=0;qbRefresh(S,SNOW());S.qb.cards.forEach(c=>(kinds.add(c.k),seen.add(msDef(c.k).rlm)));}ok(Math.max(...seen)===max&&seen.size===max+1,'board '+max);}
  ok(kinds.size===6,'mixed board '+[...kinds]);D.list.forEach((q,i)=>set(q,...all[i]));S.qb=JSON.parse(keep);S.lv.quest=lv;[a,b].forEach((q,i)=>set(q,...z[i]));}
 S.lv.quest=20;S.b.quest=3;
 qbData(S).cards=['bandit','bandit','mid','near'].map((k,i)=>({id:901+i,k}));ok(!pyoStart('far',[free()[0]])&&!qbStart(903,[free()[0]]),'board only');
 ok(qbStart(901,[free()[0]])&&pyoStart('mid',[free()[0]]),'both kinds');
 ok(!qbStart(902,[free()[0]])&&!pyoStart('near',[free()[0]]),'full slots block both');
 const r=S.pyo[0];r.until=1;const g=ACC.gold,p=pyoClaim(r);ok(p.gold===1234&&ACC.gold===g+1234&&!pyoClaim(r),'old escort paid once');
 const q=D.list[0];q.tal2=[];const base=pyoGold('near',[q]);q.tal2=['pyosa'];ok(pyoGold('near',[q])>base,'pyosa');q.tal2=[];
 D.pos.head=D.list[1].id;const h0=pyoGold('near',[q]);D.list[1].tal2=['gyeongse'];ok(pyoGold('near',[q])>h0,'gyeongse');D.pos.head=null;
 const n=Math.round(1000*lvv('quest','rew',20)*1.6*(1+missionEff([q,D.list[2]])));q.personality='인덕';D.list[2].personality='인덕';ok(pyoGold('near',[q,D.list[2]])===n,'reward unchanged');
 S.pyo[0].until=1;S.qb.run[0].until=1;const out=svCollect();ok(out.pyo===1&&out.quest===1,'collect all');S.qb.cards=[{id:950,k:'far'}];ok(!svCanResend(),'no such escort');S.qb.cards=[{id:951,k:'mid'}];ok(svCanResend(),'resend available');
 // 협행과 호위가 섞인 카드 3장을 자동 배치·파견이 한 번에 보낸다. 칸이나 제자가 없으면 아무것도 하지 않는다
 {const keep=JSON.stringify([S.pyo,S.qb,S.pyoLast,S.lv.quest]);S.pyo=[];S.qb.run=[];S.qb.at=0;qbRefresh(S,SNOW());ok(S.qb.cards.length===3,'three cards');S.qb.cards.push({id:1,k:'bandit'});qbRefresh(S,SNOW());ok(S.qb.cards.length===3,'old board trimmed');
  S.qb.cards=[{id:801,k:'bandit'},{id:802,k:'near'},{id:803,k:'bandit'}];const n=free().length,o=missionSendAll(),used=[...S.qb.run,...S.pyo].flatMap(r=>r.qs);
  ok(o.quest+o.pyo===Math.min(3,n)&&(n<3||o.pyo===1&&!S.qb.cards.length)&&new Set(used).size===used.length,'send all '+JSON.stringify([n,o]));const z=missionSendAll();ok(!z.quest&&!z.pyo,'nothing left');
  // 어려운 협행을 자격 있는 제자에게 먼저 맡기고, 두 번째 자리는 약한 제자로 채운다
  {const v=D.list.map(q=>[q.lv,q.rlm]);S.pyo=[];S.qb.run=[];const ids=free();D.list.forEach(q=>{q.lv=5;q.rlm=0;});const ace=D.list.find(q=>q.id===ids[0]);ace.lv=25;ace.rlm=2;S.qb.cards=[{id:811,k:'bandit'},{id:812,k:'cult'},{id:813,k:'bandit'}];missionSendAll();
   const c=S.qb.run.find(r=>r.k==='cult');ok(c&&c.qs.includes(ace.id)&&S.qb.run.length>=2,'hard first '+JSON.stringify(S.qb.run.map(r=>r.k+r.qs.length)));D.list.forEach((q,i)=>[q.lv,q.rlm]=v[i]);}
  [S.pyo,S.qb,S.pyoLast,S.lv.quest]=JSON.parse(keep);}
 S.qb.cards=[{id:952,k:'mid'}];ok(svResend()>=1&&S.pyo.length>=1&&!S.qb.cards.length,'resend escort');
}"""


def main():
    ThreadingHTTPServer.request_queue_size = 128
    root = str(Path(__file__).resolve().parents[1])
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=root)) as server, sync_playwright() as p:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = p.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
        for size in [(390, 844), (844, 390)]:
            page = browser.new_context(viewport=dict(width=size[0], height=size[1])).new_page()
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url or
                       r.request.url.startswith(("data:", "blob:")) else r.abort())
            page.goto(f"http://127.0.0.1:{server.server_port}/dev/?test=1")
            page.wait_for_timeout(1200)
            # 예전 세대의 테스트 저장만 한 번 비우고 운영 저장은 남긴다.
            page.evaluate("()=>{localStorage['gh-sect2']='keep';localStorage['ghdev-sect2']='{\"founded\":1}';localStorage['ghdev-build']='old';}")
            page.reload()
            page.wait_for_timeout(1200)
            assert page.evaluate("()=>localStorage['gh-sect2']==='keep'&&!SECT.load().founded&&DISC.load().list.length===0")
            info = page.evaluate(OLD)
            page.reload()
            page.wait_for_timeout(1200)
            page.evaluate(NEW, info)
            page.reload()
            page.wait_for_timeout(1200)
            page.evaluate(NEW, info)
            page.evaluate("()=>{sectOpen();}")
            page.evaluate("()=>{sectSel=null;sectRender();}")
            grid = page.locator("#svBody").inner_text()
            assert "표국" not in grid and "의사당" in grid
            page.evaluate("()=>{const c=qbData().cards;['bandit','near','horse'].forEach((k,i)=>c[i]={id:700+i,k});sectSel='quest';sectRender();}")
            text = page.locator("#svBody").inner_text()
            assert "임무 게시판" in text and "늘 받을 수 있음" not in text and "근거리 호위" in text
            assert page.locator("#svBody .pyoCard").count() == 1 and page.locator("#svBody .qbCard").count() == 3 and page.locator("#svBody .pyoRun").count() == 1
            assert page.locator("#svBody").evaluate("e=>e.scrollWidth<=e.clientWidth+2")
            card = page.locator("#svBody .pyoCard").first
            card.scroll_into_view_if_needed()
            card.locator(".missionTeam button").first.click()
            page.locator(".asgSheet .asgCand").first.click()
            assert "성공 100%" in card.inner_text()
            page.screenshot(path=f"/tmp/escort-{size[0]}.png")
            card.locator(".pyoGo").click()
            assert page.evaluate("()=>SECT.load().pyo.length") == 2
            page.evaluate("()=>{const S=SECT.load();S.pyo.pop();SECT.save();}")
            page.evaluate(RULES, info)
            assert not errors, errors[:4]
            print(size, "escort PASS", flush=True)
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
