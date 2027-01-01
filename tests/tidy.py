"""정리 작업(2027-01-01): 비전 2칸 저장 이전, 마음 수행 협행, 로비 단추 열림, 일반 사냥터 적 구성, 걷는 동작."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load();
  // 사냥터마다 적 구성은 다르고, 모든 물결에서 평균 체력은 같다. 정예 사냥터는 그대로
  const wm=WM.id;newGame('t');G.grade=3;const top={};for(const id of HUNT){WM.id=id;const m=huntMul();ok(m,'mob '+id);for(const n of [1,3,5,9,20,60]){G.wave=n;const w=mobWeights(n,m),b=mobWeights(n);ok(Math.abs(mobHp(w)*huntHp()-mobHp(b))<1e-9&&w.length===b.length,'hp '+id+n);}G.wave=12;const c={};for(let i=0;i<4000;i++){const k=pickType(12);c[k]=(c[k]|0)+1;}top[id]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0];}
  ok(new Set(Object.values(HUNT_MOB).map(x=>x.b)).size===4,'boss '+JSON.stringify(top));WM.id=wm;state='title';
  // 마음 수행: 혼자만, 자동 파견 제외, 실패 없음, 성격은 골라야 바뀐다
  S.lv.quest=20;S.lv.main=20;const q=D.list[0],p=D.list[1];for(const x of [q,p]){x.lv=15;x.rlm=1;x.injUntil=0;x.deviation=false;}const spot=()=>gwRand(S,[],Math.random);S.map={lot:gwFree()[6],at:qbWin(SNOW()),qat:qbWin(SNOW()),seq:5,runs:[],sites:[{id:1,k:'heart',g:1,spot:spot(),born:qbWin(SNOW())},{id:2,k:'heart',g:1,spot:spot(),born:qbWin(SNOW())}]};
  ok(!gMapStart(1,[q.id,p.id]),'solo');ok(gMapStart(1,[q.id]),'start');const r=S.map.runs[0],old=q.personality;ok(r.solo&&r.team===undefined&&teamFree()===0&&r.fail===0&&r.until-SNOW()>3e6&&!gMapStart(2,[p.id]),'run');
  r.leave=r.until=1;const c=gMapClaim(r,()=>.5);ok(c.ok&&q.perNew&&q.perNew!==old&&q.personality===old&&!S.map.sites.some(s=>s.id===1),'claim '+JSON.stringify(c));SECT.save();DISC.save();return [q.id,old,q.perNew,top];}"""

def check(browser,url,size):
    page=browser.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);pre='p' if size[1]>size[0] else 'l'
    # 처음 하는 사람: 아직 못 쓰는 단추는 없다
    page.evaluate("()=>{show('#start',false);show('#lobby',true);lobbyInfo();}")
    for k in ['mMw','zShop','mDuel','zBag','zRaid','zCm']:assert not page.locator(f'#{pre}{k}').is_visible(),k
    assert not page.locator(f'#{pre}mUnion').is_visible()
    # 문파가 열리면 「새」 표시와 함께 나타나고, 누르면 표시가 사라진다
    page.evaluate("()=>{const S=SECT.load();S.ver=3;S.founded=1;S.b.train=1;SECT.save();lobbyInfo();}")
    assert page.locator(f'#{pre}zShop .lbNew').is_visible() and not page.locator(f'#{pre}mDuel').is_visible()
    page.locator(f'#{pre}zShop').click();page.locator('#shopM .msBack').click();assert not page.locator(f'#{pre}zShop .lbNew').is_visible() and page.locator(f'#{pre}mMw .lbNew').is_visible()
    page.evaluate("()=>{SECT.load().lv.main=30;lobbyInfo();}");assert page.locator(f'#{pre}mDuel').is_visible() and page.locator(f'#{pre}zRaid').is_visible()
    # 옛 저장: 비전 다섯 중 앞의 둘만 남는다
    page.evaluate(SETUP);page.evaluate("()=>{const q=DISC.load().list[0];q.eq.secrets=[null,'reflect','edge','rain',null];DISC.save();}");page.reload(timeout=90000)
    assert page.evaluate("()=>DISC.load().list[0].eq.secrets.join()")=='reflect,edge'
    qid,old,new,top=page.evaluate(RULES);print(top)
    # 문파 화면에서 물어본다. 다시 들어와도 남아 있다
    page.reload(timeout=90000);page.evaluate("()=>{show('#start',false);__t.uiTest('quest');}")
    a=page.locator('.perAsk');assert a.count()==1 and old in a.inner_text() and new in a.inner_text();a.get_by_text('바꾼다',exact=True).click()
    assert page.locator('.perAsk').count()==0 and page.evaluate("id=>{const q=DISC.load().list.find(q=>q.id===id);return [q.personality,q.perNew||0];}",qid)==[new,0]
    assert not errors,errors[:3];print(size,'PASS',flush=True);page.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(390,844),(844,390)]:check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
