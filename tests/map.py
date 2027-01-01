"""강호 지도 1단계: 터 생성·점령·소멸, 팀 셋 보내기, 이동·복귀·되돌리기, 승패 보상, 화면(가로·세로)."""
from u00 import Handler, ThreadingHTTPServer, threading, sync_playwright, which
from duel_net import SETUP

RULES=r"""()=>{const ok=(c,m)=>{if(!c)throw Error(m);},S=SECT.load(),D=DISC.load(),H=3600000;S.lv.main=20;S.lv.quest=20;
  const free=()=>D.list.filter(q=>!qbCan(q));for(const q of D.list){q.injUntil=0;q.inj=0;q.deviation=false;}
  // 모습 네 단계
  ok([1,7,8,15,16,23,24,30].map(gMapStage).join()==='1,1,2,2,3,3,4,4','stage');
  // 채우기: 장문전 구간마다 4·5·6곳, 자리 겹침 없음, 산적과 자원이 하나 이상, 갈 수 있는 난이도까지만
  const top=Math.min(3,Math.max(...D.list.map(rlmOf)));for(const [lv,n] of [[1,8],[10,10],[20,12]])for(let i=0;i<25;i++){S.lv.main=lv;S.map={lot:gwFree()[i*12],at:0,seq:0,sites:[],runs:[]};gMapTick(S,SNOW());const L=S.map.sites,hr=GW_REG[gwRegOf(S.map.lot)];ok(L.length===n&&L.every(a=>{const r=GW_REG[gwRegAt(...a.spot)];return r&&Math.hypot(r.c-hr.c,r.r-hr.r)<1.5&&gwWet(...a.spot)<-1;})&&L.every((a,i)=>a.spot.length===2&&L.every((b,j)=>j>=i||Math.abs(a.spot[0]-b.spot[0])>=2.69||Math.abs(a.spot[1]-b.spot[1])>=2.49)&&Array.from({length:GW_LOTS},(_,l)=>gwLot(l)).every(([x,y])=>Math.abs(x-a.spot[0])>=2.79||Math.abs(y-a.spot[1])>=2.69))&&L.every(s=>s.g<=top)&&L.some(s=>GMAP_K[s.k].foe)&&L.some(s=>!GMAP_K[s.k].foe)&&L.every(s=>s.k!=='horse'||s.g>=1),'fill '+JSON.stringify(L));}
  // 산적이 남아 있으면 빼앗기고, 없으면 그대로. 12시간 지난 곳은 사라진다
  const now=SNOW(),w=qbWin(now),at=i=>{const [x,y]=gwLot(gwHome());return[x+4+i*.01,y+i*3];},mk=(id,k,i,g=0,born=w)=>({id,k,spot:at(i%5),g,born});
  let took=0;for(let i=0;i<80;i++){S.map={lot:gwFree()[6],at:w-1,seq:50,runs:[],sites:[mk(1,'farm',0,0,w-1),mk(2,'band',1,0,w-1)]};gMapTick(S,now);took+=S.map.sites.find(s=>s.id===1).occ?1:0;ok(S.map.sites.length===12,'refill');}ok(took>15&&took<65,'grab '+took);
  for(let i=0;i<40;i++){S.map={lot:gwFree()[6],at:w-1,seq:50,runs:[],sites:[mk(1,'farm',0,0,w-1),mk(3,'mine',2,0,w-2)]};gMapTick(S,now);ok(!S.map.sites.find(s=>s.id===1).occ&&!S.map.sites.find(s=>s.id===3),'safe / expire');}
  // 보내기: 셋까지, 같은 제자·장문인·빈 팀은 안 된다. 난이도 경지는 한 명만
  const A=free().slice(0,4);ok(A.length===4,'free '+A.length);A.forEach(q=>{q.lv=15;q.rlm=1;});A[1].lv=5;A[1].rlm=0;
  const set=()=>{S.map={lot:gwFree()[6],at:w,seq:50,runs:[],sites:[mk(1,'farm',4),mk(2,'horse',1,1),mk(3,'band',5),mk(4,'mine',8,2)]};S.map.sites[3].occ=1;};set();const ids=A.map(q=>q.id);
  ok(!gMapStart(1,[])&&!gMapStart(1,[ids[0],ids[0]])&&!gMapStart(1,ids)&&!gMapStart(99,[ids[0]])&&!gMapStart(2,[ids[1]])&&!gMapStart(4,[ids[0]])&&(!DISC.head()||!gMapStart(1,[DISC.head().id])),'bad team');
  ok(gMapFail({k:'horse',g:1,spot:at(1)},A.slice(0,3))<gMapFail({k:'horse',g:1,spot:at(1)},[A[0]])&&gMapFail({k:'farm',g:3,spot:at(1)},[A[1]])===0,'rates');
  ok(gMapStart(2,ids.slice(0,3),()=>.99)&&qbCan(A[0])==='출정 중'&&!gMapStart(2,[ids[3]])&&!gMapStart(1,[ids[0]]),'start');let M=S.map,r=M.runs[0];
  ok(r.leave-r.arr===300000&&r.until-r.leave===r.arr-r.at&&r.arr-r.at<=60*60000,'two way');
  const P=t=>gMapPos(r,t);ok(P(r.at).p===0&&P((r.at+r.arr)/2).p===.5&&P(r.arr+1).st==='act'&&Math.abs(P((r.leave+r.until)/2).p-.5)<1e-6&&P(r.until).st==='home','pos');ok(gMapClaim(r)===null,'early');
  // 팀 수: 셋까지
  ok(gMapStart(1,[ids[3]]),'second');
  // 이긴 곳은 복귀 길에 사라지고, 받을 때 은자와 경험치
  gMapTick(S,r.leave+1);ok(!M.sites.some(s=>s.id===2),'cleared');r.until=1;let g=ACC.gold,f=S.fame|0;const o=gMapClaim(r,()=>0);ok(o.ok&&ACC.gold-g===o.gold&&o.gold>=1500&&S.fame===f+3&&!qbCan(A[0]),'win '+JSON.stringify(o));
  // 농지는 약초
  r=M.runs[0];r.leave=r.until=1;const h=bagOf(S).mat.herb;const a=gMapClaim(r);ok(a.herb>=8&&bagOf(S).mat.herb===h+a.herb&&!M.sites.some(s=>s.id===1),'farm '+JSON.stringify(a));
  // 지면 그곳이 남고, 은자 30%와 부상
  A[0].lv=11;ok(gMapStart(3,[ids[1]],()=>.5),'band');r=M.runs[0];r.ok=0;r.leave=r.until=1;g=ACC.gold;const b=gMapClaim(r);ok(!b.ok&&b.gold<800&&b.gold>100&&M.sites.some(s=>s.id===3)&&injLeft(A[1]),'lose '+JSON.stringify(b));A[1].inj=0;A[1].injUntil=0;
  // 되돌리기: 보상 없음, 그곳은 바로 다시 갈 수 있다
  ok(gMapStart(3,[ids[0]]),'again');r=M.runs[0];r.at-=60000;ok(gMapRecall(r)&&!gMapRecall(r)&&r.until-SNOW()<=61000&&!gMapBusy(M,3),'recall');g=ACC.gold;r.until=1;ok(gMapClaim(r).recall&&ACC.gold===g&&!M.runs.length,'recall done');
  // 모두 받기, 파문한 제자 정리
  ok(gMapStart(3,[ids[0]])&&gMapStart(4,[ids[0]])===false,'one place');M.runs[0].leave=M.runs[0].until=1;ok(svCount().done>=1&&svCollect().map===1&&!M.runs.length,'collect');
  // 게시판에는 산적 소탕·마적 토벌이 새로 나오지 않는다
  const kinds=new Set();for(let i=0;i<150;i++){S.qb.at=0;qbRefresh(S,SNOW());S.qb.cards.forEach(c=>kinds.add(c.k));}ok(!kinds.has('bandit')&&!kinds.has('horse')&&kinds.has('near'),'moved '+[...kinds]);
  set();S.map.sites[1].g=1;S.name='청운문';SECT.save();DISC.save();return ids;}"""

def check(b,url,size):
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate(SETUP);page.reload(timeout=90000);page.evaluate(RULES);page.reload(timeout=90000)
    page.evaluate("()=>{show('#start',false);show('#lobby',true);msReady=true;lobbyInfo();}");pre='p' if size[1]>size[0] else 'l'
    page.locator(f'#{pre}zMap').click();m=page.locator('#mapM');assert '0 / 3' in m.inner_text()
    # 전경: 지역 14곳. 우리 문파가 있는 지역을 누르면 내 문파가 가운데
    assert m.locator('.gwReg').count()==14 and m.locator('.gwReg.home').count()==1 and '우리 문파' in m.locator('.gwReg.home').inner_text() and not m.locator('.mapHome').is_visible()
    assert page.evaluate("""()=>{const v=document.querySelector('.gwOver').getBoundingClientRect(),L=[...document.querySelectorAll('.gwReg b')].map(e=>e.getBoundingClientRect());return L.every((a,i)=>a.left>=v.left-1&&a.right<=v.right+1&&L.every((b,j)=>j>=i||a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top));}""")
    m.locator('.gwReg.home').click()
    assert page.evaluate("""()=>{const v=document.querySelector('.mapView').getBoundingClientRect(),h=document.querySelector('.mapHome').getBoundingClientRect(),[x,y]=gwLot(gwHome()),R=GW_REG[gwV.reg],m=Math.min(x-R.c*56,56-x+R.c*56,y-R.r*56,56-y+R.r*56);return h.width>=44&&h.left<v.right&&h.right>v.left&&(m<16||Math.abs((h.left+h.right-v.left-v.right)/2)<8);}""")
    # 자리: 이름난 문파는 물 위에 없고 제 지역에 있다. 임의 문파 100곳, 빈터와 겹치지 않는다. 모든 지역에 빈터가 있다
    assert page.evaluate("""()=>{const P=gwPlan(),B=P.bots.slice(1);if(new Set(B).size!==100||P.free.some(l=>B.includes(l)||P.mt.has(l)||P.wet.has(l)))return 'lots';const w=GW_SECT.filter((s,i)=>P.wet.has(B[i])||GW_REG[gwRegOf(B[i])]!==GW_REG[s[1]]);if(w.length)return w.join();const e=GW_REG.filter((R,i)=>P.free.filter(l=>gwRegOf(l)===i).length<5);if(e.length)return e.map(x=>x.n).join();return GW_SECT.length+DUEL_TOP[1]+duelBotName(1);}""")=='22소림사마교'
    page.evaluate('gwLoad()');page.wait_for_function("document.querySelectorAll('.gwGround canvas').length>0");z=page.evaluate('gwV.z');m.get_by_label('크게 보기').click();assert page.evaluate('gwV.z')>z;t=page.evaluate('gwV.view.scrollTop');m.locator('.gwMini').click(position=dict(x=5,y=78));assert page.evaluate('gwV.view.scrollTop')!=t
    m.get_by_label('강호 전경 보기').click();m.locator('.gwReg[data-reg="10"]').click();assert '설원' in m.locator('.gwPos').inner_text() and '북해빙궁' in m.locator('.gwMarks').inner_text();m.locator('.msBack').click();assert m.locator('.gwReg').count()==14
    m.locator('.gwReg.home').click()
    assert m.locator('.mapSite').count()==page.evaluate('gMapData().sites.filter(s=>gwRegAt(...s.spot)===gwV.reg).length')>1 and '청운문' in m.locator('.mapHome').inner_text()
    m.locator('[data-site="2"]').evaluate('e=>e.click()');assert '이류' in m.locator('.mapPane').inner_text() and m.locator('.mapGoB').is_disabled()
    m.locator('.missionTeam .svBtn').first.click();m.locator('.asgCand').first.click();assert m.locator('.asgSheet').count()==0
    m.get_by_text('자동',exact=True).click();m.locator('.mapGoB').click();assert m.locator('.mapTeam').count()==1 and m.locator('.mapRun').count()==1 and '가는 중' in m.locator('.mapTeam').inner_text() and '1 / 3' in m.inner_text()
    page.evaluate("()=>{const r=gMapData().runs[0],d=r.arr-r.at;r.at-=d/2;r.arr-=d/2;r.leave-=d/2;r.until-=d/2;}");page.wait_for_timeout(600)
    page.evaluate('gwGo(...gwLot(gwHome()))');at=m.locator('.mapRun').evaluate('e=>[parseFloat(e.style.left),+e.dataset.hx,+e.dataset.tx]');assert min(at[1:])<at[0]<max(at[1:]),at
    # 가속 → 받기
    page.evaluate("()=>store.set('gh-geum','500')");page.evaluate("()=>gMapRender()");m.locator('.wkRush').click();m.get_by_text('끝내기').click();m.locator('.mapGet').click();assert m.locator('.mapTeam').count()==0
    m.locator('.mapHome').evaluate('e=>e.click()');assert page.locator('#sectM').is_visible();page.locator('#svMapB').click();assert m.is_visible() and m.locator('.gwReg').count()==14;m.locator('.msBack').click();assert page.locator('#lobby').is_visible()
    assert not errors,errors[:3];print(size,'PASS',flush=True);page.context.close()

def found(b,url,size):
    """처음 하는 사람: 이름 → 강호 지도 → 빈터 → 그 자리에 문파. 이미 세운 문파는 지도를 처음 열 때 고른다"""
    page=b.new_context(viewport=dict(width=size[0],height=size[1]),service_workers='block').new_page();page.set_default_timeout(9000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(url,timeout=90000);page.evaluate("()=>{const S=SECT.load();S.ver=3;S.founded=0;SECT.save();show('#start',false);show('#lobby',true);fdOpen();}")
    page.locator('#fdName').fill('청운문');page.locator('#fdM .fdGo').click();m=page.locator('#mapM');assert m.is_visible() and m.locator('.gwReg').count()==14 and page.evaluate('SECT.load().founded')==0
    m.locator('.msBack').click();assert not m.is_visible() and page.locator('#fdName').input_value()=='청운문';page.locator('#fdM .fdGo').click()
    m.locator('.gwReg[data-reg="6"]').click();assert '아미파' in m.locator('.gwMarks').inner_text();m.get_by_text('추천 자리').click();assert m.locator('.mapLot.on').count()==1 and page.evaluate('gwRegOf(gMapPick.lot)')==6;m.locator('.msBack').click();m.locator('.gwReg[data-reg="9"]').click();assert m.locator('.gwPickGo').is_disabled();lot=page.evaluate('gwFree().find(l=>gwRegOf(l)===9)');page.evaluate('l=>gwGo(...gwLot(l))',lot);m.locator(f'.mapLot[data-lot="{lot}"]').click();m.locator('.gwPickGo').click()
    page.locator('.fdCard').first.wait_for();assert not m.is_visible() and page.evaluate('[gwHome(),gwChosen(),SECT.load().name,DISC.load().list.length]')==[lot,True,'청운문',3]
    page.evaluate("()=>{show('#fdM',false);gMapOpen();}");m.locator('.gwReg.home').click();assert m.locator('.mapHome').count()==1 and m.locator('.mapLot').count()==0 and page.evaluate('gwV.reg===9&&gMapData().sites.length===8')
    page.evaluate("()=>{show('#mapM',false);delete SECT.load().map.lot;gMapOpen();}");assert m.locator('.gwReg').count()==14;m.get_by_text('추천 자리').click();m.locator('.gwPickGo').click();assert m.locator('.mapHome').count()==1 and page.evaluate('gwChosen()')
    assert not errors,errors[:3];print(size,'FOUND',flush=True);page.context.close()

if __name__=='__main__':
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as sv, sync_playwright() as p:
        threading.Thread(target=sv.serve_forever,daemon=True).start();b=p.chromium.launch(executable_path=which('chromium'))
        for s in [(390,844),(844,390)]:found(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s);check(b,f'http://127.0.0.1:{sv.server_port}/dev/?test=1',s)
        b.close()
