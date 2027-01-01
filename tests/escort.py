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
 // 경지 조건과 주화입마
 {const [a,b]=D.list,z=[a,b].map(q=>[q.lv,q.rlm]),set=(q,l,r)=>{q.lv=l;q.rlm=r;};
  for(const [k,l,r] of [['bandit',1,0],['horse',11,1],['cult',21,2],['bounty',31,3]]){set(a,l,r);ok(qbFit(a,k),'fit '+k);if(r){set(a,l-1,r-1);ok(!qbFit(a,k),'low '+k);}}
  set(a,21,2);set(b,5,0);ok(Math.abs(qbFail('cult',[a,b])-.15)<1e-9&&Math.abs(qbFail('cult',[a])-.25)<1e-9,'rates');a.deviation=true;ok(qbCan(a)==='주화입마','deviation');a.deviation=false;[a,b].forEach((q,i)=>set(q,...z[i]));}
 S.lv.quest=20;S.b.quest=3;
 // 옛 저장: 이미 보낸 협행과 호위는 그대로 끝나고 한 번만 받는다
 const r=S.pyo[0];r.until=1;const g=ACC.gold,p=pyoClaim(r);ok(p.gold===1234&&ACC.gold===g+1234&&!pyoClaim(r),'old escort paid once');
 const [x,y]=free();qbData(S).run.push({k:'bandit',qs:[x],until:1,fail:0,rew:1});S.pyo.push({k:'mid',qs:[y],until:1,rew:777});ok(qbCan(tsFind(x))==='협행 중'&&qbCan(tsFind(y))==='호위 중','away');const out=svCollect();ok(out.pyo===1&&out.quest===1&&!S.qb.run.length&&!S.pyo.length,'collect all');
 // 호위 은자: 인원 1·1.35·1.6, 표사, 경세지재
 const q=D.list[0];q.tal2=[];const base=pyoGold('near',[q]);q.tal2=['pyosa'];ok(pyoGold('near',[q])>base,'pyosa');q.tal2=[];
 D.pos.head=D.list[1].id;const h0=pyoGold('near',[q]);D.list[1].tal2=['gyeongse'];ok(pyoGold('near',[q])>h0,'gyeongse');D.pos.head=null;
 const T=[q,D.list[2],D.list[4]];T.forEach(q=>q.personality='인덕');[1,1.35,1.6].forEach((m,i)=>{const qs=T.slice(0,i+1);ok(pyoGold('near',qs)===Math.round(1000*lvv('quest','rew',20)*m*(1+missionEff(qs))),'reward '+i);});
 ok(!svCanResend(),'nothing to repeat');S.pyo=[{k:'near',qs:[y],until:SNOW()+9e6,rew:1234}];SECT.save();DISC.save();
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
            page.evaluate(RULES, info)
            page.evaluate("()=>{const S=SECT.load();S.teams=null;teamData(S);S.map={lot:gwFree()[6],at:0,seq:0,sites:[],runs:[]};gMapTick(S);sectSel='quest';sectRender();}")
            body = page.locator("#svBody")
            text = body.inner_text()
            assert "임무 게시판" not in text and "1팀" in text and "2팀" in text and "지도에 생긴 임무 4" in text or "지도에 생긴 임무 5" in text, text
            assert page.locator("#svBody .teamCard").count() == 2 and page.locator("#svBody .pyoRun").count() == 1
            assert body.evaluate("e=>e.scrollWidth<=e.clientWidth+2")
            body.locator(".teamSlot").first.click()
            page.locator(".asgSheet .asgCand").first.click()
            assert page.evaluate("()=>teamQs(0).length") == 1
            page.screenshot(path=f"/tmp/escort-{size[0]}.png")
            body.locator(".qbCard").first.click()
            assert page.locator("#mapM").is_visible() and page.locator("#mapM .mapSite.on").count() == 1
            assert not errors, errors[:4]
            print(size, "escort PASS", flush=True)
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
